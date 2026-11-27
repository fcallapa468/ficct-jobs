import React, { useState, useRef } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { DocumentTextIcon, CheckBadgeIcon, ArrowDownTrayIcon } from '@/Components/Icons';

export default function Edit({ mustVerifyEmail, status, estudiante, empresa }) {
    const { auth } = usePage().props;
    const user = auth?.user || {};
    const isEstudiante = user.rol_nombre === 'ESTUDIANTE' || !!estudiante;

    // Profile form
    const [photoPreview, setPhotoPreview] = useState(user.foto_perfil || null);
    const photoInputRef = useRef(null);
    const cvInputRef = useRef(null);
    const [cvFileName, setCvFileName] = useState('');

    const profileForm = useForm({
        _method: 'patch',
        name: user.name || '',
        email: user.email || '',
        ci: user.ci || '',
        telefono: user.telefono || '',
        foto_perfil: null,
        // Campos de estudiante
        carrera: estudiante?.carrera || '',
        semestre: estudiante?.semestre || 8,
        ru: estudiante?.ru || '',
        perfil_profesional: estudiante?.perfil_profesional || '',
        formacion_academica: estudiante?.formacion_academica || '',
        experiencia_laboral: estudiante?.experiencia_laboral || '',
        cursos_certificaciones: estudiante?.cursos_certificaciones || '',
        cv_pdf: null,
    });

    const handleNameChange = (e) => {
        // Solo permitir letras y espacios (sin números ni símbolos)
        const val = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
        profileForm.setData('name', val);
    };

    const handlePhoneChange = (e) => {
        // Solo permitir números, de 7 a 10 dígitos
        const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
        profileForm.setData('telefono', val);
    };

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

    const handleCvChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setCvFileName(file.name);
        profileForm.setData('cv_pdf', file);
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
            subtitle="Configuración de cuenta, currículum y credenciales de acceso"
        >
            <Head title="Mi Perfil - Bolsa de Trabajos" />

            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-black text-theme-text tracking-tight">
                        Mi Perfil de Usuario
                    </h1>
                    <p className="text-xs text-theme-text/60">
                        {isEstudiante
                            ? 'Gestiona tu currículum en PDF, datos académicos y de contacto'
                            : 'Actualiza tus datos institucionales y credenciales de acceso'}
                    </p>
                </div>

                {status === 'profile-updated' && (
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-xs font-semibold">
                        ✓ Información de perfil y currículum actualizada exitosamente.
                    </div>
                )}

                {/* FORMULARIO DE INFORMACIÓN PERSONAL Y ACADÉMICA */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-6">
                    <div>
                        <h2 className="text-base font-black text-theme-text">Información Personal & Contacto</h2>
                        <p className="mt-0.5 text-xs text-theme-text/60">
                            Mantén actualizados tus datos para que las empresas y la Dirección puedan contactarte.
                        </p>
                    </div>

                    <form onSubmit={submitProfile} className="space-y-6 text-xs">
                        {/* FOTO DE PERFIL */}
                        <div>
                            <input
                                type="file"
                                ref={photoInputRef}
                                className="hidden"
                                onChange={handlePhotoChange}
                                accept="image/png,image/jpeg,image/webp"
                            />
                            <div className="flex items-center justify-between mb-1">
                                <label className="block font-bold text-theme-text text-xs">
                                    Foto de Perfil / Logo
                                </label>
                                <span className="text-[10px] text-theme-text/50 font-mono">
                                    Formatos: JPG, PNG, WEBP (1:1 / 400x400 px, máx 2MB)
                                </span>
                            </div>
                            <div className="mt-2 flex items-center gap-4">
                                <img
                                    src={photoPreview || user.avatar_url || 'https://ui-avatars.com/api/?name=User'}
                                    onError={(e) => {
                                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=2563eb&color=fff&bold=true`;
                                    }}
                                    className="w-16 h-16 rounded-2xl object-cover border border-theme-border shadow-sm shrink-0"
                                    alt="Avatar"
                                />
                                <div>
                                    <button
                                        type="button"
                                        onClick={() => photoInputRef.current?.click()}
                                        className="px-3.5 py-1.5 rounded-xl border border-theme-border text-xs font-bold text-theme-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                    >
                                        Subir Nueva Imagen
                                    </button>
                                    <p className="text-[10px] text-theme-text/50 mt-1">
                                        Se recortará automáticamente en formato cuadrado para avatares y directorios.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* DATOS BÁSICOS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Nombre Completo <span className="text-theme-text/40">(solo letras)</span>
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.data.name}
                                    onChange={handleNameChange}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {profileForm.errors.name && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Correo Electrónico <span className="text-theme-text/40">(formato correo@mail.com)</span>
                                </label>
                                <input
                                    type="email"
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {profileForm.errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.email}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Teléfono / WhatsApp <span className="text-theme-text/40">(solo números, 7-10 dígitos)</span>
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.data.telefono}
                                    onChange={handlePhoneChange}
                                    placeholder="Ej: 71234567"
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                                />
                                {profileForm.errors.telefono && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.telefono}</p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Cédula de Identidad (C.I.) o NIT
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.data.ci}
                                    onChange={(e) => profileForm.setData('ci', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                                />
                                {profileForm.errors.ci && (
                                    <p className="text-xs text-red-500 mt-1">{profileForm.errors.ci}</p>
                                )}
                            </div>
                        </div>

                        {/* SECCIÓN ESPECÍFICA PARA ESTUDIANTES */}
                        {isEstudiante && (
                            <div className="pt-4 border-t border-theme-border/60 space-y-5">
                                <div>
                                    <h3 className="text-sm font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                                        <span>Ficha Académica & Currículum Vitae (PDF)</span>
                                    </h3>
                                    <p className="text-xs text-theme-text/60 mt-0.5">
                                        Esta información es revisada directamente por la Dirección de Carrera y las empresas al postularte.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block font-semibold text-theme-text mb-1">
                                            Registro Universitario (RU)
                                        </label>
                                        <input
                                            type="text"
                                            value={profileForm.data.ru}
                                            onChange={(e) => profileForm.setData('ru', e.target.value)}
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                                            placeholder="Ej: 219012345"
                                        />
                                        {profileForm.errors.ru && (
                                            <p className="text-xs text-red-500 mt-1">{profileForm.errors.ru}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-theme-text mb-1">
                                            Carrera FICCT
                                        </label>
                                        <select
                                            value={profileForm.data.carrera}
                                            onChange={(e) => profileForm.setData('carrera', e.target.value)}
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        >
                                            <option value="Ingeniería en Sistemas">Ingeniería en Sistemas</option>
                                            <option value="Ingeniería Informática">Ingeniería Informática</option>
                                            <option value="Ingeniería en Redes y Telecomunicaciones">Ingeniería en Redes y Telecomunicaciones</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-theme-text mb-1">
                                            Semestre Cursando
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="12"
                                            value={profileForm.data.semestre}
                                            onChange={(e) => profileForm.setData('semestre', e.target.value)}
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                                        />
                                    </div>
                                </div>

                                {/* CARGA DE CV EN FORMATO PDF */}
                                <div className="p-5 rounded-2xl bg-theme-bg border-2 border-dashed border-theme-border space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="space-y-1">
                                            <label className="block font-black text-theme-text text-xs uppercase tracking-wider flex items-center gap-1.5">
                                                <DocumentTextIcon className="w-4 h-4 text-red-500" />
                                                <span>Currículum Vitae Oficial (Formato PDF)</span>
                                            </label>
                                            <p className="text-[11px] text-theme-text/60">
                                                Sube tu CV actualizado en formato PDF (máximo 10 MB). Las empresas evaluarán este documento.
                                            </p>
                                        </div>

                                        {estudiante?.cv_url && (
                                            <a
                                                href={estudiante.cv_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 hover:bg-blue-100"
                                            >
                                                <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                                                <span>Ver CV Actual</span>
                                            </a>
                                        )}
                                    </div>

                                    <input
                                        type="file"
                                        ref={cvInputRef}
                                        className="hidden"
                                        accept="application/pdf"
                                        onChange={handleCvChange}
                                    />

                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => cvInputRef.current?.click()}
                                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                                        >
                                            <DocumentTextIcon className="w-4 h-4" />
                                            <span>{cvFileName ? 'Cambiar Archivo PDF' : 'Seleccionar Archivo PDF...'}</span>
                                        </button>

                                        {cvFileName && (
                                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                <CheckBadgeIcon className="w-4 h-4" />
                                                <span>{cvFileName} (Listo para guardar)</span>
                                            </span>
                                        )}
                                    </div>

                                    {profileForm.errors.cv_pdf && (
                                        <p className="text-xs text-red-500 mt-1">{profileForm.errors.cv_pdf}</p>
                                    )}
                                </div>

                                {/* CAMPOS DE TEXTO EXTENSOS */}
                                <div>
                                    <label className="block font-semibold text-theme-text mb-1">
                                        Perfil Profesional / Resumen
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={profileForm.data.perfil_profesional}
                                        onChange={(e) => profileForm.setData('perfil_profesional', e.target.value)}
                                        placeholder="Describe brevemente tus intereses en tecnología, fortalezas y metas de pasantía..."
                                        className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-semibold text-theme-text mb-1">
                                            Formación Académica
                                        </label>
                                        <textarea
                                            rows="3"
                                            value={profileForm.data.formacion_academica}
                                            onChange={(e) => profileForm.setData('formacion_academica', e.target.value)}
                                            placeholder="Universidad Autónoma Gabriel René Moreno (2022 - Presente), materias destacadas..."
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block font-semibold text-theme-text mb-1">
                                            Experiencia Laboral / Proyectos
                                        </label>
                                        <textarea
                                            rows="3"
                                            value={profileForm.data.experiencia_laboral}
                                            onChange={(e) => profileForm.setData('experiencia_laboral', e.target.value)}
                                            placeholder="Proyectos desarrollados, pasantías previas, roles de soporte o desarrollo..."
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block font-semibold text-theme-text mb-1">
                                        Cursos y Certificaciones
                                    </label>
                                    <textarea
                                        rows="2"
                                        value={profileForm.data.cursos_certificaciones}
                                        onChange={(e) => profileForm.setData('cursos_certificaciones', e.target.value)}
                                        placeholder="Certificaciones en AWS, Cisco CCNA, Scrum Master, Docker, etc..."
                                        className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="pt-4 border-t border-theme-border flex items-center justify-between">
                            <span className="text-[11px] text-theme-text/50">
                                Los cambios se aplicarán inmediatamente en tu perfil visible.
                            </span>

                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
                            >
                                {profileForm.processing ? 'Guardando...' : 'Guardar Información de Perfil'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* ACTUALIZAR CONTRASEÑA */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                    <h2 className="text-base font-black text-theme-text">Seguridad & Contraseña</h2>
                    <p className="mt-1 text-xs text-theme-text/60">
                        Asegúrate de que tu cuenta esté usando una contraseña segura para proteger tus datos y postulaciones.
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
                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                            {passwordForm.errors.current_password && (
                                <p className="text-xs text-red-500 mt-1">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Nueva Contraseña
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {passwordForm.errors.password && (
                                    <p className="text-xs text-red-500 mt-1">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-theme-text mb-1">
                                    Confirmar Nueva Contraseña
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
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
                                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 cursor-pointer"
                            >
                                {passwordForm.processing ? 'Actualizando...' : 'Actualizar Contraseña'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
