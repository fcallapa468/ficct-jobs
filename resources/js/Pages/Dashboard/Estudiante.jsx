import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';
import { ChatBubbleIcon, AcademicCapIcon, LockClosedIcon, CheckCircleIcon } from '../../Components/Icons';
import Swal from 'sweetalert2';

// Formateador de fecha seguro a formato DD/MM/AA (ej: 24/11/26)
const formatFecha = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    try {
        const str = String(dateStr).trim();
        const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (isoMatch) {
            const [, yyyy, mm, dd] = isoMatch;
            return `${dd}/${mm}/${yyyy.slice(-2)}`;
        }
        const usMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
        if (usMatch) {
            let [, p1, p2, yr] = usMatch;
            let n1 = parseInt(p1, 10);
            let n2 = parseInt(p2, 10);
            let y = yr.length === 4 ? yr.slice(-2) : yr;
            if (n1 > 12 && n2 <= 12) {
                return `${String(n1).padStart(2, '0')}/${String(n2).padStart(2, '0')}/${y}`;
            }
            return `${String(n2).padStart(2, '0')}/${String(n1).padStart(2, '0')}/${y}`;
        }
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const anio = String(d.getFullYear()).slice(-2);
        return `${dia}/${mes}/${anio}`;
    } catch {
        return dateStr;
    }
};

const stagesList = [
    { key: 'POSTULADO', label: 'Postulado' },
    { key: 'REVISION_CV', label: 'Revisión CV' },
    { key: 'PRESELECCIONADO', label: 'Preseleccionado' },
    { key: 'ENTREVISTA', label: 'Entrevista' },
    { key: 'CONTRATADO', label: 'Contratado' },
];

