<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Oferta;
use App\Models\AreaLaboral;
use App\Models\Plan;
use App\Models\Pago;
use App\Models\Suscripcion;
use App\Models\BitacoraAcceso;
use App\Models\ContadorVisitaWeb;

/*
|--------------------------------------------------------------------------
| API Routes - RESTful Endpoints (Requisito 3)
|--------------------------------------------------------------------------
| Expone recursos bajo la arquitectura RESTful para el consumo desde el
| cliente React u otros consumidores autorizados.
*/

Route::prefix('v1')->group(function () {
    
    // OFERTAS LABORALES
    Route::get('ofertas', function (Request $request) {
        $query = Oferta::with(['empresa', 'area'])->where('estado', 'PUBLICADA');

        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(function ($w) use ($q) {
                $w->where('titulo', 'ilike', "%{$q}%")
                  ->orWhere('descripcion', 'ilike', "%{$q}%");
            });
        }

        if ($request->filled('area_id')) {
            $query->where('area_id', $request->area_id);
        }

        if ($request->filled('modalidad')) {
            $query->where('modalidad', $request->modalidad);
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->latest()->paginate(10),
        ]);
    });

    Route::get('ofertas/{id}', function ($id) {
        $oferta = Oferta::with(['empresa', 'area', 'habilidades'])->find($id);

        if (!$oferta) {
            return response()->json(['status' => 'error', 'message' => 'Oferta no encontrada'], 404);
        }

        return response()->json(['status' => 'success', 'data' => $oferta]);
    });

    // PLANES Y TARIFAS
    Route::get('planes', function () {
        return response()->json([
            'status' => 'success',
            'data' => Plan::where('estado', 'ACTIVO')->get(),
        ]);
    });

    // ESTADÍSTICAS Y KPIS (Requisito 8)
    Route::get('estadisticas', function () {
        return response()->json([
            'status' => 'success',
            'data' => [
                'total_ofertas' => Oferta::count(),
                'ofertas_activas' => Oferta::where('estado', 'PUBLICADA')->count(),
                'total_visitas' => ContadorVisitaWeb::sum('visitas'),
                'total_bitacora' => BitacoraAcceso::count(),
                'areas' => AreaLaboral::withCount('ofertas')->get(),
            ],
        ]);
    });

    // BITÁCORA DE AUDITORÍA (Requisito 4)
    Route::get('bitacora', function (Request $request) {
        $query = BitacoraAcceso::with('user')->orderBy('fecha_hora', 'desc');

        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(function ($w) use ($q) {
                $w->where('accion', 'ilike', "%{$q}%")
                  ->orWhere('ip', 'ilike', "%{$q}%")
                  ->orWhere('detalles', 'ilike', "%{$q}%");
            });
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->paginate(20),
        ]);
    });

    // CONTADOR DE VISITAS PERSISTENTE (Requisito 7)
    Route::get('visitas', function () {
        return response()->json([
            'status' => 'success',
            'data' => ContadorVisitaWeb::orderBy('visitas', 'desc')->get(),
        ]);
    });

    // PASARELA DE PAGOS SIMULADA / TRANSACCIONES (Requisito 10)
    Route::post('pagos/simular', function (Request $request) {
        $validated = $request->validate([
            'empresa_id' => 'required|exists:empresas,id',
            'plan_id' => 'required|exists:planes,id',
            'metodo_pago' => 'required|in:QR_PAGOFACIL,TARJETA,TRANSFERENCIA',
        ]);

        $plan = Plan::findOrFail($validated['plan_id']);

        // Crear o renovar suscripción
        $suscripcion = Suscripcion::create([
            'empresa_id' => $validated['empresa_id'],
            'plan_id' => $plan->id,
            'fecha_inicio' => now(),
            'fecha_fin' => now()->addDays($plan->duracion_dias ?: 30),
            'ofertas_publicadas' => 0,
            'estado' => 'ACTIVA',
        ]);

        // Registrar pago
        $pago = Pago::create([
            'empresa_id' => $validated['empresa_id'],
            'suscripcion_id' => $suscripcion->id,
            'monto' => $plan->precio,
            'metodo_pago' => $validated['metodo_pago'],
            'referencia_pago' => 'TX-' . strtoupper(uniqid()),
            'estado' => 'COMPLETADO',
        ]);

        // Registrar en bitácora
        BitacoraAcceso::registrar(
            auth()->id(),
            'PAGO_SUSCRIPCION',
            "Pago de {$plan->precio} BOB registrado con éxito para plan {$plan->nombre} (Ref: {$pago->referencia_pago})"
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Transacción procesada correctamente.',
            'data' => [
                'pago' => $pago,
                'suscripcion' => $suscripcion,
            ],
        ], 201);
    });
});
