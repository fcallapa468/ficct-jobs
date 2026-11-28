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
    const [sector, setSector] = useState(filtros?.sector || '');
    const [areaId, setAreaId] = useState(filtros?.area_id || '');
    const [modalidad, setModalidad] = useState(filtros?.modalidad || '');
    const [tipoContrato, setTipoContrato] = useState(filtros?.tipo_contrato || '');

    const applyFilters = (customFilters = {}) => {
        const payload = {
            q: q.trim(),
            carrera: carrera,
            sector: sector,
            area_id: areaId,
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

    const handleFormSubmit = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const resetFilters = () => {
        setQ('');
        setCarrera('');
        setSector('');
        setAreaId('');
        setModalidad('');
        setTipoContrato('');
        router.get(route('ofertas'));
    };

    const handleCarreraChange = (val) => {
        setCarrera(val);
        applyFilters({ carrera: val });
    };

    const handleSectorChange = (val) => {
        setSector(val);
        applyFilters({ sector: val });
    };

    const handleAreaChange = (val) => {
        setAreaId(val);
        applyFilters({ area_id: val });
    };

    const handleModalidadChange = (val) => {
        setModalidad(val);
        applyFilters({ modalidad: val });
    };

    const handleTipoContratoChange = (val) => {
        setTipoContrato(val);
        applyFilters({ tipo_contrato: val });
    };

    return (
        <AppLayout>
            <Head title="Vacantes y Pasantías - FICCTJobs UAGRM" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* ENCABEZADO PRINCIPAL */}
                <div className="mb-6 pb-4 border-b border-theme-border flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <img
                                src="/images/logo/ficct.png"
                                alt="Escudo FICCT"
                                className="w-9 h-9 object-contain drop-shadow-xs"
                            />
                            <h1 className="text-2xl sm:text-3xl font-black text-theme-text tracking-tight">
                                FICCT<span className="text-blue-600 dark:text-blue-400">Jobs</span> • Catálogo de Oportunidades
                            </h1>
                        </div>
                        <p className="text-xs text-theme-text/60 mt-1">
                            Convocatorias laborales y pasantías oficiales para las 4 carreras de la FICCT - UAGRM.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="px-3.5 py-1.5 rounded-full text-xs font-black bg-blue-600 text-white shadow-xs">
                            {ofertas?.total !== undefined ? ofertas.total : ofertas.data.length} Vacantes Disponibles
                        </span>
                    </div>
                </div>

                {/* ESTRUCTURA DE 2 COLUMNAS: FILTRO A LA IZQUIERDA + TARJETAS ANCHAS A LA DERECHA */}
                <div className="flex flex-col lg:flex-row items-start gap-8">
                    {/* ========================================================= */}
                    {/* BARRA LATERAL IZQUIERDA DE FILTROS (STICKY) */}
                    {/* ========================================================= */}
                    <aside className="w-full lg:w-72 shrink-0 bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-6 lg:sticky lg:top-24">
                        <div className="flex items-center justify-between border-b border-theme-border pb-3">
                            <h3 className="text-xs font-black uppercase tracking-wider text-theme-text flex items-center gap-1.5">
                                <span>Filtros de Búsqueda</span>
                            </h3>
                            {(q || carrera || sector || areaId || modalidad || tipoContrato) && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                >
                                    Limpiar
                                </button>
                            )}
                        </div>

                        {/* Buscador de Palabras Clave */}
                        <form onSubmit={handleFormSubmit} className="space-y-1.5">
                            <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                Palabra Clave
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-theme-text/40">
                                    <MagnifyingGlassIcon className="w-4 h-4" />
                                </span>
                                <input
                                    type="text"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Java, Python, Redes, Tigo..."
                                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer mt-1"
                            >
                                Buscar
                            </button>
                        </form>

                        {/* Filtro por Carrera FICCT */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-1.5">
                                <img src="/images/logo/ficct.png" alt="FICCT" className="w-4 h-4 object-contain" />
                                <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                    Carrera FICCT
                                </label>
                            </div>
                            <div className="grid grid-cols-1 gap-1">
                                {[
                                    { id: '', label: 'Todas las carreras' },
                                    { id: 'Ingeniería Informática', label: 'Ingeniería Informática' },
                                    { id: 'Ingeniería en Sistemas', label: 'Ingeniería en Sistemas' },
                                    { id: 'Ingeniería en Redes y Telecomunicaciones', label: 'Redes y Telecomunicaciones' },
                                    { id: 'Ciencias de la Computación', label: 'Ciencias de la Computación' },
                                ].map((c) => (
                                    <label
                                        key={c.id}
                                        className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                                            carrera === c.id
                                                ? 'bg-blue-600 text-white font-bold shadow-xs'
                                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="carrera_radio"
                                            value={c.id}
                                            checked={carrera === c.id}
                                            onChange={() => handleCarreraChange(c.id)}
                                            className="text-blue-600 focus:ring-blue-500 rounded-full"
                                        />
                                        <span>{c.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Sector: Público vs Privado */}
                        <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                Sector Empleador
                            </label>
                            <div className="grid grid-cols-1 gap-1">
                                {[
                                    { id: '', label: 'Todos los sectores' },
                                    { id: 'PRIVADO', label: 'Sector Privado (Empresas)' },
                                    { id: 'PUBLICO', label: 'Sector Público / Institucional' },
                                ].map((s) => (
                                    <label
                                        key={s.id}
                                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                                            sector === s.id
                                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold'
                                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="sector_radio"
                                            value={s.id}
                                            checked={sector === s.id}
                                            onChange={() => handleSectorChange(s.id)}
                                            className="text-blue-600 focus:ring-blue-500 rounded-full"
                                        />
                                        <span>{s.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Área Técnica */}
                        <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                Área
                            </label>
                            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                                <label
                                    className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                                        !areaId
                                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold'
                                            : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="area_radio"
                                            value=""
                                            checked={!areaId}
                                            onChange={() => handleAreaChange('')}
                                            className="text-blue-600 focus:ring-blue-500 rounded-full"
                                        />
                                        <span>Todas las áreas</span>
                                    </span>
                                </label>
                                {areas.map((a) => (
                                    <label
                                        key={a.id}
                                        className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                                            String(areaId) === String(a.id)
                                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold'
                                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2 truncate">
                                            <input
                                                type="radio"
                                                name="area_radio"
                                                value={a.id}
                                                checked={String(areaId) === String(a.id)}
                                                onChange={() => handleAreaChange(String(a.id))}
                                                className="text-blue-600 focus:ring-blue-500 rounded-full"
                                            />
                                            <span className="truncate">{a.nombre}</span>
                                        </span>
                                        {a.ofertas_count !== undefined && (
                                            <span className="text-[10px] text-theme-text/50 font-mono">
                                                {a.ofertas_count}
                                            </span>
                                        )}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Modalidad */}
                        <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                Modalidad
                            </label>
                            <div className="grid grid-cols-1 gap-1">
                                {[
                                    { id: '', label: 'Todas' },
                                    { id: 'PRESENCIAL', label: 'Presencial' },
                                    { id: 'HIBRIDO', label: 'Híbrido' },
                                    { id: 'REMOTO', label: 'Remoto' },
                                ].map((m) => (
                                    <label
                                        key={m.id}
                                        className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                                            modalidad === m.id
                                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold'
                                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="mod_radio"
                                            value={m.id}
                                            checked={modalidad === m.id}
                                            onChange={() => handleModalidadChange(m.id)}
                                            className="text-blue-600 focus:ring-blue-500 rounded-full"
                                        />
                                        <span>{m.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Tipo de Contrato */}
                        <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-theme-text/70 uppercase tracking-wider">
                                Tipo de Contrato
                            </label>
                            <div className="grid grid-cols-1 gap-1">
                                {[
                                    { id: '', label: 'Todos los contratos' },
                                    { id: 'PASANTIA', label: 'Pasantía Universitaria' },
                                    { id: 'TIEMPO_COMPLETO', label: 'Tiempo Completo' },
                                    { id: 'MEDIO_TIEMPO', label: 'Medio Tiempo' },
                                ].map((t) => (
                                    <label
                                        key={t.id}
                                        className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                                            tipoContrato === t.id
                                                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold'
                                                : 'text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="tipo_radio"
                                            value={t.id}
                                            checked={tipoContrato === t.id}
                                            onChange={() => handleTipoContratoChange(t.id)}
                                            className="text-blue-600 focus:ring-blue-500 rounded-full"
                                        />
                                        <span>{t.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* ========================================================= */}
                    {/* COLUMNA DERECHA: TARJETAS ANCHAS HORIZONTALES */}
                    {/* ========================================================= */}
                    <main className="flex-1 w-full space-y-4">
                        {ofertas?.data && ofertas.data.length > 0 ? (
                            ofertas.data.map((oferta) => {
                                const vacantesTotales = oferta.vacantes || 1;
                                const vacantesOcupadas = oferta.contratados_count || 0;
                                const cuposLibres = Math.max(0, vacantesTotales - vacantesOcupadas);

                                return (
                                    <div
                                        key={oferta.id}
                                        className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm hover:border-blue-500/50 hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group"
                                    >
                                        {/* LADO IZQUIERDO: LOGO + INFO DE LA VACANTE */}
                                        <div className="flex items-start gap-4 flex-1">
                                            <img
                                                src={
                                                    oferta.empresa?.logo_url ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        oferta.empresa?.nombre_comercial || 'E'
                                                    )}&background=0284c7&color=fff&bold=true`
                                                }
                                                alt="Logo"
                                                className="w-14 h-14 rounded-2xl object-cover border border-theme-border shrink-0 shadow-xs"
                                                onError={(e) => {
                                                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        oferta.empresa?.nombre_comercial || 'E'
                                                    )}&background=0284c7&color=fff&bold=true`;
                                                }}
                                            />

                                            <div className="space-y-1.5 flex-1">
                                                {/* Meta badges superiores */}
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-extrabold text-xs text-blue-600 dark:text-blue-400">
                                                        {oferta.empresa?.nombre_comercial || 'Empresa Empleadora'}
                                                    </span>

                                                    {oferta.empresa?.sector_industrial && (
                                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-theme-text/70">
                                                            🏢 {oferta.empresa.sector_industrial}
                                                        </span>
                                                    )}

                                                    <span className="text-[10px] text-theme-text/60 flex items-center gap-1">
                                                        <MapPinIcon className="w-3.5 h-3.5" />
                                                        <span>{oferta.ubicacion || 'Santa Cruz, Bolivia'}</span>
                                                    </span>

                                                    {/* Cupos libres */}
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                        ✓ {cuposLibres} vacante{cuposLibres !== 1 ? 's' : ''} disponible{cuposLibres !== 1 ? 's' : ''}
                                                    </span>

                                                    {/* Carrera Destinada FICCT */}
                                                    {oferta.carrera_destinada && (
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                                                            🎓 {oferta.carrera_destinada}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Título de la Vacante */}
                                                <Link
                                                    href={route('ofertas.show', oferta.id)}
                                                    className="text-lg font-black text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors block leading-tight"
                                                >
                                                    {oferta.titulo}
                                                </Link>

                                                {/* Breve descripción */}
                                                <p className="text-xs text-theme-text/70 line-clamp-2 leading-relaxed">
                                                    {oferta.descripcion}
                                                </p>

                                                {/* Habilidades requeridas */}
                                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-theme-bg border border-theme-border text-theme-text/80">
                                                        {oferta.area?.nombre || 'General'}
                                                    </span>

                                                    {(oferta.habilidades || []).slice(0, 4).map((hab) => (
                                                        <span
                                                            key={hab.id}
                                                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300"
                                                        >
                                                            {hab.nombre}
                                                        </span>
                                                    ))}

                                                    <span
                                                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                                                            oferta.modalidad === 'REMOTO'
                                                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                                                                : oferta.modalidad === 'HIBRIDO'
                                                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                                                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                                                        }`}
                                                    >
                                                        {oferta.modalidad}
                                                    </span>

                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-theme-text/70">
                                                        {oferta.tipo_contrato ? oferta.tipo_contrato.replace('_', ' ') : 'Pasantía'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* LADO DERECHO: SALARIO, FECHA & BOTÓN POSTULARSE */}
                                        <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-theme-border shrink-0 gap-3">
                                            <div className="text-left md:text-right">
                                                <span className="text-[10px] text-theme-text/50 uppercase font-black block">
                                                    Remuneración
                                                </span>
                                                <span className="text-base font-black text-theme-text">
                                                    {oferta.salario > 0 ? `Bs. ${Number(oferta.salario).toLocaleString()}` : 'A convenir'}
                                                </span>
                                                <span className="text-[10px] text-theme-text/50 block mt-0.5 font-mono">
                                                    Cierre: {formatFecha(oferta.fecha_cierre)}
                                                </span>
                                            </div>

                                            <Link
                                                href={route('ofertas.show', oferta.id)}
                                                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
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
                                    Intenta ampliar tu búsqueda o eliminar algunos de los filtros seleccionados en la barra lateral izquierda.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold transition-all shadow-xs"
                                >
                                    Restablecer Filtros
                                </button>
                            </div>
                        )}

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
                    </main>
                </div>
            </div>
        </AppLayout>
    );
}
