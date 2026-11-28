import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    BriefcaseIcon,
    BuildingOfficeIcon,
    MapPinIcon,
    AcademicCapIcon,
    ClockIcon,
    CheckBadgeIcon,
    MagnifyingGlassIcon,
} from '../../Components/Icons';

// Formateador de fecha seguro a formato DD/MM/AA (ej: 24/11/26)
const formatFecha = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    try {
        const parts = String(dateStr).split('T')[0].split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
        }
    } catch {}
    return dateStr;
};

export default function Catalogo({ ofertas = { data: [] }, areas = [], filtros = {} }) {
    const [q, setQ] = useState(filtros?.q || '');
    const [carrera, setCarrera] = useState(filtros?.carrera || '');
    const [modalidad, setModalidad] = useState(filtros?.modalidad || '');
    const [tipoContrato, setTipoContrato] = useState(filtros?.tipo_contrato || '');

    const applyFilters = (customFilters = {}) => {
        const payload = {
            q: q.trim(),
            carrera: carrera,
            modalidad: modalidad,
            tipo_contrato: tipoContrato,
            ...customFilters,
        };
        // Quitar valores vacíos
        Object.keys(payload).forEach((k) => {
            if (!payload[k]) delete payload[k];
        });

        router.get(route('ofertas'), payload, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const resetFilters = () => {
        setQ('');
        setCarrera('');
        setModalidad('');
        setTipoContrato('');
        router.get(route('ofertas'));
    };

    return (
        <AppLayout>
            <Head title="Tablero de Empleos - FICCT-JOBS UAGRM" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* ENCABEZADO PRINCIPAL ESTILO TABLERO */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-theme-border/60">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <img
                                src="/images/logo/ficct.png"
                                alt="Escudo FICCT"
                                className="w-8 h-8 object-contain drop-shadow-xs"
                            />
                            <h1 className="text-2xl sm:text-3xl font-black text-theme-text tracking-tight">
                                FICCT-JOBS / Tablero de Empleos
                            </h1>
                        </div>
                        <p className="text-xs text-theme-text/60">
                            Empleos y pasantías sugeridas según tu perfil profesional en la comunidad FICCT - UAGRM.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs">
                            {ofertas?.total !== undefined ? ofertas.total : ofertas.data.length} Vacantes Activas
                        </span>
                    </div>
                </div>

                {/* BARRA SUPERIOR DE BÚSQUEDA Y FILTROS HORIZONTALES (ESTILO TRABAJITO TABLERO) */}
                <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs space-y-3">
                    <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="relative flex-1">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-theme-text/40">
                                <MagnifyingGlassIcon className="w-4 h-4" />
                            </span>
                            <input
                                type="text"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Buscar empleos por cargo, empresa o tecnología..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={modalidad}
                                onChange={(e) => {
                                    setModalidad(e.target.value);
                                    applyFilters({ modalidad: e.target.value });
                                }}
                                className="px-3 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none font-medium"
                            >
                                <option value="">Modalidad: Todas</option>
                                <option value="PRESENCIAL">Presencial</option>
                                <option value="REMOTO">Remoto</option>
                                <option value="HIBRIDO">Híbrido</option>
                            </select>

                            <select
                                value={tipoContrato}
                                onChange={(e) => {
                                    setTipoContrato(e.target.value);
                                    applyFilters({ tipo_contrato: e.target.value });
                                }}
                                className="px-3 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none font-medium"
                            >
                                <option value="">Tipo de trabajo: Todos</option>
                                <option value="PASANTIA">Pasantía</option>
                                <option value="TIEMPO_COMPLETO">Tiempo Completo</option>
                                <option value="MEDIO_TIEMPO">Medio Tiempo</option>
                            </select>

                            <select
                                value={carrera}
                                onChange={(e) => {
                                    setCarrera(e.target.value);
                                    applyFilters({ carrera: e.target.value });
                                }}
                                className="px-3 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none font-medium max-w-[200px]"
                            >
                                <option value="">Carrera: Todas</option>
                                <option value="Ingeniería Informática">Ingeniería Informática</option>
                                <option value="Ingeniería en Sistemas">Ingeniería en Sistemas</option>
                                <option value="Ingeniería en Redes y Telecomunicaciones">Redes y Telecomunicaciones</option>
                                <option value="Ciencias de la Computación">Ciencias de la Computación</option>
                            </select>

                            {(q || carrera || modalidad || tipoContrato) && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-3 py-2 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                                >
                                    Limpiar
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* LISTA COMPLETA DE TARJETAS ANCHAS DE EMPLEOS (ESTILO TABLERO) */}
                <div className="space-y-3">
                    {ofertas?.data && ofertas.data.length > 0 ? (
                        ofertas.data.map((job) => {
                            const cuposTotales = job.vacantes || 1;
                            const contratados = job.contratados_count || 0;
                            const cuposLibres = Math.max(0, cuposTotales - contratados);

                            return (
                                <div
                                    key={job.id}
                                    className="bg-theme-card border border-theme-border hover:border-blue-400 dark:hover:border-blue-500/50 rounded-2xl p-4 sm:p-5 transition-all shadow-xs hover:shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                                >
                                    {/* LADO IZQUIERDO: LOGO + INFO PRINCIPAL */}
                                    <div className="flex items-start sm:items-center gap-4 flex-1">
                                        <div className="w-20 h-20 min-w-[80px] min-h-[80px] max-w-[80px] max-h-[80px] rounded-2xl overflow-hidden border border-theme-border shrink-0 bg-white p-1 flex items-center justify-center shadow-xs">
                                            <img
                                                src={
                                                    job.empresa?.logo_url && !job.empresa.logo_url.includes('name=Empresa')
                                                        ? job.empresa.logo_url
                                                        : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                              job.empresa?.nombre_comercial || 'E'
                                                          )}&background=0284c7&color=fff&size=160&bold=true`
                                                }
                                                alt="Logo"
                                                className="w-full h-full object-contain"
                                                onError={(e) => {
                                                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        job.empresa?.nombre_comercial || 'E'
                                                    )}&background=0284c7&color=fff&size=160&bold=true`;
                                                }}
                                            />
                                        </div>

                                        <div className="space-y-1 flex-1">
                                            <Link
                                                href={route('ofertas.show', job.id)}
                                                className="text-base font-extrabold text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1"
                                            >
                                                {job.titulo}
                                            </Link>

                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-theme-text/60 font-medium">
                                                <span className="font-bold text-theme-text">
                                                    {job.empresa?.nombre_comercial}
                                                </span>
                                                <span>•</span>
                                                <span>{job.area?.nombre || 'Tecnología'}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <MapPinIcon className="w-3.5 h-3.5" />
                                                    {job.ubicacion || 'Santa Cruz'}
                                                </span>
                                                <span>•</span>
                                                <span className="font-mono text-[11px]">
                                                    {formatFecha(job.created_at)}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                                    {cuposLibres} vacante{cuposLibres !== 1 ? 's' : ''} disponible{cuposLibres !== 1 ? 's' : ''}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-theme-text/80 font-mono">
                                                    {job.salario > 0 ? `Bs. ${Number(job.salario).toLocaleString()}` : 'Bs. 0.00 / A convenir'}
                                                </span>
                                                {job.carrera_destinada && (
                                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                                                        🎓 {job.carrera_destinada}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* LADO DERECHO: TIPO DE TRABAJO + BOTÓN */}
                                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto shrink-0 gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-theme-border">
                                        <span className="text-[10px] uppercase font-black px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-theme-text/70 tracking-wider">
                                            {job.tipo_contrato ? job.tipo_contrato.replace('_', ' ') : 'PASANTIA'}
                                        </span>

                                        <Link
                                            href={route('ofertas.show', job.id)}
                                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                                        >
                                            <span>Ver Vacante & Postularme</span>
                                            <span>→</span>
                                        </Link>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-12 text-center space-y-4">
                            <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto text-2xl">
                                🔍
                            </div>
                            <h3 className="text-lg font-black text-theme-text">
                                No se encontraron vacantes con los filtros seleccionados
                            </h3>
                            <p className="text-xs text-theme-text/60 max-w-md mx-auto">
                                Intenta ampliar tu búsqueda o eliminar algunos de los filtros seleccionados.
                            </p>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                            >
                                Restablecer Filtros
                            </button>
                        </div>
                    )}
                </div>

                {/* PAGINACIÓN */}
                {ofertas?.links && ofertas.links.length > 3 && (
                    <div className="flex items-center justify-center gap-1 pt-6">
                        {ofertas.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveScroll
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                    link.active
                                        ? 'bg-blue-600 text-white shadow-xs'
                                        : link.url
                                        ? 'bg-theme-card border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        : 'text-theme-text/30 cursor-not-allowed'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
