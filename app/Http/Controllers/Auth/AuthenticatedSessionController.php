<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\BitacoraAcceso;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        if (!session()->has('url.intended')) {
            $previousUrl = url()->previous();
            $publicUrls = [
                route('login'),
                route('register'),
                route('home'),
                url('/'),
                url('/empresas'),
                url('/empresas-portal'),
            ];
            if ($previousUrl && !in_array($previousUrl, $publicUrls) && !str_contains($previousUrl, '/empresas')) {
                session(['url.intended' => $previousUrl]);
            }
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = $request->user();

        // Si la sesión guardó una URL de bienvenida pública, descartarla
        $intended = session('url.intended');
        if ($intended && (str_contains($intended, '/empresas') || str_contains($intended, '/home') || $intended === url('/'))) {
            session()->forget('url.intended');
        }

        // Empresas, Directores y Secretarias SIEMPRE van directo a su Dashboard
        if ($user->rol_id === 4 || $user->rol_nombre === 'EMPRESA' || $user->rol?->nombre === 'EMPRESA') {
            return redirect()->route('dashboard')->with('success', '¡Bienvenido a tu Panel de Gestión Empresarial!');
        }

        if ($user->rol_id === 1 || $user->rol_nombre === 'DIRECTOR' || $user->rol?->nombre === 'DIRECTOR') {
            return redirect()->route('dashboard')->with('success', '¡Bienvenido al Panel de Dirección!');
        }

        if ($user->rol_id === 2 || $user->rol_nombre === 'SECRETARIA' || $user->rol?->nombre === 'SECRETARIA') {
            return redirect()->route('dashboard')->with('success', '¡Bienvenido al Panel de Secretaría!');
        }

        // Estudiantes van a la vacante intencionada o directamente a la bolsa de empleos con filtros
        return redirect()->intended(route('ofertas', absolute: false))->with('success', '¡Bienvenido de vuelta, ' . $user->name . '!');
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        if ($user = $request->user()) {
            BitacoraAcceso::registrar($user->id, 'LOGOUT', 'Cierre de sesión voluntario');
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/')->with('info', 'Has cerrado sesión con éxito.');
    }
}
