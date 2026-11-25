<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AreaLaboral extends Model
{
    use HasFactory;

    protected $table = 'areas_laborales';
    public $timestamps = false;

    protected $fillable = [
        'nombre',
        'descripcion',
        'icono',
    ];

    public function ofertas()
    {
        return $this->hasMany(Oferta::class, 'area_id');
    }
}
