import React, { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import AudienceSwitcher from '../Components/AudienceSwitcher';
import Dropdown from '../Components/Dropdown';
import StudentAuthModal from '../Components/StudentAuthModal';
import {
    BriefcaseIcon,
    AcademicCapIcon,
    BuildingOfficeIcon,
    ChartBarIcon,
    ChatBubbleIcon,
    CogIcon,
    ArrowRightOnRectangleIcon,
    MapPinIcon,
} from '../Components/Icons';
import Swal from 'sweetalert2';

export default function AppLayout({ children }) {
    const { auth, flash, visitas_pagina, unread_messages_count } = usePage().props;
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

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

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get(route('ofertas'), { q: searchQuery.trim() });
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-theme-bg font-sans text-theme-text transition-colors duration-300">
            {/* ==================================================== */}
            {/* NAVBAR SUPERIOR PRINCIPAL */}
            {/* ==================================================== */}
            <nav
                className={`fixed w-full z-40 transition-all duration-300 border-b ${
                    isScrolled
                        ? 'bg-white dark:bg-slate-900 shadow-md py-2.5 border-slate-200 dark:border-slate-800'
                        : 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md py-3.5 border-slate-200/60 dark:border-slate-800/60'
                }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
                    
                    {/* Logo & Marca */}
                    <div className="flex items-center gap-3 shrink-0">
                        <Link href={route('home')} className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                                <BriefcaseIcon className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-extrabold tracking-tight leading-none text-theme-text">
                                    Bolsa de <span className="text-blue-600 dark:text-blue-400">Trabajos</span>
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Accesibilidad, Temas & Auth */}
                    <div className="flex items-center gap-3">
                        <AudienceSwitcher />

                        <div className="hidden sm:flex items-center gap-2 shrink-0">
                            {!auth?.user ? (
                                <>
                                    {/* Botón 1: Soy estudiante (Formal, sobrio, neutro con icono minimalista) */}
                                    <button
                                        type="button"
                                        onClick={() => setIsStudentModalOpen(true)}
                                        className="h-9 px-3.5 rounded-xl border border-theme-border bg-theme-card hover:bg-black/5 dark:hover:bg-white/5 text-theme-text text-xs font-semibold shadow-xs transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                                    >
                                        <AcademicCapIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <span>Soy estudiante</span>
                                    </button>

                                    {/* Botón 2: Soy Empresa (Formal, azul corporativo consistente con el sitio) */}
                                    <Link
                                        href={route('empresas.bienvenida')}
                                        className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                                    >
                                        <BuildingOfficeIcon className="w-4 h-4 text-blue-100" />
                                        <span>Soy Empresa</span>
                                    </Link>
                                </>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={route('dashboard')}
                                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-600/20 hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1.5 shadow-xs"
                                    >
                                        <ChartBarIcon className="w-4 h-4" />
                                        <span className="hidden md:inline">
                                            {auth.user.rol_nombre === 'DIRECTOR' ? 'Panel de Dirección' : 'Mi Panel'}
                                        </span>
                                    </Link>

                                    <Dropdown
                                        align="right"
                                        width="56"
                                        trigger={
                                            <button className="flex items-center gap-2 p-1 pr-3 rounded-full border transition-all hover:bg-black/5 border-theme-border bg-theme-card shadow-sm cursor-pointer">
                                                <img
                                                    src={auth.user.foto_perfil}
                                                    alt="Avatar"
                                                    className="w-7 h-7 rounded-full object-cover border border-theme-border"
                                                />
                                                <div className="flex flex-col text-left">
                                                    <span className="font-bold text-xs leading-tight text-theme-text line-clamp-1 max-w-[100px]">
                                                        {auth.user.name.split(' ')[0]}
                                                    </span>
                                                    <span className="text-[9px] font-semibold text-blue-600 dark:text-blue-400">
                                                        {auth.user.rol_nombre}
                                                    </span>
                                                </div>
                                            </button>
                                        }
                                    >
                                        <div className="px-4 py-2 border-b border-theme-border text-xs">
                                            <p className="font-bold text-theme-text">{auth.user.name}</p>
                                            <p className="text-theme-text/60 truncate">{auth.user.email}</p>
                                        </div>
                                        <Link href={route('dashboard')} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                            <ChartBarIcon className="w-4 h-4 text-theme-text/70" />
                                            <span>Panel de Control</span>
                                        </Link>
                                        <Link href={route('chat.index')} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                            <ChatBubbleIcon className="w-4 h-4 text-theme-text/70" />
                                            <span>Mensajes & Entrevistas</span>
                                        </Link>
                                        <Link href={route('profile.edit')} className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-semibold">
                                            <CogIcon className="w-4 h-4 text-theme-text/70" />
                                            <span>Mi Perfil</span>
                                        </Link>
                                        <div className="border-t border-theme-border my-1"></div>
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="flex items-center gap-2 w-full px-4 py-2 text-left text-xs text-red-600 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-950/30"
                                        >
                                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                                            <span>Cerrar Sesión</span>
                                        </Link>
                                    </Dropdown>
                                </div>
                            )}
                        </div>

                        {/* Botón Móvil */}
                        <div className="lg:hidden flex items-center">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="p-2 rounded-lg text-theme-text hover:bg-black/5 dark:hover:bg-white/10"
                            >
                                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                    {isMobileMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Menú Móvil Desplegable */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden bg-theme-card border-b border-theme-border px-4 pt-3 pb-6 space-y-3">
                        <form onSubmit={handleSearchSubmit} className="relative w-full">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar vacante..."
                                className="w-full pl-3 pr-8 py-2 rounded-lg text-sm bg-theme-bg text-theme-text border border-theme-border"
                            />
                        </form>
                        <div className="pt-2 border-t border-theme-border flex flex-col gap-2">
                            {!auth?.user ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsMobileMenuOpen(false);
                                            setIsStudentModalOpen(true);
                                        }}
                                        className="w-full text-center py-2.5 px-4 rounded-xl border border-theme-border bg-theme-card text-theme-text font-semibold text-xs shadow-xs flex items-center justify-center gap-2"
                                    >
                                        <AcademicCapIcon className="w-4 h-4 text-blue-600" />
                                        <span>Soy estudiante</span>
                                    </button>
                                    <Link
                                        href={route('empresas.bienvenida')}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="w-full text-center py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs flex items-center justify-center gap-2"
                                    >
                                        <BuildingOfficeIcon className="w-4 h-4 text-blue-100" />
                                        <span>Soy Empresa</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link href={route('dashboard')} className="p-2 rounded-md hover:bg-black/5 font-semibold text-sm">Panel de Control</Link>
                                    <Link href={route('profile.edit')} className="p-2 rounded-md hover:bg-black/5 font-semibold text-sm">Mi Perfil</Link>
                                    <Link href={route('logout')} method="post" as="button" className="w-full text-left p-2 rounded-md text-red-600 font-bold text-sm">
                                        Cerrar Sesión
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Modal de Autenticación de Estudiantes */}
            <StudentAuthModal
                isOpen={isStudentModalOpen}
                onClose={() => setIsStudentModalOpen(false)}
            />

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-grow pt-20">
                {children}
            </main>

            {/* ==================================================== */}
            {/* FOOTER OBLIGATORIO CON CONTADOR DE VISITAS (Requisito 7) */}
            {/* ==================================================== */}
            <footer className="bg-gray-900 text-gray-300 pt-12 pb-8 mt-16 border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        
                        {/* Info */}
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                                    <BriefcaseIcon className="w-4 h-4" />
                                </div>
                                <h3 className="text-xl font-bold text-white">Bolsa de Trabajos</h3>
                            </div>
                            <p className="text-sm text-gray-400 max-w-md leading-relaxed">
                                Plataforma oficial de intermediación laboral para estudiantes, egresados y empresas empleadoras.
                            </p>
                        </div>

                        {/* Enlaces */}
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Accesos Directos</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><Link href={route('home')} className="hover:text-blue-400 transition-colors">Inicio</Link></li>
                                <li><Link href={route('ofertas')} className="hover:text-blue-400 transition-colors">Ofertas Laborales</Link></li>
                                <li><Link href={route('empresas.bienvenida')} className="hover:text-blue-400 transition-colors">Ingreso Empresas</Link></li>
                            </ul>
                        </div>

                        {/* Contacto */}
                        <div>
                            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Contacto Institucional</h4>
                            <p className="text-xs text-gray-400 mb-1.5 leading-relaxed flex items-center gap-1.5">
                                <MapPinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Santa Cruz de la Sierra - Bolivia</span>
                            </p>
                            <p className="text-xs text-gray-400 mb-1.5 flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                                </svg>
                                <span>+591 (3) 359-9944</span>
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                </svg>
                                <span>contacto@bolsadetrabajos.bo</span>
                            </p>
                        </div>
                    </div>

                    {/* Créditos y Contador de Visitas Persistente en Footer */}
                    <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
                        <p>© {new Date().getFullYear()} INF-513 Tecnología Web • Grupo 04 SC</p>
                        
                        {/* Píldora del Contador de Visitas Persistente (Requisito 7) */}
                        <div
                            className="bg-gray-800/90 px-4 py-2 rounded-full border border-gray-700 flex items-center gap-2 shadow-inner"
                            title="Contador persistente de accesos a esta página"
                        >
                            <svg className="h-4 w-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <span>
                                Visitas a esta página: <strong className="text-white font-mono text-sm">{visitas_pagina || 1}</strong>
                            </span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
