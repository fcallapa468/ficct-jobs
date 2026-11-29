<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLES = [
        'roles', 'permisos', 'rol_permisos', 'usuarios', 'areas_laborales',
        'habilidades', 'planes', 'estudiantes', 'estudiante_habilidades',
        'empresas', 'empresa_seguidores', 'citas_validacion', 'suscripciones',
        'pagos', 'facturas', 'ofertas', 'oferta_habilidades', 'reels_ofertas',
        'favoritos', 'postulaciones', 'entrevistas', 'mensajes',
        'evaluaciones_pasantia', 'seguimientos', 'moderaciones', 'comunicados',
        'bitacora_accesos', 'contador_visita_webs', 'sessions', 'migrations',
    ];

    public function up(): void
    {
        if (Schema::hasTable('users')) {
            Schema::rename('users', 'usuarios');
        }

        $this->renameKeys(toNamedKeys: true);
    }

    public function down(): void
    {
        $this->renameKeys(toNamedKeys: false);

        if (Schema::hasTable('usuarios')) {
            Schema::rename('usuarios', 'users');
        }
    }

    private function renameKeys(bool $toNamedKeys): void
    {
        foreach (self::TABLES as $table) {
            $namedKey = 'id_'.$table;
            $from = $toNamedKeys ? 'id' : $namedKey;
            $to = $toNamedKeys ? $namedKey : 'id';

            if (Schema::hasColumn($table, $from)) {
                Schema::table($table, fn ($blueprint) => $blueprint->renameColumn($from, $to));
            }
        }
    }
};
