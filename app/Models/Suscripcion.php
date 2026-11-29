<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Suscripcion extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'suscripciones';

    protected $primaryKey = 'id_suscripciones';
    public $timestamps = false;

    protected $fillable = [
        'empresa_id',
        'plan_id',
        'fecha_inicio',
        'fecha_fin',
        'ofertas_publicadas',
        'estado',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
    ];

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class, 'plan_id');
    }

    public function pagos()
    {
        return $this->hasMany(Pago::class, 'suscripcion_id');
    }
}
