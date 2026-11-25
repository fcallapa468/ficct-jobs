<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Estudiante;
use App\Models\BitacoraAcceso;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Exception;

class SocialLoginController extends Controller
{
    /**
     * Redirect the user to the provider authentication page.
     */
    public function redirect($provider)
    {
        return Socialite::driver($provider)->redirect();
    }

    /**
     * Obtain the user information from provider.
     */
    public function callback($provider)
    {
        try {
            $socialUser = Socialite::driver($provider)->user();
            
            // Buscar por google_id o por email
            $user = User::where('google_id', $socialUser->getId())
                        ->orWhere('email', $socialUser->getEmail())
                        ->first();

            if ($user) {
                if (!$user->google_id) {
                    $user->update([
                        'google_id' => $socialUser->getId(),
                        'foto_perfil' => $socialUser->getAvatar() ?? $user->foto_perfil,
                    ]);
                }
                Auth::login($user);
                BitacoraAcceso::registrar($user->id, 'LOGIN_GOOGLE', 'Inicio de sesión con cuenta de Google: ' . $user->email);
                return redirect()->intended(route('home'));
            } else {
                // Nuevo estudiante registrado con Google SSO
                $newUser = User::create([
                    'name' => $socialUser->getName() ?? 'Estudiante UAGRM',
                    'email' => $socialUser->getEmail(),
                    'google_id' => $socialUser->getId(),
                    'foto_perfil' => $socialUser->getAvatar() ?? 'https://ui-avatars.com/api/?name=' . urlencode($socialUser->getName() ?? 'Estudiante'),
                    'password' => bcrypt(strval(rand(10000000, 99999999))),
                    'ci' => strval(rand(1000000, 9999999)),
                    'telefono' => strval(rand(60000000, 79999999)),
                    'rol_id' => 3, // Estudiante
                    'estado' => 'ACTIVO',
                ]);

                Estudiante::create([
                    'user_id' => $newUser->id,
                    'ru' => 'RU-' . rand(100000, 999999),
                    'carrera' => 'Ingeniería en Sistemas',
                    'semestre' => 6,
                    'perfil_profesional' => 'Usuario registrado vía Google SSO.',
                ]);

                BitacoraAcceso::registrar($newUser->id, 'REGISTRO_GOOGLE', 'Registro automático de cuenta vía Google SSO');

                Auth::login($newUser);
                return redirect()->intended(route('home'))->with('success', '¡Bienvenido a Bolsa de Trabajos! Tu cuenta de Google fue vinculada con éxito.');
            }
        } catch (Exception $e) {
            return redirect()->route('login')->with('error', 'Error al autenticar con ' . ucfirst($provider) . ': ' . $e->getMessage());
        }
    }
}
