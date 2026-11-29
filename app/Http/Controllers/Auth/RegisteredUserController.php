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
        $esEmpresa = $request->tipo_cuenta === 'empresa';

        $request->validate([
            'tipo_cuenta' => ['required', 'in:estudiante,empresa'],
            'name' => ['required', 'string', 'max:150', $esEmpresa
                ? "regex:/\A(?=.*[\p{L}0-9])[\p{L}\p{M}0-9 .,&'’()\-]+\z/u"
                : 'regex:/\A(?=.*\p{L})[\p{L}\p{M} ]+\z/u'],
            'email' => ['required', 'string', 'lowercase', 'email', 'regex:/\A[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+\z/', 'max:150', 'unique:usuarios,email'],
            'ci' => [$esEmpresa ? 'nullable' : 'required', 'string', 'max:20', 'regex:/\A[0-9]+\z/', 'unique:usuarios,ci'],
            'telefono' => ['required', 'string', 'regex:/^[0-9]{7,10}$/'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            // Campos opcionales según el tipo
            'ru' => ['nullable', 'string', 'max:30'],
            'carrera' => [$esEmpresa ? 'nullable' : 'required', 'in:Ingeniería en Sistemas,Ingeniería en Redes y Telecomunicaciones,Ingeniería Informática,Ingeniería Robótica'],
            'nit' => [$esEmpresa ? 'required' : 'nullable', 'string', 'max:30', 'regex:/\A[0-9]+\z/', 'unique:empresas,nit'],
            'razon_social' => ['nullable', 'string', 'max:150', "regex:/\A(?=.*[\p{L}0-9])[\p{L}\p{M}0-9 .,&'’()\-]+\z/u"],
        ], [
            'name.required' => 'El nombre completo o de la organización es obligatorio.',
            'name.regex' => $esEmpresa ? 'Ingresa un nombre de empresa válido.' : 'El nombre solo debe contener letras y espacios.',
            'email.required' => 'El correo electrónico es obligatorio.',
            'email.email' => 'Debe ingresar un formato de correo electrónico válido (ej. usuario@dominio.com).',
            'email.regex' => 'El correo debe tener un dominio con punto (ej. usuario@dominio.com).',
            'email.unique' => 'Este correo electrónico ya se encuentra registrado en el sistema.',
            'ci.required' => 'El documento de identidad o representante es obligatorio.',
            'ci.unique' => 'Este número de documento ya está registrado.',
            'ci.regex' => 'La cédula de identidad debe contener solo números.',
            'telefono.required' => 'El número de teléfono es obligatorio.',
            'telefono.regex' => 'El número de teléfono solo debe contener números (entre 7 y 10 dígitos).',
            'nit.required' => 'El NIT de la empresa es obligatorio.',
            'nit.regex' => 'El NIT debe contener solo números.',
            'nit.unique' => 'Este NIT ya está registrado.',
            'razon_social.regex' => 'Ingresa una razón social válida.',
            'carrera.in' => 'Selecciona una de las cuatro carreras de la FICCT.',
            'password.required' => 'La contraseña es obligatoria.',
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
        ]);

        $rolId = $esEmpresa ? 4 : 3;

        $ciValue = $esEmpresa
            ? ($request->ci ?: ('NIT-' . substr(preg_replace('/[^0-9]/', '', $request->nit ?? (string) rand(1000000, 9999999)), 0, 15)))
            : $request->ci;

        $user = User::create([
            'rol_id' => $rolId,
            'ci' => $ciValue,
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
                'direccion' => 'Santa Cruz de la Sierra, Bolivia',
                'sitio_web' => 'https://ficct.uagrm.bo',
                'descripcion' => 'Empresa empleadora registrada en la Bolsa de Trabajos FICCT.',
                'representante_legal' => $request->name,
                'telefono_contacto' => $request->telefono,
                'verificada' => false,
            ]);
        }

        BitacoraAcceso::registrar($user->id, 'REGISTRO_USUARIO', 'Nuevo usuario registrado como ' . ($rolId === 4 ? 'EMPRESA' : 'ESTUDIANTE'));

        event(new Registered($user));

        Auth::login($user);

        $destino = route('dashboard');
        return redirect($destino)->with('success', '¡Cuenta creada con éxito! Bienvenido a tu espacio de gestión.');
    }
}
