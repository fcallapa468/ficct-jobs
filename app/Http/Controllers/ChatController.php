<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Mensaje;
use App\Models\Postulacion;
use App\Models\Entrevista;
use App\Models\Empresa;
use App\Models\User;
use App\Models\BitacoraAcceso;
use App\Models\Oferta;
use Illuminate\Support\Str;

class ChatController extends Controller
{
    /**
     * Bandeja de mensajes / conversaciones del usuario.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // 1. VISTA DE DIRECTOR O SECRETARÍA (Canal Institucional con Empresas)
        if ($user->isDirector() || $user->isSecretaria()) {
            $empresas = Empresa::with('user')->orderBy('nombre_comercial', 'asc')->get()->map(function ($empresa) use ($user) {
                $otroUserId = $empresa->user_id;

                $ultimoMensaje = Mensaje::where(function ($q) use ($user, $otroUserId) {
                    $q->where('remitente_id', $user->id)->where('destinatario_id', $otroUserId);
                })->orWhere(function ($q) use ($user, $otroUserId) {
                    $q->where('remitente_id', $otroUserId)->where('destinatario_id', $user->id);
                })
                ->latest()
                ->first();

                $noLeidos = Mensaje::where('remitente_id', $otroUserId)
                    ->where('destinatario_id', $user->id)
                    ->where('leido', false)
                    ->count();

                return [
                    'id' => $empresa->id,
                    'user_id' => $empresa->user_id,
                    'nombre_comercial' => $empresa->nombre_comercial,
                    'razon_social' => $empresa->razon_social,
                    'nit' => $empresa->nit,
                    'sector_industrial' => $empresa->sector_industrial,
                    'representante_legal' => $empresa->representante_legal,
                    'telefono_contacto' => $empresa->telefono_contacto,
                    'logo_url' => $empresa->logo_url,
                    'verificada' => $empresa->verificada,
                    'ultimo_mensaje' => $ultimoMensaje,
                    'no_leidos' => $noLeidos,
                ];
            });

            // Supervisión de postulaciones y entrevistas de estudiantes
            $postulacionesSupervisables = Postulacion::with(['estudiante.user', 'oferta.empresa', 'mensajes' => function ($q) {
                $q->latest()->limit(1);
            }])
            ->whereHas('mensajes')
            ->orderBy('updated_at', 'desc')
            ->limit(15)
            ->get();

            return Inertia::render('Chat/Index', [
                'conversaciones' => [],
                'empresas' => $empresas,
                'postulacionesSupervisables' => $postulacionesSupervisables,
                'rol' => 'DIRECTOR',
            ]);
        }

        // 2. VISTA DE EMPRESA (Canal con Director + Postulaciones con Candidatos)
        if ($user->isEmpresa()) {
            $empresa = $user->empresa;

            // Encontrar al Director de Carrera (rol_id = 1)
            $directorUser = User::where('rol_id', 1)->first();
            $canalDirector = null;
            if ($directorUser) {
                $ultimoMensajeDir = Mensaje::where(function ($q) use ($user, $directorUser) {
                    $q->where('remitente_id', $user->id)->where('destinatario_id', $directorUser->id);
                })->orWhere(function ($q) use ($user, $directorUser) {
                    $q->where('remitente_id', $directorUser->id)->where('destinatario_id', $user->id);
                })
                ->latest()
                ->first();

                $noLeidosDir = Mensaje::where('remitente_id', $directorUser->id)
                    ->where('destinatario_id', $user->id)
                    ->where('leido', false)
                    ->count();

                $canalDirector = [
                    'user_id' => $directorUser->id,
                    'nombre' => $directorUser->name,
                    'cargo' => 'Director de Carrera - FICCT',
                    'email' => $directorUser->email,
                    'foto_perfil' => $directorUser->avatar_url,
                    'ultimo_mensaje' => $ultimoMensajeDir,
                    'no_leidos' => $noLeidosDir,
                ];
            }

            $postulaciones = Postulacion::with(['estudiante.user', 'oferta', 'mensajes' => function ($q) {
                $q->latest()->limit(1);
            }])
            ->enviadas()
            ->whereHas('oferta', function ($q) use ($empresa) {
                $q->where('empresa_id', $empresa ? $empresa->id : 0);
            })
            ->get();

            // Historial de publicaciones de la empresa con todos sus postulantes y CVs
            $misOfertasConPostulantes = fn () => Oferta::with([
                'area',
                'postulaciones' => function ($q) {
                    $q->enviadas()->with([
                        'estudiante.user',
                        'entrevistas',
                        'mensajes' => fn ($m) => $m->latest()->limit(1),
                    ])->orderBy('id_postulaciones', 'desc');
                },
            ])
            ->where('empresa_id', $empresa ? $empresa->id : 0)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($oferta) {
                return [
                    'id' => $oferta->id,
                    'titulo' => $oferta->titulo,
                    'descripcion' => $oferta->descripcion,
                    'area' => $oferta->area?->nombre,
                    'modalidad' => $oferta->modalidad,
                    'salario' => $oferta->salario,
                    'ubicacion' => $oferta->ubicacion,
                    'estado' => $oferta->estado,
                    'duracion_meses' => $oferta->duracion_meses ?: 3,
                    'fecha_publicacion' => $oferta->fecha_publicacion,
                    'fecha_cierre' => $oferta->fecha_cierre,
                    'postulaciones_count' => $oferta->postulaciones->count(),
                    'postulaciones' => $oferta->postulaciones->map(function ($p) {
                        return [
                            'id' => $p->id,
                            'estudiante_id' => $p->estudiante_id,
                            'nombre' => $p->estudiante->user->name,
                            'email' => $p->estudiante->user->email,
                            'telefono' => $p->estudiante->user->telefono,
                            'foto_perfil' => $p->estudiante->user->avatar_url,
                            'registro_universitario' => $p->estudiante->ru,
                            'carrera' => $p->estudiante->carrera,
                            'semestre' => $p->estudiante->semestre,
                            'cv_url' => $p->cvVisibleParaEmpresa() ? route('dashboard.postulaciones.cv', $p->id) : null,
                            'cv_aprobado' => $p->cvVisibleParaEmpresa(),
                            'cv_estado' => $p->cvVisibleParaEmpresa() ? 'APROBADO' : ($p->estudiante->cv_estado ?: 'SIN_CV'),
                            'estado' => $p->estado,
                            'fecha_postulacion' => $p->fecha_postulacion,
                            'fecha_inicio_pasantia' => $p->fecha_inicio_pasantia,
                            'fecha_fin_pasantia' => $p->fecha_fin_pasantia,
                            'duracion_meses' => $p->duracion_meses,
                            'ultimo_mensaje' => $p->mensajes->first()?->mensaje,
                            'tiene_entrevista' => $p->entrevistas->isNotEmpty(),
                        ];
                    }),
                ];
            });

            $postulacionIds = $postulaciones->pluck('id');
            $mensajesPorPostulacion = fn () => Mensaje::whereIn('postulacion_id', $postulacionIds)
                ->with('remitente')
                ->orderBy('created_at', 'asc')
                ->orderBy('id_mensajes')
                ->get()
                ->groupBy('postulacion_id');

            $initialSelectedId = $request->query('c') ?: ($postulaciones->first()?->id);

            return Inertia::render('Chat/Index', [
                'conversaciones' => $postulaciones,
                'mensajesPorPostulacion' => $mensajesPorPostulacion,
                'initialSelectedId' => $initialSelectedId ? (int)$initialSelectedId : null,
                'misOfertas' => $misOfertasConPostulantes,
                'canalDirector' => $canalDirector,
                'rol' => 'EMPRESA',
            ]);
        }

        // 3. VISTA DE ESTUDIANTE (Postulaciones a Vacantes)
        $estudiante = $user->estudiante;
        $postulaciones = Postulacion::with(['oferta.empresa.user', 'mensajes' => function ($q) {
            $q->latest()->limit(1);
        }])
        ->enviadas()->where('estudiante_id', $estudiante ? $estudiante->id : 0)
        ->get();

        $postulacionIds = $postulaciones->pluck('id');
        $mensajesPorPostulacion = fn () => Mensaje::whereIn('postulacion_id', $postulacionIds)
            ->with('remitente')
            ->orderBy('created_at', 'asc')
            ->orderBy('id_mensajes')
            ->get()
            ->groupBy('postulacion_id');

        $initialSelectedId = $request->query('c') ?: ($postulaciones->first()?->id);

        return Inertia::render('Chat/Index', [
            'conversaciones' => $postulaciones,
            'mensajesPorPostulacion' => $mensajesPorPostulacion,
            'initialSelectedId' => $initialSelectedId ? (int)$initialSelectedId : null,
            'rol' => 'ESTUDIANTE',
        ]);
    }

    /**
     * Canal Directo Institucional (Director <-> Empresa).
     */
    public function showDirecto(Request $request, $userId)
    {
        $user = $request->user();
        $otroUser = User::with('empresa')->findOrFail($userId);

        // Seguridad: Solo Director/Secretaría con Empresa, o Empresa con Director/Secretaría
        $permitido = (
            ($user->isDirector() || $user->isSecretaria()) && $otroUser->isEmpresa()
        ) || (
            $user->isEmpresa() && ($otroUser->isDirector() || $otroUser->isSecretaria())
        );

        if (!$permitido && !$user->isDirector()) {
            abort(403, 'No tienes permiso para acceder a este canal de comunicación institucional.');
        }

        // Marcar mensajes como leídos
        Mensaje::where('remitente_id', $otroUser->id)
            ->where('destinatario_id', $user->id)
            ->where('leido', false)
            ->update(['leido' => true]);

        // Cargar historial de mensajes bidireccional
        $mensajes = Mensaje::where(function ($q) use ($user, $otroUser) {
            $q->where('remitente_id', $user->id)->where('destinatario_id', $otroUser->id);
        })->orWhere(function ($q) use ($user, $otroUser) {
            $q->where('remitente_id', $otroUser->id)->where('destinatario_id', $user->id);
        })
        ->with(['remitente'])
        ->orderBy('created_at', 'asc')
        ->get();

        return Inertia::render('Chat/Directo', [
            'otroUser' => [
                'id' => $otroUser->id,
                'name' => $otroUser->name,
                'email' => $otroUser->email,
                'telefono' => $otroUser->telefono,
                'rol_nombre' => $otroUser->rol_nombre,
                'avatar_url' => $otroUser->avatar_url,
                'empresa' => $otroUser->empresa ? [
                    'id' => $otroUser->empresa->id,
                    'nombre_comercial' => $otroUser->empresa->nombre_comercial,
                    'razon_social' => $otroUser->empresa->razon_social,
                    'nit' => $otroUser->empresa->nit,
                    'sector_industrial' => $otroUser->empresa->sector_industrial,
                    'representante_legal' => $otroUser->empresa->representante_legal,
                    'verificada' => $otroUser->empresa->verificada,
                    'logo_url' => $otroUser->empresa->logo_url,
                ] : null,
            ],
            'mensajes' => $mensajes,
        ]);
    }

