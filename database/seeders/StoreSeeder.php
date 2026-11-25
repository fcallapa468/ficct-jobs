<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Categoria;
use App\Models\Producto;
use App\Models\ProductoImagen;

class StoreSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Crear Categorías
        $catMadera = Categoria::firstOrCreate(['nombre' => 'Talla en Madera'], ['descripcion' => 'Artesanías hechas de madera local.']);
        $catAdornos = Categoria::firstOrCreate(['nombre' => 'Adornos Tradicionales'], ['descripcion' => 'Pequeños adornos y recuerdos de la cultura boliviana.']);
        $catTejidos = Categoria::firstOrCreate(['nombre' => 'Tejidos'], ['descripcion' => 'Textiles y tejidos artesanales.']);
        $catCeramica = Categoria::firstOrCreate(['nombre' => 'Cerámica'], ['descripcion' => 'Vasijas, platos y arte en barro o arcilla.']);

        // 2. Crear Productos
        $prod1 = Producto::firstOrCreate(
            ['codigo_barras' => 'MAD-001'],
            [
                'nombre' => 'Pato de Madera Artesanal',
                'descripcion' => 'Hermoso pato tallado a mano en madera, ideal para decoración rústica.',
                'precio' => 120.00,
                'stock' => 15,
                'activo' => true,
                'categoria_id' => $catMadera->id
            ]
        );

        $prod2 = Producto::firstOrCreate(
            ['codigo_barras' => 'ADO-001'],
            [
                'nombre' => 'Miniatura Cabaña Camba con Hamaca',
                'descripcion' => 'Representación en miniatura de la tradicional cabaña camba con su hamaca tejida.',
                'precio' => 85.00,
                'stock' => 30,
                'activo' => true,
                'categoria_id' => $catAdornos->id
            ]
        );

        $prod3 = Producto::firstOrCreate(
            ['codigo_barras' => 'TEJ-001'],
            [
                'nombre' => 'Sombrero de Saó Original',
                'descripcion' => 'El tradicional Sombrero de Saó, símbolo de Santa Cruz.',
                'precio' => 150.00,
                'stock' => 50,
                'activo' => true,
                'categoria_id' => $catTejidos->id
            ]
        );

        $prod4 = Producto::firstOrCreate(
            ['codigo_barras' => 'CER-001'],
            [
                'nombre' => 'Vasija Ancestral de Arcilla',
                'descripcion' => 'Vasija de arcilla cocida, pintada a mano con motivos tradicionales.',
                'precio' => 95.00,
                'stock' => 10,
                'activo' => true,
                'categoria_id' => $catCeramica->id
            ]
        );

        // 3. Crear Imágenes para los Productos
        ProductoImagen::firstOrCreate([
            'producto_id' => $prod1->id,
            'imagen_url' => 'https://images.unsplash.com/photo-1599423528254-9eb47b0bb9e4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        ], ['es_principal' => true]);

        ProductoImagen::firstOrCreate([
            'producto_id' => $prod2->id,
            'imagen_url' => 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        ], ['es_principal' => true]);

        ProductoImagen::firstOrCreate([
            'producto_id' => $prod3->id,
            'imagen_url' => 'https://images.unsplash.com/photo-1579624584288-66258edfae7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        ], ['es_principal' => true]);

        ProductoImagen::firstOrCreate([
            'producto_id' => $prod4->id,
            'imagen_url' => 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        ], ['es_principal' => true]);
        
        $this->command->info('Productos de prueba de La Esquina sembrados con éxito.');
    }
}
