<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Estudiante;
use App\Models\BitacoraAcceso;
use App\Models\Rol;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Exception;

class SocialLoginController extends Controller
{
    /**
     * Determina la URL de callback adecuada (soporta tanto localhost como 127.0.0.1 y variables de entorno)
     */
    protected function resolveRedirectUrl(Request $request, $provider)
    {
        $configured = config("services.{$provider}.redirect");
        // Si hay una URL en .env que no sea localhost ni 127.0.0.1 (ej. producción en dominio real), usarla
        if ($configured && !str_contains($configured, 'localhost') && !str_contains($configured, '127.0.0.1')) {
            return $configured;
        }

        // En desarrollo local, usar el esquema y host de la solicitud actual para evitar discordancias
        return $request->getSchemeAndHttpHost() . '/auth/' . $provider . '/callback';
    }

    /**
     * Redirect the user to the provider authentication page.
     */
    public function redirect(Request $request, $provider)
    {
        abort_unless($provider === 'google', 404);
        $redirectUrl = $this->resolveRedirectUrl($request, $provider);
        return Socialite::driver($provider)
            ->redirectUrl($redirectUrl)
            ->redirect();
    }

    /**
     * Obtain the user information from provider.
     */
    public function callback(Request $request, $provider)
    {
        abort_unless($provider === 'google', 404);
        $redirectUrl = $this->resolveRedirectUrl($request, $provider);

        try {
            $socialUser = Socialite::driver($provider)
                ->redirectUrl($redirectUrl)
                ->user();

            if (!$socialUser->getId() || !$socialUser->getEmail() || ($socialUser->getRaw()['email_verified'] ?? false) !== true) {
                return redirect()->route('login')->with('error', 'Google debe verificar el correo para continuar.');
            }
            $user = User::where('google_id', $socialUser->getId())
                ->first() ?? User::where('email', $socialUser->getEmail())->first();

            if ($user) {
                if ($user->google_id && $user->google_id !== $socialUser->getId()) {
                    return redirect()->route('login')->with('error', 'El correo ya está vinculado a otra cuenta de Google.');
                }
                if (!$user->google_id) {
                    $user->update([
                        'google_id' => $socialUser->getId(),
                        'foto_perfil' => $socialUser->getAvatar() ?? $user->foto_perfil,
                    ]);
                }
                Auth::login($user, true);
                BitacoraAcceso::registrar($user->id, 'LOGIN_GOOGLE', 'Inicio de sesión con cuenta de Google: ' . $user->email);
                return redirect()->route('dashboard')->with('success', '¡Bienvenido de nuevo a FICCT-JOBS!');
            } else {
                // Nuevo estudiante registrado con Google SSO
                $newUser = User::create([
                    'name' => $socialUser->getName() ?? 'Estudiante FICCT',
                    'email' => $socialUser->getEmail(),
                    'google_id' => $socialUser->getId(),
                    'foto_perfil' => $socialUser->getAvatar() ?? 'https://ui-avatars.com/api/?name=' . urlencode($socialUser->getName() ?? 'Estudiante'),
                    'password' => bcrypt(strval(rand(10000000, 99999999))),
                    'ci' => strval(rand(1000000, 9999999)),
                    'telefono' => strval(rand(60000000, 79999999)),
                    'rol_id' => Rol::where('nombre', 'ESTUDIANTE')->firstOrFail()->getKey(),
                    'estado' => 'ACTIVO',
                ]);

                Estudiante::create([
                    'user_id' => $newUser->id,
                    'ru' => 'RU-' . rand(100000, 999999),
                    'carrera' => 'Ingeniería en Sistemas',
                    'semestre' => 6,
                    'perfil_profesional' => 'Estudiante FICCT registrado vía Google SSO.',
                ]);

                BitacoraAcceso::registrar($newUser->id, 'REGISTRO_GOOGLE', 'Registro automático de cuenta vía Google SSO');

                Auth::login($newUser, true);
                return redirect()->route('dashboard')->with('success', '¡Bienvenido a FICCT-JOBS! Tu cuenta institucional de Google fue vinculada con éxito.');
            }
        } catch (Exception $e) {
            return redirect()->route('login')->with('error', 'No se pudo iniciar sesión con Google. Intenta nuevamente.');
        }
    }
}
