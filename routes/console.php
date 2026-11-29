<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('ficct:setup-tabs-permisos', function () {
    $this->info('Configurando permisos de pestañas Reels y Calificaciones...');

    $pReels = \App\Models\Permiso::firstOrCreate(['slug' => 'estudiante.reels'], [
        'nombre' => 'Reels',
        'ruta' => '/dashboard?tab=reels',
        'icono' => '🎬',
        'orden' => 5,
        'modulo' => 'ESTUDIANTE',
    ]);

    $pCalif = \App\Models\Permiso::firstOrCreate(['slug' => 'estudiante.calificaciones'], [
        'nombre' => 'Calificaciones Empresas',
        'ruta' => '/dashboard?tab=calificaciones',
        'icono' => '⭐',
        'orden' => 6,
        'modulo' => 'ESTUDIANTE',
    ]);

    $rolEstudiante = \App\Models\Rol::find(3);
    if ($rolEstudiante) {
        if (!$rolEstudiante->permisos()->where('permisos.id_permisos', $pReels->id)->exists()) {
            $rolEstudiante->permisos()->attach($pReels->id);
            $this->line('✓ Permiso Reels asignado a Estudiante');
        }
        if (!$rolEstudiante->permisos()->where('permisos.id_permisos', $pCalif->id)->exists()) {
            $rolEstudiante->permisos()->attach($pCalif->id);
            $this->line('✓ Permiso Calificaciones asignado a Estudiante');
        }
    }

    $rolDirector = \App\Models\Rol::find(1);
    if ($rolDirector) {
        if (!$rolDirector->permisos()->where('permisos.id_permisos', $pCalif->id)->exists()) {
            $rolDirector->permisos()->attach($pCalif->id);
            $this->line('✓ Permiso Calificaciones asignado a Director');
        }
    }

    $this->info('Verificando y aplicando migración de validación de CV...');
    $migrationPath = database_path('migrations/2026_11_28_040000_add_cv_validation_to_estudiantes_table.php');
    if (file_exists($migrationPath)) {
        $migration = require $migrationPath;
        try {
            $migration->up();
            $this->line('✓ Migración de validación de CV aplicada correctamente');
        } catch (\Throwable $e) {
            $this->warn('Aviso sobre migración: ' . $e->getMessage());
        }
    }

    $this->info('>>> ¡TODO CONFIGURADO EXITOSAMENTE PARA FICCT-JOBS! <<<');
})->purpose('Configura permisos de pestañas y filtro de CV para FICCT-JOBS');

