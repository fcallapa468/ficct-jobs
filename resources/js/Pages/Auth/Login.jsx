import { publicAsset } from '../../publicAsset.js';
﻿import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AudienceSwitcher from '../../Components/AudienceSwitcher';
import { BriefcaseIcon } from '../../Components/Icons';

export default function Login({ canResetPassword = false, status = null }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const fillDemoAccount = (email, pass = 'password123') => {
        setData('email', email);
        setData('password', pass);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-theme-bg py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
            <Head title="Iniciar Sesión - FICCT-JOBS" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="max-w-md w-full space-y-6 bg-theme-card p-8 sm:p-10 rounded-3xl shadow-xl border border-theme-border">
                {/* Header */}
                <div className="text-center">
                    <Link href={route('home')} className="inline-flex items-center gap-2 mb-3 group">
                        <img
                            src={publicAsset('/images/logo/ficct.png')}
                            alt="Escudo FICCT UAGRM"
                            className="w-16 h-16 object-contain group-hover:scale-105 transition-transform drop-shadow-md mx-auto"
                        />
                    </Link>
                    <h2 className="text-2xl font-black text-theme-text">
                        Bienvenido a FICCT<span className="text-blue-600 dark:text-blue-400">-JOBS</span>
                    </h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Portal Laboral y de Pasantías Oficial • FICCT UAGRM
                    </p>
                </div>

                {status && (
                    <div className="mb-4 text-xs font-semibold text-green-600 dark:text-green-400 text-center bg-green-50 dark:bg-green-950/40 p-2 rounded-xl">
                        {status}
                    </div>
                )}

                {/* Google SSO */}
                <div>
                    <a
                        href={route('social.redirect', 'google')}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-theme-border text-xs font-bold text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-sm"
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

                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-theme-border"></div>
                    <span className="flex-shrink mx-4 text-theme-text/40 text-[10px] font-black uppercase tracking-wider">
                        O con tus credenciales
                    </span>
                    <div className="flex-grow border-t border-theme-border"></div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-theme-text mb-1">Correo Electrónico</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            autoFocus
                            placeholder="tu@correo.com"
                            className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {errors.email && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-theme-text mb-1">Contraseña</label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            placeholder="••••••••"
                            className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-semibold">{errors.password}</p>
                        )}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-theme-text/70">Recordarme</span>
                        </label>

                        {canResetPassword && (
                            <Link href={route('password.request')} className="text-blue-600 hover:underline">
                                ¿Olvidaste tu contraseña?
                            </Link>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Ingresando...' : 'Iniciar Sesión'}
                    </button>
                </form>

                {/* Cuentas de demostración de acceso rápido */}
                <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border text-[11px] space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="font-extrabold text-theme-text block">
                            Cuentas Demo (Contraseña: <code className="bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 px-1 py-0.5 rounded font-mono">password123</code>):
                        </span>
                        <span className="text-[10px] text-theme-text/50">Clic para autocompletar</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => fillDemoAccount('director@ficct.uagrm.edu.bo', 'password123')}
                            className="p-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-700 dark:text-blue-300 font-bold text-left transition-all cursor-pointer flex flex-col group"
                        >
                            <span className="text-xs group-hover:underline">👔 Director</span>
                            <span className="text-[10px] font-mono opacity-80 truncate">director@ficct.uagrm.edu.bo</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemoAccount('secretaria@ficct.uagrm.edu.bo', 'password123')}
                            className="p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-700 dark:text-purple-300 font-bold text-left transition-all cursor-pointer flex flex-col group"
                        >
                            <span className="text-xs group-hover:underline">📋 Secretaría</span>
                            <span className="text-[10px] font-mono opacity-80 truncate">secretaria@ficct.uagrm.edu.bo</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemoAccount('rrhh@tigo.com.bo', 'password123')}
                            className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-bold text-left transition-all cursor-pointer flex flex-col group"
                        >
                            <span className="text-xs group-hover:underline">🏢 Empresa (Tigo)</span>
                            <span className="text-[10px] font-mono opacity-80 truncate">rrhh@tigo.com.bo</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemoAccount('estudiante@gmail.com', 'password123')}
                            className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold text-left transition-all cursor-pointer flex flex-col group"
                        >
                            <span className="text-xs group-hover:underline">🎓 Estudiante (Mateo)</span>
                            <span className="text-[10px] font-mono opacity-80 truncate">estudiante@gmail.com</span>
                        </button>
                    </div>
                </div>

                <div className="text-center pt-2 border-t border-theme-border">
                    <p className="text-xs text-theme-text/70">
                        ¿Aún no tienes cuenta?
                        <Link href={route('register')} className="text-blue-600 hover:underline font-bold ml-1">
                            Regístrate aquí
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
