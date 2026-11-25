import React, { useState, useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';
import {
    ChatBubbleIcon,
    BuildingOfficeIcon,
    AcademicCapIcon,
    BriefcaseIcon,
    MagnifyingGlassIcon,
    UsersIcon,
    ShieldCheckIcon,
    VideoCameraIcon,
} from '../../Components/Icons';

export default function ChatIndex({
    conversaciones = [],
    empresas = [],
    canalDirector = null,
    postulacionesSupervisables = [],
    rol = 'ESTUDIANTE',
}) {
    const [searchEmpresa, setSearchEmpresa] = useState('');
    const [activeTabDirector, setActiveTabDirector] = useState('empresas'); // 'empresas' o 'supervision'

    const filteredEmpresas = useMemo(() => {
        if (!empresas) return [];
        if (!searchEmpresa.trim()) return empresas;
        const q = searchEmpresa.toLowerCase();
        return empresas.filter((e) => {
            const nom = e.nombre_comercial?.toLowerCase() || '';
            const raz = e.razon_social?.toLowerCase() || '';
            const nit = e.nit?.toLowerCase() || '';
            const sec = e.sector_industrial?.toLowerCase() || '';
            const rep = e.representante_legal?.toLowerCase() || '';
            return nom.includes(q) || raz.includes(q) || nit.includes(q) || sec.includes(q) || rep.includes(q);
        });
    }, [empresas, searchEmpresa]);

    return (
        <DashboardLayout
            title="Centro de Mensajes & Entrevistas"
            subtitle={
                rol === 'DIRECTOR'
                    ? 'Canal institucional con empresas y supervisión de entrevistas'
                    : 'Coordinación en tiempo real con postulantes y empresas'
            }
        >
            <Head title="Mensajes y Entrevistas - Bolsa de Trabajos" />

            <div className="max-w-5xl mx-auto space-y-6">

                {/* ==================================================== */}
                {/* 1. VISTA EXCLUSIVA PARA DIRECTOR / SECRETARÍA        */}
                {/* ==================================================== */}
                {rol === 'DIRECTOR' && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Cabecera Director */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                                        <BuildingOfficeIcon className="w-6 h-6" />
                                    </span>
                                    <div>
                                        <h1 className="text-2xl font-black text-theme-text tracking-tight">
                                            Canal Institucional con Empresas
                                        </h1>
                                        <p className="text-xs text-theme-text/60">
                                            Interlocución directa de la Dirección de Carrera con reclutadores para convenios, validación y seguimiento.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Selector de Pestañas Director */}
                            <div className="flex items-center gap-2 p-1 bg-theme-card border border-theme-border rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => setActiveTabDirector('empresas')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        activeTabDirector === 'empresas'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    Empresas Registradas ({empresas.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTabDirector('supervision')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        activeTabDirector === 'supervision'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    Supervisión Entrevistas ({postulacionesSupervisables.length})
                                </button>
                            </div>
                        </div>

                        {/* LISTADO DE EMPRESAS PARA CHAT DIRECTO */}
                        {activeTabDirector === 'empresas' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4 bg-theme-card border border-theme-border rounded-2xl p-3">
                                    <div className="relative flex-1">
                                        <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            placeholder="Buscar empresa por nombre comercial, sector o representante..."
                                            value={searchEmpresa}
                                            onChange={(e) => setSearchEmpresa(e.target.value)}
                                            className="w-full pl-9 pr-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-theme-text/60 whitespace-nowrap">
                                        {filteredEmpresas.length} empresas
                                    </span>
                                </div>

                                <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm divide-y divide-theme-border">
                                    {filteredEmpresas.map((emp) => (
                                        <div
                                            key={emp.id}
                                            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                                        >
                                            <div className="flex items-start sm:items-center gap-3.5">
                                                <img
                                                    src={
                                                        emp.logo_url ||
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                            emp.nombre_comercial || 'E'
                                                        )}&background=2563eb&color=fff&bold=true`
                                                    }
                                                    alt="Logo"
                                                    className="w-12 h-12 rounded-2xl object-cover border border-theme-border shadow-xs shrink-0"
                                                />
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="text-sm font-extrabold text-theme-text group-hover:text-blue-600 transition-colors">
                                                            {emp.nombre_comercial}
                                                        </h3>
                                                        {emp.verificada && (
                                                            <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                                                ✓ Verificada
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] text-theme-text/60 font-medium">
                                                        Sector: <span className="font-semibold text-theme-text/80">{emp.sector_industrial}</span> • Rep: {emp.representante_legal}
                                                    </p>
                                                    {emp.ultimo_mensaje ? (
                                                        <p className="text-xs text-theme-text/80 line-clamp-1 flex items-center gap-1.5 pt-0.5">
                                                            <span className="text-blue-600 dark:text-blue-400 font-bold">
                                                                {emp.ultimo_mensaje.remitente_id === emp.user_id ? 'Empresa:' : 'Tú:'}
                                                            </span>
                                                            <span>{emp.ultimo_mensaje.mensaje}</span>
                                                        </p>
                                                    ) : (
                                                        <p className="text-[11px] text-theme-text/40 italic">
                                                            Sin mensajes previos • Haz clic para iniciar contacto institucional
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2.5 sm:self-center shrink-0">
                                                {emp.no_leidos > 0 && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white animate-pulse">
                                                        {emp.no_leidos} nuevo(s)
                                                    </span>
                                                )}
                                                <Link
                                                    href={route('chat.directo', emp.user_id)}
                                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
                                                >
                                                    <ChatBubbleIcon className="w-3.5 h-3.5" />
                                                    <span>Abrir Chat Institucional →</span>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* LISTADO DE SUPERVISIÓN DE ENTREVISTAS */}
                        {activeTabDirector === 'supervision' && (
                            <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm divide-y divide-theme-border">
                                {postulacionesSupervisables.length > 0 ? (
                                    postulacionesSupervisables.map((c) => (
                                        <div
                                            key={c.id}
                                            className="p-4 sm:p-5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                        >
                                            <div className="flex items-center gap-3.5">
                                                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-xs shrink-0">
                                                    <AcademicCapIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-theme-text">
                                                        {c.oferta?.titulo}
                                                    </h3>
                                                    <p className="text-xs text-theme-text/60 font-semibold">
                                                        Empresa: {c.oferta?.empresa?.nombre_comercial} • Candidato: {c.estudiante?.user?.name}
                                                    </p>
                                                    {c.mensajes && c.mensajes.length > 0 && (
                                                        <p className="text-xs text-theme-text/80 line-clamp-1 mt-0.5">
                                                            {c.mensajes[0].mensaje}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                                    {c.estado}
                                                </span>
                                                <Link
                                                    href={route('chat.show', c.id)}
                                                    className="px-3 py-1.5 rounded-lg bg-theme-bg border border-theme-border text-xs font-bold text-theme-text hover:bg-black/5"
                                                >
                                                    Supervisar Chat
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 text-theme-text/50 text-xs">
                                        No hay entrevistas activas entre estudiantes y empresas registradas.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ==================================================== */}
                {/* 2. VISTA PARA EMPRESAS (RECLUTADORES)                */}
                {/* ==================================================== */}
                {rol === 'EMPRESA' && (
                    <div className="space-y-6 animate-fade-in">
                        {/* TARJETA DESTACADA: CANAL CON DIRECCIÓN DE CARRERA */}
                        {canalDirector && (
                            <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-6 shadow-md border border-blue-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={canalDirector.foto_perfil}
                                        alt="Director"
                                        className="w-14 h-14 rounded-2xl object-cover border-2 border-white/20 shrink-0"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-500 text-white uppercase tracking-wider">
                                                Canal Oficial
                                            </span>
                                            <span className="text-xs text-blue-200">FICCT UAGRM</span>
                                        </div>
                                        <h2 className="text-lg font-black mt-0.5">{canalDirector.nombre}</h2>
                                        <p className="text-xs text-blue-200/90 font-medium">
                                            {canalDirector.cargo} • Consultas institucionales, convenios y validación
                                        </p>
                                        {canalDirector.ultimo_mensaje && (
                                            <p className="text-xs text-white/90 line-clamp-1 mt-1 italic">
                                                Último: "{canalDirector.ultimo_mensaje.mensaje}"
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 sm:self-center shrink-0">
                                    {canalDirector.no_leidos > 0 && (
                                        <span className="px-2.5 py-1 rounded-full text-xs font-black bg-red-500 text-white animate-pulse">
                                            {canalDirector.no_leidos} nuevo(s)
                                        </span>
                                    )}
                                    <Link
                                        href={route('chat.directo', canalDirector.user_id)}
                                        className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-blue-900 font-black text-xs shadow-md transition-all flex items-center gap-2"
                                    >
                                        <ChatBubbleIcon className="w-4 h-4 text-blue-600" />
                                        <span>Chatear con el Director →</span>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* LISTADO DE POSTULACIONES CON CANDIDATOS */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-black text-theme-text flex items-center gap-2">
                                    <UsersIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    <span>Entrevistas y Postulaciones de Candidatos</span>
                                </h3>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40">
                                    {conversaciones.length} candidatos
                                </span>
                            </div>

                            {conversaciones.length > 0 ? (
                                <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm divide-y divide-theme-border">
                                    {conversaciones.map((c) => (
                                        <Link
                                            key={c.id}
                                            href={route('chat.show', c.id)}
                                            className="p-4 sm:p-5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                                        >
                                            <div className="flex items-center gap-3.5">
                                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs shrink-0">
                                                    <ChatBubbleIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-theme-text group-hover:text-blue-600 transition-colors">
                                                        {c.estudiante?.user?.name || 'Postulante'}
                                                    </h3>
                                                    <p className="text-xs text-theme-text/60 font-semibold mt-0.5">
                                                        Vacante: {c.oferta?.titulo} • {c.estudiante?.carrera || 'Estudiante'}
                                                    </p>
                                                    {c.mensajes && c.mensajes.length > 0 && (
                                                        <p className="text-xs text-theme-text/80 line-clamp-1 mt-1">
                                                            {c.mensajes[0].mensaje}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                                                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                                    {c.estado}
                                                </span>
                                                <span className="text-xs text-blue-600 group-hover:translate-x-1 transition-transform font-bold">
                                                    Abrir chat →
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 bg-theme-card border border-theme-border rounded-3xl p-6 text-theme-text/50 text-xs">
                                    Aún no has recibido postulaciones en tus ofertas para iniciar conversaciones.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* 3. VISTA PARA ESTUDIANTES                            */}
                {/* ==================================================== */}
                {rol === 'ESTUDIANTE' && (
                    <div className="space-y-6 animate-fade-in">
                        <div>
                            <h1 className="text-2xl font-black text-theme-text tracking-tight">Centro de Mensajes & Entrevistas</h1>
                            <p className="text-xs text-theme-text/60">
                                Comunícate directamente con los reclutadores de empresas y coordina tus entrevistas laborales.
                            </p>
                        </div>

                        {conversaciones.length > 0 ? (
                            <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm divide-y divide-theme-border">
                                {conversaciones.map((c) => (
                                    <Link
                                        key={c.id}
                                        href={route('chat.show', c.id)}
                                        className="p-4 sm:p-5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs shrink-0">
                                                <ChatBubbleIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-theme-text group-hover:text-blue-600 transition-colors">
                                                    {c.oferta?.titulo}
                                                </h3>
                                                <p className="text-xs text-theme-text/60 font-semibold mt-0.5">
                                                    {c.oferta?.empresa?.nombre_comercial}
                                                </p>
                                                {c.mensajes && c.mensajes.length > 0 && (
                                                    <p className="text-xs text-theme-text/80 line-clamp-1 mt-1">
                                                        {c.mensajes[0].mensaje}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                                {c.estado}
                                            </span>
                                            <span className="text-xs text-blue-600 group-hover:translate-x-1 transition-transform font-bold">
                                                Abrir chat →
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8 space-y-2">
                                <ChatBubbleIcon className="w-8 h-8 text-theme-text/40 mx-auto" />
                                <h3 className="text-base font-bold text-theme-text">No tienes conversaciones activas</h3>
                                <p className="text-xs text-theme-text/60 max-w-sm mx-auto">
                                    Cuando te postules a una vacante o una empresa revise tu perfil, podrás chatear y agendar entrevistas aquí.
                                </p>
                                <Link
                                    href={route('ofertas')}
                                    className="mt-3 inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                                >
                                    Explorar Vacantes
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
