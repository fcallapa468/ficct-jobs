<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;

class UserController extends Controller
{
    /**
     * Store a newly created resource in storage (Solo para Propietarios creando Vendedores).
     */
    public function storeVendor(Request $request)
    {
        // Verificar si el usuario logueado es PROPIETARIO (rol_id = 1)
        if ($request->user()->rol_id !== 1) {
            abort(403, 'No tienes permisos para realizar esta acción.');
        }

        $request->validate([
            'nombres' => 'required|string|max:255|regex:/^[\pL\s\-]+$/u',
            'apellidos' => 'required|string|max:255|regex:/^[\pL\s\-]+$/u',
            'correo' => 'required|string|lowercase|email|max:255|unique:usuarios,correo',
            'ci' => 'required|numeric|unique:usuarios,ci',
            'telefono' => 'required|numeric',
            'fecha_nacimiento' => 'required|date',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'rol_id' => 'nullable|integer|in:2,3',
        ], [
            'nombres.required' => 'Los nombres son obligatorios.',
            'nombres.regex' => 'Los nombres no pueden contener números ni caracteres especiales.',
            'apellidos.required' => 'Los apellidos son obligatorios.',
            'apellidos.regex' => 'Los apellidos no pueden contener números ni caracteres especiales.',
            'correo.required' => 'El correo electrónico es obligatorio.',
            'correo.unique' => 'Este correo ya está registrado.',
            'ci.required' => 'El CI es obligatorio.',
            'ci.numeric' => 'El CI solo puede contener números.',
            'ci.unique' => 'Este CI ya está registrado.',
            'telefono.required' => 'El teléfono de contacto es obligatorio.',
            'telefono.numeric' => 'El teléfono solo puede contener números.',
            'fecha_nacimiento.required' => 'La fecha de nacimiento es obligatoria.',
            'password.required' => 'La contraseña es obligatoria.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
        ]);

        User::create([
            'nombres' => $request->nombres,
            'apellidos' => $request->apellidos,
            'correo' => $request->correo,
            'ci' => $request->ci,
            'telefono' => $request->telefono,
            'fecha_nacimiento' => $request->fecha_nacimiento,
            'password_hash' => Hash::make($request->password),
            'rol_id' => $request->rol_id ?? 2,
        ]);

        // Limpiar caché de estadísticas
        \Illuminate\Support\Facades\Cache::forget('dashboard_stats');

        return redirect()->back()->with('success_user', '¡Vendedor registrado exitosamente!');
    }

    /**
     * Actualizar datos completos de un usuario
     */
    public function updateUser(Request $request, $id)
    {
        if ($request->user()->rol_id !== 1) {
            abort(403, 'No tienes permisos para realizar esta acción.');
        }

        $request->validate([
            'nombres' => 'required|string|max:255|regex:/^[\pL\s\-]+$/u',
            'apellidos' => 'required|string|max:255|regex:/^[\pL\s\-]+$/u',
            'correo' => 'required|string|email|max:255|unique:usuarios,correo,'.$id,
            'ci' => 'required|numeric|unique:usuarios,ci,'.$id,
            'telefono' => 'required|numeric',
            'fecha_nacimiento' => 'required|date',
            'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
        ], [
            'nombres.required' => 'Los nombres son obligatorios.',
            'nombres.regex' => 'Los nombres no pueden contener números ni caracteres especiales.',
            'apellidos.required' => 'Los apellidos son obligatorios.',
            'apellidos.regex' => 'Los apellidos no pueden contener números ni caracteres especiales.',
            'correo.required' => 'El correo electrónico es obligatorio.',
            'correo.unique' => 'Este correo ya está registrado.',
            'ci.required' => 'El CI es obligatorio para el personal.',
            'ci.numeric' => 'El CI solo puede contener números.',
            'ci.unique' => 'Este CI ya está registrado.',
            'telefono.required' => 'El teléfono de contacto es obligatorio.',
            'telefono.numeric' => 'El teléfono solo puede contener números.',
            'fecha_nacimiento.required' => 'La fecha de nacimiento es obligatoria.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
        ]);

        $usuario = User::findOrFail($id);
        $usuario->nombres = $request->nombres;
        $usuario->apellidos = $request->apellidos;
        $usuario->correo = $request->correo;
        $usuario->ci = $request->ci;
        $usuario->telefono = $request->telefono;
        $usuario->fecha_nacimiento = $request->fecha_nacimiento;

        if ($request->filled('password')) {
            $usuario->password_hash = Hash::make($request->password);
        }

        $usuario->save();

        return redirect()->back()->with('success_user', 'Usuario actualizado correctamente.');
    }

    /**
     * Actualiza rápidamente el estado activo de un usuario
     */
    public function quickUpdateUser(Request $request, $id)
    {
        if ($request->user()->rol_id !== 1) {
            abort(403, 'No tienes permisos para realizar esta acción.');
        }

        $request->validate([
            'activo' => 'required|boolean',
        ]);

        $usuario = User::findOrFail($id);
        
        // Evitar que el propietario se desactive a sí mismo
        if ($usuario->id === $request->user()->id && !$request->activo) {
            return redirect()->back()->withErrors(['error' => 'No puedes desactivar tu propia cuenta.']);
        }

        $usuario->activo = $request->activo;
        $usuario->save();

        return redirect()->back()->with('success_user', 'Estado del usuario actualizado.');
    }

    /**
     * Eliminar un usuario
     */
    public function destroyUser(Request $request, $id)
    {
        if ($request->user()->rol_id !== 1) {
            abort(403, 'No tienes permisos para realizar esta acción.');
        }

        $usuario = User::findOrFail($id);

        // Evitar que el propietario se elimine a sí mismo
        if ($usuario->id === $request->user()->id) {
            return redirect()->back()->withErrors(['error' => 'No puedes eliminar tu propia cuenta.']);
        }

        try {
            $usuario->delete();
            \Illuminate\Support\Facades\Cache::forget('dashboard_stats');
            return redirect()->back()->with('success_user', 'Usuario eliminado exitosamente.');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => 'No se pudo eliminar el usuario porque tiene registros asociados (ej. ventas).']);
        }
    }
}
