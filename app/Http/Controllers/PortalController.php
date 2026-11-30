<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Oferta;
use App\Models\AreaLaboral;
use App\Models\Empresa;
use App\Models\Estudiante;
use App\Models\Favorito;
use App\Models\EmpresaSeguidor;
use App\Models\ReelOferta;
use App\Models\Postulacion;
use App\Models\BitacoraAcceso;
use App\Models\Comunicado;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Storage;

class PortalController extends Controller
{
    public function publicMedia(string $directory, string $file)
    {
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        $path = $directory.'/'.$file;
        abort_unless($disk->exists($path), 404);

        return response()->file($disk->path($path), [
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Página de Inicio de la Bolsa de Trabajos.
     */
    public function home(Request $request)
    {
        // Si el usuario ya está autenticado, redirigir directamente a su Dashboard
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }

        // 1. Reels de Vacantes (Stories verticales 9:16)
        $reels = ReelOferta::with(['empresa', 'oferta'])
            ->where('activo', true)
            ->orderBy('id_reels_ofertas', 'desc')
            ->limit(10)
            ->get();

        // 2. Ofertas Destacadas Recientes
        $ofertasRecientes = Oferta::with(['empresa', 'area', 'habilidades'])
            ->where('estado', 'PUBLICADA')
            ->whereHas('empresa', fn ($q) => $q->where('verificada', true))
            ->where('fecha_cierre', '>=', now())
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get();

        // 3. Áreas Laborales con conteo de ofertas
        $areas = AreaLaboral::withCount(['ofertas' => function ($q) {
            $q->where('estado', 'PUBLICADA')->where('fecha_cierre', '>=', now());
        }])->get();

        // 4. Empresas Verificadas Destacadas
        $empresasDestacadas = Empresa::where('verificada', true)
            ->select('id_empresas', 'nombre_comercial', 'razon_social', 'sector_industrial', 'logo_url')
            ->orderBy('id_empresas', 'asc')
            ->limit(8)
            ->get();

        // 5. Métricas / Estadísticas del Portal (disponibles para props si se requieren)
        $stats = [
            'total_ofertas' => Oferta::where('estado', 'PUBLICADA')->count(),
            'total_empresas' => Empresa::where('verificada', true)->count(),
            'total_postulaciones' => Postulacion::count(),
            'contratados' => Postulacion::where('estado', 'CONTRATADO')->count(),
        ];

        // 6. Comunicados de la Carrera / Facultad para el Carrusel de Portada
        $comunicados = Comunicado::where('activo', true)
            ->orderBy('orden', 'asc')
            ->orderBy('id_comunicados', 'desc')
            ->get();

        return Inertia::render('Portal/Home', [
            'comunicados' => $comunicados,
            'reels' => $reels,
            'ofertas' => $ofertasRecientes,
            'areas' => $areas,
            'empresas' => $empresasDestacadas,
            'stats' => $stats,
        ]);
    }

    /**
     * Catálogo completo de ofertas laborales con filtros y buscador.
     */
    public function ofertas(Request $request)
    {
        // Si el usuario ya está autenticado, llevarlo directamente al Tablero de Empleos del Dashboard
        if (auth()->check()) {
            $params = ['tab' => 'tablero'];
            if ($request->filled('q')) {
                $params['q'] = $request->input('q');
            }
            return redirect()->route('dashboard', $params);
        }

        $query = Oferta::with(['empresa', 'area', 'habilidades'])
            ->withCount(['postulaciones as contratados_count' => function ($q) {
                $q->where('estado', 'CONTRATADO');
            }])
            ->where('estado', 'PUBLICADA')
            ->whereHas('empresa', fn ($q) => $q->where('verificada', true))
            ->where('fecha_cierre', '>=', now()->startOfDay());

        // Auto-Hide de la vista pública: Ocultar vacantes cuyo cupo ya fue cubierto en su totalidad
        $query->whereRaw('(SELECT COUNT(*) FROM postulaciones WHERE postulaciones.oferta_id = ofertas.id_ofertas AND postulaciones.estado = ?) < ofertas.vacantes', ['CONTRATADO']);

        // Buscador por palabra clave
        if ($search = $request->input('q')) {
            $query->where(function ($q) use ($search) {
                $q->where('titulo', 'ilike', "%{$search}%")
                  ->orWhere('descripcion', 'ilike', "%{$search}%")
                  ->orWhereHas('empresa', function ($emp) use ($search) {
                      $emp->where('nombre_comercial', 'ilike', "%{$search}%")
                          ->orWhere('sector_industrial', 'ilike', "%{$search}%");
                  });
            });
        }

        // Filtro por Sector (Público vs Privado)
        if ($sector = $request->input('sector')) {
            if ($sector === 'PUBLICO') {
                $query->whereHas('empresa', function ($emp) {
                    $emp->where('sector_industrial', 'ilike', '%públic%')
                        ->orWhere('nombre_comercial', 'ilike', '%públic%')
                        ->orWhere('nombre_comercial', 'ilike', '%gobierno%')
                        ->orWhere('nombre_comercial', 'ilike', '%estado%');
                });
            } elseif ($sector === 'PRIVADO') {
                $query->whereHas('empresa', function ($emp) {
                    $emp->where('sector_industrial', 'not ilike', '%públic%')
                        ->where('nombre_comercial', 'not ilike', '%gobierno%');
                });
            }
        }

        // Filtro por Área
        if ($areaId = $request->input('area_id')) {
            $query->where('area_id', $areaId);
        }

        // Filtro por Carrera FICCT
        if ($carrera = $request->input('carrera')) {
            if ($carrera !== 'TODAS') {
                $query->where(function ($q) use ($carrera) {
                    $q->where('carrera_destinada', $carrera)
                      ->orWhere('carrera_destinada', 'Todas las Carreras FICCT')
                      ->orWhereNull('carrera_destinada');
                });
            }
        }

        // Filtro por Modalidad (PRESENCIAL, REMOTO, HIBRIDO)
        if ($modalidad = $request->input('modalidad')) {
            $query->where('modalidad', $modalidad);
        }

        // Filtro por Tipo de Contrato
        if ($tipoContrato = $request->input('tipo_contrato')) {
            $query->where('tipo_contrato', $tipoContrato);
        }

        // Filtro por Rango Salarial Mínimo
        if ($salarioMin = $request->input('salario_min')) {
            $query->where('salario', '>=', $salarioMin);
        }

        $ofertas = $query->orderBy('created_at', 'desc')->paginate(10)->withQueryString();
        $areas = AreaLaboral::withCount(['ofertas' => function ($q) {
            $q->where('estado', 'PUBLICADA')->where('fecha_cierre', '>=', now()->startOfDay());
        }])->get();

        return Inertia::render('Portal/Catalogo', [
            'ofertas' => $ofertas,
            'areas' => $areas,
            'filtros' => $request->only(['q', 'sector', 'area_id', 'modalidad', 'tipo_contrato', 'salario_min', 'carrera']),
        ]);
    }

    /**
     * Detalle de una Oferta Laboral.
     */
    public function ofertaDetalle($id)
    {
        $oferta = Oferta::with([
            'empresa.user',
            'area',
            'habilidades',
            'ofertaHabilidades.habilidad'
        ])->findOrFail($id);

        if (auth()->check()) {
            BitacoraAcceso::registrar(
                auth()->id(),
                'VER_OFERTA',
                "Visualizó detalle de la vacante #{$oferta->id} ({$oferta->titulo})"
            );
        }

        $yaPostulado = false;
        $puedePostular = false;
        $tieneCvGuardado = false;
        $postulacionActual = null;
        $postulantesVacante = [];
        $esFavorito = false;
        $siguiendoEmpresa = false;

        $totalVacantesEmpresa = Oferta::where('empresa_id', $oferta->empresa_id)
            ->where('estado', 'PUBLICADA')
            ->count();

        if (auth()->check()) {
            $user = auth()->user();

            $esFavorito = \App\Models\Favorito::where('user_id', $user->id)
                ->where('oferta_id', $oferta->id)
                ->exists();

            $siguiendoEmpresa = \App\Models\EmpresaSeguidor::where('user_id', $user->id)
                ->where('empresa_id', $oferta->empresa_id)
                ->exists();

            if ($user->isEstudiante()) {
                $estudiante = $user->estudiante;
                if ($estudiante) {
                    $puedePostular = $oferta->estado === 'PUBLICADA' && (!$oferta->fecha_cierre || $oferta->fecha_cierre->gte(today()));
                    $tieneCvGuardado = str_starts_with($estudiante->cv_url ?? '', '/storage/')
                        && Storage::disk('public')->exists(substr($estudiante->cv_url, strlen('/storage/')));
                    $postulacionActual = Postulacion::where('estudiante_id', $estudiante->id)
                        ->where('oferta_id', $oferta->id)
                        ->first();
                    $yaPostulado = !is_null($postulacionActual);
                }
            } elseif ($user->isAdmin() || ($user->isEmpresa() && $user->empresa && $user->empresa->id === $oferta->empresa_id)) {
                $postulantesVacante = Postulacion::with([
                    'estudiante.user',
                    'evaluacionEmpresa',
                    'evaluacionEstudiante',
                    'entrevistas'
                ])
                ->where('oferta_id', $oferta->id)
                ->enviadas()
                ->orderBy('created_at', 'desc')
                ->get();
            }
        }

        // Vacantes similares de la misma área
        $vacantesSimilares = Oferta::with(['empresa', 'area'])
            ->where('estado', 'PUBLICADA')
            ->where('id_ofertas', '!=', $oferta->id)
            ->where('area_id', $oferta->area_id)
            ->limit(3)
            ->get();

        return Inertia::render('Portal/DetalleOferta', [
            'oferta' => $oferta,
            'yaPostulado' => $yaPostulado,
            'puedePostular' => $puedePostular,
            'tieneCvGuardado' => $tieneCvGuardado,
            'postulacionActual' => $postulacionActual,
            'postulantesVacante' => $postulantesVacante,
            'esFavorito' => $esFavorito,
            'siguiendoEmpresa' => $siguiendoEmpresa,
            'totalVacantesEmpresa' => $totalVacantesEmpresa,
            'vacantesSimilares' => $vacantesSimilares,
        ]);
    }

    /**
     * Alternar favorito de una vacante.
     */
    public function toggleFavorito(Request $request, $id)
    {
        if (!auth()->check()) {
            return redirect()->route('login')->with('info', 'Inicia sesión para guardar esta vacante en tus favoritos.');
        }

        $user = auth()->user();
        $fav = \App\Models\Favorito::where('user_id', $user->id)->where('oferta_id', $id)->first();
        if ($fav) {
            $fav->delete();
            $mensaje = 'Vacante removida de tus favoritos.';
        } else {
            \App\Models\Favorito::create([
                'user_id' => $user->id,
                'oferta_id' => $id,
            ]);
            $mensaje = '¡Vacante guardada en tus favoritos!';
        }

        return back()->with('success', $mensaje);
    }

    /**
     * Alternar seguimiento a una empresa.
     */
    public function toggleSeguirEmpresa(Request $request, $id)
    {
        if (!auth()->check()) {
            return redirect()->route('login')->with('info', 'Inicia sesión para seguir a esta empresa.');
        }

        $user = auth()->user();
        $seg = \App\Models\EmpresaSeguidor::where('user_id', $user->id)->where('empresa_id', $id)->first();
        if ($seg) {
            $seg->delete();
            $mensaje = 'Has dejado de seguir a la empresa.';
        } else {
            \App\Models\EmpresaSeguidor::create([
                'user_id' => $user->id,
                'empresa_id' => $id,
            ]);
            $mensaje = '¡Ahora sigues a esta empresa y recibirás sus novedades!';
        }

        return back()->with('success', $mensaje);
    }

    /**
     * Perfil Público del Estudiante (Accesible por enlace público).
     */
    public function perfilEstudiante($id)
    {
        $consulta = Estudiante::with(['user', 'habilidades']);
        $estudiante = (clone $consulta)->find($id) ?? $consulta->where('user_id', $id)->firstOrFail();

        if (auth()->check()) {
            BitacoraAcceso::registrar(
                auth()->id(),
                'VER_PERFIL_ESTUDIANTE',
                "Visualizó perfil público del estudiante #{$estudiante->id} ({$estudiante->user?->name})"
            );
        }

        $user = auth()->user();
        $esAutoridad = $user && ($user->isAdmin() || $user->isDirector() || $user->isSecretaria() || $user->rol_id === 1 || $user->rol_id === 2);

        $historial = [];
        if ($esAutoridad) {
            $historial = $estudiante->postulaciones()
                ->with(['oferta.empresa', 'evaluacionEmpresa'])
                ->latest()
                ->get()
                ->map(fn ($p) => [
                    'id' => $p->id,
                    'oferta_id' => $p->oferta_id,
                    'oferta' => $p->oferta?->titulo ?? 'Convocatoria Laboral',
                    'empresa' => $p->oferta?->empresa?->nombre_comercial ?? 'Empresa Registrada',
                    'empresa_logo' => $p->oferta?->empresa?->logo,
                    'estado' => $p->estado,
                    'mensaje' => $p->estado === Postulacion::PENDIENTE_INSTITUCIONAL ? $p->mensaje_presentacion : null,
                    'fecha' => $p->created_at ? $p->created_at->format('d/m/Y') : ($p->fecha_postulacion ?? '-'),
                    'evaluacion' => $p->evaluacionEmpresa ? [
                        'calificacion' => $p->evaluacionEmpresa->calificacion_general,
                        'comentarios' => $p->evaluacionEmpresa->comentarios,
                        'recomendaria' => $p->evaluacionEmpresa->recomendaria,
                        'fecha' => $p->evaluacionEmpresa->fecha_evaluacion ? \Carbon\Carbon::parse($p->evaluacionEmpresa->fecha_evaluacion)->format('d/m/Y') : null,
                    ] : null,
                ]);
        }

        return Inertia::render('Portal/PerfilEstudiante', [
            'estudiante' => $estudiante,
            'historial_postulaciones' => $historial,
            'volver_a_vacantes' => $esAutoridad && request()->query('desde') === 'vacantes',
        ]);
    }

    /**
     * Perfil Público de la Empresa.
     */
    public function perfilEmpresa($id)
    {
        $empresa = Empresa::with([
            'user',
            'ofertas' => fn($q) => $q->where('estado', 'PUBLICADA')->with('area')->orderBy('created_at', 'desc')
        ])
        ->findOrFail($id);

        $siguiendo = auth()->check()
            ? \App\Models\EmpresaSeguidor::where('user_id', auth()->id())->where('empresa_id', $empresa->id)->exists()
            : false;

        return Inertia::render('Portal/PerfilEmpresa', [
            'empresa' => $empresa,
            'siguiendo' => $siguiendo,
        ]);
    }

    /**
     * Postular a una vacante laboral.
     */
    public function postular(Request $request, $id)
    {
        $user = $request->user();

        if (!$user->isEstudiante()) {
            return back()->with('error', 'Solo los estudiantes registrados pueden postular a ofertas laborales.');
        }

        $validated = $request->validate([
            'mensaje_presentacion' => ['nullable', 'string', 'max:1000'],
            'origen_cv' => ['required', 'in:perfil,nuevo'],
            'cv_pdf' => ['required_if:origen_cv,nuevo', 'nullable', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        $cvPath = null;
        try {
            return DB::transaction(function () use ($user, $id, $validated, &$cvPath) {
                $oferta = Oferta::lockForUpdate()->findOrFail($id);
                if ($oferta->estado !== 'PUBLICADA' || $oferta->fecha_cierre?->lt(today())
                    || $oferta->postulaciones()->where('estado', 'CONTRATADO')->count() >= $oferta->vacantes) {
                    throw ValidationException::withMessages(['cv_pdf' => 'Esta vacante ya no recibe postulaciones.']);
                }
                $estudiante = $user->estudiante()->lockForUpdate()->first();
                abort_unless($estudiante, 403);

                if (Postulacion::where('estudiante_id', $estudiante->id)->where('oferta_id', $oferta->id)->exists()) {
                    throw ValidationException::withMessages(['cv_pdf' => 'Ya tienes una solicitud para esta vacante.']);
                }

                if ($validated['origen_cv'] === 'nuevo') {
                    $cvPath = $validated['cv_pdf']->store('postulaciones-cv', 'local');
                } else {
                    $relative = str_starts_with($estudiante->cv_url ?? '', '/storage/')
                        ? substr($estudiante->cv_url, strlen('/storage/')) : null;
                    if (!$relative || !Storage::disk('public')->exists($relative)) {
                        throw ValidationException::withMessages(['cv_pdf' => 'El PDF guardado en tu perfil no está disponible. Adjunta un nuevo PDF.']);
                    }
                    $stream = Storage::disk('public')->readStream($relative);
                    $path = 'postulaciones-cv/'.\Illuminate\Support\Str::uuid().'.pdf';
                    if (is_resource($stream)) {
                        try {
                            $cvPath = Storage::disk('local')->put($path, $stream) ? $path : null;
                        } finally {
                            fclose($stream);
                        }
                    }
                }
                if (!$cvPath) {
                    throw ValidationException::withMessages(['cv_pdf' => 'No se pudo guardar el CV de la solicitud. Vuelve a intentarlo.']);
                }

                Postulacion::create([
                    'estudiante_id' => $estudiante->id,
                    'oferta_id' => $oferta->id,
                    'mensaje_presentacion' => $validated['mensaje_presentacion'] ?? 'Postulación enviada a través de la Bolsa de Trabajos.',
                    'cv_adjunto_url' => $cvPath,
                    'estado' => Postulacion::PENDIENTE_INSTITUCIONAL,
                    'fecha_postulacion' => now(),
                ]);

                BitacoraAcceso::registrar($user->id, 'POSTULACION_VACANTE', "Solicitud pendiente de revisión para la oferta #{$oferta->id} - {$oferta->titulo}");

                return back()->with('success', 'Tu solicitud quedó pendiente de revisión por Dirección y Secretaría.');
            });
        } catch (\Throwable $exception) {
            if ($cvPath) {
                Storage::disk('local')->delete($cvPath);
            }
            throw $exception;
        }
    }

    /**
     * Incrementar vista a un Reel.
     */
    public function verReel($id)
    {
        ReelOferta::where('id_reels_ofertas', $id)->increment('vistas_count');
        return response()->json(['ok' => true]);
    }

    /**
     * Dar like a un Reel.
     */
    public function likeReel($id)
    {
        ReelOferta::where('id_reels_ofertas', $id)->increment('likes_count');
        $likes = ReelOferta::where('id_reels_ofertas', $id)->value('likes_count');
        return response()->json(['ok' => true, 'likes' => $likes]);
    }

    /**
     * Página de Bienvenida y Portal para Empresas.
     */
    public function empresas()
    {
        $stats = [
            'total_empresas' => Empresa::where('verificada', true)->count(),
            'total_postulantes' => \App\Models\Estudiante::count(),
            'total_contratados' => Postulacion::where('estado', 'CONTRATADO')->count(),
            'total_ofertas' => Oferta::where('estado', 'PUBLICADA')->count(),
        ];

        return Inertia::render('Portal/Empresas', [
            'stats' => $stats,
        ]);
    }

    /**
     * Agendar / Solicitar cita de validación de empresa con el Director.
     */
    public function agendarCitaEmpresa(Request $request)
    {
        $validated = $request->validate([
            'empresa_nombre' => 'required|string|max:150',
            'nit' => 'nullable|string|max:50',
            'representante' => 'required|string|max:150',
            'email' => 'required|email|max:150',
            'telefono' => 'required|string|max:50',
            'modalidad' => 'required|in:MEET,PRESENCIAL',
            'fecha_sugerida' => 'required|date|after_or_equal:today',
            'horario_sugerido' => 'required|string|max:50',
            'mensaje' => 'nullable|string|max:1000',
        ], [
            'empresa_nombre.required' => 'El nombre de la empresa es obligatorio.',
            'representante.required' => 'El nombre del representante o encargado es obligatorio.',
            'email.required' => 'El correo electrónico corporativo es obligatorio.',
            'email.email' => 'Ingrese un correo electrónico válido.',
            'telefono.required' => 'El teléfono de contacto es obligatorio.',
            'fecha_sugerida.required' => 'Debe sugerir una fecha para la cita.',
            'fecha_sugerida.after_or_equal' => 'La fecha sugerida debe ser hoy o posterior.',
            'horario_sugerido.required' => 'Debe indicar su preferencia de horario.',
        ]);

        // Asegurar que la tabla para citas de validación exista
        if (!\Illuminate\Support\Facades\Schema::hasTable('citas_validacion')) {
            \Illuminate\Support\Facades\DB::statement("
                CREATE TABLE IF NOT EXISTS citas_validacion (
                    id_citas_validacion SERIAL PRIMARY KEY,
                    empresa_nombre VARCHAR(200) NOT NULL,
                    nit VARCHAR(50),
                    representante VARCHAR(150) NOT NULL,
                    email VARCHAR(150) NOT NULL,
                    telefono VARCHAR(50) NOT NULL,
                    modalidad VARCHAR(50) DEFAULT 'MEET',
                    fecha_sugerida DATE,
                    horario_sugerido VARCHAR(50),
                    mensaje TEXT,
                    estado VARCHAR(30) DEFAULT 'PENDIENTE',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            ");
        }

        \Illuminate\Support\Facades\DB::table('citas_validacion')->insert([
            'empresa_nombre' => $validated['empresa_nombre'],
            'nit' => $validated['nit'] ?? null,
            'representante' => $validated['representante'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'],
            'modalidad' => $validated['modalidad'],
            'fecha_sugerida' => $validated['fecha_sugerida'],
            'horario_sugerido' => $validated['horario_sugerido'],
            'mensaje' => $validated['mensaje'] ?? null,
            'estado' => 'PENDIENTE',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Registrar en bitácora de auditoría
        $userId = auth()->id() ?? 1; // 1 = Director
        BitacoraAcceso::registrar(
            $userId,
            'SOLICITUD_CITA_EMPRESA',
            "Cita de validación solicitada por {$validated['empresa_nombre']} ({$validated['email']}) para {$validated['fecha_sugerida']}"
        );

        return back()->with('success', '¡Cita de validación solicitada con éxito! La Dirección de Carrera se pondrá en contacto al correo y teléfono suministrados.');
    }

    /**
     * Subir nuevo comunicado de la carrera para el carrusel de portada.
     */
    public function storeComunicado(Request $request)
    {
        $validated = $request->validate([
            'titulo' => 'required|string|max:255',
            'descripcion' => 'nullable|string|max:1000',
            'categoria' => 'nullable|string|max:100',
            'carrera' => 'nullable|string|max:150',
            'enlace_url' => 'nullable|string|max:500',
            'imagen' => 'nullable|image|max:10240',
            'imagen_url' => 'nullable|string|max:500',
        ]);

        $imageUrl = $request->input('imagen_url');

        if ($request->hasFile('imagen')) {
            $path = $request->file('imagen')->store('comunicados', 'public');
            $imageUrl = '/storage/' . $path;
        }

        if (empty($imageUrl)) {
            $imageUrl = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80';
        }

        Comunicado::create([
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'] ?? null,
            'categoria' => $validated['categoria'] ?: 'COMUNICADO OFICIAL',
            'carrera' => $validated['carrera'] ?: 'Todas las Carreras FICCT',
            'enlace_url' => $validated['enlace_url'] ?: '/ofertas',
            'imagen_url' => $imageUrl,
            'activo' => true,
            'orden' => (Comunicado::max('orden') ?? 0) + 1,
        ]);

        return back()->with('success', '¡Comunicado de la carrera publicado exitosamente en el carrusel principal!');
    }

    /**
     * Eliminar un comunicado del carrusel.
     */
    public function destroyComunicado($id)
    {
        $comunicado = Comunicado::findOrFail($id);
        $comunicado->delete();

        return back()->with('success', 'Comunicado eliminado del carrusel.');
    }
}
