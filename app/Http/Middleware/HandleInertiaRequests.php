<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Estudiante;
use App\Models\Mensaje;
use App\Models\Oferta;
use App\Models\Postulacion;
use App\Models\Seguimiento;
use Illuminate\Support\Carbon;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'rol_id' => $user->rol_id,
                    'rol_nombre' => $user->rol_nombre,
                    'name' => $user->name,
                    'email' => $user->email,
                    'ci' => $user->ci,
                    'telefono' => $user->telefono,
                    'foto_perfil' => $user->avatar_url,
                    'estado' => $user->estado,
                ] : null,
                'menu' => fn () => ($user && $user->rol)
                    ? $user->rol->permisos()->where('slug', '!=', 'comun.portal')->where('ruta', '!=', '/')->select('permisos.id_permisos', 'nombre', 'slug', 'ruta', 'icono', 'orden', 'modulo')->get()
                    : [],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
            'unread_messages_count' => fn () => $user 
                ? Mensaje::where('destinatario_id', $user->id)->where('leido', false)->count() 
                : 0,
            'notificaciones' => fn () => $user ? self::obtenerNotificaciones($user) : [],
            'visitas_pagina' => $request->attributes->get('visitas_pagina_actual', 1),
        ]);
    }

    /**
     * Obtener lista consolidada de recordatorios y alertas del usuario según su rol.
     */
    public static function obtenerNotificaciones($user): array
    {
        $notificaciones = [];

        try {
            // 1. DIRECTOR (1) Y SECRETARÍA (2)
            if ($user->rol_id === 1 || $user->rol_id === 2) {
                $solicitudes = Postulacion::with(['estudiante.user', 'oferta'])
                    ->where('estado', Postulacion::PENDIENTE_INSTITUCIONAL)
                    ->latest('created_at')->orderByDesc('id_postulaciones')->get();
                foreach ($solicitudes as $solicitud) {
                    $notificaciones[] = [
                        'id' => 'post_revision_'.$solicitud->id,
                        'tipo' => 'POSTULACION_PENDIENTE',
                        'fecha' => $solicitud->created_at?->timestamp,
                        'titulo' => 'Postulación pendiente de revisión',
                        'mensaje' => "{$solicitud->estudiante->user->name} solicitó postular a «{$solicitud->oferta->titulo}».",
                        'ruta' => route('estudiantes.perfil', ['id' => $solicitud->estudiante_id, 'desde' => 'vacantes']).'#revision-postulacion-'.$solicitud->id,
                        'icono' => '📋',
                        'urgente' => false,
                    ];
                }

                $ofertasPublicadas = Oferta::with('empresa:id_empresas,nombre_comercial')
                    ->where('estado', 'PUBLICADA')
                    ->whereHas('empresa', fn ($q) => $q->where('verificada', true))
                    ->latest('created_at')
                    ->orderByDesc('id_ofertas')
                    ->limit(5)
                    ->get(['id_ofertas', 'empresa_id', 'titulo', 'created_at']);

                foreach ($ofertasPublicadas as $oferta) {
                    $notificaciones[] = [
                        'id' => 'oferta_publicada_' . $oferta->id,
                        'tipo' => 'OFERTA_PUBLICADA',
                        'fecha' => $oferta->created_at?->timestamp,
                        'titulo' => 'Nueva vacante publicada',
                        'mensaje' => "{$oferta->empresa->nombre_comercial} publicó la vacante «{$oferta->titulo}».",
                        'ruta' => route('ofertas.show', $oferta->id),
                        'icono' => '💼',
                        'urgente' => false,
                    ];
                }

                $curriculumsPendientes = Estudiante::with('user:id_usuarios,name')
                    ->where('cv_estado', 'PENDIENTE')
                    ->whereNotNull('cv_url')
                    ->where('cv_url', '!=', '')
                    ->latest('updated_at')
                    ->get(['id_estudiantes', 'user_id', 'cv_url', 'updated_at']);

                foreach ($curriculumsPendientes as $estudiante) {
                    $notificaciones[] = [
                        'id' => 'cv_pend_' . $estudiante->id . '_' . hash('sha256', $estudiante->cv_url),
                        'tipo' => 'CV_PENDIENTE',
                        'fecha' => $estudiante->updated_at?->timestamp,
                        'titulo' => 'CV pendiente de revisión',
                        'mensaje' => "Revisa el currículum de {$estudiante->user?->name}.",
                        'ruta' => route('estudiantes.perfil', $estudiante->id) . '#revision-cv',
                        'icono' => '📄',
                        'urgente' => true,
                    ];
                }

                // Pasantías concluidas o vencidas que no tienen evaluación registrada
                $pasantiasSinEval = \App\Models\Postulacion::with(['estudiante.user', 'oferta.empresa'])
                    ->where('estado', 'CONTRATADO')
                    ->whereNotNull('fecha_fin_pasantia')
                    ->where('fecha_fin_pasantia', '<=', now()->addDays(15)->toDateString())
                    ->whereDoesntHave('evaluaciones', fn ($q) => $q->where('tipo_evaluacion', 'EMPRESA_A_PASANTE'))
                    ->orderBy('fecha_fin_pasantia', 'asc')
                    ->limit(4)
                    ->get();

                foreach ($pasantiasSinEval as $p) {
                    $fecha = $p->fecha_fin_pasantia ? \Carbon\Carbon::parse($p->fecha_fin_pasantia)->format('d/m/y') : '';
                    $notificaciones[] = [
                        'id' => 'pas_' . $p->id,
                        'tipo' => 'PASANTIA_VENCIDA',
                        'fecha' => $p->fecha_fin_pasantia->copy()->subDays(15)->timestamp,
                        'titulo' => 'Pasantía concluida sin informe',
                        'mensaje' => "La pasantía de {$p->estudiante?->user?->name} en {$p->oferta?->empresa?->nombre_comercial} finalizó ({$fecha}). Solicita la valoración a la empresa.",
                        'ruta' => route('dashboard', ['tab' => 'estudiantes', 'ru' => $p->estudiante?->ru]),
                        'icono' => '🎓',
                        'urgente' => true,
                    ];
                }

                // Solicitudes de Cita / Nuevos Registros de Empresas pendientes
                if (\Illuminate\Support\Facades\Schema::hasTable('citas_validacion')) {
                    $citasPendientes = \Illuminate\Support\Facades\DB::table('citas_validacion')
                        ->where('estado', 'PENDIENTE')
                        ->latest()
                        ->limit(5)
                        ->get();

                    foreach ($citasPendientes as $cita) {
                        $fecha = $cita->fecha_sugerida ? \Carbon\Carbon::parse($cita->fecha_sugerida)->format('d/m/y') : '';
                        $notificaciones[] = [
                            'id' => 'cita_' . $cita->id_citas_validacion,
                            'tipo' => 'SOLICITUD_CITA_EMPRESA',
                            'fecha' => $cita->created_at ? Carbon::parse($cita->created_at)->timestamp : null,
                            'titulo' => 'Nueva Solicitud de Empresa / Cita',
                            'mensaje' => "La empresa '{$cita->empresa_nombre}' solicita cita de validación ({$cita->modalidad} - {$fecha}). Rep: {$cita->representante}.",
                            'ruta' => route('dashboard', ['tab' => 'empresas', 'subtab' => 'pendientes']),
                            'icono' => '🏢',
                            'urgente' => true,
                        ];
                    }
                }

                // Empresas registradas pendientes de verificación oficial
                $empresasPendientes = \App\Models\Empresa::where('verificada', false)->latest()->limit(5)->get();
                foreach ($empresasPendientes as $emp) {
                    $notificaciones[] = [
                        'id' => 'emp_' . $emp->id,
                        'tipo' => 'EMPRESA_PENDIENTE',
                        'fecha' => $emp->created_at?->timestamp,
                        'titulo' => 'Nueva Solicitud de Empresa',
                        'mensaje' => "La empresa '{$emp->nombre_comercial}' solicita acreditación para publicar convocatorias.",
                        'ruta' => route('dashboard', ['tab' => 'empresas', 'subtab' => 'pendientes']),
                        'icono' => '🏢',
                        'urgente' => true,
                    ];
                }
            }

            // 2. EMPRESA (4)
            if ($user->rol_id === 4) {
                $empresa = $user->empresa;
                if ($empresa) {
                    $aprobaciones = Seguimiento::with(['postulacion.estudiante.user', 'postulacion.oferta'])
                        ->where('etapa', 'REVISION_CV')
                        ->where('observaciones', Postulacion::REGISTRO_APROBACION)
                        ->whereHas('postulacion', fn ($q) => $q->enviadas()
                            ->whereHas('oferta', fn ($oferta) => $oferta->where('empresa_id', $empresa->id)))
                        ->latest('created_at')->orderByDesc('id_seguimientos')->limit(10)->get();

                    foreach ($aprobaciones as $aprobacion) {
                        $postulacion = $aprobacion->postulacion;
                        $notificaciones[] = [
                            'id' => 'post_aprobada_empresa_'.$postulacion->id,
                            'tipo' => 'NUEVA_POSTULACION_EMPRESA',
                            'fecha' => $aprobacion->created_at?->timestamp,
                            'titulo' => 'Nueva postulación recibida',
                            'mensaje' => "{$postulacion->estudiante->user->name} postuló a «{$postulacion->oferta->titulo}».",
                            'ruta' => route('dashboard', ['tab' => 'candidatos']).'#candidato-'.$postulacion->id,
                            'icono' => '📋',
                            'urgente' => false,
                        ];
                    }

                    if (!$empresa->verificada) {
                        $notificaciones[] = [
                            'id' => 'emp_verif_pend',
                            'tipo' => 'AVISO',
                            'fecha' => $empresa->created_at?->timestamp,
                            'titulo' => 'Cuenta en Revisión Institucional',
                            'mensaje' => 'Tu registro corporativo está siendo revisado por la Dirección de Carrera para su acreditación.',
                            'ruta' => route('dashboard'),
                            'icono' => '⏳',
                            'urgente' => false,
                        ];
                    }

                    // Pasantes contratados que requieren evaluación
                    $pendientesEval = \App\Models\Postulacion::with(['estudiante.user', 'oferta'])
                        ->whereHas('oferta', fn ($q) => $q->where('empresa_id', $empresa->id))
                        ->where('estado', 'CONTRATADO')
                        ->whereNotNull('fecha_fin_pasantia')
                        ->where('fecha_fin_pasantia', '<=', now()->addDays(15)->toDateString())
                        ->whereDoesntHave('evaluaciones', fn ($q) => $q->where('tipo_evaluacion', 'EMPRESA_A_PASANTE'))
                        ->limit(4)
                        ->get();

                    foreach ($pendientesEval as $p) {
                        $fecha = $p->fecha_fin_pasantia ? \Carbon\Carbon::parse($p->fecha_fin_pasantia)->format('d/m/y') : '';
                        $notificaciones[] = [
                            'id' => 'eval_pas_' . $p->id,
                            'tipo' => 'EVALUACION_PENDIENTE',
                            'fecha' => $p->fecha_fin_pasantia->copy()->subDays(15)->timestamp,
                            'titulo' => 'Calificación de pasante pendiente',
                            'mensaje' => "El periodo de {$p->estudiante?->user?->name} en '{$p->oferta?->titulo}' venció ({$fecha}). Emite el informe para la Dirección.",
                            'ruta' => route('dashboard', ['tab' => 'candidatos']),
                            'icono' => '📝',
                            'urgente' => true,
                        ];
                    }
                }
            }

            // 3. ESTUDIANTE (3)
            if ($user->rol_id === 3) {
                $estudiante = $user->estudiante;
                if ($estudiante) {
                    $rechazadas = $estudiante->postulaciones()->with('oferta')
                        ->where('estado', Postulacion::RECHAZADA_INSTITUCIONAL)
                        ->latest('fecha_cierre_proceso')->limit(5)->get();
                    foreach ($rechazadas as $solicitud) {
                        $notificaciones[] = [
                            'id' => 'post_rechazo_institucional_'.$solicitud->id,
                            'tipo' => 'POSTULACION_RECHAZADA_INSTITUCIONAL',
                            'fecha' => $solicitud->fecha_cierre_proceso?->timestamp,
                            'titulo' => 'Postulación rechazada en revisión institucional',
                            'mensaje' => "Consulta el motivo de la decisión sobre tu solicitud para «{$solicitud->oferta->titulo}».",
                            'ruta' => route('dashboard', ['tab' => 'postulaciones']).'#postulacion-'.$solicitud->id,
                            'icono' => '📋',
                            'urgente' => false,
                        ];
                    }

                    if ($estudiante->cv_estado === 'OBSERVADO') {
                        $notificaciones[] = [
                            'id' => 'cv_obs_' . $estudiante->id . '_' . $estudiante->cv_validado_at,
                            'tipo' => 'CV_OBSERVADO',
                            'fecha' => $estudiante->cv_validado_at ? Carbon::parse($estudiante->cv_validado_at)->timestamp : null,
                            'titulo' => 'Tu CV tiene observaciones de Dirección',
                            'mensaje' => 'Revisa la observación en Mi Perfil y sube una versión corregida de tu CV.',
                            'ruta' => route('dashboard', ['tab' => 'perfil']),
                            'icono' => '⚠️',
                            'urgente' => true,
                        ];
                    } elseif ($estudiante->tieneCvAprobado()) {
                        $notificaciones[] = [
                            'id' => 'cv_apr_' . $estudiante->id . '_' . $estudiante->cv_validado_at,
                            'tipo' => 'CV_APROBADO',
                            'fecha' => $estudiante->cv_validado_at ? Carbon::parse($estudiante->cv_validado_at)->timestamp : null,
                            'titulo' => 'Tu CV fue aprobado',
                            'mensaje' => 'Ya puedes usar tu currículum aprobado para postular a las ofertas.',
                            'ruta' => route('dashboard', ['tab' => 'perfil']),
                            'icono' => '✅',
                            'urgente' => false,
                        ];
                    }

                    $pasantiaEval = \App\Models\Postulacion::with(['oferta.empresa'])
                        ->where('estudiante_id', $estudiante->id)
                        ->where('estado', 'CONTRATADO')
                        ->whereNotNull('fecha_fin_pasantia')
                        ->where('fecha_fin_pasantia', '<=', now()->addDays(15)->toDateString())
                        ->whereDoesntHave('evaluaciones', fn ($q) => $q->where('tipo_evaluacion', 'PASANTE_A_EMPRESA'))
                        ->limit(3)
                        ->get();

                    foreach ($pasantiaEval as $p) {
                        $notificaciones[] = [
                            'id' => 'eval_emp_' . $p->id,
                            'tipo' => 'EVALUACION_EMPRESA',
                            'fecha' => $p->fecha_fin_pasantia->copy()->subDays(15)->timestamp,
                            'titulo' => 'Cierre de pasantía laboral',
                            'mensaje' => "Tu periodo en {$p->oferta?->empresa?->nombre_comercial} ha finalizado. Califica tu experiencia para el Director.",
                            'ruta' => route('dashboard'),
                            'icono' => '🎓',
                            'urgente' => true,
                        ];
                    }

                    $cambiosEstado = \App\Models\Postulacion::with('oferta.empresa')
                        ->where('estudiante_id', $estudiante->id)
                        ->whereIn('estado', ['ENTREVISTA', 'CONTRATADO', 'PRESELECCIONADO', 'NO_SELECCIONADO'])
                        ->latest('updated_at')
                        ->limit(5)
                        ->get();

                    foreach ($cambiosEstado as $ce) {
                        $empresaNombre = $ce->oferta?->empresa?->nombre_comercial ?: 'La empresa';
                        $ofertaTitulo = $ce->oferta?->titulo ?: 'la vacante';

                        if ($ce->estado === 'NO_SELECCIONADO') {
                            $notificaciones[] = [
                                'id' => 'post_rej_' . $ce->id,
                                'tipo' => 'POSTULACION_RECHAZADA',
                                'fecha' => $ce->updated_at?->timestamp,
                                'titulo' => 'Proceso de selección finalizado',
                                'mensaje' => "{$empresaNombre} ha concluido la evaluación para '{$ofertaTitulo}'. Revisa el motivo y las sugerencias en tu panel.",
                                'ruta' => route('dashboard', ['tab' => 'postulaciones']),
                                'icono' => '📋',
                                'urgente' => false,
                            ];
                        } elseif ($ce->estado === 'CONTRATADO') {
                            $notificaciones[] = [
                                'id' => 'post_sel_' . $ce->id,
                                'tipo' => 'POSTULACION_CONTRATADA',
                                'fecha' => $ce->updated_at?->timestamp,
                                'titulo' => "¡Felicidades! Fuiste seleccionado en {$empresaNombre}",
                                'mensaje' => "Has sido contratado para '{$ofertaTitulo}'. ¡Mucho éxito en tu pasantía laboral!",
                                'ruta' => route('dashboard', ['tab' => 'postulaciones']),
                                'icono' => '🎉',
                                'urgente' => true,
                            ];
                        } else {
                            $notificaciones[] = [
                                'id' => 'post_av_' . $ce->id,
                                'tipo' => 'AVANCE_POSTULACION',
                                'fecha' => $ce->updated_at?->timestamp,
                                'titulo' => "Postulación en {$ce->estado}",
                                'mensaje' => "Tu candidatura para '{$ofertaTitulo}' con {$empresaNombre} avanzó a etapa {$ce->estado}.",
                                'ruta' => route('dashboard', ['tab' => 'postulaciones']),
                                'icono' => '🚀',
                                'urgente' => false,
                            ];
                        }
                    }
                }
            }
        } catch (\Throwable $e) {
            // Silencioso
        }

        return collect($notificaciones)->sortByDesc('fecha')->values()->all();
    }
}
