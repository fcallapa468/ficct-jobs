import { publicAsset } from '../publicAsset.js';
import { appPath } from '../appPath.js';
import React, { useState, useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AudienceSwitcher from '../Components/AudienceSwitcher';
import Dropdown from '../Components/Dropdown';
import {
    BriefcaseIcon,
    ChartBarIcon,
    ChatBubbleIcon,
    CogIcon,
    ArrowRightOnRectangleIcon,
    AcademicCapIcon,
    BuildingOfficeIcon,
    ShieldCheckIcon,
    GlobeAltIcon,
    UserIcon,
    ArrowTrendingUpIcon,
    CreditCardIcon,
    MegaphoneIcon,
    StarIcon,
    VideoCameraIcon,
    KeyIcon,
    UsersIcon,
} from '../Components/Icons';
import Swal from 'sweetalert2';

const menuAdministrativo = {
    'admin.resumen': ChartBarIcon,
    'admin.estudiantes': UsersIcon,
    'cuentas-estudiantes': KeyIcon,
    'admin.empresas': BuildingOfficeIcon,
    'admin.ofertas': BriefcaseIcon,
    'comun.chat': ChatBubbleIcon,
    'admin.pasantias': AcademicCapIcon,
    'estudiante.calificaciones': StarIcon,
    'admin.comunicados': MegaphoneIcon,
    'admin.finanzas': CreditCardIcon,
    'admin.visitas': ArrowTrendingUpIcon,
    'admin.bitacora': ShieldCheckIcon,
};
const ordenAdministrativo = new Map(Object.keys(menuAdministrativo).map((slug, index) => [slug, index]));

export default function DashboardLayout({ title = 'Panel de Control', subtitle = '', children }) {
    const { auth, flash, visitas_pagina, unread_messages_count } = usePage().props;
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('dashboard_sidebar_collapsed');
        if (saved !== null) {
            setIsCollapsed(saved === 'true');
        }
    }, []);

    const toggleSidebar = () => {
        setIsCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem('dashboard_sidebar_collapsed', next);
            return next;
        });
    };

    // Flash Toast alerts
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: flash.success,
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
            });
        }
        if (flash?.error) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: flash.error,
                showConfirmButton: false,
                timer: 3500,
                timerProgressBar: true,
            });
        }
    }, [flash]);

    const user = auth?.user;
    const miPerfilHref = user?.rol_id === 3 || user?.rol_id === 4
        ? route('dashboard', { tab: 'perfil' })
        : route('dashboard');
    const menuItems = auth?.menu || [];
    const empresaReelsItem = { id: 'empresa-reels', slug: 'empresa.reels', nombre: 'Reels', ruta: '/dashboard?tab=reels' };
    const sidebarItems = user?.rol_nombre === 'EMPRESA' && !menuItems.some((item) => item.slug === empresaReelsItem.slug)
        ? [...menuItems, empresaReelsItem]
        : [...menuItems];
    const esAdministrativo = ['DIRECTOR', 'SECRETARIA'].includes(user?.rol_nombre);
    if (esAdministrativo) {
        if (!sidebarItems.some((item) => item.slug === 'cuentas-estudiantes')) {
            sidebarItems.push({
                id: 'cuentas-estudiantes',
                slug: 'cuentas-estudiantes',
                nombre: 'Cuentas de estudiantes',
                ruta: '/dashboard/cuentas-estudiantes',
            });
        }
        sidebarItems.sort((a, b) =>
            (ordenAdministrativo.get(a.slug) ?? ordenAdministrativo.size) -
            (ordenAdministrativo.get(b.slug) ?? ordenAdministrativo.size)
        );
    }

    const currentUrl = new URL(usePage().url, window.location.origin);
    const currentPath = appPath(currentUrl.pathname);
    const currentQuery = currentUrl.searchParams.get('tab') || '';
    const dashboardPath = new URL(route('dashboard')).pathname;

    const isItemActive = (href) => {
        const destination = new URL(href, window.location.origin);
        if (destination.pathname !== currentPath || destination.origin !== currentUrl.origin) {
            return false;
        }
        if (currentPath === dashboardPath) {
            const tab = destination.searchParams.get('tab');
            const defaultTabs = ['', 'resumen', 'candidatos', 'tablero'];
            return tab ? currentQuery === tab || (!currentQuery && defaultTabs.includes(tab)) : defaultTabs.includes(currentQuery);
        }
        return true;
    };

    const renderSidebarIcon = (item) => {
        const slug = (item.slug || '').toLowerCase();
        const name = (item.nombre || '').toLowerCase();
        const icon = item.icono || '';
        const IconoAdministrativo = esAdministrativo ? menuAdministrativo[slug] : null;

        if (IconoAdministrativo) {
            return <IconoAdministrativo className="h-5 w-5 shrink-0" aria-hidden="true" />;
        }

        if (slug.includes('perfil_empresa') || name.includes('perfil de la empresa') || name.includes('perfil de empresa')) {
            return <BuildingOfficeIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('reel') || name.includes('reel') || icon.includes('🎬') || icon.includes('🎥')) {
            return <VideoCameraIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('calificacion') || name.includes('calificacion') || slug.includes('ranking') || name.includes('ranking') || icon.includes('⭐')) {
            return <StarIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('comunicado') || name.includes('comunicado') || icon.includes('📢')) {
            return <MegaphoneIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('perfil') || name.includes('perfil') || icon.includes('👤')) {
            return <UserIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('pasantia') || name.includes('pasantía') || slug.includes('desempeño') || name.includes('desempeño') || slug.includes('postulacion') || name.includes('postulacion') || icon.includes('🎓')) {
            return <AcademicCapIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('visita') || slug.includes('trafico') || name.includes('tráfico')) {
            return <ArrowTrendingUpIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('oferta') || slug.includes('vacante') || name.includes('vacante') || icon.includes('💼')) {
            return <BriefcaseIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('chat') || slug.includes('mensaje') || name.includes('chat') || icon.includes('💬')) {
            return <ChatBubbleIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('portal') || name.includes('portal') || icon.includes('🌐')) {
            return <GlobeAltIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('finanza') || name.includes('finanza') || icon.includes('💳')) {
            return <CreditCardIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('empresa') || name.includes('empresa') || icon.includes('🏢')) {
            return <BuildingOfficeIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('seguridad') || slug.includes('bitacora') || icon.includes('🛡️')) {
            return <ShieldCheckIcon className="w-5 h-5 shrink-0" />;
        }
        if (slug.includes('tablero') || name.includes('tablero') || slug.includes('resumen') || slug.includes('grafico') || slug.includes('dashboard') || icon.includes('📊')) {
            return <ChartBarIcon className="w-5 h-5 shrink-0" />;
        }
        return <BriefcaseIcon className="w-5 h-5 shrink-0" />;
    };

    return (
        <div className="min-h-screen flex bg-theme-bg text-theme-text font-sans antialiased transition-colors duration-300">
            {/* BACKDROP MÓVIL */}
            {isMobileOpen && (
                <div
                    onClick={() => setIsMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
                />
            )}

            {/* ==================================================== */}
            {/* SIDEBAR LATERAL COLAPSABLE (MENÚ DESDE BASE DE DATOS) */}
            {/* ==================================================== */}
            <aside
                className={`fixed lg:sticky top-0 h-screen z-50 flex flex-col justify-between transition-all duration-300 ease-in-out border-r border-theme-border bg-theme-card shadow-xl lg:shadow-none ${
                    isCollapsed ? 'w-20' : 'w-72'
                } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                {/* CABECERA DEL SIDEBAR */}
                <div className="p-4 border-b border-theme-border/70 flex items-center justify-between shrink-0">
                    <Link href={route('dashboard')} className="flex items-center gap-3 overflow-hidden group">
                        <img
                            src={publicAsset('/images/logo/ficct.png')}
                            alt="Escudo FICCT UAGRM"
                            className="w-10 h-10 object-contain shrink-0 group-hover:scale-105 transition-transform drop-shadow-xs"
                        />
                        {!isCollapsed && (
                            <div className="flex flex-col whitespace-nowrap overflow-hidden transition-all duration-200">
                                <span className="font-black text-lg tracking-tight leading-tight text-theme-text">
                                    FICCT<span className="text-blue-600 dark:text-blue-400">-JOBS</span>
                                </span>
                                <span className="text-[9px] font-bold uppercase tracking-wider text-theme-text/50 leading-tight">
                                    UAGRM • {user?.rol_nombre === 'DIRECTOR'
                                        ? 'Panel de Dirección'
                                        : (user?.rol_nombre === 'EMPRESA' ? 'Portal Reclutador' : 'Portal Postulante')}
                                </span>
                            </div>
                        )}
                    </Link>

                    {/* Botón de colapsar en escritorio */}
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="hidden lg:flex p-1.5 rounded-lg text-theme-text/60 hover:text-blue-600 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        title={isCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
                    >
                        <svg
                            className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                        </svg>
                    </button>

                    {/* Botón cerrar en móvil */}
                    <button
                        type="button"
                        onClick={() => setIsMobileOpen(false)}
                        className="lg:hidden p-1.5 rounded-lg text-theme-text/60 hover:text-red-500"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* MENÚ DE NAVEGACIÓN DINÁMICO DESDE BASE DE DATOS (Requisito 2) */}
                <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2 scrollbar-thin">
                    {!isCollapsed && (
                        <div className="px-3 text-[10px] font-black tracking-wider uppercase text-theme-text/40 mb-2">
                            Módulos de Gestión
                        </div>
                    )}

                    {sidebarItems.map((item) => {
                        const href = appPath(item.ruta);
                        const active = isItemActive(href);
                        return (
                            <Link
                                key={item.id}
                                href={href}
                                className={`flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 group relative ${
                                    active
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                        : 'text-slate-600 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400'
                                }`}
                                title={item.nombre}
                                aria-current={active ? 'page' : undefined}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="shrink-0">{renderSidebarIcon(item)}</div>
                                    {!isCollapsed && <span className="truncate">{item.nombre}</span>}
                                </div>
                                {!isCollapsed && item.slug === 'comun.chat' && unread_messages_count > 0 && (
                                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white animate-pulse">
                                        {unread_messages_count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>

                {/* PIE DEL SIDEBAR: USUARIO & AJUSTES */}
                <div className="p-3 border-t border-theme-border/70 bg-theme-bg/50 shrink-0">
                    {user && (
                        <div className="flex items-center justify-between gap-2">
                            <Link
                                href={miPerfilHref}
                                className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors overflow-hidden flex-1"
                                title="Mi Perfil"
                            >
                                <img
                                    src={publicAsset(user.foto_perfil)}
                                    alt="Avatar"
                                    className="w-9 h-9 rounded-xl object-cover border border-theme-border shrink-0 shadow-sm"
                                />
                                {!isCollapsed && (
                                    <div className="flex flex-col overflow-hidden text-left">
                                        <span className="font-extrabold text-xs text-theme-text truncate leading-tight">
                                            {user.name}
                                        </span>
                                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">
                                            {user.rol_nombre}
                                        </span>
                                    </div>
                                )}
                            </Link>

                            <button
                                type="button"
                                onClick={() => router.post(route('logout'))}
                                className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-700 transition-colors shrink-0 cursor-pointer"
                                title="Cerrar Sesión"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* ==================================================== */}
            {/* CONTENIDO PRINCIPAL Y BARRA SUPERIOR */}
            {/* ==================================================== */}
            <div className="flex-1 flex flex-col min-w-0 min-h-screen">
                
                {/* TOPBAR ADMINISTRATIVO */}
                <header className="sticky top-0 z-30 h-16 border-b border-theme-border bg-theme-bg/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shadow-sm">
                    {/* Izquierda: Toggle móvil y Breadcrumb */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsMobileOpen(true)}
                            className="lg:hidden p-2 rounded-xl text-theme-text hover:bg-black/5 dark:hover:bg-white/5 border border-theme-border"
                            title="Abrir menú"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-theme-text/50">
                                <Link href={route('home')} className="hover:underline">FICCT-JOBS</Link>
                                <span>/</span>
                                <span className="text-blue-600 dark:text-blue-400 font-extrabold">{title}</span>
                            </div>
                            <h2 className="text-sm font-black text-theme-text tracking-tight truncate hidden sm:block">
                                {subtitle || title}
                            </h2>
                        </div>
                    </div>

                    {/* Derecha: Selector de Audiencia & Dropdown de Usuario */}
                    <div className="flex items-center gap-3">
                        <AudienceSwitcher />

                        <Dropdown
                            align="right"
                            width="56"
                            trigger={
                                <button className="flex items-center gap-2 p-1 rounded-full border border-theme-border bg-theme-card hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-sm cursor-pointer">
                                    <img
                                        src={publicAsset(user?.foto_perfil)}
                                        alt="Avatar"
                                        className="w-7 h-7 rounded-full object-cover border border-theme-border"
                                    />
                                    <svg className="w-4 h-4 text-theme-text/60 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                            }
                        >
                            <div className="px-4 py-2.5 border-b border-theme-border text-xs">
                                <p className="font-extrabold text-theme-text">{user?.name}</p>
                                <p className="text-theme-text/60 text-[11px] truncate">{user?.email}</p>
                                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                    {user?.rol_nombre}
                                </span>
                            </div>
                            <Link href={route('dashboard')} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                <ChartBarIcon className="w-4 h-4 text-theme-text/70" />
                                <span>Panel de Control</span>
                            </Link>
                            <Link href={route('chat.index')} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                <ChatBubbleIcon className="w-4 h-4 text-theme-text/70" />
                                <span>Mensajes & Entrevistas</span>
                            </Link>
                            <Link href={miPerfilHref} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                <CogIcon className="w-4 h-4 text-theme-text/70" />
                                <span>Mi Perfil</span>
                            </Link>
                            <div className="border-t border-theme-border my-1"></div>
                            <button
                                type="button"
                                onClick={() => router.post(route('logout'))}
                                className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-red-600 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                                <span>Cerrar Sesión</span>
                            </button>
                        </Dropdown>
                    </div>
                </header>

                {/* CUERPO PRINCIPAL */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>

                {/* ==================================================== */}
                {/* FOOTER OBLIGATORIO CON CONTADOR EN DASHBOARD (Requisito 7) */}
                {/* ==================================================== */}
                <footer className="border-t border-theme-border bg-theme-card/60 px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-theme-text/60 mt-auto">
                    <p>© {new Date().getFullYear()} FICCT-JOBS • UAGRM - Grupo 04 SC</p>
                    <div
                        className="bg-theme-bg px-3.5 py-1.5 rounded-full border border-theme-border flex items-center gap-2 shadow-inner"
                        title="Contador persistente de accesos en base de datos"
                    >
                        <svg className="h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>
                            Visitas a esta página: <strong className="text-theme-text font-mono">{visitas_pagina || 1}</strong>
                        </span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
