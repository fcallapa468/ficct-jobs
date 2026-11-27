import React from 'react';
import { useTheme } from '../hooks/useTheme';
import NotificationBell from './NotificationBell';

export default function AudienceSwitcher({ className = '' }) {
    const {
        theme,
        audience,
        fontSize,
        toggleTheme,
        setAudience,
        setFontSize,
    } = useTheme();

    return (
        <div className={`flex items-center gap-2 z-50 ${className}`}>
            {/* 1. Selector de Audiencia (3 botones: Adultos, Jóvenes, Niños) */}
            <div className="hidden sm:flex bg-theme-card/90 backdrop-blur-md rounded-full p-1 shadow-sm border border-theme-border text-xs">
                <button
                    type="button"
                    onClick={() => setAudience('adult')}
                    className={`px-3 py-1.5 rounded-full font-bold transition-all duration-200 ${
                        audience === 'adult'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                >
                    Adultos
                </button>
                <button
                    type="button"
                    onClick={() => setAudience('teen')}
                    className={`px-3 py-1.5 rounded-full font-bold transition-all duration-200 ${
                        audience === 'teen'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                >
                    Jóvenes
                </button>
                <button
                    type="button"
                    onClick={() => setAudience('child')}
                    className={`px-3 py-1.5 rounded-full font-bold transition-all duration-200 ${
                        audience === 'child'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                >
                    Niños
                </button>
            </div>

            {/* 2. Escalado Tipográfico (A-, A, A+) */}
            <div className="hidden sm:flex bg-theme-card/90 backdrop-blur-md rounded-full p-1 shadow-sm border border-theme-border text-xs">
                <button
                    type="button"
                    onClick={() => setFontSize(fontSize - 2)}
                    className="px-2.5 py-1 rounded-full font-black text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    title="Reducir fuente"
                >
                    A-
                </button>
                <button
                    type="button"
                    onClick={() => setFontSize(16)}
                    className="px-2.5 py-1 font-black text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-x border-theme-border/50"
                    title="Fuente predeterminada"
                >
                    A
                </button>
                <button
                    type="button"
                    onClick={() => setFontSize(fontSize + 2)}
                    className="px-2.5 py-1 rounded-full font-black text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    title="Aumentar fuente"
                >
                    A+
                </button>
            </div>

            {/* 3. Botón Modo Día/Noche (Luna para tema claro, Sol para tema oscuro) */}
            <div className="flex bg-theme-card/90 backdrop-blur-md rounded-full p-1 shadow-sm border border-theme-border">
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="p-1.5 rounded-full text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center justify-center focus:outline-none"
                    title={theme === 'light' ? 'Cambiar a modo noche' : 'Cambiar a modo día'}
                >
                    {theme === 'light' ? (
                        <svg className="w-4 h-4 text-theme-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                        </svg>
                    ) : (
                        <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                    )}
                </button>
            </div>

            {/* 4. Centro de Notificaciones Institucionales (Campanita interactiva) */}
            <NotificationBell />
        </div>
    );
}