export default function Estudiante({ estudiante = {}, misPostulaciones = [] }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    // Modal de Calificación Confidencial a la Empresa (1 al 10 - Exclusivo para Dirección)
    const [showModalEvaluacion, setShowModalEvaluacion] = useState(false);
    const [selectedPostulacion, setSelectedPostulacion] = useState(null);
    const [formEval, setFormEval] = useState({
        calificacion_general: 10,
        criterios: {
            tutoria_acompanamiento: 10,
            ambiente_laboral: 10,
            aprendizaje_tecnico: 10,
            respeto_horarios: 10,
        },
        comentarios: '',
        recomendaria: true,
    });
    const [savingEval, setSavingEval] = useState(false);

    const getStageIndex = (estado) => {
        const stages = ['POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO'];
        return stages.indexOf(estado);
    };

    const openModalEvaluacion = (postulacion) => {
        setSelectedPostulacion(postulacion);
        if (postulacion.evaluacion_estudiante) {
            const ev = postulacion.evaluacion_estudiante;
            setFormEval({
                calificacion_general: ev.calificacion_general || 10,
                criterios: {
                    tutoria_acompanamiento: ev.criterios?.tutoria_acompanamiento || 10,
                    ambiente_laboral: ev.criterios?.ambiente_laboral || 10,
                    aprendizaje_tecnico: ev.criterios?.aprendizaje_tecnico || 10,
                    respeto_horarios: ev.criterios?.respeto_horarios || 10,
                },
                comentarios: ev.comentarios || '',
                recomendaria: ev.recomendaria !== undefined ? !!ev.recomendaria : true,
            });
        } else {
            setFormEval({
                calificacion_general: 10,
                criterios: {
                    tutoria_acompanamiento: 10,
                    ambiente_laboral: 10,
                    aprendizaje_tecnico: 10,
                    respeto_horarios: 10,
                },
                comentarios: '',
                recomendaria: true,
            });
        }
        setShowModalEvaluacion(true);
    };

    const submitEvaluacion = (e) => {
        e.preventDefault();
        if (!selectedPostulacion) return;
        if (!formEval.comentarios || formEval.comentarios.trim().length < 5) {
            Swal.fire({
                icon: 'warning',
                title: 'Comentarios Obligatorios',
                text: 'Por favor añade tus comentarios u observaciones sobre la empresa para la Dirección de Carrera (mínimo 5 caracteres).',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        setSavingEval(true);
        router.post(
            route('dashboard.evaluaciones.guardar'),
            {
                postulacion_id: selectedPostulacion.id,
                calificacion_general: parseInt(formEval.calificacion_general, 10),
                criterios: formEval.criterios,
                comentarios: formEval.comentarios,
                recomendaria: formEval.recomendaria,
            },
            {
                onSuccess: () => {
                    setShowModalEvaluacion(false);
                    setSavingEval(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Evaluación Confidencial Enviada',
                        text: 'Tus comentarios y calificación han sido remitidos con éxito y de forma privada a la Dirección de Carrera.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: (err) => {
                    setSavingEval(false);
                    const msg = Object.values(err)[0] || 'Error al guardar la evaluación.';
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: msg,
                        confirmButtonColor: '#dc2626',
                    });
                },
            }
        );
    };

    return (
        <DashboardLayout title="Mis Postulaciones" subtitle="Seguimiento de Candidaturas y Entrevistas Laborales">
            <Head title="Mis Postulaciones - Bolsa de Trabajos" />

            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Estudiante */}
                <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <img
                            src={user?.foto_perfil}
                            alt="Avatar"
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30 shadow-md"
                        />
                        <div>
                            <h1 className="text-2xl font-black">{user?.name}</h1>
                            <p className="text-xs text-blue-200 mt-0.5">
                                {estudiante?.carrera} • Semestre {estudiante?.semestre} • RU: {estudiante?.ru}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={route('profile.edit')}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold transition-all shadow-sm"
                    >
                        ✏️ Editar Perfil & CV
                    </Link>
                </div>

                {/* LISTA DE POSTULACIONES ACTIVAS */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-black text-theme-text">Mis Postulaciones Laborales</h2>
                            <p className="text-xs text-theme-text/60">
                                Seguimiento en tiempo real de tus vacantes y procesos de selección
                            </p>
                        </div>
                        <Link href={route('ofertas')} className="text-xs font-bold text-blue-600 hover:underline">
                            + Explorar más vacantes
                        </Link>
                    </div>

                    {misPostulaciones.length > 0 ? (
                        <div className="space-y-4">
                            {misPostulaciones.map((p) => {
                                const currentStageIndex = getStageIndex(p.estado);
                                return (
                                    <div
                                        key={p.id}
                                        className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={
                                                        p.oferta?.empresa?.logo_url ||
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                            p.oferta?.empresa?.nombre_comercial || 'E'
                                                        )}`
                                                    }
                                                    alt="Logo"
                                                    className="w-12 h-12 rounded-2xl object-cover border border-theme-border"
                                                />
                                                <div>
                                                    <h3 className="text-base font-extrabold text-theme-text">
                                                        {p.oferta?.titulo}
                                                    </h3>
                                                    <span className="text-xs text-theme-text/60 font-semibold">
                                                        {p.oferta?.empresa?.nombre_comercial} • {p.oferta?.ubicacion}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={route('chat.show', p.id)}
                                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                                                >
                                                    <ChatBubbleIcon className="w-4 h-4 text-blue-100" />
                                                    <span>Chat & Meet</span>
                                                </Link>
                                                <Link
                                                    href={route('ofertas.show', p.oferta_id)}
                                                    className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs font-bold hover:bg-black/5"
                                                >
                                                    Ver Vacante
                                                </Link>
                                            </div>
                                        </div>

                                        {/* BARRA DE PROGRESO DE ETAPAS */}
                                        <div className="pt-2">
                                            <div className="grid grid-cols-5 gap-1 sm:gap-2 text-center text-[10px] sm:text-xs">
                                                {stagesList.map((stage, idx) => {
                                                    const isCompleted = currentStageIndex >= idx;
                                                    const isCurrent = currentStageIndex === idx;
                                                    return (
                                                        <div key={stage.key} className="flex flex-col items-center">
                                                            <div
                                                                className={`w-full py-1.5 rounded-lg font-bold text-center transition-all ${
                                                                    isCurrent
                                                                        ? 'bg-blue-600 text-white shadow-md'
                                                                        : isCompleted
                                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                                        : 'bg-theme-bg border border-theme-border text-theme-text/40'
                                                                }`}
                                                            >
                                                                {isCompleted ? '✓ ' : ''}
                                                                {stage.label}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* SECCIÓN DE EVALUACIÓN CONFIDENCIAL A LA EMPRESA (CONTRATADO) */}
                                        {p.estado === 'CONTRATADO' && (
                                            <div className="pt-2 border-t border-theme-border/60">
                                                {p.evaluacion_estudiante ? (
                                                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                                                                {p.evaluacion_estudiante.calificacion_general}/10
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <h4 className="text-xs font-black text-emerald-950 dark:text-emerald-200">
                                                                        Calificaste tu experiencia en {p.oferta?.empresa?.nombre_comercial}
                                                                    </h4>
                                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                                                                        <LockClosedIcon className="w-3 h-3" />
                                                                        <span>Privado para Dirección</span>
                                                                    </span>
                                                                </div>
                                                                <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                                                                    Tu informe confidencial fue registrado el {formatFecha(p.evaluacion_estudiante.fecha_evaluacion || p.evaluacion_estudiante.created_at)}. La empresa no tiene acceso a esta calificación.
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => openModalEvaluacion(p)}
                                                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs shrink-0 cursor-pointer"
                                                        >
                                                            Ver / Editar Calificación
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-blue-500/10 to-indigo-500/15 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                                                                <AcademicCapIcon className="w-5 h-5 text-white" />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <h4 className="text-xs font-black text-theme-text">
                                                                        ¡Felicidades por tu contratación y pasantía laboral!
                                                                    </h4>
                                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                                        Pendiente de Calificación
                                                                    </span>
                                                                </div>
                                                                <p className="text-[11px] text-theme-text/70 mt-0.5">
                                                                    Califica de forma 100% confidencial el acompañamiento y aprendizaje brindado por {p.oferta?.empresa?.nombre_comercial} para el informe de Dirección.
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => openModalEvaluacion(p)}
                                                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs transition-all shadow-md shrink-0 cursor-pointer animate-pulse"
                                                        >
                                                            ⭐ Calificar Empresa (1-10)
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8">
                            <span className="text-4xl block mb-2">📄</span>
                            <h3 className="text-base font-bold text-theme-text">Aún no te has postulado a ninguna vacante</h3>
                            <p className="text-xs text-theme-text/60 mt-1 max-w-sm mx-auto">
                                Explora las ofertas laborales activas y postúlate en un clic.
                            </p>
                            <Link
                                href={route('ofertas')}
                                className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm"
                            >
                                Explorar Vacantes Ahora
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* ==================================================== */}
            {/* MODAL: CALIFICACIÓN CONFIDENCIAL DEL ESTUDIANTE       */}
            {/* HACIA LA EMPRESA (1 AL 10 - SOLO PARA DIRECCIÓN)     */}
            {/* ==================================================== */}
            {showModalEvaluacion && selectedPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        {/* Header del Modal */}
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xl">🎓</span>
                                    <h3 className="font-black text-lg text-theme-text">
                                        Calificación Confidencial de Pasantía
                                    </h3>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                        🔒 100% Confidencial para Dirección de Carrera
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                        Escala 1 al 10
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowModalEvaluacion(false)}
                                className="text-theme-text/40 hover:text-red-500 text-2xl font-bold cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Ficha Resumen de la Empresa / Vacante */}
                        <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border flex items-center gap-3">
                            <img
                                src={
                                    selectedPostulacion.oferta?.empresa?.logo_url ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        selectedPostulacion.oferta?.empresa?.nombre_comercial || 'E'
                                    )}&background=2563eb&color=fff&bold=true`
                                }
                                alt="Empresa"
                                className="w-11 h-11 rounded-xl object-cover border border-theme-border shadow-xs"
                            />
                            <div className="flex-1 min-w-0">
                                <h4 className="font-black text-sm text-theme-text truncate">
                                    {selectedPostulacion.oferta?.empresa?.nombre_comercial}
                                </h4>
                                <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 truncate">
                                    Puesto: {selectedPostulacion.oferta?.titulo}
                                </p>
                                <p className="text-[11px] text-theme-text/60 truncate">
                                    {selectedPostulacion.oferta?.ubicacion}
                                </p>
                            </div>
                        </div>

                        {/* Aviso de Privacidad y Seguridad */}
                        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-900 dark:text-emerald-300 leading-relaxed flex items-start gap-2">
                            <span className="text-base shrink-0">🛡️</span>
                            <span>
                                <strong>Privacidad protegida:</strong> La empresa evaluada <strong>NO tiene acceso</strong> a tu calificación ni a los comentarios que ingreses. Esta información es exclusivamente revisada por la Dirección de Carrera para supervisar la calidad de los convenios de pasantía y formalizar tu convalidación.
                            </span>
                        </div>

                        <form onSubmit={submitEvaluacion} className="space-y-5">
                            {/* NOTA GENERAL A LA EMPRESA (1 AL 10) */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-black text-theme-text">
                                        Calificación General a la Empresa (1 al 10) *
                                    </label>
                                    <span
                                        className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                                            formEval.calificacion_general >= 9
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                : formEval.calificacion_general >= 7
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                                                : formEval.calificacion_general >= 5
                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                        }`}
                                    >
                                        Nota: {formEval.calificacion_general} / 10 •{' '}
                                        {formEval.calificacion_general >= 9
                                            ? 'Excelente Experiencia'
                                            : formEval.calificacion_general >= 7
                                            ? 'Buena Experiencia'
                                            : formEval.calificacion_general >= 5
                                            ? 'Regular'
                                            : 'Deficiente'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                                        const isSelected = parseInt(formEval.calificacion_general, 10) === num;
                                        return (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => setFormEval({ ...formEval, calificacion_general: num })}
                                                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                                    isSelected
                                                        ? num >= 8
                                                            ? 'bg-emerald-600 text-white shadow-md scale-105'
                                                            : num >= 6
                                                            ? 'bg-blue-600 text-white shadow-md scale-105'
                                                            : 'bg-amber-600 text-white shadow-md scale-105'
                                                        : 'bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                }`}
                                            >
                                                {num}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* CRITERIOS DE EXPERIENCIA (1 AL 10) */}
                            <div className="p-4 rounded-2xl bg-theme-bg border border-theme-border space-y-3">
                                <h4 className="text-xs font-black text-theme-text uppercase tracking-wider">
                                    Criterios de Evaluación del Estudiante (1 al 10)
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Tutoría y Acompañamiento</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {formEval.criterios.tutoria_acompanamiento}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={formEval.criterios.tutoria_acompanamiento}
                                            onChange={(e) =>
                                                setFormEval({
                                                    ...formEval,
                                                    criterios: {
                                                        ...formEval.criterios,
                                                        tutoria_acompanamiento: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Ambiente Laboral y Respeto</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {formEval.criterios.ambiente_laboral}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={formEval.criterios.ambiente_laboral}
                                            onChange={(e) =>
                                                setFormEval({
                                                    ...formEval,
                                                    criterios: {
                                                        ...formEval.criterios,
                                                        ambiente_laboral: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Aprendizaje Técnico Real</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {formEval.criterios.aprendizaje_tecnico}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={formEval.criterios.aprendizaje_tecnico}
                                            onChange={(e) =>
                                                setFormEval({
                                                    ...formEval,
                                                    criterios: {
                                                        ...formEval.criterios,
                                                        aprendizaje_tecnico: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Respeto a Horarios de Estudio</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {formEval.criterios.respeto_horarios}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={formEval.criterios.respeto_horarios}
                                            onChange={(e) =>
                                                setFormEval({
                                                    ...formEval,
                                                    criterios: {
                                                        ...formEval.criterios,
                                                        respeto_horarios: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* COMENTARIOS CONFIDENCIALES */}
                            <div>
                                <label className="block text-xs font-black text-theme-text mb-1">
                                    Comentarios y Sugerencias Privadas para la Dirección de Carrera *
                                </label>
                                <textarea
                                    value={formEval.comentarios}
                                    onChange={(e) => setFormEval({ ...formEval, comentarios: e.target.value })}
                                    required
                                    rows="3"
                                    placeholder="Cuéntale a la Dirección de Carrera cómo fue tu experiencia, si el tutor te asignó tareas acordes a tu carrera, si te brindaron las herramientas necesarias..."
                                    className="w-full rounded-2xl bg-theme-bg border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                <span className="text-[10px] text-theme-text/50">
                                    Mínimo 5 caracteres. Solo el Director de Carrera leerá estos comentarios.
                                </span>
                            </div>

                            {/* RECOMENDACIÓN PARA OTROS COMPAÑEROS */}
                            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-theme-bg border border-theme-border">
                                <div>
                                    <h5 className="text-xs font-bold text-theme-text">
                                        ¿Recomendarías a otros estudiantes hacer su pasantía en esta empresa?
                                    </h5>
                                    <p className="text-[11px] text-theme-text/50">
                                        Ayuda a la Dirección a renovar o dar de baja convenios empresariales.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFormEval({ ...formEval, recomendaria: true })}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                            formEval.recomendaria
                                                ? 'bg-emerald-600 text-white shadow-sm'
                                                : 'bg-theme-card border border-theme-border text-theme-text/70'
                                        }`}
                                    >
                                        ✓ Sí
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormEval({ ...formEval, recomendaria: false })}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                            !formEval.recomendaria
                                                ? 'bg-red-600 text-white shadow-sm'
                                                : 'bg-theme-card border border-theme-border text-theme-text/70'
                                        }`}
                                    >
                                        ✕ No
                                    </button>
                                </div>
                            </div>

                            {/* BOTONES DE ACCIÓN */}
                            <div className="flex items-center gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModalEvaluacion(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingEval}
                                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {savingEval ? (
                                        <span>Enviando a Dirección...</span>
                                    ) : (
                                        <>
                                            <span>Enviar Calificación Confidencial</span>
                                            <span>🔒</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
