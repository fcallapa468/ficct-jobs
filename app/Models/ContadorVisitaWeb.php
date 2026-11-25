<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContadorVisitaWeb extends Model
{
    use HasFactory;

    protected $table = 'contador_visita_webs';
    public $timestamps = false;

    protected $fillable = [
        'pagina',
        'visitas',
        'ultima_visita',
    ];

    protected $casts = [
        'visitas' => 'integer',
        'ultima_visita' => 'datetime',
    ];
}
