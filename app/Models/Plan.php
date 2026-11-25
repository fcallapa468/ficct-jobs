<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    protected $table = 'planes';
    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'precio',
        'duracion_dias',
        'limite_ofertas',
        'requiere_moderacion',
        'es_gratuito',
        'descripcion',
        'estado',
    ];

    protected $casts = [
        'precio' => 'decimal:2',
        'requiere_moderacion' => 'boolean',
        'es_gratuito' => 'boolean',
    ];

    public function suscripciones()
    {
        return $this->hasMany(Suscripcion::class, 'plan_id');
    }
}
