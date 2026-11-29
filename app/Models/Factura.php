<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Factura extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'facturas';

    protected $primaryKey = 'id_facturas';
    const UPDATED_AT = null;

    protected $fillable = [
        'pago_id',
        'empresa_id',
        'numero_factura',
        'nit_emisor',
        'razon_social_emisor',
        'nit_cliente',
        'razon_social_cliente',
        'concepto',
        'monto_total',
        'codigo_autorizacion',
    ];

    protected $casts = [
        'monto_total' => 'decimal:2',
    ];

    public function pago()
    {
        return $this->belongsTo(Pago::class, 'pago_id');
    }

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }
}
