import { publicAsset } from '../publicAsset.js';
import React, { useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { AcademicCapIcon, KeyIcon, UserPlusIcon } from './Icons';

export default function StudentAuthModal({ isOpen, onClose }) {
    // Cerrar con tecla Escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            {/* Backdrop clic para cerrar */}
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

            {/* Contenedor del Modal */}
            <div className="relative w-full max-w-md bg-theme-card border border-theme-border rounded-2xl p-6 sm:p-8 shadow-2xl z-10 transform transition-all">
                {/* Botón Cerrar */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-theme-bg border border-theme-border flex items-center justify-center text-theme-text/60 hover:text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs font-bold cursor-pointer"
                    aria-label="Cerrar modal"
                >
                    ✕
                </button>

                {/* Cabecera Sobria y Formal */}
                <div className="text-center mb-6">
                    <img
                        src={publicAsset('/images/logo/ficct.png')}
                        alt="Escudo FICCT UAGRM"
                        className="w-12 h-12 mx-auto mb-3 object-contain drop-shadow-xs"
                    />
                    <h3 className="text-lg sm:text-xl font-black text-theme-text tracking-tight">
                        FICCT<span className="text-blue-600 dark:text-blue-400">-JOBS</span> • Postulantes
                    </h3>
                    <p className="text-xs text-theme-text/70 mt-1 leading-relaxed max-w-xs mx-auto">
                        Convocatorias laborales y pasantías para las 4 carreras de la FICCT - UAGRM.
                    </p>
                </div>

                {/* Opciones de Acceso Minimalistas */}
                <div className="space-y-3">
                    {/* Opción 1: Iniciar Sesión */}
                    <Link
                        href={route('login')}
                        className="group flex items-center gap-3.5 p-3.5 rounded-xl border border-theme-border hover:border-blue-500/80 bg-theme-bg hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left shadow-xs"
                    >
                        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <KeyIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-xs sm:text-sm text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    Iniciar Sesión
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                    Ya registrado
                                </span>
                            </div>
                            <p className="text-[11px] text-theme-text/60 mt-0.5 truncate">
                                Ingresa con tu correo y contraseña
                            </p>
                        </div>
                        <svg className="w-4 h-4 text-theme-text/40 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>

                    {/* Opción 2: Registrarse */}
                    <Link
                        href={route('register') + '?tipo=estudiante'}
                        className="group flex items-center gap-3.5 p-3.5 rounded-xl border border-theme-border hover:border-blue-500/80 bg-theme-bg hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-all text-left shadow-xs"
                    >
                        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <UserPlusIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-xs sm:text-sm text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    Registrarse como Estudiante
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                                    Nuevo
                                </span>
                            </div>
                            <p className="text-[11px] text-theme-text/60 mt-0.5 truncate">
                                Crea tu perfil con tu CI, RU y Carrera
                            </p>
                        </div>
                        <svg className="w-4 h-4 text-theme-text/40 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                {/* Google SSO Institucional Sobrio */}
                <div className="mt-5 pt-4 border-t border-theme-border">
                    <p className="text-[10px] font-semibold text-center text-theme-text/50 uppercase tracking-wider mb-2.5">
                        O continúa con tu cuenta institucional
                    </p>
                    <a
                        href={route('social.redirect', 'google')}
                        className="w-full flex items-center justify-center gap-2.5 py-2 px-4 rounded-xl border border-theme-border text-xs font-semibold text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-xs"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                        </svg>
                        <span>Continuar con Google</span>
                    </a>
                </div>
            </div>
        </div>
    );
}
