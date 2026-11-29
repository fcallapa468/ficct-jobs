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
        $query = BitacoraAcceso::with('user')
            ->where('accion', '!=', 'RESTABLECER_PASSWORD_ESTUDIANTE')
            ->orderBy('fecha_hora', 'desc');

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

    // PASARELA DE PAGOS SIMULADA / TRANSACCIONES QR (Requisito 10)
    Route::post('pagos/simular', function (Request $request) {
        $validated = $request->validate([
            'empresa_id' => 'required|exists:empresas,id_empresas',
            'plan_id' => 'required|exists:planes,id_planes',
            'metodo_pago' => 'required|in:QR_PAGOFACIL,TARJETA,TRANSFERENCIA,QR,QR_SIMPLE',
        ]);

        $plan = Plan::findOrFail($validated['plan_id']);

        // Crear o renovar suscripción
        $suscripcionActiva = Suscripcion::where('empresa_id', $validated['empresa_id'])
            ->where('estado', 'ACTIVA')
            ->latest('id_suscripciones')
            ->first();

        if ($suscripcionActiva && (int) $suscripcionActiva->plan_id === (int) $plan->id) {
            $fechaBase = \Carbon\Carbon::parse($suscripcionActiva->fecha_fin);
            $nuevaFechaFin = $fechaBase->isFuture() 
                ? $fechaBase->addDays($plan->duracion_dias ?: 30) 
                : now()->addDays($plan->duracion_dias ?: 30);

            $suscripcionActiva->update([
                'fecha_fin' => $nuevaFechaFin,
                'ofertas_publicadas' => 0,
                'estado' => 'ACTIVA',
            ]);
            $suscripcion = $suscripcionActiva;
        } else {
            Suscripcion::where('empresa_id', $validated['empresa_id'])
                ->where('estado', 'ACTIVA')
                ->update(['estado' => 'VENCIDA']);

            $suscripcion = Suscripcion::create([
                'empresa_id' => $validated['empresa_id'],
                'plan_id' => $plan->id,
                'fecha_inicio' => now(),
                'fecha_fin' => now()->addDays($plan->duracion_dias ?: 30),
                'ofertas_publicadas' => 0,
                'estado' => 'ACTIVA',
            ]);
        }

        // Registrar pago (método QR BNB compatible con el check constraint)
        $metodoPagoDb = in_array($validated['metodo_pago'], ['QR', 'QR_PAGOFACIL', 'QR_SIMPLE']) ? 'QR' : $validated['metodo_pago'];

        $pago = Pago::create([
            'empresa_id' => $validated['empresa_id'],
            'suscripcion_id' => $suscripcion->id,
            'monto' => $plan->precio,
            'metodo_pago' => $metodoPagoDb,
            'referencia_pago' => 'BNB-QR-' . strtoupper(uniqid()),
            'estado' => 'APROBADO',
        ]);

        // Registrar en bitácora
        BitacoraAcceso::registrar(
            auth()->id() ?: ($request->user() ? $request->user()->id : null),
            'PAGO_SUSCRIPCION',
            "Pago de {$plan->precio} BOB registrado con éxito mediante QR Simple BNB para plan {$plan->nombre} (Ref: {$pago->referencia_pago})"
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Transacción QR procesada correctamente.',
            'data' => [
                'pago' => $pago,
                'suscripcion' => $suscripcion,
            ],
        ], 201);
    })->name('api.pagos.simular');
});
