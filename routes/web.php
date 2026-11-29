<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PortalController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\StripePaymentController;
use App\Http\Controllers\Auth\SocialLoginController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes - Bolsa de Trabajos (Grupo 04)
|--------------------------------------------------------------------------
*/

// ============================================
// 1. RUTAS PÚBLICAS (PORTAL LABORAL Y REELS)
// ============================================

// Página de Inicio
Route::get('/', [PortalController::class, 'home'])->name('home');

Route::get('/storage/{directory}/{file}', [PortalController::class, 'publicMedia'])
    ->where('directory', 'banners|logos|productos|profile-photos|comunicados|reel-covers')
    ->where('file', '[a-zA-Z0-9_-]+\.(?i:jpg|jpeg|png|gif|webp|avif)');

// Explorador de Ofertas Laborales (Catálogo con filtros)
Route::get('/ofertas', [PortalController::class, 'ofertas'])->name('ofertas');
Route::get('/buscar', [PortalController::class, 'ofertas'])->name('buscar');

// Detalle de Oferta Laboral
Route::get('/ofertas/{id}', [PortalController::class, 'ofertaDetalle'])->name('ofertas.show');
Route::post('/ofertas/{id}/favorito', [PortalController::class, 'toggleFavorito'])->name('ofertas.favorito');

// Perfiles Públicos (Estudiantes y Empresas)
Route::get('/estudiantes/{id}', [PortalController::class, 'perfilEstudiante'])->name('estudiantes.perfil');
Route::get('/empresas/perfil/{id}', [PortalController::class, 'perfilEmpresa'])->name('empresas.perfil');
Route::post('/empresas/{id}/seguir', [PortalController::class, 'toggleSeguirEmpresa'])->name('empresas.seguir');

// Portal de Empresas y Validación con Director (Requisito Especial)
Route::get('/empresas', [PortalController::class, 'empresas'])->name('empresas.bienvenida');
Route::name('empresas')->get('/empresas-portal', [PortalController::class, 'empresas']);
Route::post('/empresas/agendar-cita', [PortalController::class, 'agendarCitaEmpresa'])->name('empresas.cita');

// Interacciones con Reels (Vistas y Likes)
Route::post('/reels/{id}/ver', [PortalController::class, 'verReel'])->name('reels.ver');
Route::post('/reels/{id}/like', [PortalController::class, 'likeReel'])->name('reels.like');

// Google SSO Authentication (Socialite)
Route::get('auth/{provider}/redirect', [SocialLoginController::class, 'redirect'])->name('social.redirect');
Route::get('auth/{provider}/callback', [SocialLoginController::class, 'callback'])->name('social.callback');


// ============================================
// 2. RUTAS AUTENTICADAS (ESTUDIANTES, EMPRESAS, DIRECTOR)
// ============================================

