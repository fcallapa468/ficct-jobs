<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Mensaje;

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
                    ? $user->rol->permisos()->select('permisos.id', 'nombre', 'slug', 'ruta', 'icono', 'orden', 'modulo')->get()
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
            'visitas_pagina' => $request->attributes->get('visitas_pagina_actual', 1),
        ]);
    }
}
