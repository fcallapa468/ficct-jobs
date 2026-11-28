<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Comunicado extends Model
{
    use HasFactory;

    protected $table = 'comunicados';

    protected $fillable = [
        'titulo',
        'descripcion',
        'imagen_url',
        'enlace_url',
        'categoria',
        'carrera',
        'activo',
        'redirigir',
        'orden',
    ];

    protected $casts = [
        'activo' => 'boolean',
        'redirigir' => 'boolean',
        'orden' => 'integer',
    ];
}
