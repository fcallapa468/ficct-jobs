<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Estudiante extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'estudiantes';

    protected $primaryKey = 'id_estudiantes';

    protected $fillable = [
        'user_id',
        'ru',
        'carrera',
        'semestre',
        'cv_url',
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
        'cv_estado',
        'cv_observaciones',
        'cv_validado_por',
        'cv_validado_at',
    ];

    public function validador()
    {
        return $this->belongsTo(User::class, 'cv_validado_por');
    }

    public function isCvAprobado(): bool
    {
        return $this->cv_estado === 'APROBADO';
    }

    public function isCvPendiente(): bool
    {
        return $this->cv_estado === 'PENDIENTE';
    }

    public function tieneCvAprobado(): bool
    {
        return $this->cv_estado === 'APROBADO' && filled($this->cv_url);
    }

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
