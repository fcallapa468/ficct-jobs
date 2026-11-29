<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReelOferta extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'reels_ofertas';

    protected $primaryKey = 'id_reels_ofertas';

    protected $fillable = [
        'empresa_id',
        'oferta_id',
        'titulo',
        'descripcion',
        'video_url',
        'thumbnail_url',
        'pildora_texto',
        'color_pildora',
        'vistas_count',
        'likes_count',
        'activo',
    ];

    protected $casts = [
        'vistas_count' => 'integer',
        'likes_count' => 'integer',
        'activo' => 'boolean',
    ];

    public function empresa()
    {
        return $this->belongsTo(Empresa::class, 'empresa_id');
    }

    public function oferta()
    {
        return $this->belongsTo(Oferta::class, 'oferta_id');
    }
}
