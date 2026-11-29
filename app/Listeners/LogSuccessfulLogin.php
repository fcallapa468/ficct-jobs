<?php

namespace App\Listeners;

use App\Models\BitacoraAcceso;
use Illuminate\Auth\Events\Login;

class LogSuccessfulLogin
{
    /**
     * Handle the event.
     */
    public function handle(Login $event): void
    {
        if ($event->guard === 'web' && request()->hasSession()) {
            request()->session()->put('version_sesion', (int) $event->user->version_sesion);
        }

        BitacoraAcceso::registrar(
            $event->user->id,
            'LOGIN_EXITOSO',
            'Inicio de sesión exitoso para: ' . ($event->user->email ?? $event->user->name)
        );
    }
}