    /**
     * Enviar mensaje en canal directo institucional.
     */
    public function storeDirecto(Request $request, $userId)
    {
        $user = $request->user();
        $otroUser = User::findOrFail($userId);

        $request->validate([
            'mensaje' => ['required', 'string', 'max:3000'],
            'meet_url' => ['nullable', 'url'],
        ]);

        Mensaje::create([
            'postulacion_id' => null,
            'remitente_id' => $user->id,
            'destinatario_id' => $otroUser->id,
            'mensaje' => $request->mensaje,
            'meet_url' => $request->meet_url,
            'leido' => false,
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'CHAT_INSTITUCIONAL',
            "Mensaje institucional enviado a {$otroUser->name} (#{$otroUser->id})"
        );

        return back()->with('success', 'Mensaje institucional enviado.');
    }

    /**
     * Generar enlace de Google Meet en canal directo institucional.
     */
    public function generarMeetDirecto(Request $request, $userId)
    {
        $user = $request->user();
        $otroUser = User::findOrFail($userId);

        $code = Str::lower(Str::random(3)) . '-' . Str::lower(Str::random(4)) . '-' . Str::lower(Str::random(3));
        $meetUrl = "https://meet.google.com/{$code}";

        Mensaje::create([
            'postulacion_id' => null,
            'remitente_id' => $user->id,
            'destinatario_id' => $otroUser->id,
            'mensaje' => "🏛️ REUNIÓN INSTITUCIONAL OFICIAL: Se ha convocado a una reunión por Google Meet para coordinar convenios y validación oficial.",
            'meet_url' => $meetUrl,
            'leido' => false,
        ]);

        BitacoraAcceso::registrar(
            $user->id,
            'MEET_INSTITUCIONAL',
            "Sala de Google Meet generada para reunión con {$otroUser->name}: {$meetUrl}"
        );

        return back()->with('success', 'Enlace de Google Meet generado y compartido en el chat.');
    }

    /**
     * Ver mensajes de una postulación específica.
     */
    public function show(Request $request, $postulacionId)
    {
        $user = $request->user();
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user', 'entrevistas'])->enviadas()->findOrFail($postulacionId);

        $isEstudiante = $user->id === $postulacion->estudiante->user_id;
        $isEmpresa = $user->id === $postulacion->oferta->empresa->user_id;
        $isSupervision = $user->isDirector() || $user->isSecretaria();

        if (!$isEstudiante && !$isEmpresa && !$isSupervision) {
            abort(403, 'No tienes autorización para acceder a esta conversación.');
        }

        // Redirigir a la vista integrada de dos columnas (Chat split-view)
        if (!$isSupervision) {
            return redirect()->route('chat.index', ['c' => $postulacionId]);
        }

        // Marcar como leídos los mensajes dirigidos a este usuario
        Mensaje::where('postulacion_id', $postulacion->id)
            ->where('destinatario_id', $user->id)
            ->where('leido', false)
            ->update(['leido' => true]);

        $estudianteUserId = $postulacion->estudiante->user_id;
        $empresaUserId = $postulacion->oferta->empresa->user_id;

        // Aislamiento estricto: Solo mensajes intercambiados entre el candidato y la empresa
        $mensajes = Mensaje::where('postulacion_id', $postulacion->id)
            ->where(function ($q) use ($estudianteUserId, $empresaUserId) {
                $q->where(function ($sub) use ($estudianteUserId, $empresaUserId) {
                    $sub->where('remitente_id', $estudianteUserId)->where('destinatario_id', $empresaUserId);
                })->orWhere(function ($sub) use ($estudianteUserId, $empresaUserId) {
                    $sub->where('remitente_id', $empresaUserId)->where('destinatario_id', $estudianteUserId);
                });
            })
            ->with(['remitente'])
            ->orderBy('created_at', 'asc')
            ->get();

        return Inertia::render('Chat/Show', [
            'postulacion' => $postulacion,
            'mensajes' => $mensajes,
            'isReadOnly' => $isSupervision,
        ]);
    }

    /**
     * Alternar bloqueo de respuestas en el chat para el postulante.
     */
    public function toggleBloqueo(Request $request, $postulacionId)
    {
        $user = $request->user();
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->enviadas()->findOrFail($postulacionId);

        $isEmpresa = $user->id === $postulacion->oferta->empresa->user_id;
        $isSupervision = $user->isDirector() || $user->isSecretaria();

        if (!$isEmpresa && !$isSupervision) {
            abort(403, 'Solo la empresa reclutadora o la Dirección pueden modificar los permisos de este chat.');
        }

        $nuevoEstado = !$postulacion->chat_bloqueado;
        $postulacion->update(['chat_bloqueado' => $nuevoEstado]);

        BitacoraAcceso::registrar(
            $user->id,
            $nuevoEstado ? 'CHAT_BLOQUEADO' : 'CHAT_DESBLOQUEADO',
            "Permisos de respuesta del postulante {$postulacion->estudiante->user->name} para la vacante '{$postulacion->oferta->titulo}': " . ($nuevoEstado ? 'BLOQUEADO' : 'HABILITADO')
        );

        return back()->with('success', $nuevoEstado ? 'Canal de respuestas cerrado para el postulante.' : 'Canal de respuestas habilitado para el postulante.');
    }

    /**
     * Enviar un mensaje de texto.
     */
    public function store(Request $request, $postulacionId)
    {
        $user = $request->user();
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->enviadas()->findOrFail($postulacionId);

        $isEstudiante = $user->id === $postulacion->estudiante->user_id;
        $isEmpresa = $user->id === $postulacion->oferta->empresa->user_id;

        // Aislamiento estricto: Solo el candidato y la empresa pueden chatear en este hilo
        if (!$isEstudiante && !$isEmpresa) {
            abort(403, 'Solo el postulante y la empresa reclutadora pueden enviar mensajes en este chat de postulación.');
        }

        // Reglas específicas de comunicación para el Estudiante
        if ($isEstudiante) {
            // 1. El estudiante no puede enviar mensajes hasta que la empresa interactúe con él
            $empresaUserId = $postulacion->oferta->empresa->user_id;
            $empresaInteractuo = Mensaje::where('postulacion_id', $postulacion->id)
                ->where('remitente_id', $empresaUserId)
                ->exists();

            if (!$empresaInteractuo) {
                return back()->withErrors([
                    'mensaje' => 'No puedes enviar mensajes hasta que la empresa inicie el contacto contigo.',
                ]);
            }

            // 2. La empresa puede quitarle el permiso de responder, o cuando el proceso concluye
            if ($postulacion->chat_bloqueado) {
                return back()->withErrors([
                    'mensaje' => 'La empresa ha finalizado la recepción de respuestas para esta postulación.',
                ]);
            }
        }

        $request->validate([
            'mensaje' => ['required', 'string', 'max:2000'],
            'meet_url' => ['nullable', 'url'],
        ]);

        // Determinar el destinatario
        $destinatarioId = $isEstudiante
            ? $postulacion->oferta->empresa->user_id
            : $postulacion->estudiante->user_id;

        $msg = Mensaje::create([
            'postulacion_id' => $postulacion->id,
            'remitente_id' => $user->id,
            'destinatario_id' => $destinatarioId,
            'mensaje' => $request->mensaje,
            'meet_url' => $request->meet_url,
            'leido' => false,
        ]);

        return back()->with('success', 'Mensaje enviado.');
    }

    /**
     * Generar enlace de Google Meet para coordinar entrevista.
     */
    public function generarMeet(Request $request, $postulacionId)
    {
        $user = $request->user();
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->enviadas()->findOrFail($postulacionId);

        $isEstudiante = $user->id === $postulacion->estudiante->user_id;
        $isEmpresa = $user->id === $postulacion->oferta->empresa->user_id;

        if ($isEstudiante) {
            abort(403, 'Los postulantes no tienen autorización para generar enlaces de Google Meet.');
        }

        if (!$isEmpresa && !$user->isDirector()) {
            abort(403, 'No tienes autorización para generar entrevistas en este chat.');
        }

        $code = Str::lower(Str::random(3)) . '-' . Str::lower(Str::random(4)) . '-' . Str::lower(Str::random(3));
        $meetUrl = "https://meet.google.com/{$code}";

        $destinatarioId = $isEstudiante
            ? $postulacion->oferta->empresa->user_id
            : $postulacion->estudiante->user_id;

        Mensaje::create([
            'postulacion_id' => $postulacion->id,
            'remitente_id' => $user->id,
            'destinatario_id' => $destinatarioId,
            'mensaje' => "📅 Se ha generado una sala de entrevista virtual por Google Meet.",
            'meet_url' => $meetUrl,
            'leido' => false,
        ]);

        return back()->with('success', 'Enlace de Google Meet generado y compartido en el chat.');
    }
}
