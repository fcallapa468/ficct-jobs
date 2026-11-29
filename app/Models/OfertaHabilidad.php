<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OfertaHabilidad extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'oferta_habilidades';

    protected $primaryKey = 'id_oferta_habilidades';
    public $timestamps = false;

    protected $fillable = [
        'oferta_id',
        'habilidad_id',
        'es_obligatoria',
        'nivel_minimo',
    ];

    protected $casts = [
        'es_obligatoria' => 'boolean',
    ];

    public function oferta()
    {
        return $this->belongsTo(Oferta::class, 'oferta_id');
    }

    public function habilidad()
    {
        return $this->belongsTo(Habilidad::class, 'habilidad_id');
    }
}
