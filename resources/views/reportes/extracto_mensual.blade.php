<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Extracto Mensual - {{ $mes }}/{{ $anio }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 14px; color: #333; margin: 0; padding: 20px; }
        .header { border-bottom: 2px solid #2b6cb0; padding-bottom: 20px; margin-bottom: 20px; text-align: center; }
        .header h1 { color: #2b6cb0; margin: 0; font-size: 26px; }
        .header p { margin: 5px 0; color: #666; }
        
        .summary-boxes { width: 100%; margin-bottom: 30px; border-collapse: separate; border-spacing: 15px 0; }
        .box { background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; width: 33%; }
        .box-title { font-size: 12px; color: #718096; text-transform: uppercase; font-weight: bold; margin-bottom: 5px; }
        .box-value { font-size: 22px; color: #2d3748; font-weight: bold; }
        
        h2 { color: #2d3748; font-size: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-top: 30px; }
        
        table.data-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 13px; }
        table.data-table th { background-color: #edf2f7; border-bottom: 2px solid #cbd5e0; padding: 10px; text-align: left; color: #4a5568; }
        table.data-table td { border-bottom: 1px solid #e2e8f0; padding: 10px; }
        table.data-table th.right, table.data-table td.right { text-align: right; }
        
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
    </style>
</head>
<body>

    <div class="header">
        <h1>La Esquina - Panel de Administración</h1>
        <p>Extracto Mensual de Flujo de Caja</p>
        <p><strong>Período:</strong> {{ str_pad($mes, 2, '0', STR_PAD_LEFT) }} / {{ $anio }}</p>
    </div>

    <table class="summary-boxes">
        <tr>
            <td class="box">
                <div class="box-title">Ingresos Totales (Mes)</div>
                <div class="box-value">Bs. {{ number_format($ingresosTotales, 2) }}</div>
            </td>
            <td class="box">
                <div class="box-title">Pedidos Completados</div>
                <div class="box-value">{{ $cantidadPedidos }}</div>
            </td>
            <td class="box">
                <div class="box-title">Valor en Inventario (Stock)</div>
                <div class="box-value">Bs. {{ number_format($valorInventario, 2) }}</div>
            </td>
        </tr>
    </table>

    <h2>Flujo por Vendedor (Desempeño)</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Vendedor</th>
                <th>Rol</th>
                <th class="right">Cant. Ventas (Mes)</th>
                <th class="right">Ingresos Generados (Mes)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($ventasVendedores as $vendedor)
            <tr>
                <td>{{ $vendedor->nombres }} {{ $vendedor->apellidos }}</td>
                <td>{{ $vendedor->rol_id == 1 ? 'Propietario' : 'Vendedor' }}</td>
                <td class="right">{{ $vendedor->ventasRealizadas_count ?? 0 }}</td>
                <td class="right">Bs. {{ number_format($vendedor->total_ingresos ?? 0, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <h2>Detalle de Movimientos de Caja (Ventas del mes)</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>N° Pedido</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th class="right">Total</th>
            </tr>
        </thead>
        <tbody>
            @forelse($ventas as $venta)
            <tr>
                <td>#{{ str_pad($venta->id, 5, '0', STR_PAD_LEFT) }}</td>
                <td>{{ \Carbon\Carbon::parse($venta->creado_en)->format('d/m/Y H:i') }}</td>
                <td>{{ $venta->user ? $venta->user->nombres : 'Anónimo' }}</td>
                <td>{{ $venta->tipo }}</td>
                <td>{{ $venta->estado }}</td>
                <td class="right">Bs. {{ number_format($venta->total, 2) }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="6" style="text-align: center; color: #999;">No hay ventas registradas en este período.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        <p>Reporte generado automáticamente para fines de auditoría por el Sistema "La Esquina".</p>
        <p>Fecha de emisión: {{ \Carbon\Carbon::now()->format('d/m/Y H:i:s') }}</p>
    </div>

</body>
</html>
