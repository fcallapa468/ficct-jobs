import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ChangeTemporaryPassword() {
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    function submit(event) {
        event.preventDefault();
        form.put(route('password.temporary.update'), { onFinish: () => form.reset() });
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-theme-bg p-4 text-theme-text">
            <Head title="Cambia tu contraseña" />
            <section className="w-full max-w-md space-y-4 rounded-3xl border border-theme-border bg-theme-card p-8 shadow-xl">
                <h1 className="text-2xl font-black">Cambia tu contraseña</h1>
                <p className="text-sm text-theme-text/70">Ingresa la contraseña temporal que recibiste y elige la que usarás para ingresar.</p>
                <form onSubmit={submit} className="space-y-4">
                    {[
                        ['current_password', 'Contraseña temporal', 'current-password'],
                        ['password', 'Nueva contraseña', 'new-password'],
                        ['password_confirmation', 'Confirmar nueva contraseña', 'new-password'],
                    ].map(([field, label, autocomplete]) => (
                        <label key={field} className="block space-y-1 text-sm font-semibold">
                            <span>{label}</span>
                            <input type="password" required minLength={8} maxLength={72} autoComplete={autocomplete}
                                value={form.data[field]} onChange={(event) => form.setData(field, event.target.value)}
                                className="block w-full rounded-xl border-theme-border bg-theme-bg" />
                            {form.errors[field] && <span role="alert" className="block text-red-600">{form.errors[field]}</span>}
                        </label>
                    ))}
                    <button type="submit" disabled={form.processing} className="w-full rounded-xl bg-blue-600 px-4 py-2 font-bold text-white disabled:opacity-50">
                        Guardar nueva contraseña
                    </button>
                </form>
                <Link href={route('logout')} method="post" as="button" className="text-sm text-blue-600 dark:text-blue-400">
                    Cerrar sesión
                </Link>
            </section>
        </main>
    );
}
