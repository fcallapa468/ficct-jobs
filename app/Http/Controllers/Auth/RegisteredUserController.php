<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Estudiante;
use App\Models\Empresa;
use App\Models\BitacoraAcceso;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'tipo_cuenta' => ['required', 'in:estudiante,empresa'],
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:150', 'unique:users,email'],
            'ci' => ['required', 'string', 'max:20', 'unique:users,ci'],
            'telefono' => ['required', 'string', 'max:25'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            // Campos opcionales según el tipo
            'ru' => ['nullable', 'string', 'max:30'],
            'carrera' => ['nullable', 'string', 'max:100'],
            'nit' => ['nullable', 'string', 'max:30'],
            'razon_social' => ['nullable', 'string', 'max:150'],
        ], [
            'name.required' => 'El nombre completo o de la organización es obligatorio.',
            'email.required' => 'El correo electrónico es obligatorio.',
            'email.email' => 'Debe ingresar un correo electrónico válido.',
            'email.unique' => 'Este correo electrónico ya se encuentra registrado en el sistema.',
            'ci.required' => 'El documento de identidad o representante es obligatorio.',
            'ci.unique' => 'Este número de documento ya está registrado.',
            'telefono.required' => 'El número de teléfono es obligatorio.',
            'password.required' => 'La contraseña es obligatoria.',
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
        ]);

        $rolId = $request->tipo_cuenta === 'empresa' ? 4 : 3;

        $user = User::create([
            'rol_id' => $rolId,
            'ci' => $request->ci,
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'telefono' => $request->telefono,
            'foto_perfil' => 'https://ui-avatars.com/api/?name=' . urlencode($request->name) . '&background=' . ($rolId === 4 ? '00377B' : 'E65100') . '&color=fff',
            'estado' => 'ACTIVO',
        ]);

        if ($rolId === 3) {
            // Perfil Estudiante
            Estudiante::create([
                'user_id' => $user->id,
                'ru' => $request->ru ?? ('RU-' . rand(100000, 999999)),
                'carrera' => $request->carrera ?? 'Ingeniería en Sistemas',
                'semestre' => 6,
                'perfil_profesional' => 'Postulante registrado en la plataforma Bolsa de Trabajos.',
            ]);
        } else {
            // Perfil Empresa
            Empresa::create([
                'user_id' => $user->id,
                'nit' => $request->nit ?? ('NIT-' . rand(10000000, 99999999)),
                'razon_social' => $request->razon_social ?? $request->name,
                'nombre_comercial' => $request->name,
                'sector_industrial' => 'Tecnología e Información',
                'representante_legal' => $request->name,
                'telefono_contacto' => $request->telefono,
                'verificada' => false,
            ]);
        }

        BitacoraAcceso::registrar($user->id, 'REGISTRO_USUARIO', 'Nuevo usuario registrado como ' . ($rolId === 4 ? 'EMPRESA' : 'ESTUDIANTE'));

        event(new Registered($user));

        Auth::login($user);

        $destino = $rolId === 4 ? route('dashboard') : route('home');
        return redirect($destino)->with('success', '¡Cuenta creada con éxito! Bienvenido a tu espacio de gestión.');
    }
}
