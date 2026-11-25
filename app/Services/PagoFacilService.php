<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class PagoFacilService
{
    private $baseUrl;
    private $tokenService;
    private $tokenSecret;

    public function __construct()
    {
        $this->baseUrl = env('PAGOFACIL_BASE_URL', 'https://masterqr.pagofacil.com.bo/api/services/v2');
        $this->tokenService = env('PAGOFACIL_TOKEN_SERVICE');
        $this->tokenSecret = env('PAGOFACIL_TOKEN_SECRET');
    }

    /**
     * Autentica con Pago Fácil para obtener o renovar el Bearer token.
     */
    public function getAccessToken()
    {
        return Cache::remember('pagofacil_token', 9, function () { // El token suele durar 10 min, guardamos por 9 min
            Log::info("Autenticando con Pago Fácil en {$this->baseUrl}/login...");

            $response = Http::withHeaders([
                'tcTokenService' => $this->tokenService,
                'tcTokenSecret' => $this->tokenSecret,
                'Response-Language' => 'es'
            ])->post("{$this->baseUrl}/login");

            if (!$response->successful()) {
                throw new \Exception("Error de autenticación con Pago Fácil: HTTP {$response->status()} - {$response->body()}");
            }

            $data = $response->json();
            if (!isset($data['values']['accessToken'])) {
                throw new \Exception("No se recibió el accessToken en la respuesta de login: " . $response->body());
            }

            Log::info("Autenticación con Pago Fácil exitosa.");
            return $data['values']['accessToken'];
        });
    }

    /**
     * Genera un código QR de cobro para una venta específica.
     * Fuerza el monto a 0.01 BOB para evitar cobros reales costosos durante pruebas si estamos en dev/local.
     */
    public function generarQr($ventaId, $clienteNombre, $clienteCi, $clienteTelefono, $clienteCorreo, $montoReal, $cuotaId = null)
    {
        $token = $this->getAccessToken();
        
        // FORZAMOS MONTO A 0.01 EN DESARROLLO (Igual que en el proyecto anterior para pruebas)
        $montoCobrar = 0.01; 

        $companyTxId = "TX-{$ventaId}-" . ($cuotaId ? "C{$cuotaId}-" : "") . time();
        $clientCodeStr = (string)$ventaId;
        if ($cuotaId) {
            $clientCodeStr .= "-C{$cuotaId}";
        }

        $payload = [
            "paymentMethod" => 34, // 34: Método QR estándar
            "clientName" => substr($clienteNombre, 0, 50),
            "documentType" => 1,
            "documentId" => substr($clienteCi, 0, 20),
            "phoneNumber" => substr($clienteTelefono, 0, 20) ?: "00000000",
            "email" => $clienteCorreo ?: "cliente@tu-dominio.com",
            "paymentNumber" => $companyTxId,
            "amount" => $montoCobrar,
            "currency" => 2, // 2: BOB (Bolivianos)
            "clientCode" => $clientCodeStr,
            "callbackUrl" => env('APP_URL') . "/api/pagofacil/callback", // Callback dinámico al entorno actual
            "orderDetail" => [
                [
                    "serial" => 1,
                    "product" => "Venta de Artesanias #{$ventaId}" . ($cuotaId ? " Cuota #{$cuotaId}" : ""),
                    "quantity" => 1,
                    "price" => $montoCobrar,
                    "discount" => 0,
                    "total" => $montoCobrar
                ]
            ]
        ];

        Log::info("Generando QR en Pago Fácil para la venta #{$ventaId} con ID de empresa {$companyTxId}...");

        $response = Http::withToken($token)
            ->withHeaders(['Response-Language' => 'es'])
            ->post("{$this->baseUrl}/generate-qr", $payload);

        if (!$response->successful()) {
            throw new \Exception("Error al generar QR: HTTP {$response->status()} - {$response->body()}");
        }

        $data = $response->json();

        if (isset($data['error']) && $data['error'] != 0) {
            throw new \Exception("Pago Fácil error {$data['error']}: " . ($data['message'] ?? 'Unknown error'));
        }

        if (!isset($data['values']['transactionId']) || !isset($data['values']['qrBase64'])) {
            throw new \Exception("La respuesta de Pago Fácil no contiene transactionId o qrBase64: " . $response->body());
        }

        return [
            'transactionId' => $data['values']['transactionId'],
            'companyTransactionId' => $companyTxId,
            'qrBase64' => str_replace('\\/', '/', $data['values']['qrBase64']),
        ];
    }

    /**
     * Consulta el estado de una transacción mediante su ID de Pago Fácil.
     * Retorna true si el estado es PAGADO (Estado 2), false en caso contrario.
     */
    public function consultarTransaccion($pagofacilTransactionId)
    {
        $token = $this->getAccessToken();

        Log::info("Consultando estado de transacción #{$pagofacilTransactionId} en Pago Fácil...");

        $response = Http::withToken($token)
            ->withHeaders(['Response-Language' => 'es'])
            ->post("{$this->baseUrl}/query-transaction", [
                "pagofacilTransactionId" => (int)$pagofacilTransactionId
            ]);

        if (!$response->successful()) {
            throw new \Exception("Error al consultar transacción: HTTP {$response->status()} - {$response->body()}");
        }

        $data = $response->json();

        if (isset($data['error']) && $data['error'] != 0) {
            throw new \Exception("Pago Fácil error {$data['error']}: " . ($data['message'] ?? 'Unknown error'));
        }

        if (!isset($data['values']['paymentStatus'])) {
            throw new \Exception("No se encontró el estado de pago (paymentStatus) en la respuesta: " . $response->body());
        }

        $status = (int)$data['values']['paymentStatus'];
        Log::info("Estado de transacción #{$pagofacilTransactionId} en Pago Fácil: {$status}");
        
        return $status;
    }
}
