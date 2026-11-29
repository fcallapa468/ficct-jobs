import CarreraOptions from '../../Components/CarreraOptions.jsx';
import { publicAsset } from '../../publicAsset.js';
﻿import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AudienceSwitcher from '../../Components/AudienceSwitcher';
import { BriefcaseIcon, AcademicCapIcon, BuildingOfficeIcon } from '../../Components/Icons';

const digitsOnly = (value) => value.replace(/[^0-9]/g, '');
const companyName = (value) => value.replace(/[^\p{L}\p{M}0-9 .,&'’()\-]/gu, '');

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
            <Head title="Crear Cuenta - FICCT-JOBS" />

            <div className="fixed top-4 right-4 z-50">
                <AudienceSwitcher />
            </div>

            <div className="max-w-lg w-full space-y-6 bg-theme-card p-8 sm:p-10 rounded-3xl shadow-xl border border-theme-border">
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
                        Crear Cuenta en FICCT<span className="text-blue-600 dark:text-blue-400">-JOBS</span>
                    </h2>
                    <p className="text-xs text-theme-text/60 mt-1">
                        Portal Laboral y de Pasantías Oficial • 4 Carreras FICCT UAGRM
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

                {/* Registro rápido con Google (para estudiantes) */}
                {data.tipo_cuenta === 'estudiante' && (
                    <div className="space-y-3">
                        <a
                            href={route('social.redirect', 'google')}
                            className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-theme-border text-xs font-bold text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-sm cursor-pointer"
                        >
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                            </svg>
                            <span>Crear Cuenta con Google (1 Clic)</span>
                        </a>

                        <div className="relative flex py-1 items-center">
                            <div className="flex-grow border-t border-theme-border"></div>
                            <span className="flex-shrink mx-4 text-theme-text/40 text-[10px] font-black uppercase tracking-wider">
                                O completa el formulario institucional
                            </span>
                            <div className="flex-grow border-t border-theme-border"></div>
                        </div>
                    </div>
                )}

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
                            {data.tipo_cuenta === 'estudiante' ? 'Nombre Completo (Solo letras)' : 'Nombre de la Empresa o Representante'}
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', data.tipo_cuenta === 'estudiante'
                                ? e.target.value.replace(/[^\p{L}\p{M} ]/gu, '')
                                : companyName(e.target.value))}
                            maxLength={150}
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
                                onChange={(e) => {
                                    e.currentTarget.setCustomValidity('');
                                    setData('email', e.currentTarget.value.replace(/\s/g, '').toLowerCase());
                                }}
                                onInvalid={(e) => e.currentTarget.setCustomValidity(
                                    e.currentTarget.validity.valueMissing
                                        ? 'Escribe tu correo electrónico.'
                                        : 'Escribe un correo electrónico válido, por ejemplo, usuario@dominio.com.'
                                )}
                                pattern={'[^@\\s]+@[^@\\s.]+(?:\\.[^@\\s.]+)+'}
                                title="Ejemplo de correo válido: usuario@dominio.com"
                                maxLength={150}
                                autoComplete="email"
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
                                inputMode="numeric"
                                pattern="[0-9]{7,10}"
                                maxLength={10}
                                required
                                value={data.telefono}
                                onChange={(e) => setData('telefono', digitsOnly(e.target.value))}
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
                                    inputMode="numeric"
                                    pattern="[0-9]+"
                                    maxLength={20}
                                    required
                                    value={data.ci}
                                    onChange={(e) => setData('ci', digitsOnly(e.target.value))}
                                    placeholder="Ej. 8493021"
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.ci && <p className="mt-1 text-xs text-red-600 font-semibold">{errors.ci}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">Carrera FICCT *</label>
                                <select
                                    required
                                    value={data.carrera}
                                    onChange={(e) => setData('carrera', e.target.value)}
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer font-medium"
                                >
                                    <CarreraOptions />
                                </select>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">NIT de la Empresa</label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]+"
                                    maxLength={30}
                                    required
                                    value={data.nit}
                                    onChange={(e) => setData('nit', digitsOnly(e.target.value))}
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
                                    onChange={(e) => setData('razon_social', companyName(e.target.value))}
                                    maxLength={150}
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
                                minLength={8}
                                autoComplete="new-password"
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
                                minLength={8}
                                autoComplete="new-password"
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
