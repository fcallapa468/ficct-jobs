import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AudienceSwitcher from '@/Components/AudienceSwitcher';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-theme-bg flex flex-col justify-center items-center p-4">
            <Head title="Confirmar Contraseña - Bolsa de Trabajos" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="w-full sm:max-w-md bg-theme-card border border-theme-border rounded-3xl p-8 shadow-xl">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-theme-text">Área Segura</h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Esta es un área protegida. Por favor, confirma tu contraseña antes de continuar.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-4 text-xs">
                    <div>
                        <label className="block font-semibold text-theme-text mb-1">
                            Contraseña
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

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                    >
                        {processing ? 'Confirmando...' : 'Confirmar'}
                    </button>
                </form>
            </div>
        </div>
    );
}
