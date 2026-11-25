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
        Schema::table('ventas', function (Blueprint $table) {
            $table->string('destinatario')->nullable();
            $table->string('telefono_envio')->nullable();
            $table->string('departamento_envio')->nullable();
            $table->string('carnet_envio')->nullable();
            $table->string('estado_envio')->default('PREPARANDO');
            $table->string('comprobante_envio')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ventas', function (Blueprint $table) {
            $table->dropColumn([
                'destinatario',
                'telefono_envio',
                'departamento_envio',
                'carnet_envio',
                'estado_envio',
                'comprobante_envio'
            ]);
        });
    }
};
