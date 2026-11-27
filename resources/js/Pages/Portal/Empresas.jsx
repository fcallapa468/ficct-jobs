import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AudienceSwitcher from '../../Components/AudienceSwitcher';
import {
    BriefcaseIcon,
    BuildingOfficeIcon,
    CalendarDaysIcon,
    UserPlusIcon,
    KeyIcon,
    AcademicCapIcon,
    DevicePhoneMobileIcon,
    VideoCameraIcon,
    DocumentTextIcon,
    ShieldCheckIcon,
    AcademicBuildingIcon,
    UserIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

export default function Empresas({ stats = {} }) {
    const { auth, flash } = usePage().props;
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Formulario de agendamiento de cita de validación con el Director
    const { data, setData, post, processing, errors, reset } = useForm({
        empresa_nombre: '',
        nit: '',
        representante: '',
        email: '',
        telefono: '',
        modalidad: 'MEET', // 'MEET' o 'PRESENCIAL'
        fecha_sugerida: '',
        horario_sugerido: 'Mañana (09:00 - 12:00)',
        mensaje: '',
    });

    const handleSubmitCita = (e) => {
        e.preventDefault();
        post(route('empresas.cita'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setIsModalOpen(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Cita de Validación Solicitada',
                    text: 'La Dirección de Carrera ha recibido tu solicitud. Te contactaremos vía correo y WhatsApp con la confirmación de fecha y el enlace de reunión.',
                    confirmButtonColor: '#2563eb',
                });
            },
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-theme-bg text-theme-text transition-colors duration-300 font-sans">
            <Head title="Portal para Empresas y Reclutadores - Bolsa de Trabajos" />

            {/* ========================================================= */}
            {/* TOP BAR / HEADER (ESTILO FORMAL Y SOBRIO) */}
            {/* ========================================================= */}
            <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
                    
                    {/* Logo & Volver al Portal */}
                    <div className="flex items-center gap-3">
                        <Link href={route('home')} className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                                <BuildingOfficeIcon className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-base sm:text-lg font-bold tracking-tight leading-none text-theme-text">
                                    Portal <span className="text-blue-600 dark:text-blue-400">Empresas</span>
                                </span>
                                <span className="text-[10px] text-theme-text/60">
                                    Bolsa de Trabajos Universitaria
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Acciones Superiores Formales */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <AudienceSwitcher />

                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-sm whitespace-nowrap cursor-pointer"
                            >
                                <BuildingOfficeIcon className="w-4 h-4 text-blue-100" />
                                <span>Ir a mi Dashboard</span>
                            </Link>
                        ) : (
                            <>
                                {/* Botón 1: Publicar trabajo */}
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(true)}
                                    className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 text-theme-text font-semibold text-xs bg-theme-card hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-xs cursor-pointer whitespace-nowrap"
                                >
                                    Publicar trabajo
                                </button>

                                {/* Botón 2: Iniciar sesión */}
                                <Link
                                    href={route('login')}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 font-semibold text-xs transition-all shadow-xs whitespace-nowrap"
                                >
                                    <UserIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <span>Iniciar sesión</span>
                                </Link>

                                {/* Botón 3: Regístrate */}
                                <Link
                                    href={route('register') + '?tipo=empresa'}
                                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-xs whitespace-nowrap"
                                >
                                    <UserPlusIcon className="w-4 h-4 text-blue-100" />
                                    <span>Regístrate</span>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* ========================================================= */}
            {/* HERO SECTION / BIENVENIDA A LA EMPRESA */}
            {/* ========================================================= */}
            <main className="flex-grow">
                <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white py-16 sm:py-20 border-b border-slate-800">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-3xl mx-auto">
                            {/* Badge Formal */}
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-950/80 text-blue-300 border border-blue-800/60 mb-5">
                                <BuildingOfficeIcon className="w-3.5 h-3.5 text-blue-400" />
                                <span>Red de Vinculación y Empleabilidad Universitaria</span>
                            </span>

                            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-5">
                                Portal Institucional para{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-teal-300">
                                    Empresas y Reclutadores
                                </span>
                            </h1>

                            <p className="text-xs sm:text-base text-slate-300 leading-relaxed mb-8 max-w-2xl mx-auto">
                                Conecta con estudiantes destacados, egresados calificados y postulantes verificados. Gestiona vacantes laborales, recepción de CVs y entrevistas virtuales por Google Meet.
                            </p>

                            {/* Alerta de validación con Director Sobria */}
                            <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 text-left mb-8 flex items-start gap-3 max-w-2xl mx-auto shadow-xs">
                                <ShieldCheckIcon className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                                <div className="text-xs">
                                    <strong className="block text-slate-100 font-semibold mb-0.5">
                                        Validación Oficial con Dirección de Carrera
                                    </strong>
                                    <p className="text-slate-300 leading-relaxed">
                                        Para mantener el estándar académico y laboral de nuestra comunidad, todas las empresas colaboradoras coordinan una validación institucional antes o después del registro.
                                    </p>
                                </div>
                            </div>

                            {/* 3 Botones Principales de Acción */}
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                {auth?.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg hover:shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
                                    >
                                        <BuildingOfficeIcon className="w-5 h-5 text-blue-100" />
                                        <span>Ir a mi Panel de Control Empresarial</span>
                                    </Link>
                                ) : (
                                    <>
                                        {/* Botón Acción Principal: Registro Directo */}
                                        <Link
                                            href={route('register') + '?tipo=empresa'}
                                            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
                                        >
                                            <UserPlusIcon className="w-5 h-5 text-blue-100" />
                                            <span>Registrar Empresa (Acceso Inmediato)</span>
                                        </Link>

                                        {/* Botón Acción Secundaria: Agendar Cita */}
                                        <button
                                            type="button"
                                            onClick={() => setIsModalOpen(true)}
                                            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer"
                                        >
                                            <CalendarDaysIcon className="w-4 h-4 text-slate-300" />
                                            <span>Agendar Cita con Director</span>
                                        </button>

                                        {/* Botón Acción C: Iniciar Sesión */}
                                        <Link
                                            href={route('login')}
                                            className="px-5 py-3 rounded-xl bg-transparent hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2"
                                        >
                                            <KeyIcon className="w-4 h-4 text-slate-400" />
                                            <span>Iniciar Sesión</span>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* ALCANCE Y VOLUMEN DE VINCULACIÓN EMPRESARIAL */}
                {/* ========================================================= */}
                <section className="border-y border-theme-border bg-theme-card/70 py-6">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                            <div className="p-3">
                                <span className="block text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                                    {stats?.total_empresas || 5}
                                </span>
                                <span className="text-[11px] font-semibold text-theme-text/70 uppercase tracking-wider">
                                    Empresas Verificadas
                                </span>
                            </div>
                            <div className="p-3">
                                <span className="block text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">
                                    {stats?.total_postulantes || 5}
                                </span>
                                <span className="text-[11px] font-semibold text-theme-text/70 uppercase tracking-wider">
                                    Talentos Registrados
                                </span>
                            </div>
                            <div className="p-3">
                                <span className="block text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                                    {stats?.total_ofertas || 8}
                                </span>
                                <span className="text-[11px] font-semibold text-theme-text/70 uppercase tracking-wider">
                                    Vacantes en Gestión
                                </span>
                            </div>
                            <div className="p-3">
                                <span className="block text-2xl sm:text-3xl font-black text-cyan-600 dark:text-cyan-400">
                                    100%
                                </span>
                                <span className="text-[11px] font-semibold text-theme-text/70 uppercase tracking-wider">
                                    Validación Institucional
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* 3 RUTAS DE ACCESO PARA EMPRESAS */}
                {/* ========================================================= */}
                <section className="py-14 bg-theme-bg">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                            <h2 className="text-xl sm:text-2xl font-bold text-theme-text">
                                Modalidades de Acceso para Empresas
                            </h2>
                            <p className="text-xs text-theme-text/60 mt-1">
                                Selecciona el canal correspondiente al estado actual de tu organización
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Card 1: Registro Directo */}
                            <div className="bg-theme-card border-2 border-blue-600/40 hover:border-blue-500 rounded-2xl p-6 shadow-xs transition-all flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                                        <BuildingOfficeIcon className="w-5 h-5" />
                                    </div>
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        <h3 className="text-base font-bold text-theme-text">
                                            1. Registro Directo de Empresa
                                        </h3>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white">Recomendado</span>
                                    </div>
                                    <p className="text-xs text-theme-text/70 leading-relaxed mb-6">
                                        Crea tu cuenta empresarial en 1 minuto. Ingresa de inmediato al panel de reclutamiento y configura la información de tu organización.
                                    </p>
                                </div>
                                <Link
                                    href={route('register') + '?tipo=empresa'}
                                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs text-center flex items-center justify-center gap-2"
                                >
                                    <UserPlusIcon className="w-4 h-4 text-blue-100" />
                                    <span>Crear Cuenta Empresarial</span>
                                </Link>
                            </div>

                            {/* Card 2: Vacante Preliminar */}
                            <div className="bg-theme-card border border-theme-border hover:border-blue-500/70 rounded-2xl p-6 shadow-xs transition-all flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-4">
                                        <BriefcaseIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-base font-bold text-theme-text mb-1.5">
                                        2. Vacante Preliminar y Validación
                                    </h3>
                                    <p className="text-xs text-theme-text/70 leading-relaxed mb-6">
                                        Al crear tu cuenta, puedes redactar 1 vacante inicial. La Dirección de Carrera revisa tu personería y la acredita para publicarla en el catálogo estudiantil.
                                    </p>
                                </div>
                                <Link
                                    href={auth?.user ? route('dashboard') : route('login')}
                                    className="w-full py-2.5 px-4 rounded-xl border border-theme-border hover:border-slate-400 dark:hover:border-slate-600 bg-theme-bg text-theme-text font-semibold text-xs transition-all shadow-xs text-center flex items-center justify-center gap-2"
                                >
                                    <KeyIcon className="w-4 h-4 text-theme-text/70" />
                                    <span>{auth?.user ? 'Ir al Panel' : 'Ya tengo cuenta'}</span>
                                </Link>
                            </div>

                            {/* Card 3: Agendar Cita */}
                            <div className="bg-theme-card border border-theme-border hover:border-blue-500/70 rounded-2xl p-6 shadow-xs transition-all flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-4">
                                        <CalendarDaysIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-base font-bold text-theme-text mb-1.5">
                                        3. Cita Institucional (Opcional)
                                    </h3>
                                    <p className="text-xs text-theme-text/70 leading-relaxed mb-6">
                                        Si requieres firmar convenios marcos específicos o coordinar una reunión presencial o virtual previa, puedes agendar una sesión con la Dirección.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(true)}
                                    className="w-full py-2.5 px-4 rounded-xl border border-theme-border hover:border-slate-400 dark:hover:border-slate-600 bg-theme-bg text-theme-text font-semibold text-xs transition-all shadow-xs text-center cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <CalendarDaysIcon className="w-4 h-4 text-theme-text/70" />
                                    <span>Agendar Reunión</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* BENEFICIOS DE CONTRATAR A TRAVÉS DE LA BOLSA */}
                {/* ========================================================= */}
                <section className="py-14 bg-theme-card border-y border-theme-border">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                Plataforma Institucional
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold text-theme-text mt-1">
                                Ventajas para Empleadores y Reclutadores
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            <div className="p-5 rounded-xl bg-theme-bg border border-theme-border">
                                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                                    <AcademicCapIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-semibold text-sm text-theme-text mb-1">Talento Verificado</h4>
                                <p className="text-xs text-theme-text/70 leading-relaxed">
                                    Estudiantes y graduados con récord académico auditado y competencias técnicas actualizadas.
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-theme-bg border border-theme-border">
                                <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                                    <DevicePhoneMobileIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-semibold text-sm text-theme-text mb-1">Reels de Vacantes 9:16</h4>
                                <p className="text-xs text-theme-text/70 leading-relaxed">
                                    Difusión de puestos laborales mediante video vertical breve para captar el interés de nuevos profesionales.
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-theme-bg border border-theme-border">
                                <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-3">
                                    <VideoCameraIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-semibold text-sm text-theme-text mb-1">Entrevistas con Meet</h4>
                                <p className="text-xs text-theme-text/70 leading-relaxed">
                                    Integración directa para agendar entrevistas virtuales con un clic y coordinar el proceso de selección.
                                </p>
                            </div>

                            <div className="p-5 rounded-xl bg-theme-bg border border-theme-border">
                                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mb-3">
                                    <DocumentTextIcon className="w-5 h-5" />
                                </div>
                                <h4 className="font-semibold text-sm text-theme-text mb-1">Respaldo Institucional</h4>
                                <p className="text-xs text-theme-text/70 leading-relaxed">
                                    Convenios formales de pasantía y prácticas preprofesionales con reconocimiento curricular.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* ========================================================= */}
            {/* MODAL: AGENDAR CITA CON EL DIRECTOR PARA VALIDAR EMPRESA */}
            {/* ========================================================= */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
                    <div className="fixed inset-0" onClick={() => setIsModalOpen(false)} />

                    <div className="relative w-full max-w-xl bg-theme-card border border-theme-border rounded-2xl p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-theme-bg border border-theme-border flex items-center justify-center text-theme-text/60 hover:text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs font-bold cursor-pointer"
                        >
                            ✕
                        </button>

                        <div className="mb-6">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
                                <CalendarDaysIcon className="w-3.5 h-3.5" />
                                <span>Coordinación Institucional</span>
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-theme-text">
                                Validación de Empresa con Dirección de Carrera
                            </h3>
                            <p className="text-xs text-theme-text/70 mt-1">
                                Completa los datos para coordinar una reunión de validación y habilitar la publicación de ofertas.
                            </p>
                        </div>

                        <form onSubmit={handleSubmitCita} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        Nombre de la Empresa *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.empresa_nombre}
                                        onChange={(e) => setData('empresa_nombre', e.target.value)}
                                        required
                                        placeholder="Ej. Tech Solutions S.R.L."
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {errors.empresa_nombre && (
                                        <p className="text-xs text-red-500 mt-1">{errors.empresa_nombre}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        NIT o Registro (Opcional)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nit}
                                        onChange={(e) => setData('nit', e.target.value)}
                                        placeholder="Ej. 1029384029"
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        Representante / Contacto *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.representante}
                                        onChange={(e) => setData('representante', e.target.value)}
                                        required
                                        placeholder="Ej. Lic. Claudia Morales"
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {errors.representante && (
                                        <p className="text-xs text-red-500 mt-1">{errors.representante}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        Teléfono / WhatsApp *
                                    </label>
                                    <input
                                        type="tel"
                                        value={data.telefono}
                                        onChange={(e) => setData('telefono', e.target.value)}
                                        required
                                        placeholder="+591 70000000"
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {errors.telefono && (
                                        <p className="text-xs text-red-500 mt-1">{errors.telefono}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-theme-text mb-1">
                                    Correo Electrónico Institucional *
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    placeholder="contacto@empresa.com"
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                                )}
                            </div>

                            {/* Modalidad de la Cita */}
                            <div>
                                <label className="block text-xs font-semibold text-theme-text mb-1">
                                    Modalidad de la Reunión *
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setData('modalidad', 'MEET')}
                                        className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                            data.modalidad === 'MEET'
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-theme-bg text-theme-text border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <VideoCameraIcon className="w-4 h-4" />
                                        <span>Google Meet (Virtual)</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setData('modalidad', 'PRESENCIAL')}
                                        className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                            data.modalidad === 'PRESENCIAL'
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-theme-bg text-theme-text border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <AcademicBuildingIcon className="w-4 h-4" />
                                        <span>Presencial en Dirección</span>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        Fecha Sugerida *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.fecha_sugerida}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setData('fecha_sugerida', e.target.value)}
                                        required
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                    {errors.fecha_sugerida && (
                                        <p className="text-xs text-red-500 mt-1">{errors.fecha_sugerida}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-theme-text mb-1">
                                        Horario Preferido *
                                    </label>
                                    <select
                                        value={data.horario_sugerido}
                                        onChange={(e) => setData('horario_sugerido', e.target.value)}
                                        className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="Mañana (09:00 - 12:00)">Mañana (09:00 - 12:00)</option>
                                        <option value="Tarde (15:00 - 18:00)">Tarde (15:00 - 18:00)</option>
                                        <option value="Cualquier Horario Hábil">Cualquier Horario Hábil</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-theme-text mb-1">
                                    Observaciones o Perfiles Requeridos (Opcional)
                                </label>
                                <textarea
                                    rows="2"
                                    value={data.mensaje}
                                    onChange={(e) => setData('mensaje', e.target.value)}
                                    placeholder="Indique los perfiles profesionales o pasantías que su empresa busca incorporar."
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Enviando solicitud...' : 'Confirmar Solicitud de Cita'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================= */}
            {/* FOOTER */}
            {/* ========================================================= */}
            <footer className="bg-gray-900 text-gray-400 py-8 text-center text-xs border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-4">
                    <p className="font-semibold text-gray-300">
                        Bolsa de Trabajos Universitaria — Coordinación Institucional y Empleabilidad
                    </p>
                    <p className="mt-1 text-gray-500">
                        Dirección de Carrera & Prácticas Preprofesionales. Todos los derechos reservados.
                    </p>
                </div>
            </footer>
        </div>
    );
}
