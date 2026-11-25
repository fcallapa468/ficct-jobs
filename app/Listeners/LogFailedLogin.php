<?php

namespace App\Listeners;

use App\Models\BitacoraAcceso;
use App\Models\User;
use Illuminate\Auth\Events\Failed;

class LogFailedLogin
{
    /**
     * Handle the event.
     */
    public function handle(Failed $event): void
    {
        $email = $event->credentials['email'] ?? $event->credentials['correo'] ?? 'Desconocido';
        $user = $event->user ?? User::where('email', $email)->first();

        BitacoraAcceso::registrar(
            $user?->id,
            'LOGIN_FALLIDO',
            'Intento de inicio de sesión fallido para: ' . $email
        );
    }
}
