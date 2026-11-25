import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';

export default function Catalogo({ ofertas = { data: [] }, areas = [], filtros = {} }) {
    const [q, setQ] = useState(filtros?.q || '');
    const [areaId, setAreaId] = useState(filtros?.area_id || '');
    const [modalidad, setModalidad] = useState(filtros?.modalidad || '');

    const applyFilters = (e) => {
        if (e) e.preventDefault();
        router.get(
            route('ofertas'),
            {
                q: q.trim(),
                area_id: areaId,
                modalidad: modalidad,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const resetFilters = () => {
        setQ('');
        setAreaId('');
        setModalidad('');
        router.get(route('ofertas'));
    };

    return (
        <AppLayout>
            <Head title="Explorar Vacantes Laborales - Bolsa de Trabajos" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Título */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-theme-text tracking-tight">Catálogo de Vacantes</h1>
                    <p className="text-sm text-theme-text/60">
                        Encuentra pasantías, empleos de medio tiempo y tiempo completo en tecnología.
                    </p>
                </div>

                {/* FILTROS */}
                <div className="bg-theme-card border border-theme-border rounded-2xl p-5 mb-8 shadow-sm">
                    <form onSubmit={applyFilters} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-theme-text/70 mb-1">Buscar por palabra clave</label>
                            <input
                                type="text"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Ej. Spring Boot, Junior, Tigo..."
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-theme-text/70 mb-1">Área Tecnológica</label>
                            <select
                                value={areaId}
                                onChange={(e) => setAreaId(e.target.value)}
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Todas las áreas</option>
                                {areas.map((a) => (
                                    <option key={a.id} value={a.id}>{a.nombre}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-theme-text/70 mb-1">Modalidad</label>
                            <select
                                value={modalidad}
                                onChange={(e) => setModalidad(e.target.value)}
                                className="w-full text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-3 py-2.5 focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Todas</option>
                                <option value="PRESENCIAL">Presencial</option>
                                <option value="HIBRIDO">Híbrido</option>
                                <option value="REMOTO">Remoto</option>
                            </select>
                        </div>

                        <div className="flex items-end gap-2">
                            <button
                                type="submit"
                                className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
                            >
                                Filtrar
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="py-2.5 px-3 bg-theme-bg hover:bg-black/5 dark:hover:bg-white/10 text-theme-text text-xs rounded-xl border border-theme-border transition-colors cursor-pointer"
                                title="Limpiar filtros"
                            >
                                🔄
                            </button>
                        </div>
                    </form>
                </div>

                {/* RESULTADOS */}
                {ofertas?.data && ofertas.data.length > 0 ? (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {ofertas.data.map((oferta) => (
                                <div
                                    key={oferta.id}
                                    className="p-5 rounded-2xl bg-theme-card border border-theme-border hover:shadow-xl transition-all flex flex-col justify-between group"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div className="flex items-center gap-2.5">
                                                <img
                                                    src={oferta.empresa?.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(oferta.empresa?.nombre_comercial || 'E')}`}
                                                    alt="Logo"
                                                    className="w-10 h-10 rounded-xl object-cover border border-theme-border shadow-sm"
                                                />
                                                <div className="flex flex-col">
                                                    <h3 className="font-bold text-xs text-theme-text line-clamp-1">
                                                        {oferta.empresa?.nombre_comercial || 'Empresa Empleadora'}
                                                    </h3>
                                                    <span className="text-[10px] text-theme-text/60">
                                                        📍 {oferta.ubicacion || 'Santa Cruz, Bolivia'}
                                                    </span>
                                                </div>
                                            </div>

                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                                    oferta.modalidad === 'REMOTO'
                                                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                                                        : oferta.modalidad === 'HIBRIDO'
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                                                }`}
                                            >
                                                {oferta.modalidad}
                                            </span>
                                        </div>

                                        <Link
                                            href={route('ofertas.show', oferta.id)}
                                            className="text-base font-extrabold text-theme-text group-hover:text-blue-600 transition-colors line-clamp-2 mb-2 leading-snug"
                                        >
                                            {oferta.titulo}
                                        </Link>

                                        <p className="text-xs text-theme-text/70 line-clamp-2 mb-4 leading-relaxed">
                                            {oferta.descripcion}
                                        </p>

                                        <div className="flex flex-wrap gap-1.5 mb-4">
                                            {(oferta.habilidades || []).slice(0, 3).map((hab) => (
                                                <span
                                                    key={hab.id}
                                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-theme-bg text-theme-text/80 border border-theme-border"
                                                >
                                                    {hab.nombre}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-theme-border flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-theme-text/60 uppercase font-semibold">Salario</span>
                                            <span className="text-sm font-black text-theme-text">
                                                {oferta.salario > 0 ? `Bs. ${Number(oferta.salario).toLocaleString()}` : 'A convenir'}
                                            </span>
                                        </div>

                                        <Link
                                            href={route('ofertas.show', oferta.id)}
                                            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm"
                                        >
                                            Ver Detalles
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Paginación */}
                        {ofertas.links && ofertas.links.length > 3 && (
                            <div className="flex justify-center gap-1.5 pt-6">
                                {ofertas.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                                            link.active
                                                ? 'bg-blue-600 text-white'
                                                : link.url
                                                ? 'bg-theme-card border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                : 'opacity-40 text-theme-text/40 pointer-events-none'
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8">
                        <span className="text-4xl block mb-2">🔍</span>
                        <h3 className="text-lg font-bold text-theme-text">No se encontraron vacantes con los filtros actuales</h3>
                        <p className="text-xs text-theme-text/60 mt-1 max-w-sm mx-auto">
                            Intenta cambiar los términos de búsqueda o limpiar los filtros seleccionados.
                        </p>
                        <button
                            onClick={resetFilters}
                            className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
                        >
                            Ver Todas las Vacantes
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
