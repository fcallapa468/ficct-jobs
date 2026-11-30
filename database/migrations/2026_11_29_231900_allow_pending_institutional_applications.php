<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE postulaciones
            DROP CONSTRAINT IF EXISTS postulaciones_estado_check,
            ADD CONSTRAINT postulaciones_estado_check
            CHECK (estado IN ('PENDIENTE_INSTITUCIONAL', 'POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO'))");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE postulaciones
            DROP CONSTRAINT IF EXISTS postulaciones_estado_check,
            ADD CONSTRAINT postulaciones_estado_check
            CHECK (estado IN ('POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO'))");
    }
};
