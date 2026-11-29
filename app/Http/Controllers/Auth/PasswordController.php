<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    public function editTemporary(Request $request): Response|RedirectResponse
    {
        return $request->user()->debe_cambiar_password
            ? Inertia::render('Auth/ChangeTemporaryPassword')
            : redirect()->route('dashboard');
    }

    public function updateTemporary(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string', 'regex:/\A[\s\S]{8,72}\z/'],
            'password' => ['required', 'string', Password::defaults(), 'regex:/\A[\s\S]{8,72}\z/', 'confirmed', 'different:current_password'],
        ]);

        $version = DB::transaction(function () use ($request, $validated) {
            $user = User::lockForUpdate()->findOrFail($request->user()->getKey());
            abort_unless($user->debe_cambiar_password &&
                $user->version_sesion === $request->session()->get('version_sesion'), 403);

            if (! Hash::check($validated['current_password'], $user->getAuthPassword())) {
                throw ValidationException::withMessages(['current_password' => 'La contraseña temporal no es correcta.']);
            }

            $user->password = Hash::make($validated['password']);
            $user->debe_cambiar_password = false;
            $user->version_sesion++;
            $user->setRememberToken(null);
            $user->save();

            return $user->version_sesion;
        });

        $request->session()->put('version_sesion', $version);
        $request->session()->regenerate(true);

        return redirect()->route('dashboard')->with('success', 'Tu contraseña se actualizó.');
    }

    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back();
    }
}
