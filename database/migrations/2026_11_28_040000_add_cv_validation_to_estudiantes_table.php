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
        Schema::table('estudiantes', function (Blueprint $table) {
            if (!Schema::hasColumn('estudiantes', 'cv_estado')) {
                $table->string('cv_estado', 30)->default('PENDIENTE')->after('cv_url');
            }
            if (!Schema::hasColumn('estudiantes', 'cv_observaciones')) {
                $table->text('cv_observaciones')->nullable()->after('cv_estado');
            }
            if (!Schema::hasColumn('estudiantes', 'cv_validado_por')) {
                $table->unsignedBigInteger('cv_validado_por')->nullable()->after('cv_observaciones');
            }
            if (!Schema::hasColumn('estudiantes', 'cv_validado_at')) {
                $table->timestamp('cv_validado_at')->nullable()->after('cv_validado_por');
            }
        });

        // Actualizar registros existentes que no tengan cv_url como 'SIN_CV'
        \Illuminate\Support\Facades\DB::table('estudiantes')
            ->whereNull('cv_url')
            ->orWhere('cv_url', '')
            ->update(['cv_estado' => 'SIN_CV']);

        // Estudiantes existentes con CV pero sin estado quedan como 'PENDIENTE'
        \Illuminate\Support\Facades\DB::table('estudiantes')
            ->whereNotNull('cv_url')
            ->where('cv_url', '!=', '')
            ->whereNull('cv_estado')
            ->update(['cv_estado' => 'PENDIENTE']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('estudiantes', function (Blueprint $table) {
            $table->dropColumn(['cv_estado', 'cv_observaciones', 'cv_validado_por', 'cv_validado_at']);
        });
    }
};
