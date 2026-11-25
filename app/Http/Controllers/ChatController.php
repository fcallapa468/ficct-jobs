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
            ->whereHas('oferta', function ($q) use ($empresa) {
                $q->where('empresa_id', $empresa ? $empresa->id : 0);
            })
            ->get();

            return Inertia::render('Chat/Index', [
                'conversaciones' => $postulaciones,
                'canalDirector' => $canalDirector,
                'rol' => 'EMPRESA',
            ]);
        }

        // 3. VISTA DE ESTUDIANTE (Postulaciones a Vacantes)
        $estudiante = $user->estudiante;
        $postulaciones = Postulacion::with(['oferta.empresa.user', 'mensajes' => function ($q) {
            $q->latest()->limit(1);
        }])
        ->where('estudiante_id', $estudiante ? $estudiante->id : 0)
        ->get();

        return Inertia::render('Chat/Index', [
            'conversaciones' => $postulaciones,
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
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user', 'entrevistas'])->findOrFail($postulacionId);

        // Marcar como leídos los mensajes dirigidos a este usuario
        Mensaje::where('postulacion_id', $postulacion->id)
            ->where('destinatario_id', $user->id)
            ->where('leido', false)
            ->update(['leido' => true]);

        $mensajes = Mensaje::where('postulacion_id', $postulacion->id)
            ->with(['remitente'])
            ->orderBy('created_at', 'asc')
            ->get();

        return Inertia::render('Chat/Show', [
            'postulacion' => $postulacion,
            'mensajes' => $mensajes,
        ]);
    }

    /**
     * Enviar un mensaje de texto.
     */
    public function store(Request $request, $postulacionId)
    {
        $user = $request->user();
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->findOrFail($postulacionId);

        $request->validate([
            'mensaje' => ['required', 'string', 'max:2000'],
            'meet_url' => ['nullable', 'url'],
        ]);

        // Determinar el destinatario
        $destinatarioId = ($user->id === $postulacion->estudiante->user_id)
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
        $postulacion = Postulacion::with(['estudiante.user', 'oferta.empresa.user'])->findOrFail($postulacionId);

        $code = Str::lower(Str::random(3)) . '-' . Str::lower(Str::random(4)) . '-' . Str::lower(Str::random(3));
        $meetUrl = "https://meet.google.com/{$code}";

        $destinatarioId = ($user->id === $postulacion->estudiante->user_id)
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
