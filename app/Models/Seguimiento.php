<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Seguimiento extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'seguimientos';

    protected $primaryKey = 'id_seguimientos';
    const UPDATED_AT = null;

    protected $fillable = [
        'postulacion_id',
        'etapa',
        'evaluador',
        'observaciones',
    ];

    public function postulacion()
    {
        return $this->belongsTo(Postulacion::class, 'postulacion_id');
    }
}
