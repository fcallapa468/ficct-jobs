import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    AcademicCapIcon,
    BuildingOfficeIcon,
    ChatBubbleIcon,
    DocumentTextIcon,
    MapPinIcon,
    BriefcaseIcon,
    CheckCircleIcon,
    SparklesIcon,
    ClockIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

export default function PerfilEstudiante({ estudiante, historial_postulaciones = [], volver_a_vacantes = false }) {
    const { auth } = usePage().props;
    const [copied, setCopied] = useState(false);

    const user = estudiante?.user || {};
    const habilidades = estudiante?.habilidades || [];
    const isEmpresa = auth?.user?.rol_nombre === 'EMPRESA' || auth?.user?.rol_id === 4;
    const isOwner = auth?.user?.id === user?.id;
    const isAdmin = auth?.user?.rol_id === 1 || auth?.user?.rol_id === 2 || auth?.user?.rol_nombre === 'DIRECTOR' || auth?.user?.rol_nombre === 'SECRETARIA' || auth?.user?.rol_nombre === 'ADMIN';
    const solicitudesPendientes = historial_postulaciones.filter((solicitud) => solicitud.estado === 'PENDIENTE_INSTITUCIONAL');
    const regreso = volver_a_vacantes
        ? route('dashboard', { tab: 'ofertas' }) + '#solicitudes-pendientes'
        : route('dashboard', isAdmin ? { tab: 'estudiantes' } : {});

    const revisarSolicitud = async (solicitud, rechazar = false) => {
        const dialogo = rechazar ? {
            title: 'Rechazar postulación',
            text: 'El estudiante verá el motivo que indiques.',
            input: 'textarea',
            inputLabel: 'Motivo del rechazo',
            inputAttributes: { maxlength: '1000' },
            inputValidator: (value) => value.trim() ? undefined : 'Escribe el motivo del rechazo.',
            confirmButtonText: 'Rechazar postulación',
            confirmButtonColor: '#be123c',
        } : {
            title: '¿Aprobar y enviar a la empresa?',
            text: solicitud.oferta,
            icon: 'question',
            confirmButtonText: 'Aprobar y enviar',
        };
        const result = await Swal.fire({ ...dialogo, showCancelButton: true, cancelButtonText: 'Cancelar' });
        if (!result.isConfirmed) return;

        const datos = rechazar
            ? { estado: 'RECHAZAR_INSTITUCIONAL', motivo: result.value.trim() }
            : { estado: 'APROBAR_INSTITUCIONAL' };
        router.patch(route('dashboard.postulaciones.estado', solicitud.id), datos, {
            preserveScroll: true,
            onSuccess: (page) => Swal.fire(
                rechazar ? 'Postulación rechazada' : 'Postulación enviada',
                page.props.flash?.success,
                'success',
            ),
            onError: (errors) => Swal.fire('No se pudo completar la revisión', errors.motivo || errors.solicitud, 'warning'),
        });
    };

    const handleValidarCv = (accion) => {
        const onError = (errors) => Swal.fire('Revisa el CV', errors.cv_url, 'warning');
        if (accion === 'APROBAR') {
            Swal.fire({
                title: '¿Otorgar Visto Bueno Oficial?',
                text: 'El CV en PDF de este estudiante quedará aprobado institucionalmente y habilitado para que las empresas empleadoras lo vean en sus postulaciones.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#64748b',
                confirmButtonText: '✓ Sí, Otorgar Visto Bueno',
                cancelButtonText: 'Cancelar',
            }).then((res) => {
                if (res.isConfirmed) {
                    router.post(route('dashboard.estudiantes.validar_cv', estudiante.id), {
                        accion: 'APROBAR',
                        cv_url: estudiante.cv_url,
                    }, {
                        preserveScroll: true,
                        onError,
                        onSuccess: () => {
                            Swal.fire({
                                title: '¡Visto Bueno Otorgado!',
                                text: 'El CV ha sido aprobado oficialmente y ya está disponible para las empresas.',
                                icon: 'success',
                                timer: 2000,
                                showConfirmButton: false,
                            });
                        },
                    });
                }
            });
        } else {
            Swal.fire({
                title: 'Observar Curriculum Vitae',
                text: 'Ingresa las observaciones o correcciones académicas requeridas en el CV del estudiante:',
                input: 'textarea',
                inputPlaceholder: 'Ej: El CV no especifica carrera ni materias aprobadas, o el documento está desactualizado...',
                showCancelButton: true,
                confirmButtonColor: '#f59e0b',
                cancelButtonColor: '#64748b',
                confirmButtonText: 'Registrar Observación',
                cancelButtonText: 'Cancelar',
                inputValidator: (value) => {
                    if (!value || !value.trim()) {
                        return 'Debes ingresar el motivo de la observación.';
                    }
                },
            }).then((res) => {
                if (res.isConfirmed && res.value) {
                    router.post(route('dashboard.estudiantes.validar_cv', estudiante.id), {
                        accion: 'OBSERVAR',
                        observaciones: res.value.trim(),
                        cv_url: estudiante.cv_url,
                    }, {
                        preserveScroll: true,
                        onError,
                        onSuccess: () => {
                            Swal.fire({
                                title: '¡Observación Registrada!',
                                text: 'Se ha registrado la observación y se notificará al estudiante.',
                                icon: 'warning',
                                timer: 2000,
                                showConfirmButton: false,
                            });
                        },
                    });
                }
            });
        }
    };

    const copyProfileLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        Swal.fire({
            title: '¡Enlace copiado!',
            text: 'El enlace público a este perfil fue copiado al portapapeles.',
            icon: 'success',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2500,
        });
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <AppLayout>
            <Head title={`Perfil de ${user.name || 'Estudiante'} - FICCT-JOBS`} />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60">
                    {auth?.user && (
                        <>
                            <Link
                                href={regreso}
                                className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
                            >
                                {volver_a_vacantes ? '← Volver a Supervisión de Vacantes' : isAdmin ? '← Volver a Seguimiento' : '← Panel de Control'}
                            </Link>
                            <span>/</span>
                        </>
                    )}
                    <Link href={route('home')} className="hover:underline">Inicio</Link>
                    <span>/</span>
                    <span className="text-theme-text font-bold">Perfil Universitario</span>
                    <span>/</span>
                    <span className="truncate max-w-xs">{user.name}</span>
                </div>

                {/* TARJETA PRINCIPAL DEL PERFIL */}
                <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm">
                    {/* Header Banner */}
                    <div className="h-32 sm:h-40 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 relative p-6 flex items-end justify-between">
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-[11px] font-bold border border-white/20">
                                FICCT • UAGRM
                            </span>
                        </div>
                    </div>

                    {/* Contenido Superior con Avatar Superpuesto */}
                    <div className="px-6 sm:px-8 pb-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                <div className="relative -mt-16 sm:-mt-20 shrink-0">
                                    <img
                                        src={publicAsset(user.foto_perfil || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'Estudiante')}&background=0284c7&color=fff&bold=true`)}
                                        alt={user.name}
                                        className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-theme-card shadow-xl bg-theme-card"
                                    />
                                    <span className="absolute bottom-2 right-2 w-4 h-4 bg-emerald-500 border-2 border-theme-card rounded-full" title="Perfil Universitario Activo" />
                                </div>

                                <div className="pt-2 sm:pt-0 pb-1">
                                    <h1 className="text-xl sm:text-2xl font-black text-theme-text flex items-center gap-2">
                                        <span>{user.name}</span>
                                        <CheckCircleIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" title="Estudiante Verificado FICCT" />
                                    </h1>
                                    <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">
                                        {estudiante.carrera} • {estudiante.semestre ? `${estudiante.semestre}º Semestre` : 'Estudiante'}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-theme-text/60">
                                        <span className="font-mono bg-theme-bg px-2 py-0.5 rounded border border-theme-border font-bold">
                                            RU: {estudiante.ru}
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                                            {estudiante.ciudad || 'Santa Cruz de la Sierra, Bolivia'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Botones de Acción */}
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={copyProfileLink}
                                    className="px-4 py-2.5 rounded-xl border border-theme-border hover:bg-black/5 dark:hover:bg-white/5 font-bold text-xs text-theme-text transition-all flex items-center gap-2 shadow-xs cursor-pointer"
                                >
                                    <span>{copied ? '✓ Enlace Copiado' : '🔗 Compartir Perfil'}</span>
                                </button>

                                {/* Botón Descargar CV: Oculto en vista pública. Solo visible para el dueño del perfil o autoridades */}
                                {(isOwner || isAdmin) && estudiante.cv_url && (
                                    <a
                                        href={route('dashboard.estudiantes.cv', estudiante.id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-sm"
                                    >
                                        <DocumentTextIcon className="w-4 h-4" />
                                        <span>Descargar CV</span>
                                    </a>
                                )}

                                {isEmpresa && (
                                    <Link
                                        href={route('chat.directo', user.id)}
                                        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                                    >
                                        <ChatBubbleIcon className="w-4 h-4" />
                                        <span>Contactar para Entrevista</span>
                                    </Link>
                                )}

                                {isOwner && (
                                    <Link
                                        href={route('dashboard', { tab: 'perfil' })}
                                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm"
                                    >
                                        <span>Editar Mi Perfil</span>
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Estado de Búsqueda Laboral */}
                        <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                                    Disponibilidad: {estudiante.estado_busqueda || 'Abierto a oportunidades laborales y pasantías'}
                                </span>
                            </div>
                            <span className="text-[11px] font-bold text-theme-text/60">
                                Modalidad: Presencial / Híbrido / Remoto
                            </span>
                        </div>
                    </div>
                </div>

                {/* FILTRO INSTITUCIONAL: REVISIÓN Y VISTO BUENO DE CV (DIRECCIÓN / SECRETARÍA) */}
                {isAdmin && (
                    <div id="revision-cv" className="scroll-mt-24 bg-theme-card border-2 border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-theme-border/60">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg shrink-0">
                                    🏛️
                                </div>
                                <div>
                                    <h2 className="text-sm font-black text-theme-text uppercase tracking-wider">
                                        Filtro Institucional: Revisión de Currículum Vitae
                                    </h2>
                                    <p className="text-[11px] text-theme-text/60">
                                        Dirección y Secretaría de Carrera: otorgar visto bueno oficial para habilitar postulaciones a empresas
                                    </p>
                                </div>
                            </div>

                            <div>
                                {estudiante.cv_estado === 'APROBADO' ? (
                                    <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5 shadow-xs">
                                        <span>✓ CV Aprobado Oficialmente</span>
                                    </span>
                                ) : estudiante.cv_estado === 'OBSERVADO' ? (
                                    <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1.5 shadow-xs">
                                        <span>⚠️ CV Con Observaciones</span>
                                    </span>
                                ) : estudiante.cv_url ? (
                                    <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center gap-1.5 animate-pulse shadow-xs">
                                        <span>⏳ Pendiente de Aprobación</span>
                                    </span>
                                ) : (
                                    <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                        Sin CV Cargado
                                    </span>
                                )}
                            </div>
                        </div>

                        {estudiante.cv_observaciones && (
                            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                                <strong className="block text-[11px] font-bold">Observación registrada para el estudiante:</strong>
                                <p className="mt-0.5">{estudiante.cv_observaciones}</p>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            {estudiante.cv_url ? (
                                <a
                                    href={route('dashboard.estudiantes.cv', estudiante.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-xs"
                                >
                                    <DocumentTextIcon className="w-4 h-4" />
                                    <span>Visualizar CV Oficial (PDF)</span>
                                </a>
                            ) : (
                                <span className="text-xs text-theme-text/50 italic">
                                    El alumno aún no ha subido su archivo de CV.
                                </span>
                            )}

                            <div className="flex items-center gap-2">
                                {estudiante.cv_url && estudiante.cv_estado !== 'APROBADO' && (
                                    <button
                                        type="button"
                                        onClick={() => handleValidarCv('APROBAR')}
                                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                                    >
                                        <span>✓ Otorgar Visto Bueno</span>
                                    </button>
                                )}
                                {estudiante.cv_url && estudiante.cv_estado !== 'OBSERVADO' && (
                                    <button
                                        type="button"
                                        onClick={() => handleValidarCv('OBSERVAR')}
                                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                                    >
                                        <span>⚠️ Observar CV</span>
                                    </button>
                                )}
                                {estudiante.cv_estado === 'APROBADO' && (
                                    <button
                                        type="button"
                                        onClick={() => handleValidarCv('OBSERVAR')}
                                        className="px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-bold text-xs transition-all cursor-pointer"
                                        title="Re-observar si se requiere corrección"
                                    >
                                        <span>Re-observar CV</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* AVISO DE OBSERVACIÓN PARA EL ESTUDIANTE */}
                {isOwner && estudiante.cv_estado === 'OBSERVADO' && estudiante.cv_observaciones && (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                        <strong className="font-bold flex items-center gap-1.5 text-sm">
                            <span>⚠️</span> Observaciones de Dirección / Secretaría de Carrera
                        </strong>
                        <p>{estudiante.cv_observaciones}</p>
                        <p className="text-[11px] text-amber-700 dark:text-amber-400 pt-1">
                            Por favor, ingresa a la pestaña "Mi Perfil" para corregir tu información o actualizar tu PDF y solicitar una nueva revisión.
                        </p>
                    </div>
                )}

                {/* GRID DE DETALLES: 2 COLUMNAS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* COLUMNA IZQUIERDA (2/3): BIO, FORMACIÓN Y EXPERIENCIA */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Perfil Profesional */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
                            <h2 className="text-sm font-black text-theme-text uppercase tracking-wider flex items-center gap-2">
                                <SparklesIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                <span>Perfil Profesional & Objetivos</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed whitespace-pre-line">
                                {estudiante.perfil_profesional || 'Estudiante universitario de la Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones (FICCT - UAGRM), con enfoque en el desarrollo de software, análisis y resolución de problemas técnicos.'}
                            </p>
                        </div>

                        {/* Formación Académica */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
                            <h2 className="text-sm font-black text-theme-text uppercase tracking-wider flex items-center gap-2">
                                <AcademicCapIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                <span>Formación Académica</span>
                            </h2>
                            <div className="p-4 rounded-2xl bg-theme-bg border border-theme-border flex items-start gap-3.5">
                                <img
                                    src={publicAsset('/images/logo/ficct.png')}
                                    alt="FICCT"
                                    className="w-10 h-10 object-contain shrink-0 mt-0.5"
                                />
                                <div>
                                    <h3 className="font-extrabold text-xs sm:text-sm text-theme-text">
                                        {estudiante.carrera}
                                    </h3>
                                    <p className="text-xs text-theme-text/70 mt-0.5">
                                        Facultad de Cs. de la Computación y Telecomunicaciones • UAGRM
                                    </p>
                                    <span className="inline-block mt-2 px-2.5 py-1 rounded-md bg-blue-600 text-white font-bold text-[11px] shadow-xs">
                                        {estudiante.semestre ? `Cursando ${estudiante.semestre}º Semestre` : 'Estudiante Regular'}
                                    </span>
                                </div>
                            </div>

                            {estudiante.formacion_academica && (
                                <p className="text-xs text-theme-text/80 whitespace-pre-line leading-relaxed pt-2">
                                    {estudiante.formacion_academica}
                                </p>
                            )}
                        </div>

                        {/* Experiencia / Proyectos */}
                        {estudiante.experiencia_laboral && (
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
                                <h2 className="text-sm font-black text-theme-text uppercase tracking-wider flex items-center gap-2">
                                    <BriefcaseIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <span>Experiencia Laboral & Proyectos</span>
                                </h2>
                                <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed whitespace-pre-line">
                                    {estudiante.experiencia_laboral}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* COLUMNA DERECHA (1/3): HABILIDADES Y DATOS DE CONTACTO */}
                    <div className="space-y-6">
                        {/* Habilidades Técnicas y Blandas */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-xs space-y-4">
                            <h2 className="text-sm font-black text-theme-text uppercase tracking-wider">
                                Habilidades & Competencias
                            </h2>

                            {habilidades.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                    {habilidades.map((h) => (
                                        <span
                                            key={h.id}
                                            className="px-2.5 py-1 rounded-xl bg-theme-bg border border-theme-border text-xs font-semibold text-theme-text hover:border-blue-500/50 transition-colors"
                                        >
                                            {h.nombre}
                                            {h.pivot?.nivel && (
                                                <span className="ml-1 text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                                                    • {h.pivot.nivel}
                                                </span>
                                            )}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-theme-text/60 italic">
                                    No hay habilidades registradas aún.
                                </p>
                            )}
                        </div>

                        {/* Información Institucional */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-xs space-y-3 text-xs">
                            <h2 className="text-sm font-black text-theme-text uppercase tracking-wider mb-2">
                                Información Institucional
                            </h2>

                            <div className="flex items-center justify-between py-1.5 border-b border-theme-border/60">
                                <span className="text-theme-text/60">Registro Universitario:</span>
                                <strong className="text-theme-text font-mono">{estudiante.ru}</strong>
                            </div>

                            <div className="flex items-center justify-between py-1.5 border-b border-theme-border/60">
                                <span className="text-theme-text/60">Facultad:</span>
                                <strong className="text-theme-text">FICCT UAGRM</strong>
                            </div>

                            <div className="flex items-start justify-between py-1.5 border-b border-theme-border/60 gap-2">
                                <span className="text-theme-text/60 shrink-0">Carrera Oficial:</span>
                                <strong className="text-theme-text text-right">{estudiante.carrera}</strong>
                            </div>

                            {user.linkedin_url && (
                                <div className="pt-2">
                                    <a
                                        href={user.linkedin_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-2 px-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <span>Ver Perfil de LinkedIn</span>
                                        <span className="text-xs">↗</span>
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {isAdmin && (
                    <section aria-labelledby="titulo-revision-postulaciones" className="space-y-4 rounded-3xl border border-theme-border bg-theme-card p-6 shadow-sm sm:p-7">
                        <h2 id="titulo-revision-postulaciones" className="text-lg font-black text-theme-text">Postulaciones pendientes de revisión</h2>
                        {solicitudesPendientes.length === 0 && (
                            <p className="text-sm text-theme-text/70">No hay solicitudes pendientes.</p>
                        )}
                        {solicitudesPendientes.map((solicitud) => (
                            <article key={solicitud.id} id={`revision-postulacion-${solicitud.id}`} className="flex scroll-mt-24 flex-col gap-3 rounded-xl border border-theme-border p-4 target:border-blue-500 lg:flex-row lg:items-center lg:justify-between">
                                <div className="min-w-0 space-y-1 break-words text-sm text-theme-text">
                                    <h3 className="font-bold">{solicitud.oferta} · {solicitud.empresa}</h3>
                                    <p>{user.name} · RU {estudiante.ru}</p>
                                    <p className="whitespace-pre-wrap text-xs text-theme-text/70">{solicitud.mensaje}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <a href={route('dashboard.postulaciones.cv', solicitud.id)} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-theme-border px-3 py-2 text-xs font-bold text-theme-text">
                                        Ver PDF de la solicitud
                                    </a>
                                    <button type="button" onClick={() => revisarSolicitud(solicitud)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white">
                                        Aprobar y enviar
                                    </button>
                                    <button type="button" onClick={() => revisarSolicitud(solicitud, true)} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40">
                                        Rechazar postulación
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>
                )}

                {/* HISTORIAL COMPLETO DE POSTULACIONES DEL ESTUDIANTE (EXCLUSIVO PARA DIRECTOR Y SECRETARÍA) */}
                {isAdmin && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-theme-border/60">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                    <BriefcaseIcon className="w-4 h-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-black text-theme-text uppercase tracking-wider">
                                        Historial de Postulaciones y Convocatorias
                                    </h2>
                                    <p className="text-[11px] text-theme-text/60">
                                        Seguimiento confidencial de procesos de selección y pasantías registradas por el postulante
                                    </p>
                                </div>
                            </div>
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-theme-bg border border-theme-border text-theme-text/70 w-fit">
                                {historial_postulaciones.length} postulación{historial_postulaciones.length !== 1 ? 'es' : ''}
                            </span>
                        </div>

                        {historial_postulaciones.length > 0 ? (
                            <div className="divide-y divide-theme-border/60">
                                {historial_postulaciones.map((h) => (
                                    <div key={h.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:bg-theme-bg/30 px-2 rounded-xl transition-colors">
                                        <div className="flex items-start gap-3">
                                            {h.empresa_logo ? (
                                                <img
                                                    src={publicAsset(h.empresa_logo)}
                                                    alt={h.empresa}
                                                    className="w-10 h-10 rounded-xl object-contain border border-theme-border bg-theme-bg p-1 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center justify-center font-black text-blue-600 shrink-0 text-sm">
                                                    {h.empresa?.charAt(0) || 'E'}
                                                </div>
                                            )}
                                            <div>
                                                <h3 className="font-extrabold text-sm text-theme-text">
                                                    {h.oferta}
                                                </h3>
                                                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-theme-text/60">
                                                    <span className="font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                                                        <BuildingOfficeIcon className="w-3.5 h-3.5" />
                                                        {h.empresa}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                                                        Postulado: {h.fecha}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                                            {h.evaluacion && (
                                                <div className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold">
                                                    <span>⭐ {h.evaluacion.calificacion}/10 Evaluado</span>
                                                    {h.evaluacion.comentarios && (
                                                        <span className="block text-[10px] text-emerald-600/80 italic font-normal max-w-xs truncate">
                                                            "{h.evaluacion.comentarios}"
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                h.estado === 'CONTRATADO'
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                                : h.estado === 'NO_SELECCIONADO'
                                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                                : h.estado === 'PRESELECCIONADO'
                                                ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                                            }`}>
                                                {h.estado === 'CONTRATADO' ? '✓ Pasantía / Contratado' : h.estado}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-6 text-center text-xs text-theme-text/50 italic">
                                El estudiante aún no registra postulaciones en convocatorias laborales.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
