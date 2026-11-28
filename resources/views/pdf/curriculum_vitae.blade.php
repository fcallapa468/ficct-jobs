<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Curriculum Vitae - {{ $estudiante->user->name ?? 'Estudiante' }}</title>
    <style>
        @page {
            margin: 25px 30px;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 11px;
            line-height: 1.45;
            background: #ffffff;
            margin: 0;
            padding: 0;
        }
        .header {
            border-bottom: 2px solid #1e3a8a;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }
        .logo-box {
            width: 70px;
            vertical-align: middle;
        }
        .title-box {
            vertical-align: middle;
            padding-left: 10px;
        }
        .inst-title {
            font-size: 13px;
            font-weight: 800;
            color: #1e3a8a;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin: 0;
        }
        .inst-sub {
            font-size: 9.5px;
            color: #64748b;
            font-weight: 600;
            margin: 2px 0 0 0;
        }
        .badge-visto-bueno {
            text-align: right;
            vertical-align: middle;
        }
        .badge-pill {
            display: inline-block;
            background-color: #ecfdf5;
            border: 1.5px solid #10b981;
            color: #065f46;
            padding: 5px 10px;
            border-radius: 6px;
            font-size: 9.5px;
            font-weight: bold;
            text-align: center;
        }
        .candidate-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px 16px;
            margin-bottom: 16px;
        }
        .candidate-name {
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
            margin: 0 0 2px 0;
        }
        .candidate-career {
            font-size: 11.5px;
            color: #2563eb;
            font-weight: 700;
            margin: 0 0 8px 0;
        }
        .info-grid {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
        }
        .info-grid td {
            padding: 3px 6px;
            vertical-align: top;
        }
        .label {
            color: #64748b;
            font-weight: 600;
            width: 25%;
        }
        .val {
            color: #0f172a;
            font-weight: 700;
            width: 25%;
        }
        .section-title {
            font-size: 12px;
            font-weight: 800;
            color: #1e3a8a;
            text-transform: uppercase;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 4px;
            margin: 14px 0 8px 0;
            letter-spacing: 0.5px;
        }
        .section-content {
            font-size: 10.5px;
            color: #334155;
            margin-bottom: 12px;
            text-align: justify;
            white-space: pre-line;
        }
        .footer-stamp {
            margin-top: 25px;
            border-top: 1px dashed #cbd5e1;
            padding-top: 10px;
            text-align: center;
            font-size: 8.5px;
            color: #64748b;
        }
    </style>
</head>
<body>

    <!-- ENCABEZADO INSTITUCIONAL -->
    <div class="header">
        <table class="header-table">
            <tr>
                <td class="logo-box">
                    <div style="width: 50px; height: 50px; background: #1e3a8a; border-radius: 8px; text-align: center; line-height: 50px; color: #ffffff; font-weight: 900; font-size: 14px;">
                        FICCT
                    </div>
                </td>
                <td class="title-box">
                    <p class="inst-title">Universidad Autónoma Gabriel René Moreno</p>
                    <p class="inst-sub">Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones</p>
                    <p class="inst-sub"><strong>Portal FICCT-JOBS</strong> • Curriculum Vitae Oficial Estudiantil</p>
                </td>
                <td class="badge-visto-bueno">
                    @if($estudiante->cv_estado === 'APROBADO')
                        <div class="badge-pill">
                            ✓ VISTO BUENO OFICIAL<br>
                            <span style="font-size: 8px; font-weight: normal; color: #047857;">Dirección / Secretaría FICCT</span>
                        </div>
                    @else
                        <div class="badge-pill" style="background-color: #fef3c7; border-color: #f59e0b; color: #92400e;">
                            EN REVISIÓN INSTITUCIONAL
                        </div>
                    @endif
                </td>
            </tr>
        </table>
    </div>

    <!-- DATOS PERSONALES Y ACADÉMICOS -->
    <div class="candidate-card">
        <div class="candidate-name">{{ $estudiante->user->name ?? 'Postulante' }}</div>
        <div class="candidate-career">{{ $estudiante->carrera ?? 'Estudiante de Pregrado' }} • {{ $estudiante->subtitulo_profesion ?? 'Ingeniería FICCT' }}</div>
        
        <table class="info-grid">
            <tr>
                <td class="label">Registro Univ. (RU):</td>
                <td class="val">{{ $estudiante->ru ?? 'S/R' }}</td>
                <td class="label">Cédula de Identidad:</td>
                <td class="val">{{ $estudiante->user->ci ?? 'S/N' }} {{ $estudiante->expedicion_ci ? "({$estudiante->expedicion_ci})" : '' }}</td>
            </tr>
            <tr>
                <td class="label">Semestre Actual:</td>
                <td class="val">{{ $estudiante->semestre ? "{$estudiante->semestre}° Semestre" : 'Avanzado' }}</td>
                <td class="label">Correo Electrónico:</td>
                <td class="val">{{ $estudiante->user->email ?? 'Sin correo' }}</td>
            </tr>
            <tr>
                <td class="label">Teléfono / WhatsApp:</td>
                <td class="val">{{ $estudiante->user->telefono ?? 'Sin teléfono' }}</td>
                <td class="label">Ciudad / Ubicación:</td>
                <td class="val">{{ $estudiante->ciudad ?? 'Santa Cruz de la Sierra' }}</td>
            </tr>
            @if($estudiante->idiomas)
            <tr>
                <td class="label">Idiomas:</td>
                <td class="val" colspan="3">{{ $estudiante->idiomas }}</td>
            </tr>
            @endif
        </table>
    </div>

    <!-- PERFIL PROFESIONAL -->
    @if($estudiante->perfil_profesional)
        <div class="section-title">Perfil Profesional</div>
        <div class="section-content">{{ $estudiante->perfil_profesional }}</div>
    @endif

    <!-- FORMACIÓN ACADÉMICA -->
    @if($estudiante->formacion_academica)
        <div class="section-title">Formación Académica</div>
        <div class="section-content">{{ $estudiante->formacion_academica }}</div>
    @endif

    <!-- EXPERIENCIA LABORAL / PROYECTOS -->
    @if($estudiante->experiencia_laboral)
        <div class="section-title">Experiencia Laboral y Proyectos</div>
        <div class="section-content">{{ $estudiante->experiencia_laboral }}</div>
    @endif

    <!-- CURSOS Y CERTIFICACIONES -->
    @if($estudiante->cursos_certificaciones)
        <div class="section-title">Cursos, Certificaciones y Habilidades Clave</div>
        <div class="section-content">{{ $estudiante->cursos_certificaciones }}</div>
    @endif

    <!-- PIE DE PÁGINA CON SELLO DE AUTENTICIDAD -->
    <div class="footer-stamp">
        Documento curricular generado a través del Sistema <strong>FICCT-JOBS</strong> (UAGRM - Grupo 04 SC).<br>
        @if($estudiante->cv_estado === 'APROBADO')
            Validado y certificado con Visto Bueno Oficial para postulación a pasantías y empleos
            @if($estudiante->validador) por {{ $estudiante->validador->name }} @endif
            el {{ $estudiante->cv_validado_at ? date('d/m/Y H:i', strtotime($estudiante->cv_validado_at)) : date('d/m/Y') }}.
        @else
            Documento de referencia para evaluación interna.
        @endif
    </div>

</body>
</html>
