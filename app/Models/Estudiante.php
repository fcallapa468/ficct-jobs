<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Estudiante extends Model
{
    use HasFactory;

    protected $table = 'estudiantes';

    protected $fillable = [
        'user_id',
        'ru',
        'carrera',
        'semestre',
        'cv_url',
        'perfil_profesional',
        'formacion_academica',
        'experiencia_laboral',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function habilidades()
    {
        return $this->belongsToMany(Habilidad::class, 'estudiante_habilidades', 'estudiante_id', 'habilidad_id')
                    ->withPivot('nivel', 'anios_experiencia');
    }

    public function estudianteHabilidades()
    {
        return $this->hasMany(EstudianteHabilidad::class, 'estudiante_id');
    }

    public function postulaciones()
    {
        return $this->hasMany(Postulacion::class, 'estudiante_id');
    }
}
