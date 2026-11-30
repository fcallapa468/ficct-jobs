<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\Postulacion;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request)
    {
        $user = $request->user();
        if ($user && ($user->rol_id === 3 || $user->rol_id === 4)) {
            return redirect()->route('dashboard', ['tab' => 'perfil']);
        }
        return redirect()->route('dashboard');
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validatedData = $request->validated();

        if (array_key_exists('foto_perfil', $validatedData)) {
            unset($validatedData['foto_perfil']);
        }
        if (array_key_exists('cv_pdf', $validatedData)) {
            unset($validatedData['cv_pdf']);
        }

        // Separar campos de estudiante
        $estudianteFields = [
            'carrera',
            'semestre',
            'ru',
            'perfil_profesional',
            'formacion_academica',
            'experiencia_laboral',
            'cursos_certificaciones',
            'subtitulo_profesion',
            'fecha_nacimiento',
            'expedicion_ci',
            'ciudad',
            'disponibilidad_reubicacion',
            'licencia_conducir',
            'pretension_salarial',
            'estado_civil',
            'vehiculo_propio',
            'estado_busqueda',
            'genero',
            'idiomas',
        ];
        $estudianteData = [];
        foreach ($estudianteFields as $f) {
            if (array_key_exists($f, $validatedData)) {
                $estudianteData[$f] = $validatedData[$f];
                unset($validatedData[$f]);
            }
        }
        if (array_key_exists('disponibilidad_reubicacion', $estudianteData)) {
            $estudianteData['disponibilidad_reubicacion'] = filter_var($estudianteData['disponibilidad_reubicacion'], FILTER_VALIDATE_BOOLEAN);
        }

        $user->fill($validatedData);

        if ($request->hasFile('foto_perfil')) {
            if ($user->foto_perfil && !str_starts_with($user->foto_perfil, 'http')) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $user->foto_perfil));
            }
            $file = $request->file('foto_perfil');
            $filename = 'user_' . $user->id . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('profile-photos', $filename, 'public');
            $user->foto_perfil = '/storage/' . $path;

            if ($user->empresa) {
                $user->empresa->update(['logo_url' => $user->foto_perfil]);
            }
        }

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        // Actualizar información y CV del estudiante
        $cvPath = null;
        if ($user->estudiante) {
            $estudiante = $user->estudiante;
            $cvAnterior = $estudiante->cv_url;
            if ($request->hasFile('cv_pdf')) {
                $cvPath = $request->file('cv_pdf')->store('cvs', 'public');
                if (!$cvPath) {
                    throw ValidationException::withMessages(['cv_pdf' => 'No se pudo guardar el CV. Vuelve a intentarlo.']);
                }
                $estudianteData['cv_url'] = '/storage/' . $cvPath;
                $estudianteData['cv_estado'] = 'PENDIENTE'; // Entra a revisión obligatoria de Dirección/Secretaría
                $estudianteData['cv_observaciones'] = null;
                $estudianteData['cv_validado_por'] = null;
                $estudianteData['cv_validado_at'] = null;
            } elseif (empty($estudiante->cv_url) && empty($estudianteData['cv_url'])) {
                $estudianteData['cv_estado'] = 'SIN_CV';
            }

            if (!empty($estudianteData)) {
                try {
                    $estudiante->update($estudianteData);
                } catch (\Throwable $exception) {
                    if ($cvPath) {
                        Storage::disk('public')->delete($cvPath);
                    }
                    throw $exception;
                }
            }

            if ($cvPath && str_starts_with($cvAnterior ?? '', '/storage/cvs/')
                && !Postulacion::where('cv_adjunto_url', $cvAnterior)->exists()) {
                Storage::disk('public')->delete(substr($cvAnterior, strlen('/storage/')));
            }
        }

        return back()->with('success', $cvPath
            ? 'Tu nuevo CV quedó pendiente de revisión por Dirección y Secretaría.'
            : 'Perfil y credenciales actualizados exitosamente.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        \Illuminate\Support\Facades\Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
