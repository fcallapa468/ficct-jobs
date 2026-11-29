<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Plan;
use App\Models\Empresa;
use App\Models\Suscripcion;
use App\Models\Pago;
use App\Models\BitacoraAcceso;
use Illuminate\Support\Facades\Log;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;

class StripePaymentController extends Controller
{
    /**
     * Inicializa la clave secreta de Stripe desde la configuración.
     */
    protected function initStripe(): void
    {
        $secretKey = config('services.stripe.secret') ?: env('STRIPE_SECRET');
        if (!$secretKey) {
            throw new \Exception('La clave secreta de Stripe (STRIPE_SECRET) no está configurada.');
        }
        Stripe::setApiKey($secretKey);
    }

    /**
     * Genera la sesión de Checkout en Stripe para el plan seleccionado.
     */
    public function createCheckoutSession(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:planes,id_planes',
        ]);

        $user = $request->user();
        $empresa = $user->empresa;

        if (!$empresa) {
            return response()->json([
                'status' => 'error',
                'message' => 'No se encontró un perfil de empresa asociado a tu cuenta.',
            ], 404);
        }

        $plan = Plan::findOrFail($request->plan_id);

        // Si el plan es gratuito, se activa directamente sin pasar por pasarela
        if ($plan->es_gratuito || (float) $plan->precio <= 0) {
            // Desactivar planes activos previos marcándolos como VENCIDA
            Suscripcion::where('empresa_id', $empresa->id)
                ->where('estado', 'ACTIVA')
                ->update(['estado' => 'VENCIDA']);

            $suscripcion = Suscripcion::create([
                'empresa_id' => $empresa->id,
                'plan_id' => $plan->id,
                'fecha_inicio' => now(),
                'fecha_fin' => now()->addDays($plan->duracion_dias ?: 30),
                'ofertas_publicadas' => 0,
                'estado' => 'ACTIVA',
            ]);

            BitacoraAcceso::registrar(
                $user->id,
                'ACTIVACION_PLAN_GRATUITO',
                "Activación de plan gratuito {$plan->nombre} para la empresa {$empresa->nombre_comercial}"
            );

            return response()->json([
                'status' => 'success',
                'free' => true,
                'message' => "¡Plan {$plan->nombre} activado correctamente!",
                'data' => [
                    'suscripcion' => $suscripcion->load('plan'),
                ],
            ]);
        }

        try {
            $this->initStripe();

            // Monto en centavos (ej: 70.00 BOB = 7000)
            $unitAmount = (int) round($plan->precio * 100);

            $session = StripeSession::create([
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'bob',
                        'unit_amount' => $unitAmount,
                        'product_data' => [
                            'name' => "{$plan->nombre} - FICCT-JOBS",
                            'description' => $plan->descripcion ?: "Suscripción para publicación de convocatorias laborales en FICCT-JOBS.",
                        ],
                    ],
                    'quantity' => 1,
                ]],
                'mode' => 'payment',
                'client_reference_id' => (string) $empresa->id,
                'customer_email' => $user->email,
                'metadata' => [
                    'empresa_id' => (string) $empresa->id,
                    'plan_id' => (string) $plan->id,
                    'user_id' => (string) $user->id,
                    'plan_nombre' => $plan->nombre,
                ],
                'success_url' => route('stripe.success') . '?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => route('stripe.cancel'),
            ]);

            return response()->json([
                'status' => 'success',
                'free' => false,
                'checkout_url' => $session->url,
                'session_id' => $session->id,
            ]);

        } catch (\Throwable $e) {
            Log::error('Error creando sesión Stripe Checkout: ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Error al comunicarse con Stripe: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Retorno exitoso desde Stripe Checkout.
     */
    public function success(Request $request)
    {
        $sessionId = $request->query('session_id');

        if (!$sessionId) {
            return redirect()->route('dashboard', ['tab' => 'planes'])
                ->with('error', 'Identificador de sesión de pago no encontrado.');
        }

        try {
            $this->initStripe();

            $session = StripeSession::retrieve($sessionId);

            if ($session->payment_status !== 'paid') {
                return redirect()->route('dashboard', ['tab' => 'planes'])
                    ->with('warning', 'La transacción en Stripe aún no ha sido completada.');
            }

            $empresaId = $session->metadata->empresa_id ?? $session->client_reference_id;
            $planId = $session->metadata->plan_id ?? null;

            if (!$empresaId || !$planId) {
                return redirect()->route('dashboard', ['tab' => 'planes'])
                    ->with('error', 'Los datos de la suscripción no pudieron ser vinculados.');
            }

            $empresa = Empresa::findOrFail($empresaId);
            $plan = Plan::findOrFail($planId);

            // Verificar si este pago de Stripe ya fue procesado previamente
            $referenciaStripe = $session->payment_intent ?: $session->id;
            $pagoExistente = Pago::where('referencia_pago', $referenciaStripe)->first();

            if ($pagoExistente) {
                return redirect()->route('dashboard', ['tab' => 'planes'])
                    ->with('info', "Esta transacción ya fue registrada con anterioridad para el plan {$plan->nombre}.");
            }

            // Buscar si ya tiene una suscripción activa previa
            $suscripcionActiva = Suscripcion::where('empresa_id', $empresa->id)
                ->where('estado', 'ACTIVA')
                ->latest('id_suscripciones')
                ->first();

            if ($suscripcionActiva && (int) $suscripcionActiva->plan_id === (int) $plan->id) {
                // RENOVAR: Mismo plan -> Extender fecha de vigencia y reiniciar cupo
                $fechaBase = \Carbon\Carbon::parse($suscripcionActiva->fecha_fin);
                $nuevaFechaFin = $fechaBase->isFuture()
                    ? $fechaBase->addDays($plan->duracion_dias ?: 30)
                    : now()->addDays($plan->duracion_dias ?: 30);

                $suscripcionActiva->update([
                    'fecha_fin' => $nuevaFechaFin,
                    'ofertas_publicadas' => 0,
                    'estado' => 'ACTIVA',
                ]);
                $suscripcion = $suscripcionActiva;
                $mensajeExito = "¡Renovación exitosa de tu {$plan->nombre}! Tu membresía fue extendida hasta el " . \Carbon\Carbon::parse($nuevaFechaFin)->format('d/m/Y') . " con cupo para {$plan->limite_ofertas} ofertas laborales.";
            } else {
                // CAMBIAR O MEJORAR PLAN:
                // Desactivar activas anteriores pasándolas a 'VENCIDA' (válido en el check constraint)
                Suscripcion::where('empresa_id', $empresa->id)
                    ->where('estado', 'ACTIVA')
                    ->update(['estado' => 'VENCIDA']);

                // Crear nueva suscripción activa con el plan adquirido
                $suscripcion = Suscripcion::create([
                    'empresa_id' => $empresa->id,
                    'plan_id' => $plan->id,
                    'fecha_inicio' => now(),
                    'fecha_fin' => now()->addDays($plan->duracion_dias ?: 30),
                    'ofertas_publicadas' => 0,
                    'estado' => 'ACTIVA',
                ]);
                $mensajeExito = "¡Plan actualizado con éxito a {$plan->nombre}! Tu nuevo cupo de {$plan->limite_ofertas} ofertas ya está habilitado hasta el " . now()->addDays($plan->duracion_dias ?: 30)->format('d/m/Y') . ".";
            }

            // Registrar el pago institucional
            $pago = Pago::create([
                'empresa_id' => $empresa->id,
                'suscripcion_id' => $suscripcion->id,
                'monto' => $plan->precio,
                'metodo_pago' => 'TARJETA (STRIPE)',
                'referencia_pago' => $referenciaStripe,
                'estado' => 'APROBADO',
            ]);

            // Auditoría institucional
            BitacoraAcceso::registrar(
                $empresa->user_id,
                'PAGO_STRIPE_EXITOSO',
                "Pago de {$plan->precio} BOB aprobado en Stripe para '{$plan->nombre}'. Ref: {$pago->referencia_pago}"
            );

            return redirect()->route('dashboard', ['tab' => 'planes'])
                ->with('success', $mensajeExito);

        } catch (\Throwable $e) {
            Log::error('Error validando retorno de Stripe: ' . $e->getMessage());

            return redirect()->route('dashboard', ['tab' => 'planes'])
                ->with('error', 'Ocurrió un inconveniente al validar la transacción con Stripe: ' . $e->getMessage());
        }
    }

    /**
     * Retorno cuando el usuario cancela en Stripe Checkout.
     */
    public function cancel()
    {
        return redirect()->route('dashboard', ['tab' => 'planes'])
            ->with('info', 'El proceso de pago con tarjeta en Stripe fue cancelado.');
    }
}
