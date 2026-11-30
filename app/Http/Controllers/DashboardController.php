<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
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
use App\Models\Comunicado;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();

        // Control de Acceso Estricto RBAC: La Secretaría no tiene acceso a Finanzas
        if ($user->isSecretaria() && $request->query('tab') === 'finanzas') {
            return redirect()->route('dashboard', ['tab' => 'resumen'])->with('warning', 'El módulo de Empresas y Finanzas es de acceso restringido para la Dirección de Carrera.');
        }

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
        ->orderBy('id_postulaciones', 'desc')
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
            ->orderBy('id_empresas', 'asc')
            ->get();

        $citasValidacion = \Illuminate\Support\Facades\Schema::hasTable('citas_validacion')
            ? \Illuminate\Support\Facades\DB::table('citas_validacion')->select('*', 'id_citas_validacion as id')->orderBy('created_at', 'desc')->get()
            : collect();

        $totalRecaudado = (float) Pago::where('estado', 'APROBADO')->sum('monto');
        $totalPagosCount = Pago::where('estado', 'APROBADO')->count();
        $empresasActivas = $empresasFinanzas->filter(fn ($e) => $e->suscripciones->last()?->estado === 'ACTIVA')->count();
        $empresasVerificadas = $empresasFinanzas->where('verificada', true)->count();

        $pagosRecientes = Pago::with(['empresa', 'suscripcion.plan'])
            ->orderBy('id_pagos', 'desc')
            ->limit(25)
            ->get();

        // 7. Seguimiento Integral de Estudiantes (Situación Académico-Laboral para Dirección y Secretaría)
        $estudiantesSeguimiento = Estudiante::with([
            'user',
            'postulaciones' => function ($q) {
                $q->with([
                    'oferta.empresa',
                    'evaluaciones',
                    'evaluacionEmpresa',
                    'evaluacionEstudiante',
                ])->orderBy('id_postulaciones', 'desc');
            }
        ])
        ->orderBy('id_estudiantes', 'asc')
        ->get()
        ->map(function ($est) {
            $contratada = $est->postulaciones->firstWhere('estado', 'CONTRATADO');
            $enProceso = $est->postulaciones->whereIn('estado', ['POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA'])->values();
            $evaluacion = $contratada?->evaluaciones->firstWhere('tipo_evaluacion', 'EMPRESA_A_PASANTE');

            return [
                'id' => $est->id,
                'user_id' => $est->user_id,
                'nombre' => $est->user->name,
                'email' => $est->user->email,
                'telefono' => $est->user->telefono,
                'ci' => $est->user->ci,
                'foto_perfil' => $est->user->avatar_url,
                'registro_universitario' => $est->ru,
                'carrera' => $est->carrera,
                'semestre' => $est->semestre,
                'cv_url' => $est->cv_url,
                'cv_estado' => $est->cv_estado ?: ($est->cv_url ? 'PENDIENTE' : 'SIN_CV'),
                'cv_observaciones' => $est->cv_observaciones,
                'cv_validado_por' => $est->validador?->name,
                'cv_validado_at' => $est->cv_validado_at ? \Carbon\Carbon::parse($est->cv_validado_at)->format('d/m/Y H:i') : null,
                'perfil_profesional' => $est->perfil_profesional,
                'formacion_academica' => $est->formacion_academica,
                'experiencia_laboral' => $est->experiencia_laboral,
                'cursos_certificaciones' => $est->cursos_certificaciones,
                'habilidades' => $est->habilidades_principales,
                'estado_laboral' => $contratada ? 'CONTRATADO' : ($enProceso->count() > 0 ? 'POSTULANDO' : 'DISPONIBLE'),
                'pasantia_actual' => $contratada ? [
                    'postulacion_id' => $contratada->id,
                    'empresa' => $contratada->oferta->empresa->nombre_comercial,
                    'puesto' => $contratada->oferta->titulo,
                    'fecha_inicio' => $contratada->fecha_inicio_pasantia,
                    'fecha_fin' => $contratada->fecha_fin_pasantia,
                    'duracion_meses' => $contratada->duracion_meses ?: 3,
                    'renovada' => $contratada->renovada,
                    'renovacion_conteo' => $contratada->renovacion_conteo,
                    'calificacion' => $evaluacion?->calificacion_general,
                ] : null,
                'postulaciones_activas_count' => $enProceso->count(),
                'total_postulaciones_count' => $est->postulaciones->count(),
                'historial_postulaciones' => $est->postulaciones->map(fn ($p) => [
                    'id' => $p->id,
                    'oferta' => $p->oferta->titulo,
                    'empresa' => $p->oferta->empresa->nombre_comercial,
                    'estado' => $p->estado,
                    'fecha_postulacion' => $p->fecha_postulacion,
                    'cv_url' => $p->cv_adjunto_url ?: $est->cv_url,
                    'evaluacion_empresa' => $p->evaluacionEmpresa ? [
                        'calificacion_general' => $p->evaluacionEmpresa->calificacion_general,
                        'criterios' => $p->evaluacionEmpresa->criterios,
                        'comentarios' => $p->evaluacionEmpresa->comentarios,
                        'recomendaria' => $p->evaluacionEmpresa->recomendaria,
                        'evaluador_nombre' => $p->evaluacionEmpresa->evaluador_nombre,
                        'evaluador_cargo' => $p->evaluacionEmpresa->evaluador_cargo,
                        'fecha_evaluacion' => $p->evaluacionEmpresa->fecha_evaluacion,
                    ] : null,
                    'evaluacion_estudiante' => $p->evaluacionEstudiante ? [
                        'calificacion_general' => $p->evaluacionEstudiante->calificacion_general,
                        'comentarios' => $p->evaluacionEstudiante->comentarios,
                        'recomendaria' => $p->evaluacionEstudiante->recomendaria,
                    ] : null,
                ]),
            ];
        });

        // 8. Métricas de Conversión y Tráfico Focalizado (Empleos y Perfiles de Estudiantes)
        // Mapa real de visitas por oferta desde ContadorVisitaWeb
        $visitasPorOferta = ContadorVisitaWeb::where('pagina', 'like', 'ofertas/%')
            ->orWhere('pagina', 'like', '%ofertas/%')
            ->get()
            ->mapWithKeys(function ($item) {
                if (preg_match('/ofertas\/(\d+)$/i', $item->pagina, $m)) {
                    return [(int) $m[1] => (int) $item->visitas];
                }
                return [];
            });

        $metricasEmpleos = Oferta::with(['empresa', 'area'])
            ->withCount('postulaciones')
            ->withCount(['postulaciones as contratados_count' => function ($q) {
                $q->where('estado', 'CONTRATADO');
            }])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($o) use ($visitasPorOferta) {
                $visitasCount = (int) $visitasPorOferta->get($o->id, 0);

                // Contrastar con eventos VER_OFERTA en BitacoraAcceso
                $bitacoraCount = BitacoraAcceso::where('accion', 'VER_OFERTA')
                    ->where('detalles', 'ilike', "%#{$o->id}%")
                    ->count();

                if ($bitacoraCount > $visitasCount) {
                    $visitasCount = $bitacoraCount;
                }

                // El número de visitas reales debe ser al menos el número de postulaciones ya realizadas
                if ($visitasCount < (int) $o->postulaciones_count) {
                    $visitasCount = (int) $o->postulaciones_count;
                }

                $vacTot = (int) ($o->vacantes ?: 1);
                $vacOcup = (int) ($o->contratados_count ?: 0);
                $cupoCubierto = $vacOcup >= $vacTot;
                $expirada = $o->fecha_cierre && \Carbon\Carbon::parse($o->fecha_cierre)->isPast();
                $tasaConv = $visitasCount > 0 ? round(((int) $o->postulaciones_count / $visitasCount) * 100, 1) : 0;

                return [
                    'id' => $o->id,
                    'titulo' => $o->titulo,
                    'descripcion' => $o->descripcion,
                    'empresa' => $o->empresa?->nombre_comercial ?: 'Empresa',
                    'empresa_logo' => $o->empresa?->logo_url,
                    'sector_industrial' => $o->empresa?->sector_industrial ?: 'Tecnología',
                    'area' => $o->area?->nombre ?: 'General',
                    'modalidad' => $o->modalidad,
                    'tipo_contrato' => $o->tipo_contrato,
                    'salario' => $o->salario,
                    'fecha_publicacion' => $o->fecha_publicacion,
                    'fecha_cierre' => $o->fecha_cierre,
                    'vacantes_totales' => $vacTot,
                    'vacantes_ocupadas' => $vacOcup,
                    'vacantes_libres' => max(0, $vacTot - $vacOcup),
                    'cupo_cubierto' => $cupoCubierto,
                    'expirada' => $expirada,
                    'estado_visibilidad' => ($cupoCubierto || $expirada) ? 'OCULTA' : 'PUBLICADA',
                    'visitas' => $visitasCount,
                    'postulaciones_count' => (int) $o->postulaciones_count,
                    'tasa_conversion' => $tasaConv,
                ];
            });

        // Mapa de visitas de perfiles de estudiantes desde ContadorVisitaWeb
        $visitasPorEstudiante = ContadorVisitaWeb::where('pagina', 'like', 'estudiantes/%')
            ->orWhere('pagina', 'like', '%estudiantes/%')
            ->get()
            ->mapWithKeys(function ($item) {
                if (preg_match('/estudiantes\/(\d+)$/i', $item->pagina, $m)) {
                    return [(int) $m[1] => (int) $item->visitas];
                }
                return [];
            });

        $metricasEstudiantes = Estudiante::with(['user', 'postulaciones'])
            ->get()
            ->map(function ($est) use ($visitasPorEstudiante) {
                $visitasCV = (int) $visitasPorEstudiante->get($est->id, 0);

                $bitacoraCV = BitacoraAcceso::where('accion', 'VER_PERFIL_ESTUDIANTE')
                    ->where('detalles', 'ilike', "%#{$est->id}%")
                    ->count();

                if ($bitacoraCV > $visitasCV) {
                    $visitasCV = $bitacoraCV;
                }

                if ($visitasCV < (int) $est->postulaciones->count()) {
                    $visitasCV = (int) $est->postulaciones->count();
                }

                return [
                    'id' => $est->id,
                    'nombre' => $est->user->name,
                    'ru' => $est->ru,
                    'carrera' => $est->carrera,
                    'semestre' => $est->semestre,
                    'foto_perfil' => $est->user->avatar_url,
                    'cv_url' => $est->cv_url,
                    'cv_estado' => $est->cv_estado ?: ($est->cv_url ? 'PENDIENTE' : 'SIN_CV'),
                    'cv_observaciones' => $est->cv_observaciones,
                    'cv_validado_por' => $est->validador?->name,
                    'cv_validado_at' => $est->cv_validado_at ? \Carbon\Carbon::parse($est->cv_validado_at)->format('d/m/Y H:i') : null,
                    'visitas_cv' => $visitasCV,
                    'postulaciones_count' => $est->postulaciones->count(),
                    'tiene_pasantia' => $est->postulaciones->contains('estado', 'CONTRATADO'),
                ];
            });

        $rankingEmpresas = Empresa::with(['evaluaciones' => fn($q) => $q->where('tipo_evaluacion', 'PASANTE_A_EMPRESA')])
            ->get()
            ->map(function ($emp) {
                $evals = $emp->evaluaciones;
                $total = $evals->count();
                $promedio = $total > 0 ? round($evals->avg('calificacion_general'), 1) : null;
                $recomendadas = $evals->where('recomendaria', true)->count();
                $tasaRecom = $total > 0 ? round(($recomendadas / $total) * 100) : 0;
                return [
                    'id' => $emp->id,
                    'nombre_comercial' => $emp->nombre_comercial,
                    'razon_social' => $emp->razon_social,
                    'logo_url' => $emp->logo_url,
                    'sector_industrial' => $emp->sector_industrial,
                    'total_evaluaciones' => $total,
                    'promedio_calificacion' => $promedio,
                    'tasa_recomendacion' => $tasaRecom,
                    'evaluaciones' => $evals->map(fn($e) => [
                        'id' => $e->id,
                        'calificacion_general' => $e->calificacion_general,
                        'criterios' => $e->criterios,
                        'comentarios' => $e->comentarios,
                        'recomendaria' => $e->recomendaria,
                        'fecha_evaluacion' => $e->fecha_evaluacion ? \Carbon\Carbon::parse($e->fecha_evaluacion)->format('d/m/Y') : null,
                        'carrera' => $e->estudiante?->carrera ?? 'Ingeniería en Sistemas',
                    ])->values(),
                ];
            })
            ->sortByDesc(fn($e) => $e['promedio_calificacion'] ?? 0)
            ->values();

        return Inertia::render('Dashboard/Admin', [
            'metricas' => [
                'total_usuarios' => $totalUsuarios,
                'total_ofertas' => $totalOfertas,
                'total_postulaciones' => $totalPostulaciones,
                'total_empresas' => $totalEmpresas,
            ],
            'bitacoras' => $bitacoras,
            'visitasPaginas' => $visitasPaginas,
            'metricasEmpleos' => $metricasEmpleos,
            'metricasEstudiantes' => $metricasEstudiantes,
            'reportesEmpleabilidad' => fn () => $this->reportesEmpleabilidad($request),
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
            'citasValidacion' => $citasValidacion,
            'metricasFinancieras' => [
                'total_recaudado' => $totalRecaudado,
                'total_pagos' => $totalPagosCount,
                'empresas_activas' => $empresasActivas,
                'empresas_verificadas' => $empresasVerificadas,
                'total_empresas' => $empresasFinanzas->count(),
            ],
            'pagosRecientes' => $pagosRecientes,
            'estudiantesSeguimiento' => $estudiantesSeguimiento,
            'solicitudesPendientes' => fn () => Postulacion::with(['estudiante.user', 'oferta.empresa'])
                ->where('estado', Postulacion::PENDIENTE_INSTITUCIONAL)
                ->latest('created_at')->orderByDesc('id_postulaciones')
                ->get()->map(fn ($solicitud) => [
                    'id' => $solicitud->id,
                    'estudiante_id' => $solicitud->estudiante_id,
                    'estudiante' => $solicitud->estudiante->user->name,
                    'ru' => $solicitud->estudiante->ru,
                    'vacante' => $solicitud->oferta->titulo,
                    'empresa' => $solicitud->oferta->empresa->nombre_comercial,
                    'mensaje' => $solicitud->mensaje_presentacion,
                ]),
            'rankingEmpresas' => $rankingEmpresas,
            'planes' => Plan::where('estado', 'ACTIVO')->get(),
            'comunicados' => Comunicado::orderBy('orden', 'asc')->orderBy('id_comunicados', 'desc')->get(),
            'isSecretaria' => $user->isSecretaria(),
            'initialTab' => $request->query('tab', 'resumen'),
        ]);
    }

    private function reportesEmpleabilidad(Request $request): array
    {
        $dias = $request->integer('periodo');
        $dias = in_array($dias, [30, 90, 365], true) ? $dias : 0;
        $hoy = today();
        $inicio = $dias ? $hoy->copy()->subDays($dias - 1)->toDateString() : null;
        $fin = $hoy->toDateString();

        $postulaciones = Postulacion::query()
            ->when($inicio, fn ($query) => $query->whereBetween('fecha_postulacion', [$inicio, $fin]));

        $entrevistas = (clone $postulaciones)->where(fn ($query) => $query
            ->where('estado', 'ENTREVISTA')
            ->orWhereHas('entrevistas')
            ->orWhereHas('seguimientos', fn ($seguimientos) => $seguimientos->where('etapa', 'ENTREVISTA')));
        $contratadas = (clone $postulaciones)->where(fn ($query) => $query
            ->where('estado', 'CONTRATADO')
            ->orWhereHas('seguimientos', fn ($seguimientos) => $seguimientos->where('etapa', 'CONTRATADO')));

        $postulacionesPorOferta = (clone $postulaciones)
            ->select('oferta_id')->selectRaw('COUNT(*) AS total')->groupBy('oferta_id');
        $areas = DB::table('ofertas')
            ->join('areas_laborales', 'areas_laborales.id_areas_laborales', '=', 'ofertas.area_id')
            ->leftJoinSub($postulacionesPorOferta, 'demanda', 'demanda.oferta_id', '=', 'ofertas.id_ofertas')
            ->whereIn('ofertas.estado', ['PUBLICADA', 'CERRADA'])
            ->when($inicio, fn ($query) => $query->whereBetween('ofertas.fecha_publicacion', [$inicio, $fin]))
            ->groupBy('areas_laborales.id_areas_laborales', 'areas_laborales.nombre')
            ->select('areas_laborales.nombre AS area')
            ->selectRaw('COUNT(*) AS ofertas, SUM(ofertas.vacantes) AS cupos, COALESCE(SUM(demanda.total), 0) AS postulaciones')
            ->orderByDesc('postulaciones')->orderBy('area')
            ->get()
            ->map(fn ($area) => [
                'area' => $area->area,
                'ofertas' => (int) $area->ofertas,
                'cupos' => (int) $area->cupos,
                'postulaciones' => (int) $area->postulaciones,
            ]);

        return [
            'dias' => $dias,
            'recibidas' => $postulaciones->count(),
            'conEntrevista' => $entrevistas->count(),
            'contratadas' => $contratadas->count(),
            'areas' => $areas,
        ];
    }

    /**
     * Dashboard para Empresa.
     */
    private function dashboardEmpresa(Request $request)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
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
            ->orderBy('id_suscripciones', 'desc')
            ->first();

        // Mis ofertas publicadas
        $misOfertas = Oferta::with(['area', 'postulaciones' => fn ($q) => $q->enviadas(), 'habilidades'])
            ->where('empresa_id', $empresa->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Candidatos recientes y pasantes contratados (con su evaluación de empresa)
        $postulacionesRecientes = Postulacion::with(['estudiante.user', 'oferta', 'evaluacionEmpresa'])
            ->enviadas()
            ->whereHas('oferta', function ($q) use ($empresa) {
                $q->where('empresa_id', $empresa->id);
            })
            ->orderBy('created_at', 'desc')
            ->limit(25)
            ->get()
            ->map(function ($p) {
                $est = $p->estudiante;
                $cvAprobado = $p->cvVisibleParaEmpresa();

                $p->cv_aprobado = $cvAprobado;
                $p->cv_estado = $cvAprobado ? 'APROBADO' : ($est?->cv_estado ?: ($est?->cv_url ? 'PENDIENTE' : 'SIN_CV'));

                // Si NO está aprobado por Dirección/Secretaría, la empresa NUNCA recibe el enlace al PDF
                if (!$cvAprobado) {
                    $p->cv_adjunto_url = null;
                    if ($p->estudiante) {
                        $p->estudiante->cv_url = null;
                    }
                } else {
                    $p->cv_adjunto_url = route('dashboard.postulaciones.cv', $p->id);
                }
                return $p;
            });

        // Pagos e historial de transacciones de esta empresa
        $pagosRecientes = Pago::with(['suscripcion.plan'])
            ->where('empresa_id', $empresa->id)
            ->orderBy('id_pagos', 'desc')
            ->limit(10)
            ->get();

        // Alertas de finalización de pasantía (vencidas o por vencer en 15 días sin evaluación por parte de la empresa)
        $alertasFinPasantia = Postulacion::with(['estudiante.user', 'oferta'])
            ->whereHas('oferta', function ($q) use ($empresa) {
                $q->where('empresa_id', $empresa->id);
            })
            ->where('estado', 'CONTRATADO')
            ->whereNotNull('fecha_fin_pasantia')
            ->where('fecha_fin_pasantia', '<=', now()->addDays(15)->toDateString())
            ->whereDoesntHave('evaluaciones', function ($q) {
                $q->where('tipo_evaluacion', 'EMPRESA_A_PASANTE');
            })
            ->get();

        return Inertia::render('Dashboard/Empresa', [
            'currentUser' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'telefono' => $user->telefono,
                'cargo' => $user->cargo,
                'fecha_nacimiento' => $user->fecha_nacimiento ? (is_string($user->fecha_nacimiento) ? substr($user->fecha_nacimiento, 0, 10) : $user->fecha_nacimiento->format('Y-m-d')) : null,
                'linkedin_url' => $user->linkedin_url,
                'bio' => $user->bio,
                'foto_perfil' => $user->avatar_url,
            ],
            'empresa' => $empresa,
            'suscripcion' => $suscripcion,
            'misOfertas' => $misOfertas,
            'misReels' => fn () => $empresa->reels()->whereNull('oferta_id')->where('activo', true)->latest('id_reels_ofertas')->get(),
            'postulacionesRecientes' => $postulacionesRecientes,
            'alertasFinPasantia' => $alertasFinPasantia,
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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        $estudiante = $user->estudiante;

        if (!$estudiante) {
            $estudiante = Estudiante::create([
                'user_id' => $user->id,
                'ru' => 'RU-AUTO',
                'carrera' => 'Ingeniería en Sistemas',
                'semestre' => 6,
            ]);
        }
        $estudiante->load(['habilidades', 'user', 'validador']);

        // Mis postulaciones (Carga la evaluación privada dada por el estudiante, PERO NUNCA la evaluación de la empresa hacia el estudiante)
        $misPostulaciones = Postulacion::with(['oferta.empresa', 'seguimientos', 'entrevistas', 'evaluacionEstudiante'])
            ->where('estudiante_id', $estudiante->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Alertas de finalización de pasantía para calificar a la empresa
        $alertasFinPasantia = Postulacion::with(['oferta.empresa'])
            ->where('estudiante_id', $estudiante->id)
            ->where('estado', 'CONTRATADO')
            ->whereNotNull('fecha_fin_pasantia')
            ->where('fecha_fin_pasantia', '<=', now()->addDays(15)->toDateString())
            ->whereDoesntHave('evaluaciones', function ($q) {
                $q->where('tipo_evaluacion', 'PASANTE_A_EMPRESA');
            })
            ->get();

        // Empleos sugeridos para la vista Tablero (Trabajito style)
        $empleosSugeridos = Oferta::with(['empresa', 'area', 'habilidades'])
            ->withCount(['postulaciones as contratados_count' => fn ($q) => $q->where('estado', 'CONTRATADO')])
            ->where('estado', 'PUBLICADA')
            ->whereHas('empresa', fn ($q) => $q->where('verificada', true))
            ->where('fecha_cierre', '>=', now()->startOfDay())
            ->whereRaw('(SELECT COUNT(*) FROM postulaciones WHERE postulaciones.oferta_id = ofertas.id_ofertas AND postulaciones.estado = ?) < ofertas.vacantes', ['CONTRATADO'])
            ->orderBy('created_at', 'desc')
            ->limit(15)
            ->get();

        $areas = AreaLaboral::orderBy('nombre')->get();
        $habilidadesDisponibles = Habilidad::orderBy('nombre')->get();
        $initialTab = $request->query('tab', 'tablero');

        // Reels de Vacantes (Stories 9:16)
        $reels = \App\Models\ReelOferta::with('empresa')
            ->whereNull('oferta_id')
            ->where('activo', true)
            ->latest('id_reels_ofertas')
            ->limit(3)
            ->get();

        // Evaluaciones confidenciales Estudiantes -> Empresas
        $evaluacionesEmpresas = EvaluacionPasantia::with(['empresa', 'estudiante.user', 'postulacion.oferta'])
            ->where('tipo_evaluacion', 'PASANTE_A_EMPRESA')
            ->orderBy('fecha_evaluacion', 'desc')
            ->get();

        // Ranking agrupado por empresa
        $rankingEmpresas = Empresa::with(['evaluaciones' => fn($q) => $q->where('tipo_evaluacion', 'PASANTE_A_EMPRESA')])
            ->get()
            ->map(function ($emp) {
                $evals = $emp->evaluaciones;
                $total = $evals->count();
                $promedio = $total > 0 ? round($evals->avg('calificacion_general'), 1) : null;
                $recomendadas = $evals->where('recomendaria', true)->count();
                $tasaRecom = $total > 0 ? round(($recomendadas / $total) * 100) : 0;
                return [
                    'id' => $emp->id,
                    'nombre_comercial' => $emp->nombre_comercial,
                    'razon_social' => $emp->razon_social,
                    'logo_url' => $emp->logo_url,
                    'sector_industrial' => $emp->sector_industrial,
                    'total_evaluaciones' => $total,
                    'promedio_calificacion' => $promedio,
                    'tasa_recomendacion' => $tasaRecom,
                    'evaluaciones' => $evals->map(fn($e) => [
                        'id' => $e->id,
                        'calificacion_general' => $e->calificacion_general,
                        'criterios' => $e->criterios,
                        'comentarios' => $e->comentarios,
                        'recomendaria' => $e->recomendaria,
                        'fecha_evaluacion' => $e->fecha_evaluacion ? \Carbon\Carbon::parse($e->fecha_evaluacion)->format('d/m/Y') : null,
                        'carrera' => $e->estudiante?->carrera ?? 'Ingeniería en Sistemas',
                    ])->values(),
                ];
            })
            ->sortByDesc(fn($e) => $e['promedio_calificacion'] ?? 0)
            ->values();

        // Pasantías del estudiante en las que puede calificar
        $pasantiasParaCalificar = Postulacion::with(['oferta.empresa'])
            ->where('estudiante_id', $estudiante->id)
            ->where('estado', 'CONTRATADO')
            ->get();

        return Inertia::render('Dashboard/Estudiante', [
            'estudiante' => $estudiante,
            'misPostulaciones' => $misPostulaciones,
            'alertasFinPasantia' => $alertasFinPasantia,
            'empleosSugeridos' => $empleosSugeridos,
            'areas' => $areas,
            'habilidadesDisponibles' => $habilidadesDisponibles,
            'reels' => $reels,
            'rankingEmpresas' => $rankingEmpresas,
            'evaluacionesEmpresas' => $evaluacionesEmpresas,
            'pasantiasParaCalificar' => $pasantiasParaCalificar,
            'initialTab' => $initialTab,
        ]);
    }

    /**
     * Cambiar estado de una postulación (REVISION_CV, PRESELECCIONADO, ENTREVISTA, CONTRATADO).
     */
    public function updatePostulacionEstado(Request $request, $id)
    {
        $accion = $request->input('estado');
        if (in_array($accion, ['APROBAR_INSTITUCIONAL', 'RECHAZAR_INSTITUCIONAL'], true)) {
            abort_unless($request->user()->isAdmin(), 403);
            $motivo = $accion === 'RECHAZAR_INSTITUCIONAL'
                ? $request->validate(['motivo' => ['required', 'string', 'max:1000']])['motivo']
                : null;

            return DB::transaction(function () use ($request, $id, $motivo) {
                $postulacion = Postulacion::with('oferta')->lockForUpdate()->findOrFail($id);
                if ($postulacion->estado !== Postulacion::PENDIENTE_INSTITUCIONAL) {
                    return back()->withErrors(['solicitud' => 'Esta solicitud ya fue revisada.']);
                }
                $oferta = $postulacion->oferta;
                if ($motivo !== null) {
                    $postulacion->update([
                        'estado' => Postulacion::RECHAZADA_INSTITUCIONAL,
                        'motivo_rechazo_institucional' => $motivo,
                        'fecha_cierre_proceso' => now(),
                    ]);
                    $postulacion->seguimientos()->create([
                        'etapa' => 'REVISION_CV',
                        'evaluador' => $request->user()->name,
                        'observaciones' => 'Solicitud rechazada en la revisión institucional.',
                    ]);
                    BitacoraAcceso::registrar($request->user()->id, 'RECHAZAR_POSTULACION', "Solicitud #{$id} rechazada para la vacante #{$oferta->id}");

                    return back()->with('success', 'Postulación rechazada. El estudiante podrá consultar el motivo.');
                }

                if ($oferta->estado !== 'PUBLICADA' || $oferta->fecha_cierre?->lt(today())
                    || $oferta->postulaciones()->where('estado', 'CONTRATADO')->count() >= $oferta->vacantes) {
                    return back()->withErrors(['solicitud' => 'La vacante ya no está disponible para recibir candidatos.']);
                }
                if (!$postulacion->tieneCvDePostulacion() || !\Illuminate\Support\Facades\Storage::disk('local')->exists($postulacion->cv_adjunto_url)) {
                    return back()->withErrors(['solicitud' => 'El PDF de esta solicitud no está disponible.']);
                }

                $postulacion->update(['estado' => 'POSTULADO']);
                $postulacion->seguimientos()->create([
                    'etapa' => 'REVISION_CV',
                    'evaluador' => $request->user()->name,
                    'observaciones' => Postulacion::REGISTRO_APROBACION,
                ]);
                BitacoraAcceso::registrar($request->user()->id, 'APROBAR_POSTULACION', "Solicitud #{$id} aprobada para la vacante #{$oferta->id}");

                return back()->with('success', 'Solicitud aprobada y enviada a la empresa.');
            });
        }

        $request->validate([
            'estado' => ['required', 'in:POSTULADO,REVISION_CV,PRESELECCIONADO,ENTREVISTA,CONTRATADO,NO_SELECCIONADO'],
            'observaciones' => ['nullable', 'string', 'max:500'],
            'motivo_cierre' => ['nullable', 'string', 'max:150'],
            'feedback_empresa' => ['nullable', 'string', 'max:1000'],
            'fecha_inicio_pasantia' => ['nullable', 'date'],
            'duracion_meses' => ['nullable', 'integer', 'in:1,2,3,6,12'],
        ]);

        $postulacion = Postulacion::with('oferta')->enviadas()->findOrFail($id);
        $user = $request->user();
        abort_unless($user->isAdmin() || ($user->isEmpresa() && $user->empresa?->id === $postulacion->oferta->empresa_id), 403);
        $updateData = ['estado' => $request->estado];

        if ($request->estado === 'NO_SELECCIONADO') {
            $updateData['motivo_cierre'] = $request->motivo_cierre ?: 'Perfil no cumple los requisitos requeridos por la empresa';
            $updateData['feedback_empresa'] = $request->feedback_empresa ?: 'Agradecemos tu interés en participar en nuestra convocatoria. Te deseamos el mayor de los éxitos en futuras oportunidades.';
            $updateData['fecha_cierre_proceso'] = now();
            $updateData['chat_bloqueado'] = true;
        } elseif ($request->estado === 'CONTRATADO') {
            $fechaInicio = $request->filled('fecha_inicio_pasantia') ? \Carbon\Carbon::parse($request->fecha_inicio_pasantia) : now();
            $duracion = $request->filled('duracion_meses') ? (int) $request->duracion_meses : 3;
            $fechaFin = (clone $fechaInicio)->addMonths($duracion);

            $updateData['fecha_inicio_pasantia'] = $fechaInicio->toDateString();
            $updateData['fecha_fin_pasantia'] = $fechaFin->toDateString();
            $updateData['duracion_meses'] = $duracion;
            $updateData['motivo_cierre'] = 'CONTRATADO';
            $updateData['feedback_empresa'] = $request->feedback_empresa ?: '¡Felicidades! Has sido seleccionado(a) para incorporarte a nuestro equipo en modalidad de pasantía laboral.';
            $updateData['fecha_cierre_proceso'] = now();
        }

        $postulacion->update($updateData);

        // Registrar en seguimiento
        $obs = $request->feedback_empresa 
            ?: ($request->observaciones 
            ?? ('Cambio de estado a ' . $request->estado . ($request->estado === 'CONTRATADO' ? " (Pasantía por {$postulacion->duracion_meses} meses)" : '')));

        \App\Models\Seguimiento::create([
            'postulacion_id' => $postulacion->id,
            'etapa' => $request->estado,
            'evaluador' => $request->user()->name,
            'observaciones' => $obs,
        ]);

        BitacoraAcceso::registrar($request->user()->id, 'CAMBIO_ESTADO_POSTULACION', "Postulación #{$id} cambiada a {$request->estado}");

        return back()->with('success', "Estado de la postulación actualizado a {$request->estado} con retroalimentación registrada.");
    }

    /**
     * Renovar pasantía oficial con nuevo periodo de meses.
     */
    public function renovarPasantia(Request $request, $id)
    {
        $request->validate([
            'meses_adicionales' => ['required', 'integer', 'in:1,2,3,6,12'],
            'observaciones' => ['nullable', 'string', 'max:500'],
        ]);

        $postulacion = Postulacion::enviadas()->findOrFail($id);
        $fechaActualFin = $postulacion->fecha_fin_pasantia ? \Carbon\Carbon::parse($postulacion->fecha_fin_pasantia) : now();
        $nuevaFechaFin = (clone $fechaActualFin)->addMonths((int)$request->meses_adicionales);

        $postulacion->update([
            'fecha_fin_pasantia' => $nuevaFechaFin->toDateString(),
            'duracion_meses' => ($postulacion->duracion_meses ?: 3) + (int)$request->meses_adicionales,
            'renovada' => true,
            'renovacion_conteo' => ($postulacion->renovacion_conteo ?: 0) + 1,
        ]);

        \App\Models\Seguimiento::create([
            'postulacion_id' => $postulacion->id,
            'etapa' => 'CONTRATADO',
            'evaluador' => $request->user()->name,
            'observaciones' => "Renovación oficial de pasantía por {$request->meses_adicionales} meses adicionales (vigencia extendida hasta {$nuevaFechaFin->format('d/m/Y')}). " . ($request->observaciones ?? ''),
        ]);

        BitacoraAcceso::registrar(
            $request->user()->id,
            'RENOVACION_PASANTIA',
            "Pasantía #{$id} renovada por {$request->meses_adicionales} meses hasta {$nuevaFechaFin->format('d/m/Y')}"
        );

        return back()->with('success', "Pasantía renovada exitosamente hasta el {$nuevaFechaFin->format('d/m/Y')}.");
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

        $postulacion = Postulacion::enviadas()->findOrFail($id);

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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();

        $validated = $request->validate([
            'postulacion_id' => 'required|exists:postulaciones,id_postulaciones',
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

        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->enviadas()->findOrFail($validated['postulacion_id']);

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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden verificar empresas.');
        }

        $empresa = Empresa::findOrFail($id);
        $empresa->update(['verificada' => !$empresa->verificada]);

        if ($empresa->verificada) {
            // Activar automáticamente ofertas preliminares en revisión
            Oferta::where('empresa_id', $empresa->id)
                ->where('estado', 'PENDIENTE_MODERACION')
                ->update(['estado' => 'PUBLICADA']);
        }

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
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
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

        if ($esVerificada) {
            // Activar automáticamente ofertas preliminares en revisión
            Oferta::where('empresa_id', $empresa->id)
                ->where('estado', 'PENDIENTE_MODERACION')
                ->update(['estado' => 'PUBLICADA']);
        }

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
     * Actualizar o asignar membresía/plan a una empresa (Dirección y Secretaría).
     */
    public function actualizarSuscripcionEmpresa(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden gestionar membresías de empresas.');
        }

        $validated = $request->validate([
            'plan_id' => 'required|exists:planes,id_planes',
            'estado' => 'required|in:ACTIVA,VENCIDA,AGOTADA,PENDIENTE_PAGO',
            'fecha_fin' => 'nullable|date',
        ]);

        $empresa = Empresa::findOrFail($id);
        $plan = Plan::findOrFail($validated['plan_id']);

        // Marcar suscripciones activas anteriores como VENCIDA
        Suscripcion::where('empresa_id', $empresa->id)
            ->where('estado', 'ACTIVA')
            ->update(['estado' => 'VENCIDA']);

        // Crear nueva suscripción asignada
        $suscripcion = Suscripcion::create([
            'empresa_id' => $empresa->id,
            'plan_id' => $plan->id,
            'fecha_inicio' => now(),
            'fecha_fin' => $validated['fecha_fin'] ?: now()->addDays($plan->duracion_dias ?: 30),
            'ofertas_publicadas' => 0,
            'estado' => $validated['estado'],
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'ASIGNACION_MEMBRESIA',
            "Dirección asignó el plan '{$plan->nombre}' ({$suscripcion->estado}) a {$empresa->nombre_comercial} con vigencia hasta {$suscripcion->fecha_fin}"
        );

        return back()->with('success', "Membresía de '{$empresa->nombre_comercial}' actualizada correctamente a '{$plan->nombre}' ({$suscripcion->estado}).");
    }

    /**
     * Actualizar estado de una cita / solicitud de validación de empresa.
     */
    public function actualizarEstadoCita(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user->isDirector() && !$user->isSecretaria()) {
            abort(403, 'Solo la Dirección o Secretaría pueden gestionar solicitudes de empresas.');
        }

        $validated = $request->validate([
            'estado' => 'required|in:APROBADA,ATENDIDA,RECHAZADA,PENDIENTE',
            'observaciones' => 'nullable|string|max:500',
        ]);

        $cita = \Illuminate\Support\Facades\DB::table('citas_validacion')->where('id_citas_validacion', $id)->first();
        if (!$cita) {
            return back()->with('error', 'Solicitud no encontrada.');
        }

        \Illuminate\Support\Facades\DB::table('citas_validacion')->where('id_citas_validacion', $id)->update([
            'estado' => $validated['estado'],
            'updated_at' => now(),
        ]);

        // Si se aprueba la cita/solicitud, dar de alta automáticamente la Empresa oficial si no existe aún
        if ($validated['estado'] === 'APROBADA') {
            $email = $cita->email ?: ('contacto_' . strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $cita->empresa_nombre)) . '@ficct.uagrm.bo');
            $userEmpresa = User::where('email', $email)->first();
            if (!$userEmpresa) {
                $cleanCi = 'NIT-' . substr(preg_replace('/[^0-9]/', '', $cita->nit ?? (string) rand(1000000, 9999999)), 0, 15);
                $userEmpresa = User::create([
                    'rol_id' => 4, // Empresa
                    'ci' => $cleanCi,
                    'name' => $cita->empresa_nombre,
                    'email' => $email,
                    'password' => \Illuminate\Support\Facades\Hash::make('empresa123'),
                    'telefono' => $cita->telefono ?? '70000000',
                    'foto_perfil' => 'https://ui-avatars.com/api/?name=' . urlencode($cita->empresa_nombre) . '&background=00377B&color=fff',
                    'estado' => 'ACTIVO',
                ]);
            }

            $empresaRecord = Empresa::where('user_id', $userEmpresa->id)->orWhere('nit', $cita->nit)->first();
            if (!$empresaRecord) {
                Empresa::create([
                    'user_id' => $userEmpresa->id,
                    'nit' => $cita->nit ?: ('NIT-' . rand(10000000, 99999999)),
                    'razon_social' => $cita->empresa_nombre,
                    'nombre_comercial' => $cita->empresa_nombre,
                    'sector_industrial' => 'Telecomunicaciones y Tecnología',
                    'direccion' => 'Santa Cruz de la Sierra, Bolivia',
                    'sitio_web' => 'https://ficct.uagrm.bo',
                    'descripcion' => 'Empresa empleadora aliada de la FICCT - UAGRM.',
                    'representante_legal' => $cita->representante ?: $cita->empresa_nombre,
                    'telefono_contacto' => $cita->telefono ?? '70000000',
                    'verificada' => true,
                ]);
            } else {
                $empresaRecord->update(['verificada' => true]);
            }
        }

        BitacoraAcceso::registrar(
            $user->id,
            'GESTION_CITA_EMPRESA',
            "Solicitud #{$id} de '{$cita->empresa_nombre}' marcada como {$validated['estado']}."
        );

        return back()->with('success', "Solicitud de '{$cita->empresa_nombre}' aprobada y empresa dada de alta en el directorio oficial.");
    }

    /**
     * Crear y Publicar Vacante Laboral por Empresa.
     */
    public function storeOferta(Request $request)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user->isEmpresa()) {
            return back()->with('error', 'Solo las empresas registradas pueden publicar ofertas laborales.');
        }

        $empresa = $user->empresa;
        if (!$empresa) {
            return back()->with('error', 'No se encontró el perfil de empresa asociado.');
        }

        if (!$empresa->verificada) {
            // Cuenta nueva en validación: permitir 1 publicación preliminar en revisión
            $totalOfertas = Oferta::where('empresa_id', $empresa->id)->count();
            if ($totalOfertas >= 1) {
                return back()->with('error', 'Tu cuenta se encuentra en proceso de validación institucional. Las empresas nuevas tienen habilitada 1 oferta preliminar mientras la Dirección de Carrera acredita tu empresa.');
            }
            $estadoInicial = 'PENDIENTE_MODERACION';
        } else {
            // Verificar límite de ofertas según suscripción activa
            $suscripcion = Suscripcion::with('plan')
                ->where('empresa_id', $empresa->id)
                ->where('estado', 'ACTIVA')
                ->orderBy('id_suscripciones', 'desc')
                ->first();

            $limiteOfertas = $suscripcion?->plan?->limite_ofertas ?? 1;
            $totalPublicadas = Oferta::where('empresa_id', $empresa->id)
                ->whereIn('estado', ['PUBLICADA', 'PENDIENTE_MODERACION'])
                ->count();

            if ($totalPublicadas >= $limiteOfertas) {
                return back()->with('error', "Has alcanzado el límite de ofertas ({$limiteOfertas}) de tu plan {$suscripcion?->plan?->nombre}. Por favor adquiere o renueva un plan superior en la pestaña de Planes.");
            }

            $estadoInicial = 'PUBLICADA';
        }

        $validated = $request->validate([
            'titulo' => ['required', 'string', 'max:150'],
            'area_id' => ['required', 'exists:areas_laborales,id_areas_laborales'],
            'descripcion' => ['required', 'string', 'min:15'],
            'modalidad' => ['required', 'in:PRESENCIAL,REMOTO,HIBRIDO'],
            'tipo_contrato' => ['required', 'in:TIEMPO_COMPLETO,MEDIO_TIEMPO,PASANTIA,POR_PROYECTO'],
            'ubicacion' => ['nullable', 'string', 'max:150'],
            'salario' => ['nullable', 'numeric', 'min:0'],
            'vacantes' => ['required', 'integer', 'min:1', 'max:50'],
            'fecha_cierre' => ['nullable', 'date'],
            'duracion_meses' => ['nullable', 'integer', 'in:1,2,3,6,12'],
            'fecha_inicio_estimada' => ['nullable', 'date'],
            'carrera_destinada' => ['nullable', 'string', 'max:150'],
            'habilidades' => ['nullable', 'array'],
            'habilidades.*' => ['exists:habilidades,id_habilidades'],
        ]);

        $oferta = Oferta::create([
            'empresa_id' => $empresa->id,
            'area_id' => $validated['area_id'],
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'],
            'modalidad' => $validated['modalidad'],
            'tipo_contrato' => $validated['tipo_contrato'],
            'ubicacion' => ($validated['ubicacion'] ?? null) ?: 'Santa Cruz de la Sierra',
            'salario' => $validated['salario'] ?? 0.00,
            'vacantes' => $validated['vacantes'],
            'duracion_meses' => $validated['duracion_meses'] ?? 3,
            'fecha_inicio_estimada' => $validated['fecha_inicio_estimada'] ?? null,
            'carrera_destinada' => $validated['carrera_destinada'] ?? 'Todas las Carreras FICCT',
            'fecha_publicacion' => now()->toDateString(),
            'fecha_cierre' => ($validated['fecha_cierre'] ?? null) ?: now()->addDays(30)->toDateString(),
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

        $msg = $estadoInicial === 'PENDIENTE_MODERACION'
            ? 'Vacante creada con éxito. Se encuentra en revisión institucional por la Dirección de Carrera.'
            : '¡Vacante publicada con éxito! Ya está disponible en el catálogo de ofertas.';

        return redirect()->route('dashboard', ['tab' => 'publicar'])->with('success', $msg);
    }

    /**
     * Cambiar estado de una vacante por la empresa (PUBLICADA, CERRADA, BORRADOR).
     */
    public function cambiarEstadoOferta(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        $empresa = $user->empresa;
        if (!$empresa) {
            abort(403);
        }

        $oferta = Oferta::where('empresa_id', $empresa->id)->findOrFail($id);

        $request->validate([
            'estado' => ['required', 'in:PUBLICADA,CERRADA,BORRADOR'],
        ]);

        if ($request->estado === 'PUBLICADA' && !$empresa->verificada) {
            return back()->with('error', 'Dirección debe verificar tu empresa antes de que puedas publicar vacantes.');
        }

        $oferta->update(['estado' => $request->estado]);

        BitacoraAcceso::registrar($user->id, 'CAMBIO_ESTADO_OFERTA', "Oferta #{$id} cambiada a {$request->estado}");

        return back()->with('success', "Estado de la vacante actualizado a {$request->estado}.");
    }

    /**
     * Actualizar una vacante existente publicada por la empresa.
     */
    public function updateOferta(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user->isEmpresa()) {
            return back()->with('error', 'Solo las empresas pueden actualizar sus vacantes.');
        }

        $empresa = $user->empresa;
        if (!$empresa) {
            return back()->with('error', 'No se encontró el perfil de empresa asociado.');
        }

        $oferta = Oferta::where('empresa_id', $empresa->id)->findOrFail($id);

        $validated = $request->validate([
            'titulo' => ['required', 'string', 'max:150'],
            'area_id' => ['required', 'exists:areas_laborales,id_areas_laborales'],
            'descripcion' => ['required', 'string', 'min:15'],
            'modalidad' => ['required', 'in:PRESENCIAL,REMOTO,HIBRIDO'],
            'tipo_contrato' => ['required', 'in:TIEMPO_COMPLETO,MEDIO_TIEMPO,PASANTIA,POR_PROYECTO'],
            'ubicacion' => ['nullable', 'string', 'max:150'],
            'salario' => ['nullable', 'numeric', 'min:0'],
            'vacantes' => ['required', 'integer', 'min:1', 'max:50'],
            'fecha_cierre' => ['nullable', 'date'],
            'duracion_meses' => ['nullable', 'integer', 'in:1,2,3,6,12'],
            'fecha_inicio_estimada' => ['nullable', 'date'],
            'carrera_destinada' => ['nullable', 'string', 'max:150'],
            'habilidades' => ['nullable', 'array'],
            'habilidades.*' => ['exists:habilidades,id_habilidades'],
        ]);

        $oferta->update([
            'area_id' => $validated['area_id'],
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'],
            'modalidad' => $validated['modalidad'],
            'tipo_contrato' => $validated['tipo_contrato'],
            'ubicacion' => $validated['ubicacion'] ?: 'Santa Cruz de la Sierra',
            'salario' => $validated['salario'] ?? 0.00,
            'vacantes' => $validated['vacantes'],
            'duracion_meses' => $validated['duracion_meses'] ?? 3,
            'fecha_inicio_estimada' => $validated['fecha_inicio_estimada'] ?? null,
            'carrera_destinada' => $validated['carrera_destinada'] ?? 'Todas las Carreras FICCT',
            'fecha_cierre' => $validated['fecha_cierre'] ?: $oferta->fecha_cierre,
        ]);


        if (isset($validated['habilidades'])) {
            $oferta->habilidades()->sync($validated['habilidades']);
        }

        BitacoraAcceso::registrar($user->id, 'ACTUALIZAR_OFERTA', "Oferta #{$oferta->id} ({$oferta->titulo}) actualizada por la empresa");

        return back()->with('success', '¡Vacante laboral actualizada exitosamente!');
    }

    private function reelUrlRule(): \Closure
    {
        return static function (string $attribute, string $value, \Closure $fail): void {
            $url = parse_url($value);
            $host = preg_replace('/^www\./', '', strtolower($url['host'] ?? ''));
            $path = rtrim($url['path'] ?? '', '/');
            parse_str($url['query'] ?? '', $query);

            $valid = match ($host) {
                'tiktok.com' => preg_match('~^/@[^/]+/video/[0-9]+$~D', $path),
                'facebook.com', 'm.facebook.com' => preg_match('~^/reel/[0-9]+$|^/(?:[^/]+/)?videos/[0-9]+$~D', $path)
                    || (in_array($path, ['/watch', '/video.php'], true) && is_string($query['v'] ?? null) && ctype_digit($query['v'])),
                'youtube.com', 'm.youtube.com' => preg_match('~^/(?:shorts|embed)/[A-Za-z0-9_-]{11}$~D', $path)
                    || ($path === '/watch' && is_string($query['v'] ?? null) && preg_match('~^[A-Za-z0-9_-]{11}$~D', $query['v'])),
                'youtu.be' => preg_match('~^/[A-Za-z0-9_-]{11}$~D', $path),
                default => false,
            };

            if (($url['scheme'] ?? '') !== 'https' || isset($url['user']) || isset($url['port']) || !$valid) {
                $fail('Pega el enlace completo de un video público de TikTok, Facebook o YouTube.');
            }
        };
    }

    public function storeReel(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isEmpresa() && $user->empresa, 403);

        $validated = $request->validate([
            'titulo' => ['required', 'string', 'max:150'],
            'descripcion' => ['required', 'string', 'max:280'],
            'video_url' => ['required', 'url:https', 'max:500', $this->reelUrlRule()],
            'portada' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        unset($validated['portada']);
        if ($request->hasFile('portada')) {
            $validated['thumbnail_url'] = $this->guardarArchivoPortada($request);
        }

        $reel = $user->empresa->reels()->create($validated + ['activo' => true]);
        BitacoraAcceso::registrar($user->id, 'PUBLICAR_REEL', "Reel #{$reel->id} publicado por la empresa.");

        return redirect()->route('dashboard', ['tab' => 'reels'])->with('success', 'Reel publicado.');
    }

    public function guardarPortadaReel(Request $request, int $id): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isEmpresa() && $user->empresa, 403);

        $reel = $user->empresa->reels()->whereNull('oferta_id')->where('activo', true)->findOrFail($id);
        $request->validate(['portada' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048']]);

        $previous = $reel->thumbnail_url;
        $reel->update(['thumbnail_url' => $this->guardarArchivoPortada($request)]);
        if ($previous && str_starts_with($previous, '/storage/reel-covers/')) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete(substr($previous, strlen('/storage/')));
        }

        return redirect()->route('dashboard', ['tab' => 'reels'])->with('success', 'Portada actualizada.');
    }

    private function guardarArchivoPortada(Request $request): string
    {
        $path = $request->file('portada')->store('reel-covers', 'public');
        if (!$path) {
            throw \Illuminate\Validation\ValidationException::withMessages(['portada' => 'No se pudo guardar la portada.']);
        }

        return '/storage/'.$path;
    }

    public function retirarReel(Request $request, int $id): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isEmpresa() && $user->empresa, 403);

        $reel = $user->empresa->reels()->whereNull('oferta_id')->findOrFail($id);
        $reel->update(['activo' => false]);

        return redirect()->route('dashboard', ['tab' => 'reels'])->with('success', 'Reel retirado.');
    }

    /**
     * Actualizar perfil personal del usuario representante de Empresa
     */
    public function actualizarPerfilUsuarioEmpresa(Request $request)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        if (!$user) {
            abort(401);
        }

        $validated = $request->validate([
            'nombre' => 'nullable|string|max:100',
            'apellido' => 'nullable|string|max:100',
            'cargo' => 'nullable|string|max:100',
            'telefono' => 'nullable|string|max:30',
            'fecha_nacimiento' => 'nullable|date',
            'linkedin_url' => 'nullable|string|max:255',
            'bio' => 'nullable|string|max:1000',
            'foto_perfil' => 'nullable',
        ]);

        $partes = array_filter([$validated['nombre'] ?? null, $validated['apellido'] ?? null]);
        if (!empty($partes)) {
            $user->name = implode(' ', $partes);
        }
        if (isset($validated['telefono'])) $user->telefono = $validated['telefono'];
        if (isset($validated['cargo'])) $user->cargo = $validated['cargo'];
        if (isset($validated['fecha_nacimiento'])) $user->fecha_nacimiento = $validated['fecha_nacimiento'];
        if (isset($validated['linkedin_url'])) $user->linkedin_url = $validated['linkedin_url'];
        if (isset($validated['bio'])) $user->bio = $validated['bio'];

        if ($request->hasFile('foto_perfil')) {
            $file = $request->file('foto_perfil');
            $filename = 'user_' . $user->id . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('profile-photos', $filename, 'public');
            $user->foto_perfil = '/storage/' . $path;
        }

        $user->save();

        BitacoraAcceso::registrar($user->id, 'ACTUALIZAR_PERFIL', "Perfil personal actualizado por {$user->name}");

        return back()->with('success', '¡Tu perfil personal ha sido guardado exitosamente!');
    }

    /**
     * Actualizar perfil institucional y de marca de la Empresa
     */
    public function actualizarPerfilEmpresa(Request $request)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        $empresa = $user->empresa;
        if (!$empresa) {
            return back()->with('error', 'No se encontró la empresa asociada a este usuario.');
        }

        $validated = $request->validate([
            'nombre_empresa' => 'nullable|string|max:150',
            'razon_social' => 'nullable|string|max:150',
            'nit' => 'nullable|string|max:30',
            'telefono' => 'nullable|string|max:30',
            'sitio_web' => 'nullable|string|max:255',
            'direccion' => 'nullable|string|max:255',
            'pais' => 'nullable|string|max:100',
            'rubro' => 'nullable|string|max:100',
            'ubicacion' => 'nullable|string|max:100',
            'descripcion' => 'nullable|string',
            'sector_empresa' => 'nullable|string|max:50',
            'color_marca' => 'nullable|string|max:20',
            'color_cabecera_fondo' => 'nullable|string|max:20',
            'color_cabecera_texto' => 'nullable|string|max:20',
            'video_youtube' => 'nullable|string|max:255',
            'galeria' => 'nullable',
            'redes_sociales' => 'nullable',
            'testimonios' => 'nullable',
            'logo' => 'nullable',
            'banner' => 'nullable',
        ]);

        if (!empty($validated['nombre_empresa'])) {
            $empresa->nombre_comercial = $validated['nombre_empresa'];
        }
        if (!empty($validated['razon_social'])) {
            $empresa->razon_social = $validated['razon_social'];
        }
        if (!empty($validated['nit'])) {
            $empresa->nit = $validated['nit'];
        }
        if (isset($validated['telefono'])) $empresa->telefono_contacto = $validated['telefono'];
        if (isset($validated['sitio_web'])) $empresa->sitio_web = $validated['sitio_web'];
        if (isset($validated['direccion'])) $empresa->direccion = $validated['direccion'];
        if (isset($validated['pais'])) $empresa->pais = $validated['pais'];
        if (isset($validated['rubro'])) $empresa->sector_industrial = $validated['rubro'];
        if (isset($validated['ubicacion'])) $empresa->ubicacion = $validated['ubicacion'];
        if (isset($validated['descripcion'])) $empresa->descripcion = $validated['descripcion'];
        if (isset($validated['sector_empresa'])) $empresa->tipo_sector = $validated['sector_empresa'];
        if (isset($validated['color_marca'])) $empresa->color_marca = $validated['color_marca'];
        if (isset($validated['color_cabecera_fondo'])) $empresa->color_cabecera_fondo = $validated['color_cabecera_fondo'];
        if (isset($validated['color_cabecera_texto'])) $empresa->color_cabecera_texto = $validated['color_cabecera_texto'];
        if (isset($validated['video_youtube'])) $empresa->video_youtube = $validated['video_youtube'];

        if (isset($validated['galeria'])) {
            $empresa->galeria = is_string($validated['galeria']) ? json_decode($validated['galeria'], true) : $validated['galeria'];
        }
        if (isset($validated['redes_sociales'])) {
            $empresa->redes_sociales = is_string($validated['redes_sociales']) ? json_decode($validated['redes_sociales'], true) : $validated['redes_sociales'];
        }
        if (isset($validated['testimonios'])) {
            $empresa->testimonios = is_string($validated['testimonios']) ? json_decode($validated['testimonios'], true) : $validated['testimonios'];
        }

        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = 'logo_' . $empresa->id . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('logos', $filename, 'public');
            $empresa->logo_url = '/storage/' . $path;
        }

        if ($request->hasFile('banner')) {
            $file = $request->file('banner');
            $filename = 'banner_' . $empresa->id . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('banners', $filename, 'public');
            $empresa->banner_url = '/storage/' . $path;
        }

        $empresa->save();

        BitacoraAcceso::registrar($user->id, 'ACTUALIZAR_EMPRESA', "Perfil de empresa {$empresa->nombre_comercial} actualizado");

        return back()->with('success', '¡El perfil institucional de la empresa ha sido actualizado con éxito!');
    }

    /**
     * Subir y publicar un comunicado oficial / banner para la portada.
     */
    public function storeComunicado(Request $request)
    {
        $user = $request->user();
        if (!$user || (!$user->isDirector() && !$user->isSecretaria())) {
            abort(403, 'No autorizado para gestionar comunicados institucionales.');
        }

        $validated = $request->validate([
            'titulo' => 'required|string|max:255',
            'categoria' => 'nullable|string|max:100',
            'carrera' => 'nullable|string|max:150',
            'enlace_url' => 'nullable|string|max:1000',
            'imagen_url' => 'nullable|string|max:1000',
            'imagen' => 'nullable|image|max:10240',
            'redirigir' => 'nullable',
        ]);

        $imageUrl = $validated['imagen_url'] ?? null;
        if ($request->hasFile('imagen')) {
            $file = $request->file('imagen');
            $filename = 'banner_' . time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('comunicados', $filename, 'public');
            $imageUrl = '/storage/' . $path;
        }

        if (empty($imageUrl)) {
            return back()->with('error', 'Debes adjuntar un archivo de imagen o ingresar un enlace URL de imagen.');
        }

        $redirigir = filter_var($request->input('redirigir'), FILTER_VALIDATE_BOOLEAN);

        $comunicado = Comunicado::create([
            'titulo' => $validated['titulo'],
            'imagen_url' => $imageUrl,
            'enlace_url' => !empty($validated['enlace_url']) ? $validated['enlace_url'] : '/ofertas',
            'categoria' => !empty($validated['categoria']) ? $validated['categoria'] : 'COMUNICADO OFICIAL',
            'carrera' => !empty($validated['carrera']) ? $validated['carrera'] : 'Todas las Carreras FICCT',
            'redirigir' => $redirigir,
            'activo' => true,
            'orden' => (Comunicado::max('orden') ?? 0) + 1,
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'CREAR_COMUNICADO',
            "Publicó comunicado/banner oficial ID {$comunicado->id}: {$comunicado->titulo}"
        );

        return back()->with('success', '¡El comunicado oficial ha sido publicado con éxito en la portada!');
    }

    /**
     * Eliminar un comunicado institucional.
     */
    public function destroyComunicado(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isDirector() && !$user->isSecretaria())) {
            abort(403, 'No autorizado.');
        }

        $comunicado = Comunicado::findOrFail($id);
        $titulo = $comunicado->titulo;
        $comunicado->delete();

        BitacoraAcceso::registrar(
            $user->id,
            'ELIMINAR_COMUNICADO',
            "Eliminó comunicado oficial ID {$id}: {$titulo}"
        );

        return back()->with('success', 'Comunicado eliminado correctamente del carrusel.');
    }

    /**
     * Alternar visibilidad de un comunicado (Activo / Oculto).
     */
    public function toggleActivoComunicado(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isDirector() && !$user->isSecretaria())) {
            abort(403, 'No autorizado.');
        }

        $comunicado = Comunicado::findOrFail($id);
        $comunicado->activo = !$comunicado->activo;
        $comunicado->save();

        BitacoraAcceso::registrar(
            $user->id,
            'MODIFICAR_COMUNICADO',
            "Cambió estado de visibilidad del comunicado ID {$id} a " . ($comunicado->activo ? 'ACTIVO' : 'OCULTO')
        );

        return back()->with('success', 'Visibilidad del comunicado actualizada.');
    }

    /**
     * Alternar comportamiento de redirección al hacer clic.
     */
    public function toggleRedirigirComunicado(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isDirector() && !$user->isSecretaria())) {
            abort(403, 'No autorizado.');
        }

        $comunicado = Comunicado::findOrFail($id);
        $comunicado->redirigir = !$comunicado->redirigir;
        $comunicado->save();

        BitacoraAcceso::registrar(
            $user->id,
            'MODIFICAR_COMUNICADO',
            "Cambió redirección del comunicado ID {$id} a " . ($comunicado->redirigir ? 'HABILITADA' : 'DESHABILITADA')
        );

        return back()->with('success', 'Configuración de redirección actualizada.');
    }

    /**
     * Visto Bueno Oficial y Filtro de CV (Director y Secretaría).
     */
    public function validarCvEstudiante(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isDirector() && !$user->isSecretaria())) {
            abort(403, 'Acceso denegado. Solo la Dirección y Secretaría de Carrera pueden auditar y validar CVs de estudiantes.');
        }

        $request->validate([
            'accion' => ['required', 'in:APROBAR,OBSERVAR'],
            'observaciones' => ['nullable', 'string', 'max:1000'],
            'cv_url' => ['required', 'string'],
        ]);

        $estudiante = Estudiante::with('user')->findOrFail($id);
        $aprobar = $request->accion === 'APROBAR';
        $cvUrl = $request->input('cv_url');
        $actualizado = Estudiante::whereKey($estudiante->id)->where('cv_url', $cvUrl)->update([
            'cv_estado' => $aprobar ? 'APROBADO' : 'OBSERVADO',
            'cv_observaciones' => $aprobar ? null : ($request->observaciones ?: 'El CV requiere correcciones de formato y datos académicos antes de ser aprobado.'),
            'cv_validado_por' => $user->id,
            'cv_validado_at' => now(),
        ]);

        if (!$actualizado) {
            return back()->withErrors(['cv_url' => 'El estudiante reemplazó su CV. Abre y revisa el nuevo PDF antes de continuar.']);
        }

        if ($aprobar) {
            // Actualizar postulaciones activas con el CV validado
            Postulacion::where('estudiante_id', $estudiante->id)
                ->where(function ($q) {
                    $q->whereNull('cv_adjunto_url')->orWhere('cv_adjunto_url', '');
                })
                ->update(['cv_adjunto_url' => $cvUrl]);

            BitacoraAcceso::registrar($user->id, 'APROBAR_CV', "Visto Bueno oficial otorgado al CV del estudiante #{$estudiante->id} ({$estudiante->user->name})");

            return back()->with('success', "¡Visto Bueno oficial otorgado! El CV de {$estudiante->user->name} fue aprobado y ahora está visible para las empresas empleadoras.");
        } else {
            BitacoraAcceso::registrar($user->id, 'OBSERVAR_CV', "CV del estudiante #{$estudiante->id} ({$estudiante->user->name}) observado: {$request->observaciones}");

            return back()->with('warning', "El CV de {$estudiante->user->name} fue marcado como OBSERVADO y se le solicitó correcciones antes de habilitar su postulación.");
        }
    }

    /**
     * Ver o descargar el CV PDF de una postulación (para la empresa reclutadora).
     */
    public function descargarCvPostulacion(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        $postulacion = Postulacion::with(['estudiante.user', 'estudiante.validador', 'oferta'])->findOrFail($id);
        $estudiante = $postulacion->estudiante;

        if (!$estudiante) {
            abort(404, 'Postulante no encontrado.');
        }

        // Permisos de acceso
        $esEmpresaOferta = $user && $user->isEmpresa() && $user->empresa && $postulacion->oferta?->empresa_id === $user->empresa->id;
        $esDuenio = $user && $user->isEstudiante() && $user->estudiante && $postulacion->estudiante_id === $user->estudiante->id;
        $esAutoridad = $user && ($user->isAdmin() || $user->isDirector() || $user->isSecretaria());

        if (!$esEmpresaOferta && !$esDuenio && !$esAutoridad) {
            abort(403, 'No tienes autorización para acceder a este currículum vitae.');
        }

        // Para la empresa, se exige el Visto Bueno Institucional
        if ($esEmpresaOferta && !$postulacion->enviadaAEmpresa()) {
            abort(404);
        }
        if ($esEmpresaOferta && !$postulacion->cvVisibleParaEmpresa()) {
            return back()->with('warning', 'El Currículum Vitae de este estudiante aún se encuentra en revisión institucional.');
        }

        if ($postulacion->tieneCvDePostulacion()) {
            $disk = \Illuminate\Support\Facades\Storage::disk('local');
            abort_unless($disk->exists($postulacion->cv_adjunto_url), 404);
            return $disk->response($postulacion->cv_adjunto_url, 'CV-postulacion.pdf', ['Content-Type' => 'application/pdf']);
        }

        // Si se pide explícitamente generar el PDF oficial FICCT
        if ($request->query('formato') === 'ficct_pdf') {
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.curriculum_vitae', compact('estudiante'));
            $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
            return $pdf->stream($nombreDescarga);
        }

        // 1. Obtener la URL o archivo real
        $cvTarget = $estudiante->cv_url;
        if ($postulacion->cv_adjunto_url && !str_contains($postulacion->cv_adjunto_url, '/dashboard') && !str_contains($postulacion->cv_adjunto_url, 'tab=')) {
            $cvTarget = $postulacion->cv_adjunto_url;
        }

        // Si es un archivo almacenado localmente en /storage/
        if ($cvTarget && str_starts_with($cvTarget, '/storage/')) {
            $relativePath = str_replace('/storage/', '', $cvTarget);
            if (\Illuminate\Support\Facades\Storage::disk('public')->exists($relativePath)) {
                $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
                return response()->file(\Illuminate\Support\Facades\Storage::disk('public')->path($relativePath), [
                    'Content-Type' => 'application/pdf',
                    'Content-Disposition' => 'inline; filename="' . $nombreDescarga . '"'
                ]);
            }
        }

        // Si es una URL externa válida (Google Drive, Dropbox, enlace web a PDF, etc.)
        if ($cvTarget && (str_starts_with($cvTarget, 'http://') || str_starts_with($cvTarget, 'https://'))) {
            if (!str_contains($cvTarget, '/dashboard') && !str_contains($cvTarget, 'tab=')) {
                return redirect()->away($cvTarget);
            }
        }

        // Si no tiene archivo físico en storage ni enlace externo válido, generar el PDF oficial FICCT al vuelo
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.curriculum_vitae', compact('estudiante'));
        $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
        return $pdf->stream($nombreDescarga);
    }

    /**
     * Ver o descargar el CV PDF directamente por estudiante ID (para perfil, estudiante y autoridades).
     */
    public function descargarCvEstudiante(Request $request, $id)
    {
        $user = $request->user() ?: \Illuminate\Support\Facades\Auth::user();
        $estudiante = Estudiante::with(['user', 'validador'])->findOrFail($id);

        $esDuenio = $user && $user->isEstudiante() && $user->estudiante && $user->estudiante->id === $estudiante->id;
        $esAutoridad = $user && ($user->isAdmin() || $user->isDirector() || $user->isSecretaria());
        $esEmpresa = $user && $user->isEmpresa();

        if (!$esDuenio && !$esAutoridad && !($esEmpresa && $estudiante->cv_estado === 'APROBADO')) {
            abort(403, 'Acceso denegado. El currículum vitae no es público y solo puede ser accedido por el estudiante, autoridades facultativas o empresas autorizadas.');
        }

        if ($request->query('formato') === 'ficct_pdf') {
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.curriculum_vitae', compact('estudiante'));
            $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
            return $pdf->stream($nombreDescarga);
        }

        if ($estudiante->cv_url && str_starts_with($estudiante->cv_url, '/storage/')) {
            $relativePath = str_replace('/storage/', '', $estudiante->cv_url);
            if (\Illuminate\Support\Facades\Storage::disk('public')->exists($relativePath)) {
                $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
                return response()->file(\Illuminate\Support\Facades\Storage::disk('public')->path($relativePath), [
                    'Content-Type' => 'application/pdf',
                    'Content-Disposition' => 'inline; filename="' . $nombreDescarga . '"'
                ]);
            }
        }

        if ($estudiante->cv_url && (str_starts_with($estudiante->cv_url, 'http://') || str_starts_with($estudiante->cv_url, 'https://'))) {
            if (!str_contains($estudiante->cv_url, '/dashboard') && !str_contains($estudiante->cv_url, 'tab=')) {
                return redirect()->away($estudiante->cv_url);
            }
        }

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.curriculum_vitae', compact('estudiante'));
        $nombreDescarga = 'CV_' . \Illuminate\Support\Str::slug($estudiante->user->name ?? 'Estudiante') . '.pdf';
        return $pdf->stream($nombreDescarga);
    }
}
