<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RequireStudentPasswordChange
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->version_sesion > 0 &&
            $request->session()->get('version_sesion') !== $user->version_sesion) {
            Auth::guard('web')->logoutCurrentDevice();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login', [], 303);
        }

        if ($user?->debe_cambiar_password && !$request->routeIs('password.temporary.*', 'logout')) {
            return redirect()->route('password.temporary.edit', [], 303);
        }

        return $next($request);
    }
}
