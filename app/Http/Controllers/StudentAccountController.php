<?php

namespace App\Http\Controllers;

use App\Models\BitacoraAcceso;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class StudentAccountController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->isAdmin(), 403);

        $query = trim($request->validate(['q' => ['nullable', 'string', 'max:150']])['q'] ?? '');
        $term = '%'.mb_strtolower($query).'%';

        $accounts = $this->studentAccounts()
            ->with('estudiante:id_estudiantes,user_id,ru')
            ->when($query !== '', fn (Builder $users) => $users->where(fn (Builder $search) => $search
                ->whereRaw('LOWER(name) LIKE ?', [$term])
                ->orWhereRaw('LOWER(email) LIKE ?', [$term])
                ->orWhereHas('estudiante', fn (Builder $student) => $student->whereRaw('LOWER(ru) LIKE ?', [$term]))))
            ->orderBy('name')->orderBy('id_usuarios')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->getKey(),
                'name' => $user->name,
                'email' => $user->email,
                'ru' => $user->estudiante->ru,
                'estado' => $user->estado,
                'debe_cambiar_password' => $user->debe_cambiar_password,
            ]);

        return Inertia::render('Dashboard/StudentAccounts', ['accounts' => $accounts, 'query' => $query]);
    }

    public function resetPassword(Request $request, int $id): RedirectResponse
    {
        abort_unless($request->user()->isAdmin(), 403);
        $validated = $request->validate([
            'password' => ['required', 'string', Password::defaults(), 'regex:/\A[\s\S]{8,72}\z/'],
        ]);

        DB::transaction(function () use ($request, $id, $validated) {
            $student = $this->studentAccounts()->lockForUpdate()->findOrFail($id);
            $student->password = Hash::make($validated['password']);
            $student->debe_cambiar_password = true;
            $student->version_sesion++;
            $student->setRememberToken(null);
            $student->save();

            BitacoraAcceso::registrar(
                $request->user()->getKey(),
                'RESTABLECER_PASSWORD_ESTUDIANTE',
                "Restablecimiento de contraseña de la cuenta estudiantil #{$student->getKey()}."
            );
        });

        return back()->with('success', 'Contraseña temporal asignada. Se cerraron las sesiones anteriores del estudiante.');
    }

    private function studentAccounts(): Builder
    {
        return User::whereHas('rol', fn (Builder $role) => $role->where('nombre', 'ESTUDIANTE'))
            ->whereHas('estudiante');
    }
}
