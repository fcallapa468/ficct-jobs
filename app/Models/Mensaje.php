<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mensaje extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'mensajes';

    protected $primaryKey = 'id_mensajes';

    protected $fillable = [
        'postulacion_id',
        'remitente_id',
        'destinatario_id',
        'mensaje',
        'meet_url',
        'leido',
    ];

    protected $casts = [
        'leido' => 'boolean',
    ];

    public function postulacion()
    {
        return $this->belongsTo(Postulacion::class, 'postulacion_id');
    }

    public function remitente()
    {
        return $this->belongsTo(User::class, 'remitente_id');
    }

    public function destinatario()
    {
        return $this->belongsTo(User::class, 'destinatario_id');
    }
}
