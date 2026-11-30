<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\DB;

class ContadorVisitasMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Solo contar peticiones GET y evitar llamadas internas/API/assets
        if ($request->isMethod('GET') && $request->header('X-Ficct-Refresh') !== '1'
            && (!$request->wantsJson() || $request->header('X-Inertia'))) {
            $ruta = $request->path() === '' || $request->path() === '/' ? 'home' : $request->path();

            // Ignorar ciertas rutas como assets, debugbar, storage, etc.
            $ignoredPatterns = ['_debugbar', '_ignition', 'storage', 'build', 'api', 'sanctum', 'favicon.ico'];
            $shouldIgnore = collect($ignoredPatterns)->contains(fn($pattern) => str_starts_with($ruta, $pattern));

            if (!$shouldIgnore) {
                // Hacer un SELECT rápido para obtener el valor de visitas y compartirlo con Vue
                $contador = DB::table('contador_visita_webs')->where('pagina', $ruta)->first();
                $visitas = $contador ? $contador->visitas + 1 : 1;
                
                $request->attributes->set('visitas_pagina_actual', $visitas);
                $request->attributes->set('debe_contar_visita', true);
                $request->attributes->set('ruta_visita', $ruta);
            }
        }

        return $next($request);
    }

    /**
     * Terminate runs AFTER the response has been sent to the browser.
     * Esto evita demoras en la respuesta al usuario.
     */
    public function terminate(Request $request, Response $response): void
    {
        if ($request->attributes->get('debe_contar_visita')) {
            $ruta = $request->attributes->get('ruta_visita');
            try {
                $registro = DB::table('contador_visita_webs')->where('pagina', $ruta)->first();
                if ($registro) {
                    DB::table('contador_visita_webs')->where('pagina', $ruta)->update([
                        'visitas' => $registro->visitas + 1,
                        'ultima_visita' => now()
                    ]);
                } else {
                    DB::table('contador_visita_webs')->insert([
                        'pagina' => $ruta,
                        'visitas' => 1,
                        'ultima_visita' => now()
                    ]);
                }
            } catch (\Exception $e) {
                // Silencioso para no romper la app si hay lock temporal
            }
        }
    }
}
