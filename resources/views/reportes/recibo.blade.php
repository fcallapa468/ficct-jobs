<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Recibo de Pedido #{{ $pedido->id }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 14px; color: #333; margin: 0; padding: 20px; }
        .header { border-bottom: 2px solid #2f855a; padding-bottom: 20px; margin-bottom: 20px; text-align: center; }
        .header h1 { color: #2f855a; margin: 0; font-size: 28px; }
        .header p { margin: 5px 0; color: #666; }
        .details-table { width: 100%; margin-bottom: 30px; }
        .details-table td { padding: 5px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .items-table th { background-color: #f7fafc; border-bottom: 2px solid #cbd5e0; padding: 10px; text-align: left; }
        .items-table td { border-bottom: 1px solid #e2e8f0; padding: 10px; }
        .total-row { font-weight: bold; font-size: 16px; background-color: #f7fafc; }
        .total-row td { border-top: 2px solid #cbd5e0; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
        .badge { padding: 5px 10px; border-radius: 15px; font-size: 12px; font-weight: bold; color: white; display: inline-block; }
        .badge-pagado { background-color: #4299e1; }
        .badge-pendiente { background-color: #ecc94b; color: #744210; }
        .badge-entregado { background-color: #48bb78; }
        .badge-cancelado { background-color: #f56565; }
        .badge-enviado { background-color: #667eea; }
    </style>
</head>
<body>

    <div class="header">
        <h1>La Esquina</h1>
        <p>Artesanías y Cultura Boliviana</p>
        <p>Recibo Oficial de Compra</p>
    </div>

    <table class="details-table">
        <tr>
            <td width="50%">
                <strong>Cliente:</strong> {{ $pedido->user ? $pedido->user->nombres . ' ' . $pedido->user->apellidos : 'Cliente Anónimo' }}<br>
                <strong>CI:</strong> {{ $pedido->user ? $pedido->user->ci : '-' }}<br>
                <strong>Teléfono:</strong> {{ $pedido->user ? $pedido->user->telefono : '-' }}<br>
            </td>
            <td width="50%" style="text-align: right;">
                <strong>N° de Pedido:</strong> #{{ str_pad($pedido->id, 6, '0', STR_PAD_LEFT) }}<br>
                <strong>Fecha:</strong> {{ \Carbon\Carbon::parse($pedido->creado_en)->format('d/m/Y H:i') }}<br>
                <strong>Tipo de Venta:</strong> {{ $pedido->tipo }}<br>
                <strong>Estado:</strong> 
                @php
                    $badgeClass = 'badge-pendiente';
                    if($pedido->estado == 'PAGADO') $badgeClass = 'badge-pagado';
                    if($pedido->estado == 'ENVIADO') $badgeClass = 'badge-enviado';
                    if($pedido->estado == 'ENTREGADO') $badgeClass = 'badge-entregado';
                    if($pedido->estado == 'CANCELADO') $badgeClass = 'badge-cancelado';
                @endphp
                <span class="badge {{ $badgeClass }}">{{ $pedido->estado }}</span>
            </td>
        </tr>
    </table>

    <table class="items-table">
        <thead>
            <tr>
                <th>Producto</th>
                <th style="text-align: center;">Cantidad</th>
                <th style="text-align: right;">Precio Unit.</th>
                <th style="text-align: right;">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach($pedido->detalles as $detalle)
            <tr>
                <td>{{ $detalle->producto ? $detalle->producto->nombre : 'Producto Eliminado' }}</td>
                <td style="text-align: center;">{{ $detalle->cantidad }}</td>
                <td style="text-align: right;">Bs. {{ number_format($detalle->subtotal / $detalle->cantidad, 2) }}</td>
                <td style="text-align: right;">Bs. {{ number_format($detalle->subtotal, 2) }}</td>
            </tr>
            @endforeach
            @if($pedido->costo_envio > 0)
            <tr>
                <td colspan="3" style="text-align: right;">Costo de Envío</td>
                <td style="text-align: right;">Bs. {{ number_format($pedido->costo_envio, 2) }}</td>
            </tr>
            @endif
            <tr class="total-row">
                <td colspan="3" style="text-align: right;">TOTAL A PAGAR:</td>
                <td style="text-align: right;">Bs. {{ number_format($pedido->total, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        <p>¡Gracias por tu compra y por apoyar la artesanía boliviana!</p>
        <p>Este recibo fue generado electrónicamente a través del Sistema La Esquina.</p>
    </div>

</body>
</html>
