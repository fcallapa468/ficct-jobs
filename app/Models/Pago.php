<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pago extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'pagos';

    protected $primaryKey = 'id_pagos';
    const UPDATED_AT = null;

    protected $fillable = [
        'empresa_id',
        'suscripcion_id',
        'monto',
        'metodo_pago',
        'referencia_pago',
        'qr_base64',
        'estado',
    ];

    protected $casts = [
        'monto' => 'decimal:2',
    ];

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function suscripcion()
    {
        return $this->belongsTo(Suscripcion::class, 'suscripcion_id');
    }

    public function factura()
    {
        return $this->hasOne(Factura::class, 'pago_id');
    }
}
