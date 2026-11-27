import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AudienceSwitcher from '../../Components/AudienceSwitcher';
import { BriefcaseIcon, AcademicCapIcon, BuildingOfficeIcon } from '../../Components/Icons';

export default function Register() {
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const initialTipo = urlParams?.get('tipo') === 'empresa' ? 'empresa' : 'estudiante';

    const { data, setData, post, processing, errors, reset } = useForm({
        tipo_cuenta: initialTipo,
        name: '',
        email: '',
        ci: '',
        telefono: '',
        password: '',
        password_confirmation: '',
        ru: '',
        carrera: 'Ingeniería en Sistemas',
        nit: '',
        razon_social: '',
    });

    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const tipo = params.get('tipo');
            if (tipo === 'empresa' || tipo === 'estudiante') {
                setData('tipo_cuenta', tipo);
            }
        }
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-theme-bg py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
            <Head title="Crear Cuenta - Bolsa de Trabajos" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="max-w-lg w-full space-y-6 bg-theme-card p-8 sm:p-10 rounded-3xl shadow-xl border border-theme-border">
                {/* Header */}
                <div className="text-center">
                    <Link href={route('home')} className="inline-flex items-center gap-2 mb-4 group">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                            <BriefcaseIcon className="w-6 h-6" />
                        </div>
                    </Link>
                    <h2 className="text-2xl font-black text-theme-text">
                        Crear Cuenta en Bolsa de Trabajos
                    </h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Únete a la plataforma de oportunidades laborales
                    </p>
                </div>

                {/* Selector de Tipo de Cuenta */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-theme-bg rounded-2xl border border-theme-border">
                    <button
                        type="button"
                        onClick={() => setData('tipo_cuenta', 'estudiante')}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                            data.tipo_cuenta === 'estudiante'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                        <AcademicCapIcon className="w-4 h-4" />
                        <span>Soy Estudiante / Postulante</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setData('tipo_cuenta', 'empresa')}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                            data.tipo_cuenta === 'empresa'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                        <BuildingOfficeIcon className="w-4 h-4" />
                        <span>Soy Empresa Empleadora</span>
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {Object.keys(errors).length > 0 && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs font-medium space-y-1">
                            {Object.values(errors).map((err, idx) => (
                                <p key={idx}>• {err}</p>
                            ))}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-theme-text mb-1">
                            {data.tipo_cuenta === 'estudiante' ? 'Nombre Completo (Solo letras)' : 'Nombre de la Empresa o Representante (Solo letras)'}
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ''))}
                            required
                            placeholder="Ej. Carlos Mendoza"
                            className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {errors.name && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-theme-text mb-1">Correo Electrónico</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                placeholder="tu@correo.com"
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-theme-text mb-1">Teléfono o Celular (Solo números)</label>
                            <input
                                type="tel"
                                maxLength={10}
                                value={data.telefono}
                                onChange={(e) => setData('telefono', e.target.value.replace(/[^0-9]/g, ''))}
                                placeholder="70000000"
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                            />
                            {errors.telefono && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.telefono}</p>}
                        </div>
                    </div>

                    {/* Campos específicos según el rol */}
                    {data.tipo_cuenta === 'estudiante' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">Cédula de Identidad (CI)</label>
                                <input
                                    type="text"
                                    value={data.ci}
                                    onChange={(e) => setData('ci', e.target.value)}
                                    placeholder="Ej. 8493021"
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">Carrera / Área Profesional</label>
                                <input
                                    type="text"
                                    value={data.carrera}
                                    onChange={(e) => setData('carrera', e.target.value)}
                                    placeholder="Ingeniería en Sistemas"
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">NIT de la Empresa</label>
                                <input
                                    type="text"
                                    value={data.nit}
                                    onChange={(e) => setData('nit', e.target.value)}
                                    placeholder="Ej. 1029384756"
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.nit && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.nit}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">Razón Social</label>
                                <input
                                    type="text"
                                    value={data.razon_social}
                                    onChange={(e) => setData('razon_social', e.target.value)}
                                    placeholder="Empresa S.R.L."
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.razon_social && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.razon_social}</p>}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                            {errors.password && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-theme-text mb-1">Confirmar Contraseña</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                required
                                placeholder="••••••••"
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Creando Cuenta...' : 'Registrarme'}
                    </button>
                </form>

                <div className="text-center pt-2 border-t border-theme-border">
                    <p className="text-xs text-theme-text/70">
                        ¿Ya tienes cuenta registrada?
                        <Link href={route('login')} className="text-blue-600 hover:underline font-bold ml-1">
                            Inicia Sesión aquí
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
