import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AudienceSwitcher from '@/Components/AudienceSwitcher';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <div className="min-h-screen bg-theme-bg flex flex-col justify-center items-center p-4">
            <Head title="Verificar Correo - Bolsa de Trabajos" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="w-full sm:max-w-md bg-theme-card border border-theme-border rounded-3xl p-8 shadow-xl">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-theme-text">Verifica tu Correo</h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        ¡Gracias por unirte! Antes de comenzar, ¿podrías verificar tu dirección de correo electrónico haciendo clic en el enlace que te acabamos de enviar?
                    </p>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="mb-4 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                        Se ha enviado un nuevo enlace de verificación al correo electrónico que proporcionaste.
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4 text-xs">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                    >
                        {processing ? 'Reenviando...' : 'Reenviar Enlace de Verificación'}
                    </button>

                    <div className="text-center pt-2">
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-xs font-bold text-theme-text/60 hover:text-red-600"
                        >
                            Cerrar Sesión
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
