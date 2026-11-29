import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import ComunicadosCarousel from '../../Components/ComunicadosCarousel';
import {
    BriefcaseIcon,
    AcademicCapIcon,
    BuildingOfficeIcon,
    CalendarDaysIcon,
    ShieldCheckIcon,
    VideoCameraIcon,
    ChartBarIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    CodeBracketIcon,
    CpuChipIcon,
    WrenchScrewdriverIcon,
    FolderIcon,
    CheckBadgeIcon,
    ChatBubbleIcon,
    ArrowRightIcon,
} from '../../Components/Icons';

export default function Home({ comunicados = [], reels = [], ofertas = [], areas = [], empresas = [], stats = {} }) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get(route('ofertas'), { q: searchQuery.trim() });
        } else {
            router.get(route('ofertas'));
        }
    };

    // Mapeo de iconos sobrios por área tecnológica
    const getAreaIcon = (nombre = '') => {
        const n = nombre.toLowerCase();
        if (n.includes('software') || n.includes('desarrollo') || n.includes('programación')) {
            return <CodeBracketIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
        }
        if (n.includes('redes') || n.includes('telecomunicaciones') || n.includes('cisco')) {
            return <CpuChipIcon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />;
        }
        if (n.includes('seguridad') || n.includes('auditoría') || n.includes('ciber')) {
            return <ShieldCheckIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
        }
        if (n.includes('datos') || n.includes('ia') || n.includes('inteligencia') || n.includes('ciencia')) {
            return <ChartBarIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
        }
        if (n.includes('soporte') || n.includes('sistemas') || n.includes('mantenimiento')) {
            return <WrenchScrewdriverIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
        }
        return <FolderIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    };

    return (
        <AppLayout>
            <Head title="FICCT-JOBS - Portal Laboral Oficial FICCT UAGRM" />

            {/* ========================================================= */}
            {/* HERO SECTION DE ALTO IMPACTO */}
            {/* ========================================================= */}
            <section className="bg-theme-bg pb-6 sm:pb-8">
                <div className="relative h-72 overflow-hidden bg-slate-950 sm:h-[28rem] lg:h-[clamp(35rem,32vw,44rem)]">
                    <img
                        src={publicAsset('/images/ficct-fondo.jpg')}
                        alt=""
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[60%_55%] lg:object-[center_55%]"
                    />
                </div>

                <div className="relative mx-auto -mt-8 max-w-6xl px-4 text-center sm:-mt-20 sm:px-6 lg:-mt-[clamp(8rem,calc(17vw_-_2.5rem),21rem)] lg:px-8">
                    {/* CARRUSEL DE COMUNICADOS & CONVOCATORIAS DE LA CARRERA */}
                    <ComunicadosCarousel comunicados={comunicados} />

                    {/* BUSCADOR HERO ELEGANTE */}
                    <div className="max-w-2xl mx-auto bg-theme-card p-2 rounded-2xl border border-theme-border shadow-sm">
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-grow">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <MagnifyingGlassIcon className="w-5 h-5" />
                                </span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Puesto, tecnología (ej. Java, Laravel, React) o empresa..."
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium border-0 shadow-inner"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-sm text-white transition-all shadow-md hover:shadow-lg shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <span>Buscar Empleos</span>
                                <ArrowRightIcon className="w-4 h-4" />
                            </button>
                        </form>
                    </div>

                    {/* Sugerencias Rápidas */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-xs text-theme-text/80">
                        <span className="opacity-70 font-medium">Búsquedas sugeridas:</span>
                        {['Backend', 'Frontend', 'Pasantía', 'Redes', 'Ciberseguridad', 'Data Science'].map((tag) => (
                            <Link
                                key={tag}
                                href={route('ofertas', { q: tag })}
                                className="px-2.5 py-0.5 rounded-full bg-theme-card hover:bg-blue-500/10 text-theme-text transition-all border border-theme-border"
                            >
                                {tag}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* CONTENIDO PRINCIPAL */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
                {/* ========================================================= */}
                {/* VACANTES DISPONIBLES (JUSTO DEBAJO DEL BANNER) */}
                {/* ========================================================= */}
                <section>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-theme-text tracking-tight">
                                Vacantes Disponibles
                            </h2>
                            <p className="text-xs text-theme-text/60 mt-0.5">
                                Oportunidades laborales y pasantías verificadas recientemente
                            </p>
                        </div>
                        <Link
                            href={route('ofertas')}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            <span>Ver todas ({ofertas.length > 0 ? ofertas.length : 8})</span>
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {ofertas.map((oferta) => (
                            <div
                                key={oferta.id}
                                className="p-5 rounded-2xl bg-theme-card border border-theme-border hover:border-blue-500/40 hover:shadow-lg transition-all flex flex-col justify-between group"
                            >
                                <div>
                                    {/* Header de la Card */}
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <img
                                                src={publicAsset(oferta.empresa?.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(oferta.empresa?.nombre_comercial || 'E')}&background=0284c7&color=fff&bold=true`)}
                                                alt="Logo"
                                                className="w-10 h-10 rounded-xl object-cover border border-theme-border shadow-xs shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-xs text-theme-text truncate">
                                                    {oferta.empresa?.nombre_comercial || 'Empresa Empleadora'}
                                                </h3>
                                                <span className="text-[10px] text-theme-text/60 flex items-center gap-1 truncate">
                                                    <MapPinIcon className="w-3 h-3 text-slate-400 shrink-0" />
                                                    <span>{oferta.ubicacion || 'Santa Cruz, Bolivia'}</span>
                                                </span>
                                            </div>
                                        </div>

                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                                                oferta.modalidad === 'REMOTO'
                                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                                                    : oferta.modalidad === 'HIBRIDO'
                                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                            }`}
                                        >
                                            {oferta.modalidad}
                                        </span>
                                    </div>

                                    {/* Título de la Vacante */}
                                    <Link
                                        href={route('ofertas.show', oferta.id)}
                                        className="text-sm sm:text-base font-extrabold text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2 leading-snug"
                                    >
                                        {oferta.titulo}
                                    </Link>

                                    {/* Resumen */}
                                    <p className="text-xs text-theme-text/70 line-clamp-2 mb-4 leading-relaxed font-normal">
                                        {oferta.descripcion}
                                    </p>

                                    {/* Habilidades */}
                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        {(oferta.habilidades || []).slice(0, 3).map((hab) => (
                                            <span
                                                key={hab.id}
                                                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-theme-bg text-theme-text/80 border border-theme-border"
                                            >
                                                {hab.nombre}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Salario + Botón Postular */}
                                <div className="pt-3 border-t border-theme-border flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-theme-text/60 uppercase font-semibold">Salario mensual</span>
                                        <span className="text-xs sm:text-sm font-black text-theme-text">
                                            {oferta.salario > 0 ? `Bs. ${Number(oferta.salario).toLocaleString()}` : 'A convenir'}
                                        </span>
                                    </div>

                                    <Link
                                        href={route('ofertas.show', oferta.id)}
                                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs"
                                    >
                                        Postularme
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ========================================================= */}
                {/* ÁREAS TECNOLÓGICAS */}
                {/* ========================================================= */}
                <section>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-theme-text tracking-tight">
                                Áreas Profesionales
                            </h2>
                            <p className="text-xs text-theme-text/60 mt-0.5">
                                Convocatorias organizadas según especialidad y perfil técnico
                            </p>
                        </div>
                        <Link
                            href={route('ofertas')}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            <span>Ver catálogo</span>
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                        {areas.map((area) => (
                            <Link
                                key={area.id}
                                href={route('ofertas', { area_id: area.id })}
                                className="p-4 rounded-2xl bg-theme-card border border-theme-border hover:border-blue-500/50 hover:shadow-md transition-all text-center group flex flex-col items-center justify-between min-h-[110px]"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                                    {getAreaIcon(area.nombre)}
                                </div>
                                <h3 className="text-xs font-bold text-theme-text line-clamp-2 leading-tight">
                                    {area.nombre}
                                </h3>
                                <span className="text-[10px] text-theme-text/60 mt-1 font-semibold">
                                    {area.ofertas_count || 0} vacantes
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* ========================================================= */}
                {/* EMPRESAS Y ORGANIZACIONES ALIADAS (PASADA MÁS ABAJO) */}
                {/* ========================================================= */}
                <section className="p-6 sm:p-8 rounded-3xl bg-theme-card/60 border border-theme-border shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-theme-text tracking-tight">
                                Empresas e Instituciones Aliadas
                            </h2>
                            <p className="text-xs text-theme-text/60 mt-0.5">
                                Empresas con convenios y convocatorias activas para la FICCT
                            </p>
                        </div>
                        <Link
                            href={route('ofertas')}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            <span>Ver todas las empresas</span>
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 items-center justify-center">
                        {(empresas && empresas.length > 0 ? empresas : [
                            { id: 1, nombre_comercial: 'Banco FIE', sector_industrial: 'Banca & FinTech' },
                            { id: 2, nombre_comercial: 'Jalasoft', sector_industrial: 'Software Global' },
                            { id: 3, nombre_comercial: 'Droguería INTI', sector_industrial: 'Farmacéutica' },
                            { id: 4, nombre_comercial: 'Sofía LTDA.', sector_industrial: 'Agroindustria' },
                            { id: 5, nombre_comercial: 'Tigo Bolivia', sector_industrial: 'Telecomunicaciones' },
                        ]).map((emp) => (
                            <Link
                                key={emp.id}
                                href={route('ofertas', { q: emp.nombre_comercial })}
                                className="p-3.5 rounded-2xl bg-theme-bg/80 hover:bg-theme-bg border border-theme-border hover:border-blue-500/50 hover:shadow-md transition-all flex items-center gap-3 group"
                            >
                                <img
                                    src={publicAsset(emp.logo_url && !emp.logo_url.includes('name=Empresa') ? emp.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial)}&background=0284c7&color=fff&bold=true`)}
                                    alt={emp.nombre_comercial}
                                    className="w-9 h-9 rounded-xl object-cover border border-theme-border/60 shrink-0 shadow-xs"
                                />
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-bold text-theme-text truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {emp.nombre_comercial}
                                    </h4>
                                    <span className="text-[10px] text-theme-text/60 truncate block">
                                        {emp.sector_industrial || 'Empresa Aliada'}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="como-funciona" className="border-t border-theme-border pt-8">
                    <div className="mb-5">
                        <h2 id="como-funciona" className="text-xl font-extrabold text-theme-text sm:text-2xl">
                            ¿Cómo funciona FICCT-JOBS?
                        </h2>
                        <p className="mt-1 text-sm text-theme-text/75">Del registro a la entrevista, en tres pasos.</p>
                    </div>

                    <ol className="grid gap-4 md:grid-cols-3">
                        {[
                            { icon: AcademicCapIcon, titulo: 'Crea tu perfil y sube tu CV', texto: 'Regístrate con tu RU y carrera. Sube tu currículum en PDF para que Dirección o Secretaría lo revise.' },
                            { icon: BriefcaseIcon, titulo: 'Explora ofertas y postula', texto: 'Busca vacantes y pasantías por área o modalidad. Con tu CV aprobado, puedes enviar tu postulación.' },
                            { icon: ChatBubbleIcon, titulo: 'Sigue tu postulación', texto: 'Consulta el estado desde tu panel. Si la empresa te contacta, coordina la entrevista por el chat.' },
                        ].map(({ icon: Icon, titulo, texto }) => (
                            <li key={titulo} className="rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm sm:p-6">
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                    <Icon aria-hidden="true" className="h-5 w-5" />
                                </div>
                                <h3 className="font-bold text-theme-text">{titulo}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-theme-text/75">{texto}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section aria-labelledby="explorar-o-publicar" className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/40 sm:p-8">
                    <div className="max-w-lg">
                        <h2 id="explorar-o-publicar" className="text-xl font-extrabold text-theme-text sm:text-2xl">
                            Encuentra o publica una oportunidad
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-theme-text/75">
                            Explora vacantes y pasantías de la FICCT. Si representas a una empresa, consulta cómo registrar tu organización y publicar una oferta.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href={route('ofertas')}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                        >
                            <BriefcaseIcon aria-hidden="true" className="h-4 w-4" />
                            Explorar vacantes
                        </Link>
                        <Link
                            href={route('empresas.bienvenida')}
                            className="inline-flex items-center gap-2 rounded-xl border border-theme-border bg-theme-card px-5 py-3 text-sm font-bold text-theme-text transition-colors hover:border-blue-500"
                        >
                            <BuildingOfficeIcon aria-hidden="true" className="h-4 w-4" />
                            Portal para Empresas
                        </Link>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
