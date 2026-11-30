<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE postulaciones
            ADD COLUMN IF NOT EXISTS motivo_rechazo_institucional TEXT,
            DROP CONSTRAINT IF EXISTS postulaciones_estado_check,
            ADD CONSTRAINT postulaciones_estado_check
            CHECK (estado IN ('PENDIENTE_INSTITUCIONAL', 'RECHAZADA_INSTITUCIONAL', 'POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO'))");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE postulaciones
            DROP CONSTRAINT IF EXISTS postulaciones_estado_check,
            DROP COLUMN motivo_rechazo_institucional,
            ADD CONSTRAINT postulaciones_estado_check
            CHECK (estado IN ('PENDIENTE_INSTITUCIONAL', 'POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO'))");
    }
};
