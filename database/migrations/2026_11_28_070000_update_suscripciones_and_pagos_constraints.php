<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Ampliar estados permitidos para suscripciones
        DB::statement("ALTER TABLE suscripciones DROP CONSTRAINT IF EXISTS suscripciones_estado_check");
        DB::statement("ALTER TABLE suscripciones ADD CONSTRAINT suscripciones_estado_check CHECK (estado IN ('ACTIVA', 'VENCIDA', 'AGOTADA', 'PENDIENTE_PAGO', 'FINALIZADA'))");

        // Ampliar métodos de pago permitidos (incluyendo Stripe y Tarjeta)
        DB::statement("ALTER TABLE pagos DROP CONSTRAINT IF EXISTS pagos_metodo_pago_check");
        DB::statement("ALTER TABLE pagos ADD CONSTRAINT pagos_metodo_pago_check CHECK (metodo_pago IN ('QR', 'TRANSFERENCIA', 'EFECTIVO', 'TARJETA', 'STRIPE', 'TARJETA (STRIPE)', 'QR_PAGOFACIL'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE suscripciones DROP CONSTRAINT IF EXISTS suscripciones_estado_check");
        DB::statement("ALTER TABLE suscripciones ADD CONSTRAINT suscripciones_estado_check CHECK (estado IN ('ACTIVA', 'VENCIDA', 'AGOTADA', 'PENDIENTE_PAGO'))");

        DB::statement("ALTER TABLE pagos DROP CONSTRAINT IF EXISTS pagos_metodo_pago_check");
        DB::statement("ALTER TABLE pagos ADD CONSTRAINT pagos_metodo_pago_check CHECK (metodo_pago IN ('QR', 'TRANSFERENCIA', 'EFECTIVO'))");
    }
};
