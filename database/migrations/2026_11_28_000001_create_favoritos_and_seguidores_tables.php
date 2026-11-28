<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('favoritos')) {
            Schema::create('favoritos', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('oferta_id')->constrained('ofertas')->onDelete('cascade');
                $table->timestamps();
                $table->unique(['user_id', 'oferta_id']);
            });
        }

        if (!Schema::hasTable('empresa_seguidores')) {
            Schema::create('empresa_seguidores', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('empresa_id')->constrained('empresas')->onDelete('cascade');
                $table->timestamps();
                $table->unique(['user_id', 'empresa_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('empresa_seguidores');
        Schema::dropIfExists('favoritos');
    }
};
