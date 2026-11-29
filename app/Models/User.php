<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasNamedPrimaryKey;

    use HasFactory, Notifiable;

    protected $table = 'usuarios';

    protected $primaryKey = 'id_usuarios';

    protected $fillable = [
        'rol_id',
        'ci',
        'name',
        'email',
        'password',
        'telefono',
        'cargo',
        'fecha_nacimiento',
        'linkedin_url',
        'bio',
        'foto_perfil',
        'estado',
        'google_id',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'debe_cambiar_password' => 'boolean',
        'version_sesion' => 'integer',
        'email_verified_at' => 'datetime',
        'fecha_nacimiento' => 'date',
        'password' => 'hashed',
    ];

    protected $appends = ['avatar_url', 'rol_nombre'];

    public function getAvatarUrlAttribute()
    {
        if ($this->foto_perfil) {
            if (str_starts_with($this->foto_perfil, 'http://') || str_starts_with($this->foto_perfil, 'https://')) {
                return $this->foto_perfil;
            }
            $relativePath = str_replace('/storage/', '', $this->foto_perfil);
            if (\Illuminate\Support\Facades\Storage::disk('public')->exists($relativePath) || file_exists(public_path($this->foto_perfil))) {
                return $this->foto_perfil;
            }
        }
        return 'https://ui-avatars.com/api/?name=' . urlencode($this->name) . '&color=1e40af&background=dbeafe&bold=true';
    }

    public function getRolNombreAttribute()
    {
        return $this->rol ? $this->rol->nombre : 'USUARIO';
    }

    public function rol()
    {
        return $this->belongsTo(Rol::class, 'rol_id');
    }

    public function estudiante()
    {
        return $this->hasOne(Estudiante::class, 'user_id');
    }

    public function empresa()
    {
        return $this->hasOne(Empresa::class, 'user_id');
    }

    public function bitacoras()
    {
        return $this->hasMany(BitacoraAcceso::class, 'user_id');
    }

    public function mensajesEnviados()
    {
        return $this->hasMany(Mensaje::class, 'remitente_id');
    }

    public function mensajesRecibidos()
    {
        return $this->hasMany(Mensaje::class, 'destinatario_id');
    }

    public function favoritos()
    {
        return $this->hasMany(Favorito::class, 'user_id');
    }

    public function ofertasFavoritas()
    {
        return $this->belongsToMany(Oferta::class, 'favoritos', 'user_id', 'oferta_id')->withTimestamps();
    }

    public function empresasSeguidas()
    {
        return $this->belongsToMany(Empresa::class, 'empresa_seguidores', 'user_id', 'empresa_id')->withTimestamps();
    }

    public function isAdmin(): bool
    {
        return $this->rol_id === 1 || $this->rol_id === 2;
    }

    public function isDirector(): bool
    {
        return $this->rol_id === 1;
    }

    public function isSecretaria(): bool
    {
        return $this->rol_id === 2;
    }

    public function isEstudiante(): bool
    {
        return $this->rol_id === 3;
    }

    public function isEmpresa(): bool
    {
        return $this->rol_id === 4;
    }
}
