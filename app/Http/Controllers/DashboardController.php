<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Oferta;
use App\Models\Postulacion;
use App\Models\Empresa;
use App\Models\Estudiante;
use App\Models\BitacoraAcceso;
use App\Models\ContadorVisitaWeb;
use App\Models\AreaLaboral;
use App\Models\Plan;
use App\Models\Suscripcion;
use App\Models\Entrevista;
use App\Models\Moderacion;
use App\Models\EvaluacionPasantia;
use App\Models\Mensaje;
use App\Models\Pago;
use App\Models\Habilidad;
use App\Models\OfertaHabilidad;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Panel de Control Principal según el Rol del Usuario.
     */
    public function index(Request $request)
    {
        $user = $request->user() ?: auth()->user();

        if (!$user) {
            return redirect()->route('login');
        }

        // 1. Panel de DIRECTOR o SECRETARIA (Administración General)
        if ($user->isDirector() || $user->isSecretaria()) {
            return $this->dashboardAdmin($request);
        }

        // 2. Panel de EMPRESA (Gestión de Vacantes y Postulantes)
        if ($user->isEmpresa()) {
            return $this->dashboardEmpresa($request);
        }

        // 3. Panel de ESTUDIANTE (Mis Postulaciones y Entrevistas)
        return $this->dashboardEstudiante($request);
    }

    /**
     * Dashboard para Director y Secretaría.
     */
    private function dashboardAdmin(Request $request)
    {
        $totalUsuarios = User::count();
        $totalOfertas = Oferta::count();
        $totalPostulaciones = Postulacion::count();
        $totalEmpresas = Empresa::count();

        // Bitácora de accesos reciente
        $bitacoras = BitacoraAcceso::with('user')
            ->orderBy('fecha_hora', 'desc')
            ->limit(50)
            ->get();

        // Métricas de visitas por página
        $visitasPaginas = ContadorVisitaWeb::orderBy('visitas', 'desc')->get();

        // Datos para Gráficos Chart.js
        $ofertasPorArea = AreaLaboral::withCount('ofertas')->get()->map(function ($area) {
            return [
                'area' => $area->nombre,
                'count' => $area->ofertas_count,
            ];
        });

        $postulacionesPorEstado = Postulacion::select('estado', DB::raw('count(*) as total'))
            ->groupBy('estado')
            ->get();

        // Ofertas recientes con empresa
        $ofertasRecientes = Oferta::with(['empresa', 'area'])->orderBy('created_at', 'desc')->limit(15)->get();

        // 5. Pasantías y Evaluaciones Oficiales (Monitoreo para Dirección)
        $pasantias = Postulacion::with([
            'estudiante.user',
            'oferta.empresa',
            'oferta.area',
            'evaluacionEmpresa',
            'evaluacionEstudiante',
        ])
        ->where(function ($q) {
            $q->where('estado', 'CONTRATADO')
              ->orWhereHas('evaluaciones');
        })
        ->orderBy('id', 'desc')
        ->get();

        $totalEvaluadas = $pasantias->filter(fn ($p) => $p->evaluacionEmpresa !== null)->count();
        $promedioEmpresa = $totalEvaluadas > 0
            ? round($pasantias->filter(fn ($p) => $p->evaluacionEmpresa !== null)->avg(fn ($p) => $p->evaluacionEmpresa->calificacion_general), 1)
            : 0;
        $totalEstudiantesEval = $pasantias->filter(fn ($p) => $p->evaluacionEstudiante !== null)->count();
        $promedioEstudiante = $totalEstudiantesEval > 0
            ? round($pasantias->filter(fn ($p) => $p->evaluacionEstudiante !== null)->avg(fn ($p) => $p->evaluacionEstudiante->calificacion_general), 1)
            : 0;
        $recomendadasCount = $pasantias->filter(fn ($p) => $p->evaluacionEmpresa && $p->evaluacionEmpresa->recomendaria)->count();
        $tasaRecomendacion = $totalEvaluadas > 0 ? round(($recomendadasCount / $totalEvaluadas) * 100) : 0;

        // 6. Empresas, Suscripciones y Libro de Transacciones (Control Financiero para Dirección)
        $empresasFinanzas = Empresa::with(['user', 'suscripciones.plan', 'pagos'])
            ->withCount('ofertas')
            ->orderBy('id', 'asc')
            ->get();

        $totalRecaudado = (float) Pago::where('estado', 'APROBADO')->sum('monto');
        $totalPagosCount = Pago::where('estado', 'APROBADO')->count();
        $empresasActivas = $empresasFinanzas->filter(fn ($e) => $e->suscripciones->last()?->estado === 'ACTIVA')->count();
        $empresasVerificadas = $empresasFinanzas->where('verificada', true)->count();

        $pagosRecientes = Pago::with(['empresa', 'suscripcion.plan'])
            ->orderBy('id', 'desc')
            ->limit(25)
            ->get();

        return Inertia::render('Dashboard/Admin', [
            'metricas' => [
                'total_usuarios' => $totalUsuarios,
                'total_ofertas' => $totalOfertas,
                'total_postulaciones' => $totalPostulaciones,
                'total_empresas' => $totalEmpresas,
            ],
            'bitacoras' => $bitacoras,
            'visitasPaginas' => $visitasPaginas,
            'graficoAreas' => $ofertasPorArea,
            'graficoPostulaciones' => $postulacionesPorEstado,
            'ofertasRecientes' => $ofertasRecientes,
            'pasantias' => $pasantias,
            'metricasPasantias' => [
                'total_pasantias' => $pasantias->count(),
                'total_evaluadas' => $totalEvaluadas,
                'promedio_empresa' => $promedioEmpresa,
                'promedio_estudiante' => $promedioEstudiante,
                'tasa_recomendacion' => $tasaRecomendacion,
            ],
            'empresasFinanzas' => $empresasFinanzas,
            'metricasFinancieras' => [
                'total_recaudado' => $totalRecaudado,
                'total_pagos' => $totalPagosCount,
                'empresas_activas' => $empresasActivas,
                'empresas_verificadas' => $empresasVerificadas,
                'total_empresas' => $empresasFinanzas->count(),
            ],
            'pagosRecientes' => $pagosRecientes,
            'initialTab' => $request->query('tab', 'resumen'),
        ]);
    }

    /**
     * Dashboard para Empresa.
     */
    private function dashboardEmpresa(Request $request)
    {
        $user = $request->user();
        $empresa = $user->empresa;

        if (!$empresa) {
            $empresa = Empresa::create([
                'user_id' => $user->id,
                'nit' => 'NIT-PENDIENTE',
                'razon_social' => $user->name,
                'nombre_comercial' => $user->name,
                'sector_industrial' => 'Servicios',
                'representante_legal' => $user->name,
                'telefono_contacto' => $user->telefono,
                'verificada' => false,
            ]);
        }

        // Suscripción actual
        $suscripcion = Suscripcion::with('plan')
            ->where('empresa_id', $empresa->id)
            ->where('estado', 'ACTIVA')
            ->orderBy('id', 'desc')
            ->first();

        // Mis ofertas publicadas
        $misOfertas = Oferta::with(['area', 'postulaciones'])
            ->where('empresa_id', $empresa->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Candidatos recientes y pasantes contratados (con su evaluación de empresa)
        $postulacionesRecientes = Postulacion::with(['estudiante.user', 'oferta', 'evaluacionEmpresa'])
            ->whereHas('oferta', function ($q) use ($empresa) {
                $q->where('empresa_id', $empresa->id);
            })
            ->orderBy('created_at', 'desc')
            ->limit(25)
            ->get();

        // Pagos e historial de transacciones de esta empresa
        $pagosRecientes = Pago::with(['suscripcion.plan'])
            ->where('empresa_id', $empresa->id)
            ->orderBy('id', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('Dashboard/Empresa', [
            'empresa' => $empresa,
            'suscripcion' => $suscripcion,
            'misOfertas' => $misOfertas,
            'postulacionesRecientes' => $postulacionesRecientes,
            'planes' => Plan::where('estado', 'ACTIVO')->get(),
            'areasLaborales' => AreaLaboral::all(),
            'habilidades' => Habilidad::orderBy('nombre')->get(),
            'pagosRecientes' => $pagosRecientes,
            'initialTab' => $request->query('tab', 'candidatos'),
        ]);
    }

    /**
     * Dashboard para Estudiante.
     */
    private function dashboardEstudiante(Request $request)
    {
        $user = $request->user();
        $estudiante = $user->estudiante;

        if (!$estudiante) {
            $estudiante = Estudiante::create([
                'user_id' => $user->id,
                'ru' => 'RU-AUTO',
                'carrera' => 'Ingeniería en Sistemas',
                'semestre' => 6,
            ]);
        }

        // Mis postulaciones (Carga la evaluación privada dada por el estudiante, PERO NUNCA la evaluación de la empresa hacia el estudiante)
        $misPostulaciones = Postulacion::with(['oferta.empresa', 'seguimientos', 'entrevistas', 'evaluacionEstudiante'])
            ->where('estudiante_id', $estudiante->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Dashboard/Estudiante', [
            'estudiante' => $estudiante,
            'misPostulaciones' => $misPostulaciones,
        ]);
    }

    /**
     * Cambiar estado de una postulación (REVISION_CV, PRESELECCIONADO, ENTREVISTA, CONTRATADO).
     */
    public function updatePostulacionEstado(Request $request, $id)
    {
        $request->validate([
            'estado' => ['required', 'in:POSTULADO,REVISION_CV,PRESELECCIONADO,ENTREVISTA,CONTRATADO,NO_SELECCIONADO'],
            'observaciones' => ['nullable', 'string', 'max:500'],
        ]);

        $postulacion = Postulacion::findOrFail($id);
        $postulacion->update(['estado' => $request->estado]);

        // Registrar en seguimiento
        \App\Models\Seguimiento::create([
            'postulacion_id' => $postulacion->id,
            'etapa' => $request->estado,
            'evaluador' => $request->user()->name,
            'observaciones' => $request->observaciones ?? ('Cambio de estado a ' . $request->estado),
        ]);

        BitacoraAcceso::registrar($request->user()->id, 'CAMBIO_ESTADO_POSTULACION', "Postulación #{$id} cambiada a {$request->estado}");

        return back()->with('success', "Estado de la postulación actualizado a {$request->estado}.");
    }

    /**
     * Programar entrevista.
     */
    public function agendarEntrevista(Request $request, $id)
    {
        $request->validate([
            'fecha_hora' => ['required', 'date'],
            'modalidad' => ['required', 'in:VIRTUAL,PRESENCIAL'],
            'lugar_o_enlace' => ['required', 'string', 'max:255'],
            'entrevistador' => ['required', 'string', 'max:120'],
            'telefono_contacto' => ['nullable', 'string', 'max:30'],
            'mensaje_indicaciones' => ['nullable', 'string'],
        ]);

        $postulacion = Postulacion::findOrFail($id);

        Entrevista::create([
            'postulacion_id' => $postulacion->id,
            'fecha_hora' => $request->fecha_hora,
            'modalidad' => $request->modalidad,
            'lugar_o_enlace' => $request->lugar_o_enlace,
            'entrevistador' => $request->entrevistador,
            'telefono_contacto' => $request->telefono_contacto,
            'mensaje_indicaciones' => $request->mensaje_indicaciones,
            'estado' => 'PROGRAMADA',
        ]);

        $postulacion->update(['estado' => 'ENTREVISTA']);

        \App\Models\Seguimiento::create([
            'postulacion_id' => $postulacion->id,
            'etapa' => 'ENTREVISTA',
            'evaluador' => $request->user()->name,
            'observaciones' => "Entrevista agendada para el " . $request->fecha_hora,
        ]);

        BitacoraAcceso::registrar($request->user()->id, 'ENTREVISTA_AGENDADA', "Entrevista para postulación #{$id}");

        return back()->with('success', 'Entrevista programada exitosamente.');
    }

    /**
     * Registrar o actualizar evaluación de desempeño de pasantía.
     * - Empresa -> Pasante (Informe confidencial para el Director)
     * - Estudiante -> Empresa (Feedback confidencial para el Director)
     */
    public function guardarEvaluacion(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'postulacion_id' => 'required|exists:postulaciones,id',
            'calificacion_general' => 'required|integer|min:1|max:10',
            'comentarios' => 'required|string|min:5|max:2000',
            'criterios' => 'nullable|array',
            'recomendaria' => 'nullable|boolean',
        ], [
            'calificacion_general.required' => 'Debe asignar una calificación del 1 al 10.',
            'calificacion_general.min' => 'La calificación mínima es 1.',
            'calificacion_general.max' => 'La calificación máxima es 10.',
            'comentarios.required' => 'El informe o comentario cualitativo es obligatorio.',
        ]);

        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->findOrFail($validated['postulacion_id']);

        if ($user->isEmpresa()) {
            if ($postulacion->oferta->empresa_id !== $user->empresa?->id) {
                abort(403, 'No autorizado para evaluar esta pasantía.');
            }

            EvaluacionPasantia::updateOrCreate(
                [
                    'postulacion_id' => $postulacion->id,
                    'tipo_evaluacion' => 'EMPRESA_A_PASANTE',
                ],
                [
                    'estudiante_id' => $postulacion->estudiante_id,
                    'empresa_id' => $postulacion->oferta->empresa_id,
                    'calificacion_general' => $validated['calificacion_general'],
                    'criterios' => $validated['criterios'] ?? [],
                    'comentarios' => $validated['comentarios'],
                    'recomendaria' => $validated['recomendaria'] ?? true,
                    'evaluador_nombre' => $user->name,
                    'evaluador_cargo' => 'Tutor Empresarial / RRHH - ' . ($user->empresa?->nombre_comercial ?? 'Empresa'),
                    'fecha_evaluacion' => now()->toDateString(),
                ]
            );

            // Mensaje automático en el chat de la pasantía
            Mensaje::create([
                'postulacion_id' => $postulacion->id,
                'remitente_id' => $user->id,
                'destinatario_id' => $postulacion->estudiante->user_id,
                'mensaje' => "📢 SISTEMA DE PASANTÍAS FICCT: La empresa {$user->empresa?->nombre_comercial} ha registrado el Informe y Calificación Final de Desempeño ({$validated['calificacion_general']}/10). La evaluación ha sido remitida confidencialmente a la Dirección de Carrera para la convalidación de pasantía laboral.",
                'leido' => false,
            ]);

            BitacoraAcceso::registrar($user->id, 'EVALUACION_PASANTE', "Empresa evaluó a estudiante #{$postulacion->estudiante_id} con {$validated['calificacion_general']}/10");

            return back()->with('success', '¡Evaluación de desempeño enviada exitosamente a la Dirección de Carrera!');
        }

        if ($user->isEstudiante()) {
            if ($postulacion->estudiante_id !== $user->estudiante?->id) {
                abort(403, 'No autorizado para evaluar esta empresa.');
            }

            EvaluacionPasantia::updateOrCreate(
                [
                    'postulacion_id' => $postulacion->id,
                    'tipo_evaluacion' => 'PASANTE_A_EMPRESA',
                ],
                [
                    'estudiante_id' => $postulacion->estudiante_id,
                    'empresa_id' => $postulacion->oferta->empresa_id,
                    'calificacion_general' => $validated['calificacion_general'],
                    'criterios' => $validated['criterios'] ?? [],
                    'comentarios' => $validated['comentarios'],
                    'recomendaria' => $validated['recomendaria'] ?? true,
                    'evaluador_nombre' => $user->name,
                    'evaluador_cargo' => 'Pasante de ' . ($user->estudiante?->carrera ?? 'Ingeniería'),
                    'fecha_evaluacion' => now()->toDateString(),
                ]
            );

            // Mensaje automático en el chat de la pasantía
            Mensaje::create([
                'postulacion_id' => $postulacion->id,
                'remitente_id' => $user->id,
                'destinatario_id' => $postulacion->oferta->empresa->user_id,
                'mensaje' => "📢 SISTEMA DE PASANTÍAS FICCT: El estudiante {$user->name} ha completado su evaluación confidencial de cierre de pasantía para la Dirección de Carrera.",
                'leido' => false,
            ]);

            BitacoraAcceso::registrar($user->id, 'EVALUACION_EMPRESA', "Estudiante evaluó a empresa #{$postulacion->oferta->empresa_id} con {$validated['calificacion_general']}/10");

            return back()->with('success', '¡Tu evaluación confidencial ha sido remitida a la Dirección de Carrera!');
        }

        abort(403, 'Rol no autorizado.');
    }

    /**
     * Moderar una oferta laboral (Aprobar, Suspender, Pausar).
     */
    public function moderarOferta(Request $request, $id)
    {
        $user = $request->user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden moderar ofertas laborales.');
        }

        $request->validate([
            'estado' => ['required', 'in:PUBLICADA,PENDIENTE_MODERACION,CERRADA'],
            'motivo' => ['nullable', 'string', 'max:1000'],
            'accion' => ['nullable', 'string', 'in:APROBAR,RECHAZAR,SUSPENDER'],
        ]);

        $oferta = Oferta::with('empresa')->findOrFail($id);
        $estadoAnterior = $oferta->estado;
        $oferta->update(['estado' => $request->estado]);

        $accion = $request->accion ?? ($request->estado === 'PUBLICADA' ? 'APROBAR' : ($request->estado === 'CERRADA' ? 'SUSPENDER' : 'RECHAZAR'));

        Moderacion::create([
            'user_id' => $user->id,
            'tipo_entidad' => 'OFERTA',
            'entidad_id' => $oferta->id,
            'accion' => $accion,
            'motivo' => $request->motivo ?: "Cambio de estado de {$estadoAnterior} a {$request->estado} por Dirección de Carrera",
            'fecha' => now()->toDateString(),
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'MODERACION_OFERTA',
            "Oferta #{$oferta->id} ('{$oferta->titulo}') moderada a {$request->estado}. Acción: {$accion}."
        );

        return back()->with('success', "Oferta laboral #{$oferta->id} actualizada a {$request->estado} exitosamente.");
    }

    /**
     * Alternar estado de verificación oficial de una empresa.
     */
    public function toggleVerificarEmpresa(Request $request, $id)
    {
        $user = $request->user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden verificar empresas.');
        }

        $empresa = Empresa::findOrFail($id);
        $empresa->update(['verificada' => !$empresa->verificada]);

        $estadoTxt = $empresa->verificada ? 'VERIFICADA' : 'NO_VERIFICADA';
        $accion = $empresa->verificada ? 'APROBAR' : 'SUSPENDER';

        Moderacion::create([
            'user_id' => $user->id,
            'tipo_entidad' => 'EMPRESA',
            'entidad_id' => $empresa->id,
            'accion' => $accion,
            'motivo' => "Acreditación institucional de la empresa cambiada a {$estadoTxt}",
            'fecha' => now()->toDateString(),
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'MODERACION_EMPRESA',
            "Empresa #{$empresa->id} ('{$empresa->nombre_comercial}') marcada como {$estadoTxt}."
        );

        return back()->with('success', "Estado de verificación de '{$empresa->nombre_comercial}' actualizado a {$estadoTxt}.");
    }

    /**
     * Moderar empresa (Aprobar, Suspender, Motivo).
     */
    public function moderarEmpresa(Request $request, $id)
    {
        $user = $request->user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden moderar empresas.');
        }

        $request->validate([
            'accion' => ['required', 'in:APROBAR,RECHAZAR,SUSPENDER'],
            'motivo' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $empresa = Empresa::findOrFail($id);
        $esVerificada = ($request->accion === 'APROBAR');
        $empresa->update(['verificada' => $esVerificada]);

        Moderacion::create([
            'user_id' => $user->id,
            'tipo_entidad' => 'EMPRESA',
            'entidad_id' => $empresa->id,
            'accion' => $request->accion,
            'motivo' => $request->motivo,
            'fecha' => now()->toDateString(),
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'MODERACION_EMPRESA',
            "Dictamen institucional sobre empresa #{$empresa->id}: {$request->accion}. Motivo: {$request->motivo}"
        );

        return back()->with('success', "Dictamen de moderación registrado para '{$empresa->nombre_comercial}'.");
    }

    /**
     * Crear y Publicar Vacante Laboral por Empresa.
     */
    public function storeOferta(Request $request)
    {
        $user = $request->user();
        if (!$user->isEmpresa()) {
            return back()->with('error', 'Solo las empresas registradas pueden publicar ofertas laborales.');
        }

        $empresa = $user->empresa;
        if (!$empresa) {
            return back()->with('error', 'No se encontró el perfil de empresa asociado.');
        }

        // Verificar límite de ofertas según suscripción activa
        $suscripcion = Suscripcion::with('plan')
            ->where('empresa_id', $empresa->id)
            ->where('estado', 'ACTIVA')
            ->orderBy('id', 'desc')
            ->first();

        $limiteOfertas = $suscripcion?->plan?->limite_ofertas ?? 1;
        $totalPublicadas = Oferta::where('empresa_id', $empresa->id)
            ->whereIn('estado', ['PUBLICADA', 'PENDIENTE_MODERACION'])
            ->count();

        if ($totalPublicadas >= $limiteOfertas) {
            return back()->with('error', "Has alcanzado el límite de ofertas ({$limiteOfertas}) de tu plan {$suscripcion?->plan?->nombre}. Por favor adquiere o renueva un plan superior en la pestaña de Planes.");
        }

        $validated = $request->validate([
            'titulo' => ['required', 'string', 'max:150'],
            'area_id' => ['required', 'exists:areas_laborales,id'],
            'descripcion' => ['required', 'string', 'min:15'],
            'modalidad' => ['required', 'in:PRESENCIAL,REMOTO,HIBRIDO'],
            'tipo_contrato' => ['required', 'in:TIEMPO_COMPLETO,MEDIO_TIEMPO,PASANTIA,POR_PROYECTO'],
            'ubicacion' => ['nullable', 'string', 'max:150'],
            'salario' => ['nullable', 'numeric', 'min:0'],
            'vacantes' => ['required', 'integer', 'min:1', 'max:50'],
            'fecha_cierre' => ['nullable', 'date'],
            'habilidades' => ['nullable', 'array'],
            'habilidades.*' => ['exists:habilidades,id'],
        ]);

        $requiereModeracion = $suscripcion?->plan?->requiere_moderacion ?? false;
        $estadoInicial = $requiereModeracion ? 'PENDIENTE_MODERACION' : 'PUBLICADA';

        $oferta = Oferta::create([
            'empresa_id' => $empresa->id,
            'area_id' => $validated['area_id'],
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'],
            'modalidad' => $validated['modalidad'],
            'tipo_contrato' => $validated['tipo_contrato'],
            'ubicacion' => $validated['ubicacion'] ?: 'Santa Cruz de la Sierra',
            'salario' => $validated['salario'] ?? 0.00,
            'vacantes' => $validated['vacantes'],
            'fecha_publicacion' => now()->toDateString(),
            'fecha_cierre' => $validated['fecha_cierre'] ?: now()->addDays(30)->toDateString(),
            'estado' => $estadoInicial,
        ]);

        if (!empty($validated['habilidades'])) {
            foreach ($validated['habilidades'] as $habId) {
                OfertaHabilidad::create([
                    'oferta_id' => $oferta->id,
                    'habilidad_id' => $habId,
                    'es_obligatoria' => true,
                    'nivel_minimo' => 'INTERMEDIO',
                ]);
            }
        }

        BitacoraAcceso::registrar($user->id, 'CREACION_OFERTA', "Nueva oferta laboral publicada: '{$oferta->titulo}' (#{$oferta->id})");

        $msg = $requiereModeracion
            ? 'Vacante creada con éxito. Se encuentra en revisión institucional por la Dirección de Carrera.'
            : '¡Vacante publicada con éxito! Ya está disponible en el catálogo de ofertas.';

        return redirect()->route('dashboard', ['tab' => 'publicar'])->with('success', $msg);
    }

    /**
     * Cambiar estado de una vacante por la empresa (PUBLICADA, CERRADA, BORRADOR).
     */
    public function cambiarEstadoOferta(Request $request, $id)
    {
        $user = $request->user();
        $empresa = $user->empresa;
        if (!$empresa) {
            abort(403);
        }

        $oferta = Oferta::where('empresa_id', $empresa->id)->findOrFail($id);

        $request->validate([
            'estado' => ['required', 'in:PUBLICADA,CERRADA,BORRADOR'],
        ]);

        $oferta->update(['estado' => $request->estado]);

        BitacoraAcceso::registrar($user->id, 'CAMBIO_ESTADO_OFERTA', "Oferta #{$id} cambiada a {$request->estado}");

        return back()->with('success', "Estado de la vacante actualizado a {$request->estado}.");
    }
}
