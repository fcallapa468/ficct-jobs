<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Habilidad extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'habilidades';

    protected $primaryKey = 'id_habilidades';
    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'categoria',
    ];

    public function estudiantes()
    {
        return $this->belongsToMany(Estudiante::class, 'estudiante_habilidades', 'habilidad_id', 'estudiante_id')
                    ->withPivot('nivel', 'anios_experiencia');
    }

    public function ofertas()
    {
        return $this->belongsToMany(Oferta::class, 'oferta_habilidades', 'habilidad_id', 'oferta_id')
                    ->withPivot('es_obligatoria', 'nivel_minimo');
    }
}
