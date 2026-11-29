<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Empresa extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'empresas';

    protected $primaryKey = 'id_empresas';

    protected $fillable = [
        'user_id',
        'nit',
        'razon_social',
        'nombre_comercial',
        'sector_industrial',
        'tipo_sector',
        'direccion',
        'pais',
        'ubicacion',
        'sitio_web',
        'telefono_contacto',
        'representante_legal',
        'descripcion',
        'logo_url',
        'banner_url',
        'color_marca',
        'color_cabecera_fondo',
        'color_cabecera_texto',
        'video_youtube',
        'galeria',
        'redes_sociales',
        'testimonios',
        'verificada',
    ];

    protected $casts = [
        'verificada' => 'boolean',
        'galeria' => 'array',
        'redes_sociales' => 'array',
        'testimonios' => 'array',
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

    public function seguidores()
    {
        return $this->hasMany(EmpresaSeguidor::class, 'empresa_id');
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

    public function evaluaciones()
    {
        return $this->hasMany(EvaluacionPasantia::class, 'empresa_id');
    }
}
