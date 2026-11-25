import React, { useState, useRef } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const user = auth?.user || {};

    // Profile form
    const [photoPreview, setPhotoPreview] = useState(user.foto_perfil || null);
    const photoInputRef = useRef(null);

    const profileForm = useForm({
        _method: 'patch',
        name: user.name || '',
        email: user.email || '',
        ci: user.ci || '',
        telefono: user.telefono || '',
        foto_perfil: null,
    });

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            setPhotoPreview(event.target.result);
        };
        reader.readAsDataURL(file);
        profileForm.setData('foto_perfil', file);
    };

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.post(route('profile.update'), {
            preserveScroll: true,
        });
    };

    // Password form
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    // Delete account
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const deleteForm = useForm({
        password: '',
    });

    const submitDelete = (e) => {
        e.preventDefault();
        deleteForm.delete(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => setConfirmingDeletion(false),
        });
    };

    return (
        <DashboardLayout
            title="Mi Perfil"
            subtitle="Configuración de cuenta y credenciales de acceso"
        >
            <Head title="Mi Perfil - Bolsa de Trabajos" />

            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-black text-theme-text tracking-tight">
                        Mi Perfil de Usuario
                    </h1>
                    <p className="text-xs text-theme-text/60">
                        Actualiza tus datos personales y credenciales de acceso
                    </p>
                </div>

                {status === 'profile-updated' && (
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-xs font-semibold">
                        ✓ Información de perfil actualizada exitosamente.
                    </div>
                )}

                {/* INFORMACIÓN PERSONAL */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                    <h2 className="text-base font-black text-theme-text">Información Personal</h2>
                    <p className="mt-1 text-xs text-theme-text/60">
                        Actualiza tu nombre, correo electrónico y datos de contacto.
                    </p>

                    <form onSubmit={submitProfile} className="mt-6 space-y-4 text-xs max-w-xl">
                        <div>
                            <input
                                type="file"
                                ref={photoInputRef}
                                className="hidden"
                                onChange={handlePhotoChange}
                                accept="image/*"
                            />
                            <label className="block font-semibold text-theme-text mb-1">
                                Foto de Perfil
                            </label>
                            <div className="mt-2 flex items-center gap-4">
                                <img
                                    src={photoPreview || user.avatar_url || 'https://ui-avatars.com/api/?name=User'}
                                    className="w-16 h-16 rounded-2xl object-cover border border-theme-border shadow-sm"
                                    alt="Avatar"
                                />
                                <button
                                    type="button"
                                    onClick={() => photoInputRef.current?.click()}
                                    className="px-3.5 py-1.5 rounded-xl border border-theme-border text-xs font-bold text-theme-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                                >
                                    Cambiar Foto
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block font-semibold text-theme-text mb-1">
                                Nombre Completo o Razón Social
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                            {profileForm.errors.name && (
                                <p className="text-xs text-red-500 mt-1">{profileForm.errors.name}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Correo Electrónico
                                </label>
                                <input
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {profileForm.errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Teléfono / WhatsApp
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.data.telefono}
                                    onChange={(e) => profileForm.setData('telefono', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {profileForm.errors.telefono && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.telefono}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block font-semibold text-theme-text mb-1">
                                Cédula de Identidad (C.I.) o NIT
                            </label>
                            <input
                                type="text"
                                value={profileForm.data.ci}
                                onChange={(e) => profileForm.setData('ci', e.target.value)}
                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                            {profileForm.errors.ci && (
                                <p className="text-xs text-red-500 mt-1">{profileForm.errors.ci}</p>
                            )}
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                            >
                                {profileForm.processing ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* ACTUALIZAR CONTRASEÑA */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                    <h2 className="text-base font-black text-theme-text">Actualizar Contraseña</h2>
                    <p className="mt-1 text-xs text-theme-text/60">
                        Asegúrate de que tu cuenta esté usando una contraseña segura para proteger tus datos.
                    </p>

                    <form onSubmit={submitPassword} className="mt-6 space-y-4 text-xs max-w-xl">
                        <div>
                            <label className="block font-semibold text-theme-text mb-1">
                                Contraseña Actual
                            </label>
                            <input
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                            {passwordForm.errors.current_password && (
                                <p className="text-xs text-red-500 mt-1">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Nueva Contraseña
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {passwordForm.errors.password && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {passwordForm.errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Confirmar Contraseña
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {passwordForm.errors.password_confirmation && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {passwordForm.errors.password_confirmation}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                            >
                                {passwordForm.processing ? 'Actualizando...' : 'Actualizar Contraseña'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* ELIMINAR CUENTA */}
                <div className="bg-theme-card border border-red-500/20 rounded-3xl p-6 shadow-sm">
                    <h2 className="text-base font-black text-red-600 dark:text-red-400">
                        Zona de Peligro: Eliminar Cuenta
                    </h2>
                    <p className="mt-1 text-xs text-theme-text/60">
                        Una vez eliminada tu cuenta, todos sus recursos y postulaciones se borrarán permanentemente.
                    </p>

                    {!confirmingDeletion ? (
                        <div className="mt-4">
                            <button
                                type="button"
                                onClick={() => setConfirmingDeletion(true)}
                                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all"
                            >
                                Solicitar Eliminación de Cuenta
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={submitDelete} className="mt-4 p-4 rounded-2xl bg-red-500/5 border border-red-500/20 max-w-xl space-y-3">
                            <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                                Para confirmar la eliminación permanente, por favor ingresa tu contraseña actual:
                            </p>
                            <input
                                type="password"
                                value={deleteForm.data.password}
                                onChange={(e) => deleteForm.setData('password', e.target.value)}
                                placeholder="Tu contraseña actual"
                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
                                required
                            />
                            {deleteForm.errors.password && (
                                <p className="text-xs text-red-500">{deleteForm.errors.password}</p>
                            )}
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={deleteForm.processing}
                                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all"
                                >
                                    Confirmar Eliminación Definitiva
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmingDeletion(false)}
                                    className="px-4 py-2 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
