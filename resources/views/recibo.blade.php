<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recibo de Pedido #{{ $pedido->id }}</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background: #fff;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            border: 1px solid #ddd;
            padding: 40px;
            box-shadow: 0 0 10px rgba(0,0,0,0.05);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        .header p {
            margin: 5px 0;
            color: #666;
            font-size: 14px;
        }
        .details-container {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
        }
        .details-box {
            width: 48%;
            background: #f9f9f9;
            padding: 15px;
            border-radius: 5px;
        }
        .details-box h3 {
            margin-top: 0;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
            font-size: 16px;
        }
        .details-box p {
            margin: 5px 0;
            font-size: 14px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #f2f2f2;
            font-weight: bold;
        }
        .text-right {
            text-align: right;
        }
        .total-section {
            width: 50%;
            float: right;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 16px;
        }
        .total-row.grand-total {
            font-weight: bold;
            font-size: 20px;
            border-top: 2px solid #333;
        }
        .footer {
            clear: both;
            margin-top: 60px;
            text-align: center;
            color: #777;
            font-size: 12px;
            border-top: 1px solid #eee;
            padding-top: 20px;
        }
        
        /* Ocultar elementos innecesarios al imprimir */
        @media print {
            body {
                padding: 0;
                background: none;
            }
            .container {
                border: none;
                box-shadow: none;
                padding: 0;
                max-width: 100%;
            }
        }
    </style>
</head>
<body onload="window.print()">

<div class="container">
    <div class="header">
        <h1>Artesanías "La Esquina"</h1>
        <p>Arte, Cultura y Tradición en tus manos</p>
        <p>NIT: 123456789 | Teléfono: +591 70000000 | Santa Cruz, Bolivia</p>
    </div>

    <div class="details-container">
        <div class="details-box">
            <h3>Facturar a:</h3>
            <p><strong>Nombre:</strong> {{ $pedido->user ? $pedido->user->nombres . ' ' . $pedido->user->apellidos : 'Cliente Anónimo' }}</p>
            <p><strong>CI/NIT:</strong> {{ $pedido->user ? $pedido->user->ci : 'S/N' }}</p>
            <p><strong>Teléfono:</strong> {{ $pedido->user ? $pedido->user->telefono : 'S/N' }}</p>
            <p><strong>Correo:</strong> {{ $pedido->user ? $pedido->user->correo : 'S/N' }}</p>
        </div>
        <div class="details-box">
            <h3>Detalles del Pedido:</h3>
            <p><strong>Nº de Orden:</strong> #{{ str_pad($pedido->id, 6, '0', STR_PAD_LEFT) }}</p>
            <p><strong>Fecha:</strong> {{ \Carbon\Carbon::parse($pedido->creado_en)->format('d/m/Y H:i A') }}</p>
            <p><strong>Estado:</strong> {{ $pedido->estado }}</p>
            <p><strong>Tipo de Venta:</strong> {{ $pedido->tipo }}</p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Cant.</th>
                <th>Descripción del Producto</th>
                <th class="text-right">Precio Unit. (Bs)</th>
                <th class="text-right">Subtotal (Bs)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($pedido->detalles as $detalle)
            <tr>
                <td>{{ $detalle->cantidad }}</td>
                <td>{{ $detalle->producto ? $detalle->producto->nombre : 'Producto no disponible' }}</td>
                <td class="text-right">{{ number_format($detalle->precio_unitario, 2) }}</td>
                <td class="text-right">{{ number_format($detalle->subtotal, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="total-section">
        <div class="total-row">
            <span>Subtotal:</span>
            <span>Bs. {{ number_format($pedido->total - $pedido->costo_envio, 2) }}</span>
        </div>
        <div class="total-row">
            <span>Costo de Envío:</span>
            <span>Bs. {{ number_format($pedido->costo_envio, 2) }}</span>
        </div>
        <div class="total-row grand-total">
            <span>TOTAL:</span>
            <span>Bs. {{ number_format($pedido->total, 2) }}</span>
        </div>
    </div>

    <div class="footer">
        <p>Gracias por su preferencia. Conserve este recibo para cualquier reclamo o garantía.</p>
        <p>Sistema Generado por Artesanías "La Esquina" - {{ date('Y') }}</p>
    </div>
</div>

</body>
</html>
