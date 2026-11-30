<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Postulacion extends Model
{
    public const PENDIENTE_INSTITUCIONAL = 'PENDIENTE_INSTITUCIONAL';
    public const RECHAZADA_INSTITUCIONAL = 'RECHAZADA_INSTITUCIONAL';
    public const REGISTRO_APROBACION = 'Solicitud aprobada y enviada a la empresa.';

    private const ESTADOS_INSTITUCIONALES = [self::PENDIENTE_INSTITUCIONAL, self::RECHAZADA_INSTITUCIONAL];

    public function scopeEnviadas($query)
    {
        return $query->whereNotIn('estado', self::ESTADOS_INSTITUCIONALES);
    }

    public function enviadaAEmpresa(): bool
    {
        return !in_array($this->estado, self::ESTADOS_INSTITUCIONALES, true);
    }

    public function tieneCvDePostulacion(): bool
    {
        return str_starts_with($this->cv_adjunto_url ?? '', 'postulaciones-cv/');
    }

    public function cvVisibleParaEmpresa(): bool
    {
        return $this->enviadaAEmpresa()
            && ($this->tieneCvDePostulacion() || $this->estudiante?->cv_estado === 'APROBADO');
    }

    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'postulaciones';

    protected $primaryKey = 'id_postulaciones';

    protected $fillable = [
        'estudiante_id',
        'oferta_id',
        'mensaje_presentacion',
        'cv_adjunto_url',
        'estado',
        'fecha_postulacion',
        'fecha_inicio_pasantia',
        'fecha_fin_pasantia',
        'duracion_meses',
        'renovada',
        'renovacion_conteo',
        'alerta_evaluacion_enviada',
        'motivo_cierre',
        'motivo_rechazo_institucional',
        'feedback_empresa',
        'fecha_cierre_proceso',
        'chat_bloqueado',
    ];

    protected $casts = [
        'fecha_postulacion' => 'date',
        'fecha_inicio_pasantia' => 'date',
        'fecha_fin_pasantia' => 'date',
        'fecha_cierre_proceso' => 'datetime',
        'duracion_meses' => 'integer',
        'renovada' => 'boolean',
        'renovacion_conteo' => 'integer',
        'alerta_evaluacion_enviada' => 'boolean',
        'chat_bloqueado' => 'boolean',
    ];

    public function estudiante()
    {
        return $this->belongsTo(Estudiante::class, 'estudiante_id');
    }

    public function oferta()
    {
        return $this->belongsTo(Oferta::class, 'oferta_id');
    }

    public function seguimientos()
    {
        return $this->hasMany(Seguimiento::class, 'postulacion_id')->orderBy('created_at', 'asc');
    }

    public function entrevistas()
    {
        return $this->hasMany(Entrevista::class, 'postulacion_id')->orderBy('fecha_hora', 'desc');
    }

    public function mensajes()
    {
        return $this->hasMany(Mensaje::class, 'postulacion_id')->orderBy('created_at', 'asc');
    }

    public function evaluaciones()
    {
        return $this->hasMany(EvaluacionPasantia::class, 'postulacion_id');
    }

    public function evaluacionEmpresa()
    {
        return $this->hasOne(EvaluacionPasantia::class, 'postulacion_id')->where('tipo_evaluacion', 'EMPRESA_A_PASANTE');
    }

    public function evaluacionEstudiante()
    {
        return $this->hasOne(EvaluacionPasantia::class, 'postulacion_id')->where('tipo_evaluacion', 'PASANTE_A_EMPRESA');
    }
}
