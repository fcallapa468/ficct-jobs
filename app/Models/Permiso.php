<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Permiso extends Model
{
    use HasFactory;

    protected $table = 'permisos';
    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'slug',
        'ruta',
        'icono',
        'orden',
        'modulo',
        'activo',
    ];

    public function roles()
    {
        return $this->belongsToMany(Rol::class, 'rol_permisos', 'permiso_id', 'rol_id');
    }
}
