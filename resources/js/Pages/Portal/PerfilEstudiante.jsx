import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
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

export default function PerfilEstudiante({ estudiante }) {
    const { auth } = usePage().props;
    const [copied, setCopied] = useState(false);

    const user = estudiante?.user || {};
    const habilidades = estudiante?.habilidades || [];
    const isEmpresa = auth?.user?.rol_nombre === 'EMPRESA' || auth?.user?.rol_id === 4;
    const isOwner = auth?.user?.id === user?.id;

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
            <Head title={`Perfil de ${user.name || 'Estudiante'} - FICCTJobs`} />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60">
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
                                        src={user.foto_perfil || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'Estudiante')}&background=0284c7&color=fff&bold=true`}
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

                                {estudiante.cv_url && (
                                    <a
                                        href={estudiante.cv_url}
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
                                    src="/images/logo/ficct.png"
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
            </div>
        </AppLayout>
    );
}
