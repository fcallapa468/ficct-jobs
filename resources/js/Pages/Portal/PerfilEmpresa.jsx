import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    BuildingOfficeIcon,
    MapPinIcon,
    BriefcaseIcon,
    CheckCircleIcon,
    ArrowRightIcon,
    CalendarDaysIcon,
    ClockIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

// Cálculo de tiempo transcurrido (ej: Hace 3 horas, Hace 2 días)
const tiempoTranscurrido = (dateStr) => {
    if (!dateStr) return 'Reciente';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHrs < 1) return 'Hace unos momentos';
        if (diffHrs === 1) return 'Hace 1 hora';
        if (diffHrs < 24) return `Hace ${diffHrs} horas`;
        const diffDias = Math.floor(diffHrs / 24);
        if (diffDias === 1) return 'Hace 1 día';
        return `Hace ${diffDias} días`;
    } catch {
        return 'Reciente';
    }
};

export default function PerfilEmpresa({ empresa, siguiendo = false }) {
    const { auth } = usePage().props;
    const [isFollowing, setIsFollowing] = useState(siguiendo);
    const [searchQuery, setSearchQuery] = useState('');
    const ofertas = empresa?.ofertas || [];

    // Colores corporativos configurados por la empresa
    const brandColor = empresa?.color_marca || '#00228a';
    const headerBg = empresa?.color_cabecera_fondo || '#1e1b4b';
    const headerText = empresa?.color_cabecera_texto || '#ffffff';

    const handleFollow = () => {
        if (!auth?.user) {
            router.visit(route('login'));
            return;
        }

        router.post(route('empresas.seguir', empresa.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsFollowing(!isFollowing);
                Swal.fire({
                    title: !isFollowing ? '¡Empresa seguida!' : 'Has dejado de seguir',
                    text: !isFollowing ? `Ahora sigues a ${empresa.nombre_comercial}.` : 'Ya no recibirás alertas de esta empresa.',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                });
            },
        });
    };

    // Filtro de vacantes por texto
    const ofertasFiltradas = ofertas.filter((o) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
            o.titulo?.toLowerCase().includes(q) ||
            o.area?.nombre?.toLowerCase().includes(q) ||
            o.modalidad?.toLowerCase().includes(q) ||
            o.ubicacion?.toLowerCase().includes(q)
        );
    });

    const redes = empresa?.redes_sociales || {};

    return (
        <AppLayout>
            <Head title={`${empresa.nombre_comercial} - Perfil Corporativo - FICCT-JOBS`} />

            {/* ========================================================================= */}
            {/* 1. BARRA SUPERIOR CORPORATIVA PERSONALIZADA (ESTILO TRABAJITO)            */}
            {/* Aplica: color_cabecera_fondo y color_cabecera_texto                        */}
            {/* ========================================================================= */}
            <div
                style={{
                    backgroundColor: headerBg,
                    color: headerText,
                }}
                className="w-full shadow-md py-4 px-4 sm:px-10 flex flex-wrap items-center justify-between gap-4 transition-colors"
            >
                {/* Logo en caja blanca destacada */}
                <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-2xl shadow-xs border border-black/10 flex items-center justify-center shrink-0">
                        <img
                            src={publicAsset(empresa.logo_url && !empresa.logo_url.includes('name=Empresa') ? empresa.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(empresa.nombre_comercial)}&background=0284c7&color=fff&bold=true`)}
                            alt={empresa.nombre_comercial}
                            className="h-9 sm:h-11 w-auto max-w-[140px] object-contain"
                        />
                    </div>
                    <span className="font-black text-sm sm:text-base tracking-tight hidden md:inline">
                        {empresa.nombre_comercial}
                    </span>
                </div>

                {/* Navegación interna estilo Trabajito */}
                <div className="flex items-center gap-4 sm:gap-8 text-xs sm:text-sm font-extrabold">
                    <a
                        href="#vacantes"
                        className="hover:opacity-80 transition-opacity border-b-2 border-current pb-0.5"
                    >
                        Trabajos ({ofertas.length})
                    </a>
                    <a href="#nosotros" className="hover:opacity-80 transition-opacity">
                        Nosotros
                    </a>
                    <a href="#contacto" className="hover:opacity-80 transition-opacity">
                        Contáctanos
                    </a>
                    {empresa.sitio_web && (
                        <a
                            href={empresa.sitio_web.startsWith('http') ? empresa.sitio_web : `https://${empresa.sitio_web}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl border border-current hover:bg-white/15 transition-colors hidden sm:inline-flex items-center gap-1.5"
                        >
                            <span>Sitio Oficial</span>
                            <span>↗</span>
                        </a>
                    )}
                </div>
            </div>

            {/* ========================================================================= */}
            {/* CUERPO PRINCIPAL                                                          */}
            {/* ========================================================================= */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60">
                    <Link href={route('home')} className="hover:underline">Inicio</Link>
                    <span>/</span>
                    <span className="text-theme-text font-bold">Empresas Aliadas</span>
                    <span>/</span>
                    <span className="truncate max-w-xs">{empresa.nombre_comercial}</span>
                </div>

                {/* ========================================================================= */}
                {/* 2. BANNER DE PORTADA (IMAGEN O COLOR DE MARCA)                            */}
                {/* ========================================================================= */}
                <div className="w-full h-44 sm:h-72 rounded-3xl overflow-hidden shadow-md relative bg-slate-900 border border-theme-border">
                    {empresa.banner_url ? (
                        <img
                            src={publicAsset(empresa.banner_url)}
                            alt="Banner corporativo"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div
                            style={{
                                background: `linear-gradient(135deg, ${brandColor} 0%, #1e293b 100%)`,
                            }}
                            className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white relative"
                        >
                            <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" />
                            <div className="relative z-10 space-y-2">
                                <h2 className="text-2xl sm:text-4xl font-black tracking-tight">{empresa.nombre_comercial}</h2>
                                <p className="text-xs sm:text-sm text-white/80 max-w-md mx-auto font-medium">
                                    {empresa.razon_social} • {empresa.sector_industrial || 'Tecnología e Innovación'}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ========================================================================= */}
                {/* 3. SECCIÓN CENTRAL: EMPLEOS EN {EMPRESA} + BUSCADOR                        */}
                {/* ========================================================================= */}
                <div id="vacantes" className="text-center space-y-3 pt-2 max-w-2xl mx-auto px-4">
                    <h1 className="text-2xl sm:text-3xl font-black text-theme-text">
                        Empleos en {empresa.nombre_comercial}
                    </h1>

                    <div>
                        <button
                            type="button"
                            onClick={handleFollow}
                            style={{
                                backgroundColor: isFollowing ? '#059669' : brandColor,
                            }}
                            className="px-6 py-2.5 rounded-xl text-white font-black text-xs shadow-md hover:shadow-lg hover:scale-102 transition-all cursor-pointer inline-flex items-center gap-2"
                        >
                            <span>{isFollowing ? '✓ Siguiendo' : '+ Seguir'}</span>
                        </button>
                    </div>

                    <p className="text-xs sm:text-sm text-theme-text/70 font-semibold">
                        ¡Encuentra tu empleo ideal!
                    </p>

                    {/* Buscador de vacantes de la empresa */}
                    <div className="pt-2">
                        <div className="relative max-w-md mx-auto">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Búsqueda de vacantes en esta empresa..."
                                className="w-full text-xs rounded-2xl bg-white dark:bg-theme-card border border-theme-border text-theme-text pl-4 pr-10 py-3 shadow-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-theme-text/40 text-sm">
                                🔍
                            </span>
                        </div>
                    </div>
                </div>

                {/* ========================================================================= */}
                {/* 4. LISTA DE CONVOCATORIAS ESTILO TRABAJITO                                */}
                {/* ========================================================================= */}
                <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-theme-border/60 pb-2">
                        <h3 className="font-extrabold text-sm sm:text-base text-theme-text">
                            {ofertasFiltradas.length} {ofertasFiltradas.length === 1 ? 'trabajo' : 'trabajos'} en {empresa.nombre_comercial}
                        </h3>
                    </div>

                    {ofertasFiltradas.length > 0 ? (
                        <div className="space-y-3">
                            {ofertasFiltradas.map((o) => (
                                <Link
                                    key={o.id}
                                    href={route('ofertas.show', o.id)}
                                    className="bg-white dark:bg-theme-card border border-theme-border rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl border border-theme-border/80 bg-white p-1.5 shrink-0 flex items-center justify-center shadow-2xs">
                                            <img
                                                src={publicAsset(empresa.logo_url && !empresa.logo_url.includes('name=Empresa') ? empresa.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(empresa.nombre_comercial)}&background=0284c7&color=fff&bold=true`)}
                                                alt="Logo"
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </div>
                                        <div>
                                            <h4 className="font-extrabold text-sm sm:text-base text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase leading-snug">
                                                {o.titulo}
                                            </h4>
                                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-theme-text/60">
                                                <span className="flex items-center gap-1">
                                                    <BriefcaseIcon className="w-3.5 h-3.5" />
                                                    <span>{o.area?.nombre || 'Tecnología'}</span>
                                                </span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                                                    <span>{o.ubicacion || 'Santa Cruz'}</span>
                                                </span>
                                                <span>•</span>
                                                <span className="font-mono text-[11px]">
                                                    {tiempoTranscurrido(o.created_at)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                                                    {o.modalidad}
                                                </span>
                                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                    Destacado
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-theme-border/60">
                                        <span className="text-sm font-black text-theme-text">
                                            {o.salario > 0 ? `Bs. ${Number(o.salario).toLocaleString()}` : 'A convenir'}
                                        </span>
                                        <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                            <span>Ver detalle</span>
                                            <ArrowRightIcon className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="p-12 text-center rounded-3xl bg-white dark:bg-theme-card border border-theme-border">
                            <BriefcaseIcon className="w-10 h-10 mx-auto text-theme-text/30 mb-3" />
                            <h3 className="font-bold text-sm text-theme-text">No se encontraron convocatorias</h3>
                            <p className="text-xs text-theme-text/60 mt-1 max-w-sm mx-auto">
                                No hay vacantes que coincidan con tu búsqueda. Intenta con otro término o sigue a la empresa.
                            </p>
                        </div>
                    )}
                </div>

                {/* ========================================================================= */}
                {/* 5. SECCIÓN NOSOTROS (INFORMACIÓN INSTITUCIONAL)                            */}
                {/* ========================================================================= */}
                <div id="nosotros" className="bg-white dark:bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
                    <h3 className="text-base font-black text-theme-text flex items-center gap-2">
                        <BuildingOfficeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <span>Sobre {empresa.nombre_comercial}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed whitespace-pre-line">
                        {empresa.descripcion || `${empresa.nombre_comercial} es una institución aliada a la Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones (FICCT - UAGRM), comprometida con el reclutamiento, vinculación y formación de estudiantes y profesionales en el área de ${empresa.sector_industrial || 'tecnología'}.`}
                    </p>
                </div>

                {/* ========================================================================= */}
                {/* 6. TARJETA FOOTER "CONTÁCTANOS" (ESTILO TRABAJITO CON COLOR_MARCA)         */}
                {/* ========================================================================= */}
                <div id="contacto" className="pt-4">
                    <div
                        style={{
                            backgroundColor: brandColor,
                        }}
                        className="rounded-3xl p-6 sm:p-10 text-white shadow-xl space-y-6 text-center transition-colors relative overflow-hidden"
                    >
                        <h2 className="text-xl sm:text-2xl font-black tracking-wide">
                            Contáctanos
                        </h2>

                        <div className="max-w-md mx-auto p-4 sm:p-5 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md space-y-2 text-xs sm:text-sm">
                            <div className="flex items-center justify-center gap-2 font-bold text-white">
                                <BriefcaseIcon className="w-4 h-4" />
                                <span>{empresa.sector_industrial || 'Tecnología e Información'}</span>
                            </div>
                            <p className="text-white/90">
                                <strong>Industria primaria:</strong> {empresa.sector_industrial || 'General'}
                            </p>
                            {empresa.sitio_web && (
                                <p className="text-white/90 truncate">
                                    <strong>Sitio web:</strong>{' '}
                                    <a
                                        href={empresa.sitio_web.startsWith('http') ? empresa.sitio_web : `https://${empresa.sitio_web}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline hover:text-white font-mono"
                                    >
                                        {empresa.sitio_web}
                                    </a>
                                </p>
                            )}
                        </div>

                        {/* Redes Sociales y Ubicación */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/20 max-w-md mx-auto text-white/90">
                            {/* Redes Sociales */}
                            <div className="flex items-center gap-3">
                                {redes.linkedin ? (
                                    <a href={redes.linkedin} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                    </a>
                                ) : (
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center opacity-80" title="LinkedIn">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                    </span>
                                )}

                                {redes.facebook ? (
                                    <a href={redes.facebook} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                    </a>
                                ) : (
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center opacity-80" title="Facebook">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                                    </span>
                                )}

                                {redes.instagram ? (
                                    <a href={redes.instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                                    </a>
                                ) : (
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center opacity-80" title="Instagram">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                                    </span>
                                )}
                            </div>

                            {/* Ubicación Pin */}
                            <div className="flex items-center gap-1.5 text-xs text-white/90">
                                <MapPinIcon className="w-4 h-4 text-white shrink-0" />
                                <span>{empresa.direccion || empresa.ubicacion || 'Santa Cruz, Bolivia'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
