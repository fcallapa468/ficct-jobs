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
            'name' => ['required', 'string', 'max:150'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:150',
                Rule::unique(User::class, 'email')->ignore($this->user()->id),
            ],
            'ci' => ['required', 'string', 'max:20', Rule::unique(User::class, 'ci')->ignore($this->user()->id)],
            'telefono' => ['required', 'string', 'max:25'],
            'foto_perfil' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'El nombre es obligatorio.',
            'email.required' => 'El correo electrónico es obligatorio.',
            'email.email' => 'Debe ingresar un correo electrónico válido.',
            'email.unique' => 'Este correo ya pertenece a otro usuario.',
            'ci.required' => 'El documento de identidad es obligatorio.',
            'ci.unique' => 'Este documento ya está registrado.',
            'telefono.required' => 'El teléfono de contacto es obligatorio.',
        ];
    }
}
