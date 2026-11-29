<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EstudianteHabilidad extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'estudiante_habilidades';

    protected $primaryKey = 'id_estudiante_habilidades';
    public $timestamps = false;

    protected $fillable = [
        'estudiante_id',
        'habilidad_id',
        'nivel',
        'anios_experiencia',
    ];

    public function estudiante()
    {
        return $this->belongsTo(Estudiante::class, 'estudiante_id');
    }

    public function habilidad()
    {
        return $this->belongsTo(Habilidad::class, 'habilidad_id');
    }
}
