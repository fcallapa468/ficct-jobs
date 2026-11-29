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
        $usuarios = Schema::hasTable('usuarios') ? 'usuarios' : 'users';
        Schema::table($usuarios, function (Blueprint $table) use ($usuarios) {
            if (!Schema::hasColumn($usuarios, 'cargo')) {
                $table->string('cargo')->nullable()->after('telefono');
            }
            if (!Schema::hasColumn($usuarios, 'fecha_nacimiento')) {
                $table->date('fecha_nacimiento')->nullable()->after('cargo');
            }
            if (!Schema::hasColumn($usuarios, 'linkedin_url')) {
                $table->string('linkedin_url')->nullable()->after('fecha_nacimiento');
            }
            if (!Schema::hasColumn($usuarios, 'bio')) {
                $table->text('bio')->nullable()->after('linkedin_url');
            }
        });

        Schema::table('empresas', function (Blueprint $table) {
            if (!Schema::hasColumn('empresas', 'banner_url')) {
                $table->string('banner_url')->nullable()->after('logo_url');
            }
            if (!Schema::hasColumn('empresas', 'pais')) {
                $table->string('pais')->default('Bolivia')->nullable()->after('direccion');
            }
            if (!Schema::hasColumn('empresas', 'ubicacion')) {
                $table->string('ubicacion')->default('Santa Cruz de la Sierra')->nullable()->after('pais');
            }
            if (!Schema::hasColumn('empresas', 'tipo_sector')) {
                $table->string('tipo_sector')->default('Privada')->nullable()->after('sector_industrial');
            }
            if (!Schema::hasColumn('empresas', 'color_marca')) {
                $table->string('color_marca')->default('#0d2b3f')->nullable()->after('descripcion');
            }
            if (!Schema::hasColumn('empresas', 'color_cabecera_fondo')) {
                $table->string('color_cabecera_fondo')->default('#e4e5e6')->nullable()->after('color_marca');
            }
            if (!Schema::hasColumn('empresas', 'color_cabecera_texto')) {
                $table->string('color_cabecera_texto')->default('#767474')->nullable()->after('color_cabecera_fondo');
            }
            if (!Schema::hasColumn('empresas', 'video_youtube')) {
                $table->string('video_youtube')->nullable()->after('color_cabecera_texto');
            }
            if (!Schema::hasColumn('empresas', 'galeria')) {
                $table->json('galeria')->nullable()->after('video_youtube');
            }
            if (!Schema::hasColumn('empresas', 'redes_sociales')) {
                $table->json('redes_sociales')->nullable()->after('galeria');
            }
            if (!Schema::hasColumn('empresas', 'testimonios')) {
                $table->json('testimonios')->nullable()->after('redes_sociales');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $usuarios = Schema::hasTable('usuarios') ? 'usuarios' : 'users';
        Schema::table($usuarios, function (Blueprint $table) {
            $table->dropColumn(['cargo', 'fecha_nacimiento', 'linkedin_url', 'bio']);
        });

        Schema::table('empresas', function (Blueprint $table) {
            $table->dropColumn([
                'banner_url',
                'pais',
                'ubicacion',
                'tipo_sector',
                'color_marca',
                'color_cabecera_fondo',
                'color_cabecera_texto',
                'video_youtube',
                'galeria',
                'redes_sociales',
                'testimonios',
            ]);
        });
    }
};