Route::middleware(['auth'])->group(function () {
    
    // Panel de Control Unificado
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/cuentas-estudiantes', [\App\Http\Controllers\StudentAccountController::class, 'index'])->name('dashboard.cuentas-estudiantes');
    Route::post('/dashboard/cuentas-estudiantes/{id}/restablecer', [\App\Http\Controllers\StudentAccountController::class, 'resetPassword'])->whereNumber('id')->name('dashboard.cuentas-estudiantes.reset');
    Route::post('/dashboard/reels', [DashboardController::class, 'storeReel'])->name('dashboard.reels.store');
    Route::post('/dashboard/reels/{id}/portada', [DashboardController::class, 'guardarPortadaReel'])->name('dashboard.reels.cover');
    Route::delete('/dashboard/reels/{id}', [DashboardController::class, 'retirarReel'])->name('dashboard.reels.destroy');

    // Gestión de vacantes por empresas
    Route::post('/dashboard/ofertas', [DashboardController::class, 'storeOferta'])->name('dashboard.ofertas.store');
    Route::match(['put', 'patch', 'post'], '/dashboard/ofertas/{id}', [DashboardController::class, 'updateOferta'])->name('dashboard.ofertas.update');
    Route::patch('/dashboard/ofertas/{id}/estado', [DashboardController::class, 'cambiarEstadoOferta'])->name('dashboard.ofertas.estado');
    Route::post('/dashboard/empresa/perfil-usuario', [DashboardController::class, 'actualizarPerfilUsuarioEmpresa'])->name('dashboard.empresa.perfil_usuario');
    Route::post('/dashboard/empresa/perfil-empresa', [DashboardController::class, 'actualizarPerfilEmpresa'])->name('dashboard.empresa.perfil_empresa');

    // Postulaciones a vacantes
    Route::post('/ofertas/{id}/postular', [PortalController::class, 'postular'])->name('ofertas.postular');

    // Gestión de etapas, renovación y citas de entrevista
    Route::patch('/dashboard/postulaciones/{id}/estado', [DashboardController::class, 'updatePostulacionEstado'])->name('dashboard.postulaciones.estado');
    Route::post('/dashboard/postulaciones/{id}/renovar', [DashboardController::class, 'renovarPasantia'])->name('dashboard.postulaciones.renovar');
    Route::post('/dashboard/postulaciones/{id}/entrevista', [DashboardController::class, 'agendarEntrevista'])->name('dashboard.postulaciones.entrevista');
    Route::post('/dashboard/evaluaciones', [DashboardController::class, 'guardarEvaluacion'])->name('dashboard.evaluaciones.guardar');
    Route::get('/dashboard/postulaciones/{id}/cv', [DashboardController::class, 'descargarCvPostulacion'])->name('dashboard.postulaciones.cv');
    Route::get('/dashboard/estudiantes/{id}/cv', [DashboardController::class, 'descargarCvEstudiante'])->name('dashboard.estudiantes.cv');

    // Moderación y Control Institucional (Director y Secretaría)
    Route::post('/dashboard/ofertas/{id}/moderar', [DashboardController::class, 'moderarOferta'])->name('dashboard.ofertas.moderar');
    Route::post('/dashboard/empresas/{id}/verificar', [DashboardController::class, 'toggleVerificarEmpresa'])->name('dashboard.empresas.verificar');
    Route::post('/dashboard/empresas/{id}/moderar', [DashboardController::class, 'moderarEmpresa'])->name('dashboard.empresas.moderar');
    Route::post('/dashboard/empresas/{id}/suscripcion', [DashboardController::class, 'actualizarSuscripcionEmpresa'])->name('dashboard.empresas.suscripcion');
    Route::patch('/dashboard/citas/{id}/estado', [DashboardController::class, 'actualizarEstadoCita'])->name('dashboard.citas.estado');
    Route::post('/dashboard/estudiantes/{id}/validar-cv', [DashboardController::class, 'validarCvEstudiante'])->name('dashboard.estudiantes.validar_cv');

    // Pasarela de Pagos Stripe (Suscripciones Empresas)
    Route::post('/dashboard/pagos/stripe/checkout', [StripePaymentController::class, 'createCheckoutSession'])->name('stripe.checkout');
    Route::get('/dashboard/pagos/stripe/success', [StripePaymentController::class, 'success'])->name('stripe.success');
    Route::get('/dashboard/pagos/stripe/cancel', [StripePaymentController::class, 'cancel'])->name('stripe.cancel');

    // Gestión de Comunicados y Banners de Portada (Director y Secretaría)
    Route::post('/dashboard/comunicados', [DashboardController::class, 'storeComunicado'])->name('dashboard.comunicados.store');
    Route::delete('/dashboard/comunicados/{id}', [DashboardController::class, 'destroyComunicado'])->name('dashboard.comunicados.destroy');
    Route::patch('/dashboard/comunicados/{id}/toggle-activo', [DashboardController::class, 'toggleActivoComunicado'])->name('dashboard.comunicados.toggle_activo');
    Route::patch('/dashboard/comunicados/{id}/toggle-redirigir', [DashboardController::class, 'toggleRedirigirComunicado'])->name('dashboard.comunicados.toggle_redirigir');

    // Chat Directo Estudiante - Reclutador (con Google Meet)
    Route::get('/chat', [ChatController::class, 'index'])->name('chat.index');
    Route::get('/chat/{postulacionId}', [ChatController::class, 'show'])->name('chat.show');
    Route::post('/chat/{postulacionId}/mensaje', [ChatController::class, 'store'])->name('chat.store');
    Route::post('/chat/{postulacionId}/meet', [ChatController::class, 'generarMeet'])->name('chat.meet');
    Route::post('/chat/{postulacionId}/toggle-bloqueo', [ChatController::class, 'toggleBloqueo'])->name('chat.toggle-bloqueo');

    // Chat Institucional Directo (Director - Empresa)
    Route::get('/chat/directo/{userId}', [ChatController::class, 'showDirecto'])->name('chat.directo');
    Route::post('/chat/directo/{userId}/mensaje', [ChatController::class, 'storeDirecto'])->name('chat.directo.store');
    Route::post('/chat/directo/{userId}/meet', [ChatController::class, 'generarMeetDirecto'])->name('chat.directo.meet');

    // Perfil de Usuario
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
