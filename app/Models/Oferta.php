<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Oferta extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'ofertas';

    protected $primaryKey = 'id_ofertas';

    protected $fillable = [
        'empresa_id',
        'area_id',
        'titulo',
        'descripcion',
        'modalidad',
        'tipo_contrato',
        'ubicacion',
        'salario',
        'vacantes',
        'fecha_publicacion',
        'fecha_cierre',
        'duracion_meses',
        'fecha_inicio_estimada',
        'video_url',
        'carrera_destinada',
        'estado',
    ];

    protected $casts = [
        'salario' => 'decimal:2',
        'duracion_meses' => 'integer',
        'fecha_publicacion' => 'date',
        'fecha_cierre' => 'date',
        'fecha_inicio_estimada' => 'date',
    ];

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function area()
    {
        return $this->belongsTo(AreaLaboral::class, 'area_id');
    }

    public function habilidades()
    {
        return $this->belongsToMany(Habilidad::class, 'oferta_habilidades', 'oferta_id', 'habilidad_id')
                    ->withPivot('es_obligatoria', 'nivel_minimo');
    }

    public function ofertaHabilidades()
    {
        return $this->hasMany(OfertaHabilidad::class, 'oferta_id');
    }

    public function favoritos()
    {
        return $this->hasMany(Favorito::class, 'oferta_id');
    }

    public function postulaciones()
    {
        return $this->hasMany(Postulacion::class, 'oferta_id');
    }

    public function reels()
    {
        return $this->hasMany(ReelOferta::class, 'oferta_id');
    }
}
