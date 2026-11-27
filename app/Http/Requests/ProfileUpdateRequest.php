<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150', 'regex:/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:150',
                Rule::unique(User::class, 'email')->ignore($this->user()->id),
            ],
            'ci' => ['required', 'string', 'max:20', Rule::unique(User::class, 'ci')->ignore($this->user()->id)],
            'telefono' => ['required', 'string', 'max:25', 'regex:/^[0-9]{7,10}$/'],
            'foto_perfil' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
            // Campos extendidos para perfil de Estudiante
            'carrera' => ['nullable', 'string', 'max:150'],
            'semestre' => ['nullable', 'integer', 'min:1', 'max:12'],
            'ru' => ['nullable', 'string', 'max:30'],
            'perfil_profesional' => ['nullable', 'string', 'max:3000'],
            'formacion_academica' => ['nullable', 'string', 'max:3000'],
            'experiencia_laboral' => ['nullable', 'string', 'max:3000'],
            'cursos_certificaciones' => ['nullable', 'string', 'max:3000'],
            'subtitulo_profesion' => ['nullable', 'string', 'max:150'],
            'fecha_nacimiento' => ['nullable', 'date'],
            'expedicion_ci' => ['nullable', 'string', 'max:50'],
            'ciudad' => ['nullable', 'string', 'max:100'],
            'disponibilidad_reubicacion' => ['nullable'],
            'licencia_conducir' => ['nullable', 'string', 'max:50'],
            'pretension_salarial' => ['nullable', 'numeric'],
            'estado_civil' => ['nullable', 'string', 'max:50'],
            'vehiculo_propio' => ['nullable', 'string', 'max:50'],
            'estado_busqueda' => ['nullable', 'string', 'max:50'],
            'genero' => ['nullable', 'string', 'max:30'],
            'idiomas' => ['nullable', 'string', 'max:500'],
            'cv_pdf' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'El nombre completo es obligatorio.',
            'name.regex' => 'El nombre solo debe contener letras y espacios (sin números ni símbolos).',
            'email.required' => 'El correo electrónico es obligatorio.',
            'email.email' => 'Debe ingresar un formato de correo electrónico válido (ej. usuario@dominio.com).',
            'email.unique' => 'Este correo ya pertenece a otro usuario.',
            'ci.required' => 'El documento de identidad es obligatorio.',
            'ci.unique' => 'Este documento ya está registrado.',
            'telefono.required' => 'El número telefónico es obligatorio.',
            'telefono.regex' => 'El teléfono solo debe contener números (entre 7 y 10 dígitos numéricos).',
            'cv_pdf.mimes' => 'El archivo de Currículum Vitae debe estar en formato PDF.',
            'cv_pdf.max' => 'El archivo PDF no debe exceder los 10 megabytes.',
        ];
    }
}
