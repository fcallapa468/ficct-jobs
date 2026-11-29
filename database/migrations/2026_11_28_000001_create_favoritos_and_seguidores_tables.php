<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $usuarios = Schema::hasTable('usuarios') ? 'usuarios' : 'users';
        $usuarioKey = $usuarios === 'usuarios' ? 'id_usuarios' : 'id';

        if (!Schema::hasTable('favoritos')) {
            Schema::create('favoritos', function (Blueprint $table) use ($usuarios, $usuarioKey) {
                $table->id($usuarios === 'usuarios' ? 'id_favoritos' : 'id');
                $table->foreignId('user_id')->constrained($usuarios, $usuarioKey)->onDelete('cascade');
                $table->foreignId('oferta_id')->constrained('ofertas', Schema::hasColumn('ofertas', 'id_ofertas') ? 'id_ofertas' : 'id')->onDelete('cascade');
                $table->timestamps();
                $table->unique(['user_id', 'oferta_id']);
            });
        }

        if (!Schema::hasTable('empresa_seguidores')) {
            Schema::create('empresa_seguidores', function (Blueprint $table) use ($usuarios, $usuarioKey) {
                $table->id($usuarios === 'usuarios' ? 'id_empresa_seguidores' : 'id');
                $table->foreignId('user_id')->constrained($usuarios, $usuarioKey)->onDelete('cascade');
                $table->foreignId('empresa_id')->constrained('empresas', Schema::hasColumn('empresas', 'id_empresas') ? 'id_empresas' : 'id')->onDelete('cascade');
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
