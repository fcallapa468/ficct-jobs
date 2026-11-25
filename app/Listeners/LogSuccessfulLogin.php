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
        BitacoraAcceso::registrar(
            $event->user->id,
            'LOGIN_EXITOSO',
            'Inicio de sesión exitoso para: ' . ($event->user->email ?? $event->user->name)
        );
    }
}
