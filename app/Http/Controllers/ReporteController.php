<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Pedido;
use App\Models\User;
use App\Models\Producto;
use Illuminate\Support\Facades\DB;

class ReporteController extends Controller
{
    /**
     * Genera el recibo de compra en PDF para un pedido específico
     */
    public function imprimirRecibo($id)
    {
        $pedido = Pedido::with(['user', 'detalles.producto', 'pagos'])->findOrFail($id);
        
        $pdf = Pdf::loadView('reportes.recibo', compact('pedido'));
        return $pdf->stream('recibo_pedido_' . $pedido->id . '.pdf');
    }

    /**
     * Genera un extracto mensual del negocio (Ventas, Flujo de Caja, Stock)
     */
    public function extractoMensual(Request $request)
    {
        // Solo para administradores
        if ($request->user()->rol_id !== 1) {
            abort(403, 'No autorizado');
        }

        $mes = $request->input('mes', date('m'));
        $anio = $request->input('anio', date('Y'));

        // Obtener ventas del mes seleccionado
        $ventas = Pedido::whereMonth('creado_en', $mes)
                        ->whereYear('creado_en', $anio)
                        ->where('estado', '!=', 'CANCELADA')
                        ->get();

        $ingresosTotales = $ventas->sum('total');
        $cantidadPedidos = $ventas->count();

        // Obtener stock actual valorizado
        $productos = Producto::all();
        $valorInventario = $productos->sum(function($prod) {
            return $prod->stock * $prod->precio;
        });

        // Obtener ventas por vendedor
        $ventasVendedores = User::whereIn('rol_id', [1, 2])
            ->withCount(['ventasRealizadas' => function($query) use ($mes, $anio) {
                $query->whereMonth('creado_en', $mes)
                      ->whereYear('creado_en', $anio);
            }])
            ->withSum(['ventasRealizadas as total_ingresos' => function($query) use ($mes, $anio) {
                $query->whereMonth('creado_en', $mes)
                      ->whereYear('creado_en', $anio);
            }], 'total')
            ->get();

        $pdf = Pdf::loadView('reportes.extracto_mensual', compact(
            'mes', 'anio', 'ventas', 'ingresosTotales', 'cantidadPedidos', 'valorInventario', 'ventasVendedores'
        ));

        return $pdf->stream("extracto_mensual_{$anio}_{$mes}.pdf");
    }
}
