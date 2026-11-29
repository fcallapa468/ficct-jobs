<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Moderacion extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'moderaciones';

    protected $primaryKey = 'id_moderaciones';
    const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'tipo_entidad',
        'entidad_id',
        'accion',
        'motivo',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
