import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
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

export default function DetalleOferta({
    oferta = {},
    yaPostulado = false,
    postulacionActual = null,
    postulantesVacante = [],
}) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);

    const user = auth?.user;
    const isDirector = user?.rol_id === 1 || user?.rol_nombre === 'DIRECTOR' || user?.rol?.nombre === 'DIRECTOR';
    const isEmpresa = user?.rol_id === 4 || user?.rol_nombre === 'EMPRESA' || user?.rol?.nombre === 'EMPRESA';
    const isSecretaria = user?.rol_id === 2 || user?.rol_nombre === 'SECRETARIA' || user?.rol?.nombre === 'SECRETARIA';
    const isEstudiante = user?.rol_id === 3 || user?.rol_nombre === 'ESTUDIANTE' || user?.rol?.nombre === 'ESTUDIANTE';

    const { data, setData, post, processing, errors } = useForm({
        mensaje_presentacion: '',
        cv_adjunto_url: auth?.user?.estudiante?.cv_url || '',
    });

    const submitPostulacion = (e) => {
        e.preventDefault();
        post(route('ofertas.postular', oferta.id), {
            onSuccess: () => setShowModal(false),
        });
    };

    return (
        <AppLayout>
            <Head title={`${oferta.titulo || 'Oferta'} - Bolsa de Trabajos`} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60 mb-6">
                    <Link href={route('home')} className="hover:underline">Inicio</Link>
                    <span>/</span>
                    <Link href={route('ofertas')} className="hover:underline">Vacantes</Link>
                    <span>/</span>
                    <span className="text-theme-text font-bold truncate max-w-xs">{oferta.titulo}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* COLUMNA PRINCIPAL */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={oferta.empresa?.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(oferta.empresa?.nombre_comercial || 'E')}`}
                                        alt="Logo"
                                        className="w-14 h-14 rounded-2xl object-cover border border-theme-border shadow-md"
                                    />
                                    <div>
                                        <h1 className="text-xl sm:text-2xl font-black text-theme-text leading-tight">{oferta.titulo}</h1>
                                        <p className="text-xs text-theme-text/70 mt-1 font-semibold">
                                            {oferta.empresa?.nombre_comercial} • {oferta.empresa?.sector_industrial}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Badges */}
                            <div className="flex flex-wrap gap-2 py-4 border-y border-theme-border my-6">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-semibold text-xs border border-blue-200/50 dark:border-blue-800/50">
                                    <BriefcaseIcon className="w-3.5 h-3.5" />
                                    <span>{oferta.modalidad}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-semibold text-xs border border-slate-200/60 dark:border-slate-700/60">
                                    <span>{oferta.tipo_contrato}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-semibold text-xs border border-emerald-200/50 dark:border-emerald-800/50">
                                    <span>{oferta.salario > 0 ? `Bs. ${Number(oferta.salario).toLocaleString()}` : 'A convenir'}</span>
                                </span>
                                <span className="inline-flex items-center px-3 py-1 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs">
                                    <MapPinIcon className="w-3.5 h-3.5 inline mr-1 text-theme-text/60" />
                                    <span>{oferta.ubicacion}</span>
                                </span>
                            </div>

                            {/* Descripción */}
                            <div className="space-y-4 text-theme-text/80 text-sm leading-relaxed">
                                <h2 className="text-base font-extrabold text-theme-text">Descripción del Empleo</h2>
                                <p className="whitespace-pre-line">{oferta.descripcion}</p>

                                {oferta.requisitos && (
                                    <>
                                        <h2 className="text-base font-extrabold text-theme-text pt-4">Requisitos del Puesto</h2>
                                        <p className="whitespace-pre-line">{oferta.requisitos}</p>
                                    </>
                                )}

                                {oferta.beneficios && (
                                    <>
                                        <h2 className="text-base font-extrabold text-theme-text pt-4">Beneficios Ofrecidos</h2>
                                        <p className="whitespace-pre-line">{oferta.beneficios}</p>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* SECCIÓN EXCLUSIVA DE SUPERVISIÓN: POSTULANTES Y PASANTÍAS DE ESTA VACANTE */}
                        {(isDirector || isEmpresa) && (
                            <div id="supervision-postulantes" className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-5 animate-fade-in">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-theme-border/70 pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 flex items-center justify-center shrink-0">
                                            <UsersIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-black text-theme-text flex items-center gap-2">
                                                <span>Postulantes & Estado de Desempeño</span>
                                            </h2>
                                            <p className="text-xs text-theme-text/60">
                                                Supervisión de alumnos postulados a esta vacante específica y evaluación de pasantías.
                                            </p>
                                        </div>
                                    </div>
                                    <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs">
                                        {postulantesVacante.length} {postulantesVacante.length === 1 ? 'postulante' : 'postulantes'}
                                    </span>
                                </div>

                                {postulantesVacante.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs text-theme-text">
                                            <thead className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-black">
                                                <tr>
                                                    <th className="py-3 px-3">Estudiante</th>
                                                    <th className="py-3 px-3">Fecha</th>
                                                    <th className="py-3 px-3">Etapa / Estado</th>
                                                    <th className="py-3 px-3">Desempeño / Convalidación</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-theme-border/60">
                                                {postulantesVacante.map((p) => {
                                                    const evalEmp = p.evaluacion_empresa;
                                                    return (
                                                        <tr key={p.id} className="hover:bg-theme-bg/50 transition-colors">
                                                            <td className="py-3.5 px-3">
                                                                <div className="flex items-center gap-2.5">
                                                                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                                                        {p.estudiante?.user?.name ? p.estudiante.user.name.charAt(0) : 'E'}
                                                                    </div>
                                                                    <div>
                                                                        <span className="font-extrabold text-theme-text block">
                                                                            {p.estudiante?.user?.name || 'Estudiante'}
                                                                        </span>
                                                                        <span className="text-[11px] text-theme-text/60 block">
                                                                            {p.estudiante?.carrera || 'Ingeniería'} • RU: {p.estudiante?.ru || '-'}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-3.5 px-3 text-theme-text/70 font-mono text-xs">
                                                                {formatFecha(p.created_at)}
                                                            </td>
                                                            <td className="py-3.5 px-3 whitespace-nowrap">
                                                                <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap ${
                                                                    p.estado === 'CONTRATADO'
                                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                                                        : p.estado === 'ENTREVISTA'
                                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300'
                                                                        : p.estado === 'REVISION_CV' || p.estado === 'PRESELECCIONADO'
                                                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300'
                                                                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300'
                                                                }`}>
                                                                    {p.estado === 'CONTRATADO' ? '✓ Contratado (Pasante)' : p.estado}
                                                                </span>
                                                            </td>
                                                            <td className="py-3.5 px-3 min-w-[220px]">
                                                                {p.estado === 'CONTRATADO' ? (
                                                                    evalEmp ? (
                                                                        <div className="space-y-1">
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-black text-[11px] whitespace-nowrap shrink-0">
                                                                                    {evalEmp.calificacion_general} / 10
                                                                                </span>
                                                                                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                                                                    Evaluado por Tutor
                                                                                </span>
                                                                            </div>
                                                                            {evalEmp.comentarios && (
                                                                                <p className="text-[11px] text-theme-text/80 italic leading-relaxed">
                                                                                    "{evalEmp.comentarios}"
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                                                                            <ClockIcon className="w-3.5 h-3.5" />
                                                                            <span>En pasantía (Informe pendiente)</span>
                                                                        </span>
                                                                    )
                                                                ) : (
                                                                    <span className="text-[11px] text-theme-text/50">
                                                                        Proceso de selección
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="p-8 text-center text-xs text-theme-text/60 rounded-2xl bg-theme-bg/60 border border-theme-border/60">
                                        <UsersIcon className="w-8 h-8 mx-auto text-theme-text/30 mb-2" />
                                        <p className="font-bold text-theme-text">No hay postulaciones registradas aún</p>
                                        <p className="text-[11px] mt-0.5">
                                            Cuando los estudiantes universitarios postulen a esta vacante, aparecerán listados aquí para la supervisión de Dirección.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* COLUMNA LATERAL: ACCIONES SEGÚN ROL */}
                    <div className="space-y-6">
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5 sticky top-28">
                            {isDirector ? (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-theme-border/60 pb-3">
                                        <div>
                                            <h3 className="text-base font-black text-theme-text">Supervisión de Vacante</h3>
                                            <p className="text-[11px] text-theme-text/60">Inspección de contenido y requisitos</p>
                                        </div>
                                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800 inline-flex items-center gap-1">
                                            <AcademicCapIcon className="w-3 h-3" />
                                            <span>Dirección</span>
                                        </span>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50 space-y-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-theme-text/60 font-semibold">Empresa:</span>
                                            <strong className="text-theme-text">{oferta.empresa?.nombre_comercial}</strong>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-theme-text/60 font-semibold">Estado Actual:</span>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                                                {oferta.estado || 'PUBLICADA'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-theme-text/60 font-semibold">Modalidad:</span>
                                            <span className="text-theme-text font-bold">{oferta.modalidad}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-theme-text/60 font-semibold">Salario mensual:</span>
                                            <span className="text-theme-text font-bold">
                                                {oferta.salario_mensual ? `Bs. ${Number(oferta.salario_mensual).toLocaleString()}` : 'A convenir'}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-[11px] text-theme-text/70 leading-relaxed">
                                        ℹ️ Como <strong>Director de Carrera</strong>, estás en modo de supervisión. Las postulaciones están habilitadas exclusivamente para estudiantes universitarios.
                                    </p>

                                    <div className="space-y-2 pt-1">
                                        <Link
                                            href={route('dashboard', { tab: 'ofertas' })}
                                            className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs text-center shadow-md hover:shadow-lg transition-all block"
                                        >
                                            ← Volver a Supervisión de Vacantes
                                        </Link>
                                        <a
                                            href="#supervision-postulantes"
                                            className="w-full py-2.5 px-4 rounded-2xl bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5"
                                        >
                                            <UsersIcon className="w-4 h-4 text-theme-text/70" />
                                            <span>Ver Postulantes ({postulantesVacante.length}) ↓</span>
                                        </a>
                                    </div>
                                </div>
                            ) : isEmpresa ? (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-theme-border/60 pb-3">
                                        <div>
                                            <h3 className="text-base font-black text-theme-text">Vista Empresarial</h3>
                                            <p className="text-[11px] text-theme-text/60">Convocatoria laboral universitaria</p>
                                        </div>
                                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 inline-flex items-center gap-1">
                                            <BuildingOfficeIcon className="w-3 h-3" />
                                            <span>Empresa</span>
                                        </span>
                                    </div>

                                    <p className="text-xs text-theme-text/70 leading-relaxed">
                                        Esta es la vista pública que tienen los postulantes. Para revisar a tus candidatos y postulaciones activas, accede a tu panel.
                                    </p>

                                    <Link
                                        href={route('dashboard')}
                                        className="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs text-center shadow-md hover:shadow-lg transition-all block"
                                    >
                                        Gestionar Candidatos en Mi Panel
                                    </Link>
                                </div>
                            ) : yaPostulado ? (
                                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 space-y-2">
                                    <div className="flex items-center gap-2 font-black text-sm">
                                        <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                                        <span>¡Ya te postulaste a esta vacante!</span>
                                    </div>
                                    <p className="text-xs">
                                        Estado actual: <strong className="font-bold uppercase">{postulacionActual?.estado}</strong>
                                    </p>
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-block mt-2 text-xs font-bold underline hover:text-emerald-800"
                                    >
                                        Ver seguimiento en tu panel →
                                    </Link>
                                </div>
                            ) : isDirector ? (
                                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 space-y-2">
                                    <div className="flex items-center gap-2 font-black text-xs">
                                        <ShieldCheckIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                        <span>Modo Supervisión Institucional</span>
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-blue-800/80 dark:text-blue-300/80">
                                        Estás inspeccionando esta convocatoria con perfil de Dirección de Carrera para auditoría y seguimiento académico.
                                    </p>
                                    <Link
                                        href={route('dashboard', { tab: 'ofertas' })}
                                        className="inline-block pt-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                        ← Volver a Supervisión de Vacantes
                                    </Link>
                                </div>
                            ) : isEmpresa ? (
                                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 space-y-2">
                                    <div className="flex items-center gap-2 font-black text-xs">
                                        <BuildingOfficeIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                        <span>Vista Corporativa</span>
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                        Esta vacante se encuentra en el catálogo universitario. Gestiona tus ofertas y postulantes desde tu panel.
                                    </p>
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-block pt-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                        ← Volver al Panel de Empresa
                                    </Link>
                                </div>
                            ) : (
                                <div>
                                    <h3 className="text-base font-black text-theme-text mb-4">¿Interesado en esta vacante?</h3>
                                    {auth?.user ? (
                                        <button
                                            onClick={() => setShowModal(true)}
                                            className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg hover:shadow-xl transition-all cursor-pointer"
                                        >
                                            Postularme Ahora
                                        </button>
                                    ) : (
                                        <Link
                                            href={route('login')}
                                            className="block text-center w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-lg hover:shadow-xl transition-all"
                                        >
                                            Inicia Sesión para Postularte
                                        </Link>
                                    )}
                                </div>
                            )}

                            <div className="pt-4 border-t border-theme-border/70 space-y-2 text-xs text-theme-text/70">
                                <p className="flex items-center gap-1.5">
                                    <CalendarDaysIcon className="w-4 h-4 text-theme-text/60" />
                                    <span>Publicado: {formatFecha(oferta.created_at)}</span>
                                </p>
                                <p className="flex items-center gap-1.5">
                                    <BuildingOfficeIcon className="w-4 h-4 text-theme-text/60" />
                                    <span>Empresa verificada</span>
                                </p>
                                <p className="flex items-center gap-1.5">
                                    <ShieldCheckIcon className="w-4 h-4 text-theme-text/60" />
                                    <span>Postulación directa y confidencial</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DE POSTULACIÓN */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-black text-theme-text">Confirmar Postulación</h3>
                            <button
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
                                    placeholder="Preséntate brevemente a los reclutadores..."
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.mensaje_presentacion && (
                                    <span className="text-red-500 text-[11px]">{errors.mensaje_presentacion}</span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Enlace a tu CV o Portafolio (Google Drive, LinkedIn o Web)
                                </label>
                                <input
                                    type="url"
                                    value={data.cv_adjunto_url}
                                    onChange={(e) => setData('cv_adjunto_url', e.target.value)}
                                    placeholder="https://drive.google.com/..."
                                    className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                {errors.cv_adjunto_url && (
                                    <span className="text-red-500 text-[11px]">{errors.cv_adjunto_url}</span>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold text-theme-text hover:bg-black/5 dark:hover:bg-white/10"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Enviando...' : 'Enviar Postulación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
