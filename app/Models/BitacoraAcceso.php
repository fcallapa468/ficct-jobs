<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BitacoraAcceso extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'bitacora_accesos';

    protected $primaryKey = 'id_bitacora_accesos';
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'usuario_id', // compatibilidad
        'ip',
        'direccion_ip', // compatibilidad
        'navegador',
        'accion',
        'detalles',
        'fecha_hora',
        'creado_en', // compatibilidad
    ];

    protected $casts = [
        'fecha_hora' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function setUsuarioIdAttribute($value)
    {
        $this->attributes['user_id'] = $value;
    }

    public function setDireccionIpAttribute($value)
    {
        $ip = $value ?: (app()->bound('request') ? request()->ip() : '127.0.0.1');
        $this->attributes['ip'] = $ip ?: '127.0.0.1';
    }

    public function setCreadoEnAttribute($value)
    {
        $this->attributes['fecha_hora'] = $value ?: now();
    }

    public static function registrar(?int $userId, string $accion, ?string $detalles = null): self
    {
        $ip = app()->bound('request') ? request()->ip() : '127.0.0.1';
        $navegador = app()->bound('request') ? request()->userAgent() : 'Navegador Web';

        return self::create([
            'user_id' => $userId,
            'ip' => $ip ?: '127.0.0.1',
            'navegador' => $navegador ?: 'Navegador Web',
            'accion' => $accion,
            'detalles' => $detalles,
            'fecha_hora' => now(),
        ]);
    }
}
