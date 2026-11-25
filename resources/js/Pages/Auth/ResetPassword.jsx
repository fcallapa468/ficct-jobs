import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AudienceSwitcher from '@/Components/AudienceSwitcher';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email || '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="min-h-screen bg-theme-bg flex flex-col justify-center items-center p-4">
            <Head title="Restablecer Contraseña - Bolsa de Trabajos" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="w-full sm:max-w-md bg-theme-card border border-theme-border rounded-3xl p-8 shadow-xl">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-theme-text">Restablecer Contraseña</h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Establece tu nueva contraseña segura para ingresar a la plataforma.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-4 text-xs">
                    <div>
                        <label className="block font-semibold text-theme-text mb-1">
                            Correo Electrónico
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block font-semibold text-theme-text mb-1">
                            Nueva Contraseña
                        </label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                            autoFocus
                        />
                        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                    </div>

                    <div>
                        <label className="block font-semibold text-theme-text mb-1">
                            Confirmar Nueva Contraseña
                        </label>
                        <input
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                        />
                        {errors.password_confirmation && (
                            <p className="text-xs text-red-500 mt-1">{errors.password_confirmation}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                    >
                        {processing ? 'Restableciendo...' : 'Restablecer Contraseña'}
                    </button>
                </form>
            </div>
        </div>
    );
}
