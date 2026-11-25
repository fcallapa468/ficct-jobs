<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Empresa extends Model
{
    use HasFactory;

    protected $table = 'empresas';

    protected $fillable = [
        'user_id',
        'nit',
        'razon_social',
        'nombre_comercial',
        'sector_industrial',
        'direccion',
        'sitio_web',
        'telefono_contacto',
        'representante_legal',
        'descripcion',
        'logo_url',
        'verificada',
    ];

    protected $casts = [
        'verificada' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function ofertas()
    {
        return $this->hasMany(Oferta::class, 'empresa_id');
    }

    public function suscripciones()
    {
        return $this->hasMany(Suscripcion::class, 'empresa_id');
    }

    public function pagos()
    {
        return $this->hasMany(Pago::class, 'empresa_id');
    }

    public function facturas()
    {
        return $this->hasMany(Factura::class, 'empresa_id');
    }

    public function reels()
    {
        return $this->hasMany(ReelOferta::class, 'empresa_id');
    }
}
