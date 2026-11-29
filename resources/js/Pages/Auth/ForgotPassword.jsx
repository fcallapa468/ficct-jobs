import React from 'react';
import { publicAsset } from '../../publicAsset.js';
import { Head, Link, useForm } from '@inertiajs/react';
import AudienceSwitcher from '@/Components/AudienceSwitcher';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <div className="min-h-screen bg-theme-bg flex flex-col justify-center items-center p-4">
            <Head title="Recuperar Contraseña - FICCT-JOBS" />

            {/* Topbar flotante de accesibilidad y temas */}
            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="w-full sm:max-w-md bg-theme-card border border-theme-border rounded-3xl p-8 shadow-xl">
                <div className="text-center mb-6">
                    <Link href={route('home')} className="inline-flex items-center gap-2 mb-3 group">
                        <img
                            src={publicAsset('/images/logo/ficct.png')}
                            alt="Escudo FICCT UAGRM"
                            className="w-16 h-16 object-contain group-hover:scale-105 transition-transform drop-shadow-md mx-auto"
                        />
                    </Link>
                    <h2 className="text-2xl font-black text-theme-text">Recuperar Contraseña</h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Ingresa tu correo institucional o personal para enviarte un enlace de recuperación.
                    </p>
                </div>

                {status && (
                    <div className="mb-4 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4 text-xs">
                    <div>
                        <label className="block font-semibold text-theme-text mb-1">
                            Correo Electrónico
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="usuario@ejemplo.com"
                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                            autoFocus
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                    >
                        {processing ? 'Enviando enlace...' : 'Enviar Enlace de Recuperación'}
                    </button>

                    <div className="text-center pt-2">
                        <Link
                            href={route('login')}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            ← Volver al Inicio de Sesión
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
