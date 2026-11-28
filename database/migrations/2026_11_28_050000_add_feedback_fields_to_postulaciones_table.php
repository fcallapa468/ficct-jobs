<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('postulaciones', function (Blueprint $table) {
            $table->string('motivo_cierre', 150)->nullable()->after('estado');
            $table->text('feedback_empresa')->nullable()->after('motivo_cierre');
            $table->timestamp('fecha_cierre_proceso')->nullable()->after('feedback_empresa');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('postulaciones', function (Blueprint $table) {
            $table->dropColumn(['motivo_cierre', 'feedback_empresa', 'fecha_cierre_proceso']);
        });
    }
};
