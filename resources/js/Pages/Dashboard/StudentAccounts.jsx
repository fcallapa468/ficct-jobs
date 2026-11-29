import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';

export default function StudentAccounts({ accounts, query }) {
    const [search, setSearch] = useState(query);
    const [selected, setSelected] = useState(null);
    const form = useForm({ password: '' });

    function select(account) {
        form.reset();
        form.clearErrors();
        setSelected(account);
    }

    function searchAccounts(event) {
        event.preventDefault();
        select(null);
        router.get(route('dashboard.cuentas-estudiantes'), { q: search.trim() });
    }

    function resetPassword(event) {
        event.preventDefault();
        form.post(route('dashboard.cuentas-estudiantes.reset', selected.id), {
            preserveScroll: true,
            onSuccess: () => select(null),
            onFinish: () => form.reset('password'),
        });
    }

    return (
        <DashboardLayout title="Cuentas de estudiantes" subtitle="Restablece el acceso de estudiantes">
            <Head title="Cuentas de estudiantes" />
            <section className="space-y-5 rounded-3xl border border-theme-border bg-theme-card p-5 text-theme-text">
                <form onSubmit={searchAccounts} className="flex flex-wrap items-end gap-3">
                    <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold">
                        Buscar por RU, nombre o correo
                        <input type="search" value={search} maxLength={150} onChange={(event) => setSearch(event.target.value)}
                            className="rounded-xl border-theme-border bg-theme-bg" />
                    </label>
                    <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">Buscar</button>
                </form>

                {selected && (
                    <form onSubmit={resetPassword} className="space-y-3 rounded-2xl border border-theme-border bg-theme-bg p-4">
                        <h2 className="font-bold">Restablecer contraseña de {selected.name}</h2>
                        <p className="text-sm text-theme-text/70">Entrega la contraseña temporal en persona. Se cerrarán las sesiones anteriores.</p>
                        <label htmlFor="temporary-password" className="block text-sm font-semibold">Contraseña temporal</label>
                        <input id="temporary-password" type="password" autoComplete="new-password" autoFocus required minLength={8} maxLength={72}
                            value={form.data.password} onChange={(event) => form.setData('password', event.target.value)}
                            className="w-full max-w-sm rounded-xl border-theme-border bg-theme-card" />
                        {form.errors.password && <p role="alert" className="text-sm text-red-600">{form.errors.password}</p>}
                        <div className="flex gap-3">
                            <button type="submit" disabled={form.processing} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
                                Confirmar restablecimiento
                            </button>
                            <button type="button" disabled={form.processing} onClick={() => select(null)} className="text-sm font-semibold">
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-theme-border">
                                <th scope="col" className="p-3">Estudiante</th>
                                <th scope="col" className="p-3">RU</th>
                                <th scope="col" className="p-3">Correo</th>
                                <th scope="col" className="p-3">Estado de cuenta</th>
                                <th scope="col" className="p-3">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accounts.data.map((account) => (
                                <tr key={account.id} className="border-b border-theme-border">
                                    <td className="p-3 font-semibold">{account.name}</td>
                                    <td className="p-3">{account.ru}</td>
                                    <td className="p-3">{account.email}</td>
                                    <td className="p-3">
                                        {account.estado}
                                        {account.debe_cambiar_password && <p className="text-xs">Cambio de contraseña pendiente</p>}
                                    </td>
                                    <td className="p-3">
                                        <button type="button" onClick={() => select(account)} disabled={form.processing}
                                            className="font-bold text-blue-600 hover:underline dark:text-blue-400 disabled:opacity-50">
                                            Restablecer contraseña
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {accounts.data.length === 0 && <tr><td colSpan={5} className="p-4">No se encontraron estudiantes.</td></tr>}
                        </tbody>
                    </table>
                </div>
                {accounts.last_page > 1 && (
                    <nav aria-label="Páginas de estudiantes" className="flex items-center gap-4 text-sm">
                        {accounts.prev_page_url && <Link href={accounts.prev_page_url} className="text-blue-600">Anterior</Link>}
                        <span>Página {accounts.current_page} de {accounts.last_page}</span>
                        {accounts.next_page_url && <Link href={accounts.next_page_url} className="text-blue-600">Siguiente</Link>}
                    </nav>
                )}
            </section>
        </DashboardLayout>
    );
}
