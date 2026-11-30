import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    BriefcaseIcon,
    BuildingOfficeIcon,
    CalendarDaysIcon,
    ShieldCheckIcon,
    MapPinIcon,
    AcademicCapIcon,
    CheckCircleIcon,
    XMarkIcon,
    UsersIcon,
    ClockIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

// Formateador de fecha seguro a formato DD/MM/AA (ej: 24/11/26)
const formatFecha = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    try {
        const str = String(dateStr).trim();
        const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (isoMatch) {
            const [, yyyy, mm, dd] = isoMatch;
            return `${dd}/${mm}/${yyyy}`;
        }
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const anio = String(d.getFullYear());
        return `${dia}/${mes}/${anio}`;
    } catch {
        return dateStr;
    }
};

// Cálculo de tiempo transcurrido (ej: hace 3 horas, hace 2 días)
const tiempoTranscurrido = (dateStr) => {
    if (!dateStr) return 'Reciente';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHrs < 1) return 'Hace unos momentos';
        if (diffHrs === 1) return 'Hace 1 hora';
        if (diffHrs < 24) return `Hace ${diffHrs} horas`;
        const diffDias = Math.floor(diffHrs / 24);
        if (diffDias === 1) return 'Hace 1 día';
        return `Hace ${diffDias} días`;
    } catch {
        return 'Reciente';
    }
};

