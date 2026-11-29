<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Entrevista extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'entrevistas';

    protected $primaryKey = 'id_entrevistas';
    const UPDATED_AT = null;

    protected $fillable = [
        'postulacion_id',
        'fecha_hora',
        'modalidad',
        'lugar_o_enlace',
        'entrevistador',
        'telefono_contacto',
        'mensaje_indicaciones',
        'estado',
    ];

    protected $casts = [
        'fecha_hora' => 'datetime',
    ];

    public function postulacion()
    {
        return $this->belongsTo(Postulacion::class, 'postulacion_id');
    }
}
