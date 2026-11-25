<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class PropietarioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1 = PROPIETARIO
        User::firstOrCreate(
            ['correo' => 'admin@laesquina.com'],
            [
                'nombres' => 'Juan',
                'apellidos' => 'Propietario',
                'password_hash' => Hash::make('password123'),
                'rol_id' => 1
            ]
        );

        $this->command->info('Cuenta de PROPIETARIO creada. Correo: admin@laesquina.com | Contraseña: password123');
    }
}