export default function DetalleOferta({
    oferta = {},
    yaPostulado = false,
    puedePostular = false,
    tieneCvGuardado = false,
    postulacionActual = null,
    postulantesVacante = [],
    esFavorito: initialFavorito = false,
    siguiendoEmpresa: initialSiguiendo = false,
    totalVacantesEmpresa = 1,
    vacantesSimilares = [],
}) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [isFavorito, setIsFavorito] = useState(initialFavorito);
    const [isFollowing, setIsFollowing] = useState(initialSiguiendo);

    const user = auth?.user;
    const isDirector = user?.rol_id === 1 || user?.rol_nombre === 'DIRECTOR' || user?.rol?.nombre === 'DIRECTOR';
    const isEmpresa = user?.rol_id === 4 || user?.rol_nombre === 'EMPRESA' || user?.rol?.nombre === 'EMPRESA';
    const isEstudiante = user?.rol_id === 3 || user?.rol_nombre === 'ESTUDIANTE' || user?.rol?.nombre === 'ESTUDIANTE';

    const empresa = oferta?.empresa || {};
    const empresaPerfilUrl = empresa.id ? route('empresas.perfil', empresa.id) : route('empresas.bienvenida');
    const redes = typeof empresa?.redes_sociales === 'object' && empresa?.redes_sociales !== null
        ? empresa.redes_sociales
        : {};
    const habilidades = oferta?.habilidades || [];

    const { data, setData, post, processing, errors } = useForm({
        mensaje_presentacion: '',
        origen_cv: tieneCvGuardado ? 'perfil' : 'nuevo',
        cv_pdf: null,
    });

    const submitPostulacion = (e) => {
        e.preventDefault();
        post(route('ofertas.postular', oferta.id), {
            forceFormData: true,
            onSuccess: () => {
                setShowModal(false);
                Swal.fire({
                    title: 'Solicitud enviada a revisión',
                    text: 'Dirección o Secretaría revisará tu CV antes de enviar la postulación a la empresa.',
                    icon: 'success',
                });
            },
        });
    };

    const handleToggleFavorito = () => {
        if (!auth?.user) {
            router.visit(route('login'));
            return;
        }

        router.post(route('ofertas.favorito', oferta.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsFavorito(!isFavorito);
                Swal.fire({
                    title: !isFavorito ? '¡Guardada en favoritos!' : 'Removida de favoritos',
                    text: !isFavorito ? 'Esta vacante se guardó en tu lista de empleos guardados.' : 'La vacante fue eliminada de tus favoritos.',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                });
            },
        });
    };

    const handleToggleSeguir = () => {
        if (!auth?.user) {
            router.visit(route('login'));
            return;
        }

        router.post(route('empresas.seguir', empresa.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsFollowing(!isFollowing);
                Swal.fire({
                    title: !isFollowing ? '¡Empresa seguida!' : 'Has dejado de seguir',
                    text: !isFollowing ? `Ahora sigues a ${empresa.nombre_comercial}.` : 'Ya no recibirás alertas de esta empresa.',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                });
            },
        });
    };

    const shareFacebook = () => {
        const url = encodeURIComponent(window.location.href);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    };

    const shareWhatsApp = () => {
        const text = encodeURIComponent(`Mira esta vacante laboral en FICCT-JOBS: ${oferta.titulo} - ${window.location.href}`);
        window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    };

    return (
        <AppLayout>
            <Head title={`${oferta.titulo || 'Vacante'} - ${empresa.nombre_comercial || 'FICCT-JOBS'}`} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60">
                    <Link href={route('home')} className="hover:underline">Inicio</Link>
                    <span>/</span>
                    <Link href={route('ofertas')} className="hover:underline">Vacantes</Link>
                    <span>/</span>
                    <span className="text-theme-text font-bold truncate max-w-xs">{oferta.titulo}</span>
                </div>

                {/* ========================================================= */}
                {/* CABECERA SUPERIOR ANCHA (ESTILO TRABAJITO - IMAGEN 3)     */}
                {/* ========================================================= */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-xs">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Izquierda: Logo y Título */}
                        <div className="flex items-start sm:items-center gap-4">
                            <Link href={empresaPerfilUrl} className="shrink-0 group">
                                <img
                                    src={publicAsset(empresa.logo_url && !empresa.logo_url.includes('name=Empresa') ? empresa.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(empresa.nombre_comercial || 'E')}&background=0284c7&color=fff&bold=true`)}
                                    alt={empresa.nombre_comercial}
                                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-theme-border shadow-md group-hover:scale-105 transition-transform"
                                />
                            </Link>

                            <div className="space-y-1.5">
                                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-theme-text tracking-tight uppercase leading-snug">
                                    {oferta.titulo} <span className="text-theme-text/50 font-normal">· {empresa.nombre_comercial}</span>
                                </h1>

                                {/* Metadatos con iconos */}
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-theme-text/70">
                                    <span className="flex items-center gap-1.5 font-semibold">
                                        <BriefcaseIcon className="w-4 h-4 text-slate-400" />
                                        <span>{oferta.area?.nombre || empresa.sector_industrial || 'Banca & TI'}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <MapPinIcon className="w-4 h-4 text-slate-400" />
                                        <span>{oferta.ubicacion || 'Santa Cruz, Bolivia'}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5 text-theme-text/60">
                                        <ClockIcon className="w-4 h-4 text-slate-400" />
                                        <span>{tiempoTranscurrido(oferta.created_at)} · publicado el {formatFecha(oferta.created_at)}</span>
                                    </span>
                                </div>

                                {/* Badges de modalidad y destacado */}
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                        {oferta.modalidad || 'Tiempo completo'}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                                        Destacado Oficial FICCT
                                    </span>
                                    {oferta.carrera_destinada && (
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                                            {oferta.carrera_destinada}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Derecha: Botón Aplicar al Empleo + Botón Favorito (Bookmark) */}
                        <div className="flex items-center gap-3 shrink-0 self-start lg:self-center">
                            {isDirector ? (
                                <span className="px-4 py-2.5 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300 font-bold text-xs">
                                    Supervisión Dirección
                                </span>
                            ) : isEmpresa ? (
                                <Link
                                    href={route('dashboard', { tab: 'publicar' })}
                                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                                >
                                    <span>✏️</span>
                                    <span>Editar en Panel</span>
                                </Link>
                            ) : postulacionActual?.estado === 'RECHAZADA_INSTITUCIONAL' ? (
                                <Link href={route('dashboard', { tab: 'postulaciones' }) + '#postulacion-' + postulacionActual.id} className="rounded-xl bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-900 dark:bg-rose-900 dark:text-rose-100">
                                    Rechazada en revisión institucional · Ver motivo
                                </Link>
                            ) : yaPostulado ? (
                                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                                    <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                                    <span>{postulacionActual?.estado === 'PENDIENTE_INSTITUCIONAL' ? 'Solicitud en revisión' : 'Ya te postulaste'}</span>
                                </div>
                            ) : isEstudiante && puedePostular ? (
                                <button
                                    type="button"
                                    onClick={() => setShowModal(true)}
                                    className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
                                >
                                    Aplicar al empleo
                                </button>
                            ) : isEstudiante ? (
                                <span className="rounded-xl border border-theme-border px-4 py-2.5 text-xs font-bold text-theme-text">
                                    Vacante no disponible para postular
                                </span>
                            ) : !user ? (
                                <Link
                                    href={route('login')}
                                    className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all whitespace-nowrap"
                                >
                                    Aplicar al empleo
                                </Link>
                            ) : null}

                            {/* BOTÓN DE GUARDAR EN FAVORITOS (BOOKMARK) */}
                            <button
                                type="button"
                                onClick={handleToggleFavorito}
                                title={isFavorito ? 'Remover de favoritos' : 'Guardar en favoritos'}
                                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                                    isFavorito
                                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-600 dark:text-blue-400 shadow-blue-500/10'
                                        : 'bg-theme-bg border-theme-border text-theme-text/60 hover:text-blue-600 hover:border-blue-400 hover:bg-black/5 dark:hover:bg-white/5'
                                }`}
                            >
                                <svg
                                    className="w-5 h-5 transition-transform active:scale-125"
                                    fill={isFavorito ? 'currentColor' : 'none'}
                                    stroke="currentColor"
                                    strokeWidth={isFavorito ? '0' : '2'}
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ========================================================= */}
                {/* CUERPO PRINCIPAL EN 2 COLUMNAS (IMAGEN 1 Y 2)             */}
                {/* ========================================================= */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* COLUMNA IZQUIERDA (2/3): DESCRIPCIÓN ESTRUCTURADA Y CONTENIDO */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                            {/* Pitch / Introducción de la Empresa */}
                            <div className="space-y-2 border-b border-theme-border/60 pb-5">
                                <p className="text-xs sm:text-sm text-theme-text/90 font-medium leading-relaxed">
                                    {empresa.nombre_comercial} impulsa tu talento universitario y te invita a ser parte de su equipo. 🌟💼
                                </p>
                                <p className="text-xs font-bold text-theme-text">
                                    Base: <span className="font-semibold text-theme-text/80">{oferta.ubicacion || 'Santa Cruz'}</span> | Modalidad: <span className="font-semibold text-theme-text/80">{oferta.modalidad || 'Presencial'}</span>
                                </p>
                                <p className="text-xs text-theme-text/70 italic leading-relaxed pt-1">
                                    ¿Te apasiona el mundo de la tecnología y quieres potenciar tus habilidades en una institución líder? ¡Esta es tu oportunidad para marcar la diferencia y transformar tu futuro profesional! 🚀✨
                                </p>
                            </div>

                            {/* Sección 1: ¿Qué buscamos en ti? */}
                            <div className="space-y-3">
                                <h3 className="text-sm sm:text-base font-extrabold text-theme-text flex items-center gap-2">
                                    <span>🧠 ¿Qué buscamos en ti?</span>
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-theme-text/80 leading-relaxed list-disc list-inside">
                                    {oferta.carrera_destinada ? (
                                        <li>Estudiante o egresado de <strong>{oferta.carrera_destinada}</strong> (FICCT - UAGRM).</li>
                                    ) : (
                                        <li>Estudiante o titulado de las 4 carreras oficiales de la FICCT.</li>
                                    )}
                                    <li>Dominio o interés demostrado en las tecnologías clave del puesto.</li>
                                    <li>Capacidad analítica para proponer mejoras en procesos y desarrollo de soluciones.</li>
                                    {oferta.requisitos ? (
                                        <li className="whitespace-pre-line list-none pt-1 text-xs text-theme-text/75">{oferta.requisitos}</li>
                                    ) : (
                                        <li>Compromiso y motivación para aprender en proyectos de escala real.</li>
                                    )}
                                </ul>
                            </div>

                            {/* Sección 2: Tus superpoderes del día a día */}
                            <div className="space-y-3 border-t border-theme-border/60 pt-5">
                                <h3 className="text-sm sm:text-base font-extrabold text-theme-text flex items-center gap-2">
                                    <span>⚡ Tus superpoderes del día a día</span>
                                </h3>
                                <div className="text-xs sm:text-sm text-theme-text/80 leading-relaxed whitespace-pre-line">
                                    {oferta.descripcion || (
                                        <ul className="space-y-2 list-disc list-inside">
                                            <li>Participar en el ciclo de diseño, implementación y pruebas de aplicaciones.</li>
                                            <li>Coordinar con tutores y equipos multidisciplinarios para el despliegue de funcionalidades.</li>
                                            <li>Analizar requerimientos técnicos y documentar buenas prácticas institucionales.</li>
                                        </ul>
                                    )}
                                </div>
                            </div>

                            {/* Sección 3: Habilidades Blandas Deseadas */}
                            <div className="space-y-3 border-t border-theme-border/60 pt-5">
                                <h3 className="text-sm sm:text-base font-extrabold text-theme-text flex items-center gap-2">
                                    <span>📌 Habilidades Blandas Deseadas</span>
                                </h3>
                                <ul className="space-y-1.5 text-xs sm:text-sm text-theme-text/80 list-disc list-inside">
                                    <li>Pensamiento analítico y resolución de problemas.</li>
                                    <li>Trabajo en equipo y comunicación asertiva.</li>
                                    <li>Proactividad, autonomía y tolerancia al desafío.</li>
                                    <li>Compromiso con la calidad y puntualidad en entregables.</li>
                                </ul>
                            </div>

                            {/* Sección 4: Beneficios */}
                            <div className="space-y-3 border-t border-theme-border/60 pt-5">
                                <h3 className="text-sm sm:text-base font-extrabold text-theme-text flex items-center gap-2">
                                    <span>💡 Beneficios</span>
                                </h3>
                                <ul className="space-y-1.5 text-xs sm:text-sm text-theme-text/80 list-disc list-inside">
                                    <li>Oportunidades reales de crecimiento y contratación al finalizar la pasantía.</li>
                                    <li>Ambiente laboral colaborativo y mentoría constante de profesionales senior.</li>
                                    <li>Certificación de horas académicas y convalidación institucional FICCT.</li>
                                    {oferta.beneficios && (
                                        <li className="list-none pt-1 whitespace-pre-line text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                            {oferta.beneficios}
                                        </li>
                                    )}
                                </ul>
                            </div>

                            {/* Mensaje de Cierre y Botones de Compartir (Imagen 2) */}
                            <div className="border-t border-theme-border/60 pt-5 space-y-4">
                                <p className="text-xs font-bold text-theme-text/70 flex items-center gap-2">
                                    <span>📥 ¡Postúlate hoy en FICCT-JOBS y transforma tu futuro profesional!</span>
                                </p>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                    <div className="flex items-center gap-2 text-xs font-bold text-theme-text/70">
                                        <svg className="w-4 h-4 text-theme-text/60" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
                                        </svg>
                                        <span>Comparte este trabajo:</span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={shareFacebook}
                                            className="px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                            </svg>
                                            <span>Facebook</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={shareWhatsApp}
                                            className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.99.54 1.787.878 2.795.878 3.182 0 5.77-2.587 5.77-5.766.001-3.181-2.586-5.765-5.769-5.765zm0 10.368c-.901 0-1.636-.264-2.384-.71l-.17-.101-1.579.414.421-1.541-.111-.177c-.482-.767-.736-1.558-.735-2.486.001-2.534 2.062-4.595 4.597-4.595 2.534 0 4.596 2.061 4.596 4.595 0 2.534-2.062 4.596-4.596 4.596z"/>
                                            </svg>
                                            <span>Whatsapp</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECCIÓN EXCLUSIVA DE SUPERVISIÓN (Para Director o Empresa dueña) */}
                        {(isDirector || isEmpresa) && postulantesVacante.length > 0 && (
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                                <div className="flex items-center justify-between border-b border-theme-border/60 pb-3">
                                    <h3 className="text-sm font-black text-theme-text uppercase tracking-wider flex items-center gap-2">
                                        <UsersIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <span>Postulantes Registrados ({postulantesVacante.length})</span>
                                    </h3>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                        Supervisión
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-theme-text">
                                        <thead className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-bold">
                                            <tr>
                                                <th className="py-2.5 px-3">Estudiante</th>
                                                <th className="py-2.5 px-3">Fecha</th>
                                                <th className="py-2.5 px-3">Estado</th>
                                                <th className="py-2.5 px-3">Acción</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-theme-border/60">
                                            {postulantesVacante.map((p) => (
                                                <tr key={p.id}>
                                                    <td className="py-3 px-3 font-bold">
                                                        <Link
                                                            href={route('estudiantes.perfil', p.estudiante?.id || 1)}
                                                            className="hover:text-blue-600 hover:underline"
                                                        >
                                                            {p.estudiante?.user?.name || 'Estudiante'}
                                                        </Link>
                                                        <span className="block text-[10px] text-theme-text/60 font-normal">
                                                            {p.estudiante?.carrera}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 text-theme-text/60 font-mono text-[11px]">
                                                        {formatFecha(p.created_at)}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                                            {p.estado}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <Link
                                                            href={route('estudiantes.perfil', p.estudiante?.id || 1)}
                                                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                                                        >
                                                            Ver Perfil →
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ========================================================= */}
                    {/* COLUMNA DERECHA (1/3): DESCRIPCIÓN, HABILIDADES Y EMPRESA */}
                    {/* ========================================================= */}
                    <div className="space-y-6">
                        {/* TARJETA 1: DESCRIPCIÓN DEL EMPLEO (IMAGEN 1) */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-xs space-y-4">
                            <h3 className="text-sm font-black text-theme-text uppercase tracking-wider">
                                Descripción del empleo
                            </h3>

                            <div className="space-y-3.5 text-xs">
                                <div className="flex items-start gap-3">
                                    <CalendarDaysIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-theme-text/60 block font-semibold">Fecha de publicación:</span>
                                        <span className="font-bold text-theme-text">Publicado {tiempoTranscurrido(oferta.created_at)}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <ClockIcon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-theme-text/60 block font-semibold">Fecha de caducidad:</span>
                                        <span className="font-bold text-theme-text">{formatFecha(oferta.fecha_cierre, 'Vigente')}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <MapPinIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-theme-text/60 block font-semibold">Ubicación:</span>
                                        <span className="font-bold text-theme-text">{oferta.ubicacion || 'Santa Cruz de la Sierra'}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <UsersIcon className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-theme-text/60 block font-semibold">N.º de contrataciones / Vacantes:</span>
                                        <span className="font-bold text-theme-text">{oferta.vacantes || 1} puesto(s)</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 pt-1 border-t border-theme-border/60">
                                    <div className="w-full flex items-center justify-between">
                                        <span className="text-theme-text/60 font-semibold">Salario mensual:</span>
                                        <strong className="text-theme-text font-black text-sm">
                                            {oferta.salario > 0 ? `Bs. ${Number(oferta.salario).toLocaleString()}` : 'A convenir'}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* TARJETA 2: HABILIDADES (IMAGEN 1) */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-xs space-y-3.5">
                            <h3 className="text-sm font-black text-theme-text uppercase tracking-wider">
                                Habilidades
                            </h3>

                            <div className="space-y-2">
                                {/* Habilidades blandas generales */}
                                <div className="p-3 rounded-2xl bg-theme-bg border border-theme-border text-xs leading-relaxed text-theme-text/80 font-medium">
                                    Pensamiento analítico ✓ Trabajo en equipo ✓ Proactividad ✓ Tolerancia a la presión ✓ Compromiso con la calidad
                                </div>

                                {/* Chips de habilidades técnicas requeridas */}
                                {habilidades.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {habilidades.map((h) => (
                                            <span
                                                key={h.id}
                                                className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-bold"
                                            >
                                                {h.nombre}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="p-2.5 rounded-xl bg-theme-bg border border-theme-border text-[11px] text-theme-text/70">
                                    - Herramientas de programación e IA (Recomendable)
                                </div>
                            </div>
                        </div>

                        {/* ========================================================= */}
                        {/* TARJETA 3: PERFIL DE LA EMPRESA (Hacer clic en cualquier parte lleva al perfil) */}
                        {/* ========================================================= */}
                        <div
                            onClick={() => router.visit(empresaPerfilUrl)}
                            className="bg-theme-card border border-theme-border hover:border-blue-500/50 hover:shadow-lg rounded-3xl p-6 shadow-xs space-y-4 cursor-pointer transition-all group"
                            title={`Ver perfil de ${empresa.nombre_comercial || 'la empresa'}`}
                        >
                            {/* Logo + Nombre */}
                            <div className="flex items-center gap-3.5">
                                <img
                                    src={publicAsset(empresa.logo_url && !empresa.logo_url.includes('name=Empresa') ? empresa.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(empresa.nombre_comercial || 'E')}&background=0284c7&color=fff&bold=true`)}
                                    alt={empresa.nombre_comercial}
                                    className="w-12 h-12 rounded-2xl object-cover border border-theme-border shadow-xs shrink-0 group-hover:scale-105 transition-transform"
                                />

                                <div className="min-w-0 flex-1">
                                    <h4 className="font-black text-sm text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                        {empresa.nombre_comercial}
                                    </h4>
                                    <span className="text-xs text-theme-text/60 truncate block mt-0.5">
                                        {empresa.sector_industrial || 'Empresa Colaboradora'}
                                    </span>
                                </div>
                            </div>

                            {/* Botón + Seguir */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleSeguir();
                                }}
                                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer ${
                                    isFollowing
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                        : 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-500/20'
                                }`}
                            >
                                <span>{isFollowing ? '✓ Siguiendo' : '+ Seguir'}</span>
                            </button>

                            {/* Datos de la Empresa (Industria, Correo, Redes) */}
                            <div className="space-y-2.5 text-xs border-t border-theme-border/60 pt-3.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-theme-text/60 font-semibold">Industria primaria:</span>
                                    <span className="font-bold text-theme-text truncate max-w-[160px]">
                                        {empresa.sector_industrial || 'Cuentas y finanzas'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-theme-text/60 font-semibold">Correo electrónico:</span>
                                    <span className="font-mono text-theme-text/80 truncate max-w-[160px]">
                                        {empresa.user?.email ? `****@${empresa.user.email.split('@')[1] || 'empresa.com'}` : '****@empresa.com'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-1">
                                    <span className="text-theme-text/60 font-semibold">Redes sociales:</span>
                                    <div className="flex items-center gap-2">
                                        {/* LinkedIn SVG */}
                                        <a
                                            href={redes.linkedin || '#'}
                                            target={redes.linkedin ? '_blank' : '_self'}
                                            rel="noopener noreferrer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (!redes.linkedin) e.preventDefault();
                                            }}
                                            className="w-7 h-7 rounded-lg bg-theme-bg border border-theme-border text-theme-text/70 hover:text-sky-600 hover:border-sky-500/50 hover:bg-sky-50 dark:hover:bg-sky-950/40 flex items-center justify-center transition-all shadow-2xs"
                                            title="LinkedIn"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                                            </svg>
                                        </a>

                                        {/* Facebook SVG */}
                                        <a
                                            href={redes.facebook || '#'}
                                            target={redes.facebook ? '_blank' : '_self'}
                                            rel="noopener noreferrer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (!redes.facebook) e.preventDefault();
                                            }}
                                            className="w-7 h-7 rounded-lg bg-theme-bg border border-theme-border text-theme-text/70 hover:text-blue-600 hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center justify-center transition-all shadow-2xs"
                                            title="Facebook"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                            </svg>
                                        </a>

                                        {/* Instagram SVG */}
                                        <a
                                            href={redes.instagram || '#'}
                                            target={redes.instagram ? '_blank' : '_self'}
                                            rel="noopener noreferrer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (!redes.instagram) e.preventDefault();
                                            }}
                                            className="w-7 h-7 rounded-lg bg-theme-bg border border-theme-border text-theme-text/70 hover:text-pink-600 hover:border-pink-500/50 hover:bg-pink-50 dark:hover:bg-pink-950/40 flex items-center justify-center transition-all shadow-2xs"
                                            title="Instagram"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* Botón enlace a Sitio Web Oficial */}
                            {empresa.sitio_web ? (
                                <a
                                    href={empresa.sitio_web.startsWith('http') ? empresa.sitio_web : `https://${empresa.sitio_web}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full py-2.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold text-xs text-center block transition-colors border border-blue-200/60 dark:border-blue-800/60 truncate cursor-pointer"
                                >
                                    {empresa.sitio_web}
                                </a>
                            ) : (
                                <div
                                    className="w-full py-2.5 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold text-xs text-center block transition-colors border border-blue-200/60 dark:border-blue-800/60"
                                >
                                    Ver perfil institucional ↗
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DE POSTULACIÓN */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-scale-up">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-black text-theme-text">Confirmar Postulación</h3>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-theme-text/70 flex items-center justify-center font-bold cursor-pointer"
                            >
                                <XMarkIcon className="w-5 h-5 text-theme-text/60" />
                            </button>
                        </div>

                        <form onSubmit={submitPostulacion} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Mensaje de Presentación (Opcional)
                                </label>
                                <textarea
                                    value={data.mensaje_presentacion}
                                    onChange={(e) => setData('mensaje_presentacion', e.target.value)}
                                    rows="3"
                                    placeholder="Breve presentación de tus fortalezas para este puesto..."
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.mensaje_presentacion && <p role="alert" className="text-xs text-red-600">{errors.mensaje_presentacion}</p>}
                            </div>

                            <fieldset className="space-y-2 text-xs text-theme-text">
                                <legend className="mb-2 font-bold">CV para esta vacante</legend>
                                {tieneCvGuardado && (
                                    <label className="flex items-center gap-2">
                                        <input type="radio" name="origen_cv" checked={data.origen_cv === 'perfil'} onChange={() => setData({ ...data, origen_cv: 'perfil', cv_pdf: null })} />
                                        Usar el PDF de mi perfil
                                    </label>
                                )}
                                <label className="flex items-center gap-2">
                                    <input type="radio" name="origen_cv" checked={data.origen_cv === 'nuevo'} onChange={() => setData('origen_cv', 'nuevo')} />
                                    Adjuntar un PDF para esta vacante
                                </label>
                                {data.origen_cv === 'nuevo' && (
                                    <input aria-label="CV para esta vacante en PDF" type="file" accept=".pdf,application/pdf" required onChange={(e) => setData('cv_pdf', e.target.files?.[0] ?? null)} />
                                )}
                            </fieldset>
                            <p className="text-xs text-theme-text/70">Dirección o Secretaría revisará esta solicitud antes de enviarla a la empresa.</p>
                            {(errors.cv_pdf || errors.origen_cv) && <p role="alert" className="text-xs font-semibold text-red-600">{errors.cv_pdf || errors.origen_cv}</p>}

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-theme-border font-bold text-xs text-theme-text hover:bg-black/5"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-md disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Enviando...' : 'Enviar a revisión'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
