<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EvaluacionPasantia extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'evaluaciones_pasantia';

    protected $primaryKey = 'id_evaluaciones_pasantia';

    protected $fillable = [
        'postulacion_id',
        'estudiante_id',
        'empresa_id',
        'tipo_evaluacion', // EMPRESA_A_PASANTE o PASANTE_A_EMPRESA
        'calificacion_general', // 1 al 10
        'criterios', // array JSON
        'comentarios',
        'recomendaria',
        'evaluador_nombre',
        'evaluador_cargo',
        'fecha_evaluacion',
    ];

    protected $casts = [
        'calificacion_general' => 'integer',
        'criterios' => 'array',
        'recomendaria' => 'boolean',
        'fecha_evaluacion' => 'date',
    ];

    public function postulacion()
    {
        return $this->belongsTo(Postulacion::class, 'postulacion_id');
    }

    public function estudiante()
    {
        return $this->belongsTo(Estudiante::class, 'estudiante_id');
    }

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }
}
