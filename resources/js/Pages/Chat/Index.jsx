import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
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
    DocumentTextIcon,
    CalendarDaysIcon,
    ClockIcon,
    CheckCircleIcon,
    CheckIcon,
    XMarkIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

// Formateador de fecha seguro a formato DD/MM/AA (ej: 24/11/26) sin desplazamiento horario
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

const ETAPAS_POSTULACION = [
    { value: 'POSTULADO', label: 'Postulado', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
    { value: 'REVISION_CV', label: 'Revisión CV', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    { value: 'PRESELECCIONADO', label: 'Preseleccionado', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
    { value: 'ENTREVISTA', label: 'Entrevista', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
    { value: 'CONTRATADO', label: 'Contratado (Pasante)', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
    { value: 'NO_SELECCIONADO', label: 'No Seleccionado', color: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' },
];

export default function ChatIndex({
    conversaciones = [],
    mensajesPorPostulacion = {},
    initialSelectedId = null,
    empresas = [],
    canalDirector = null,
    misOfertas = [],
    postulacionesSupervisables = [],
    rol = 'ESTUDIANTE',
}) {
    const { auth } = usePage().props;
    const user = auth?.user;

    // Estados para Chat Integrado en 2 Columnas (Estilo Split-View)
    const [selectedPostulacionId, setSelectedPostulacionId] = useState(
        initialSelectedId || (conversaciones.length > 0 ? conversaciones[0].id : null)
    );
    const [searchChat, setSearchChat] = useState('');
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const [enviandoMensaje, setEnviandoMensaje] = useState(false);
    const [togglingBloqueo, setTogglingBloqueo] = useState(false);
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);

    useEffect(() => {
        if (initialSelectedId) {
            setSelectedPostulacionId(initialSelectedId);
        }
    }, [initialSelectedId]);

    useEffect(() => {
        setSelectedPostulacionId((id) => conversaciones.some((conversacion) => conversacion.id === id)
            ? id
            : conversaciones[0]?.id ?? null);
    }, [conversaciones]);

    const activePostulacion = useMemo(() => {
        return conversaciones.find((c) => c.id === selectedPostulacionId) || null;
    }, [conversaciones, selectedPostulacionId]);

    const activeMensajes = useMemo(() => {
        if (!selectedPostulacionId || !mensajesPorPostulacion) return [];
        return mensajesPorPostulacion[selectedPostulacionId] || [];
    }, [selectedPostulacionId, mensajesPorPostulacion]);

    const hasEmpresaInteractuado = useMemo(() => {
        if (!activeMensajes || activeMensajes.length === 0) return false;
        const empresaUserId = activePostulacion?.oferta?.empresa?.user_id;
        return activeMensajes.some(
            (m) =>
                (empresaUserId && m.remitente_id === empresaUserId) ||
                (m.remitente_id !== user?.id && m.remitente?.rol_id !== 3 && m.remitente?.rol_nombre !== 'ESTUDIANTE')
        );
    }, [activeMensajes, activePostulacion, user]);

    const isChatBloqueado = useMemo(() => {
        if (!activePostulacion) return false;
        return Boolean(activePostulacion.chat_bloqueado);
    }, [activePostulacion]);

    const filteredConversaciones = useMemo(() => {
        if (!conversaciones) return [];
        if (!searchChat.trim()) return conversaciones;
        const q = searchChat.toLowerCase();
        return conversaciones.filter((c) => {
            const tit = c.oferta?.titulo?.toLowerCase() || '';
            const emp = c.oferta?.empresa?.nombre_comercial?.toLowerCase() || '';
            const est = c.estudiante?.user?.name?.toLowerCase() || '';
            return tit.includes(q) || emp.includes(q) || est.includes(q);
        });
    }, [conversaciones, searchChat]);

    const selectChat = (id) => {
        setSelectedPostulacionId(id);
        const url = new URL(window.location.href);
        url.searchParams.set('c', id);
        window.history.replaceState(window.history.state, '', url.toString());
    };

    const handleToggleBloqueo = (postulacionId) => {
        if (!postulacionId || togglingBloqueo) return;
        setTogglingBloqueo(true);
        router.post(
            route('chat.toggle-bloqueo', postulacionId),
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingBloqueo(false),
                onSuccess: () => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Permisos Actualizados',
                        text: 'Se actualizaron los permisos de respuesta del postulante.',
                        timer: 1600,
                        showConfirmButton: false,
                    });
                },
                onError: (err) => {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: Object.values(err)[0] || 'No se pudo actualizar el permiso del chat.',
                    });
                },
            }
        );
    };

    const handleEnviarMensaje = (e) => {
        e.preventDefault();
        if (!nuevoMensaje.trim() || !selectedPostulacionId || enviandoMensaje) return;

        setEnviandoMensaje(true);
        router.post(
            route('chat.store', selectedPostulacionId),
            { mensaje: nuevoMensaje.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setNuevoMensaje('');
                    setEnviandoMensaje(false);
                    setTimeout(() => {
                        if (messagesContainerRef.current) {
                            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
                        }
                    }, 50);
                },
                onError: (err) => {
                    setEnviandoMensaje(false);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: Object.values(err)[0] || 'No se pudo enviar el mensaje.',
                    });
                },
            }
        );
    };
    // ----------------------------------------------------
    // ESTADOS PARA DIRECTOR
    // ----------------------------------------------------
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

    // ----------------------------------------------------
    // ESTADOS PARA EMPRESA
    // ----------------------------------------------------
    const [activeTabEmpresa, setActiveTabEmpresa] = useState(
        initialSelectedId ? 'mensajes' : 'vacantes'
    );
    const [searchOferta, setSearchOferta] = useState('');
    const [expandedOfertaId, setExpandedOfertaId] = useState(null);
    const [generandoMeet, setGenerandoMeet] = useState(false);

    usePoll(5000, () => ({
        only: ['conversaciones', 'mensajesPorPostulacion', 'unread_messages_count'],
        headers: { 'X-Ficct-Refresh': '1' },
        onBefore: () => !enviandoMensaje && !togglingBloqueo && !generandoMeet,
    }), { autoStart: rol === 'EMPRESA' || rol === 'ESTUDIANTE' });

    const ultimoMensajeId = activeMensajes.at(-1)?.id;
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [selectedPostulacionId, ultimoMensajeId, activeTabEmpresa]);

    const handleGenerarMeet = () => {
        if (!selectedPostulacionId || generandoMeet) return;
        setGenerandoMeet(true);
        router.post(
            route('chat.meet', selectedPostulacionId),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setGenerandoMeet(false);
                    setTimeout(() => {
                        if (messagesContainerRef.current) {
                            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
                        }
                    }, 50);
                },
                onError: (err) => {
                    setGenerandoMeet(false);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: Object.values(err)[0] || 'No se pudo generar la reunión de Meet.',
                    });
                },
            }
        );
    };

    // Modal para formalizar contratación de pasante
    const [showContratarModal, setShowContratarModal] = useState(false);
    const [postulacionAContratar, setPostulacionAContratar] = useState(null);
    const [contratarForm, setContratarForm] = useState({
        fecha_inicio_pasantia: new Date().toISOString().split('T')[0],
        duracion_meses: 3,
        observaciones: '',
    });
    const [submittingContratar, setSubmittingContratar] = useState(false);

    const filteredOfertas = useMemo(() => {
        if (!misOfertas) return [];
        if (!searchOferta.trim()) return misOfertas;
        const q = searchOferta.toLowerCase();
        return misOfertas.filter((o) => {
            const tit = o.titulo?.toLowerCase() || '';
            const area = o.area?.toLowerCase() || '';
            const mod = o.modalidad?.toLowerCase() || '';
            return tit.includes(q) || area.includes(q) || mod.includes(q);
        });
    }, [misOfertas, searchOferta]);

    const toggleExpandOferta = (id) => {
        setExpandedOfertaId((prev) => (prev === id ? null : id));
    };

    const handleCambiarEstado = (postulacion, nuevoEstado) => {
        if (nuevoEstado === 'CONTRATADO') {
            setPostulacionAContratar(postulacion);
            setContratarForm({
                fecha_inicio_pasantia: new Date().toISOString().split('T')[0],
                duracion_meses: postulacion.duracion_meses || 3,
                observaciones: '',
            });
            setShowContratarModal(true);
            return;
        }

        router.patch(
            route('dashboard.postulaciones.estado', postulacion.id),
            { estado: nuevoEstado },
            {
                preserveScroll: true,
                onSuccess: () => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Estado Actualizado',
                        text: `La postulación ahora está en etapa "${nuevoEstado}".`,
                        timer: 1800,
                        showConfirmButton: false,
                    });
                },
                onError: (err) => {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: Object.values(err)[0] || 'No se pudo actualizar el estado.',
                    });
                },
            }
        );
    };

    const submitContratar = (e) => {
        e.preventDefault();
        if (!postulacionAContratar) return;

        setSubmittingContratar(true);
        router.patch(
            route('dashboard.postulaciones.estado', postulacionAContratar.id),
            {
                estado: 'CONTRATADO',
                fecha_inicio_pasantia: contratarForm.fecha_inicio_pasantia,
                duracion_meses: parseInt(contratarForm.duracion_meses, 10),
                observaciones: contratarForm.observaciones,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSubmittingContratar(false);
                    setShowContratarModal(false);
                    setPostulacionAContratar(null);
                    Swal.fire({
                        icon: 'success',
                        title: '¡Pasante Contratado!',
                        text: 'Se registraron las fechas de inicio, vigencia y se notificó a la Dirección de Carrera.',
                        confirmButtonColor: '#10b981',
                    });
                },
                onError: (err) => {
                    setSubmittingContratar(false);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error al contratar',
                        text: Object.values(err)[0] || 'Ocurrió un error al registrar las fechas.',
                    });
                },
            }
        );
    };

    const handleRenovar = (postulacionId, meses = 3) => {
        Swal.fire({
            title: `¿Renovar pasantía por ${meses} meses adicionales?`,
            text: 'Se extenderá la fecha de vigencia oficial en el sistema y se notificará a la Dirección de Carrera.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, renovar pasantía',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#10b981',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(
                    route('dashboard.postulaciones.renovar', postulacionId),
                    { meses_adicionales: meses },
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                icon: 'success',
                                title: '¡Pasantía Renovada!',
                                text: `La vigencia se extendió ${meses} meses adicionales de forma oficial.`,
                                timer: 2000,
                                showConfirmButton: false,
                            });
                        },
                        onError: (err) => {
                            Swal.fire({
                                icon: 'error',
                                title: 'Error',
                                text: Object.values(err)[0] || 'No se pudo renovar la pasantía.',
                            });
                        },
                    }
                );
            }
        });
    };

    return (
        <DashboardLayout
            title="Centro de Mensajes & Entrevistas"
            subtitle={
                rol === 'DIRECTOR'
                    ? 'Canal institucional con empresas y supervisión de entrevistas'
                    : rol === 'EMPRESA'
                    ? 'Gestión de convocatorias, revisión de CVs de postulantes y chats'
                    : 'Coordinación en tiempo real con postulantes y empresas'
            }
        >
            <Head title="Mensajes y Entrevistas - FICCT-JOBS" />

            <div className="max-w-6xl mx-auto space-y-6">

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
                                                    src={publicAsset(
                                                        emp.logo_url ||
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                            emp.nombre_comercial || 'E'
                                                        )}&background=2563eb&color=fff&bold=true`
                                                    )}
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
                                        src={publicAsset(canalDirector.foto_perfil)}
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

                        {/* SELECTOR DE PESTAÑAS: VACANTES & POSTULANTES VS MENSAJES DIRECTOS */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border pb-2">
                            <div>
                                <h3 className="text-xl font-black text-theme-text tracking-tight">
                                    Gestión de Convocatorias y Candidatos
                                </h3>
                                <p className="text-xs text-theme-text/60">
                                    Revisa el historial de tus ofertas publicadas, accede a los CVs de los postulantes, actualiza etapas y chatea directamente.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 p-1 bg-theme-card border border-theme-border rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => setActiveTabEmpresa('vacantes')}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                                        activeTabEmpresa === 'vacantes'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <BriefcaseIcon className="w-4 h-4" />
                                    <span>Mis Vacantes & Candidatos ({misOfertas.length})</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTabEmpresa('mensajes')}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                                        activeTabEmpresa === 'mensajes'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <ChatBubbleIcon className="w-4 h-4" />
                                    <span>Bandeja de Mensajes ({conversaciones.length})</span>
                                </button>
                            </div>
                        </div>

                        {/* PESTAÑA A: HISTORIAL DE VACANTES PUBLICADAS Y SUS POSTULANTES */}
                        {activeTabEmpresa === 'vacantes' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4 bg-theme-card border border-theme-border rounded-2xl p-3">
                                    <div className="relative flex-1">
                                        <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            placeholder="Filtrar tus vacantes por título, área o modalidad..."
                                            value={searchOferta}
                                            onChange={(e) => setSearchOferta(e.target.value)}
                                            className="w-full pl-9 pr-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-theme-text/60 whitespace-nowrap">
                                        {filteredOfertas.length} convocatorias
                                    </span>
                                </div>

                                {filteredOfertas.length > 0 ? (
                                    <div className="space-y-4">
                                        {filteredOfertas.map((oferta) => {
                                            const isExpanded = expandedOfertaId === oferta.id;
                                            return (
                                                <div
                                                    key={oferta.id}
                                                    className="bg-theme-card border border-theme-border rounded-3xl shadow-xs overflow-hidden transition-all"
                                                >
                                                    {/* Cabecera de la Oferta */}
                                                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border/60">
                                                        <div className="space-y-1.5 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h4 className="text-base font-extrabold text-theme-text">
                                                                    {oferta.titulo}
                                                                </h4>
                                                                <span
                                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                                        oferta.estado === 'PUBLICADA'
                                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                                    }`}
                                                                >
                                                                    {oferta.estado}
                                                                </span>
                                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                                                    {oferta.modalidad}
                                                                </span>
                                                                {oferta.area && (
                                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-theme-bg border border-theme-border text-theme-text/70">
                                                                        {oferta.area}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-3 text-xs text-theme-text/60">
                                                                <span>
                                                                    Publicada: <strong>{formatFecha(oferta.fecha_publicacion)}</strong>
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    Duración prevista: <strong>{oferta.duracion_meses || 3} meses</strong>
                                                                </span>
                                                                {oferta.salario && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span>
                                                                            Remuneración: <strong>Bs. {oferta.salario}</strong>
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2.5 shrink-0 sm:self-center">
                                                            <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold text-xs flex items-center gap-1.5 border border-blue-200 dark:border-blue-800">
                                                                <UsersIcon className="w-4 h-4" />
                                                                <span>{oferta.postulaciones_count} candidato(s)</span>
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() => toggleExpandOferta(oferta.id)}
                                                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                                                    isExpanded
                                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                                        : 'bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                                }`}
                                                            >
                                                                <span>{isExpanded ? 'Ocultar Postulantes ▲' : 'Ver Postulantes & Detalles ▼'}</span>
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Sección Expandida: Descripción y Lista de Postulantes */}
                                                    {isExpanded && (
                                                        <div className="p-5 bg-black/[0.015] dark:bg-white/[0.015] space-y-6 animate-fade-in border-t border-theme-border/40">
                                                            {/* Bloque de Descripción de la Convocatoria */}
                                                            <div className="p-4 rounded-2xl bg-theme-bg border border-theme-border space-y-2">
                                                                <div className="flex items-center gap-2 text-xs font-black text-theme-text/80 uppercase tracking-wider">
                                                                    <DocumentTextIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                                    <span>Descripción de la Oferta Laboral</span>
                                                                </div>
                                                                <p className="text-xs text-theme-text/80 whitespace-pre-line leading-relaxed">
                                                                    {oferta.descripcion || 'Sin descripción detallada registrada.'}
                                                                </p>
                                                            </div>

                                                            {/* Tabla / Listado de Candidatos Postulados */}
                                                            <div className="space-y-3">
                                                                <div className="flex items-center justify-between">
                                                                    <h5 className="text-sm font-black text-theme-text flex items-center gap-2">
                                                                        <span>Estudiantes Postulados ({oferta.postulaciones.length})</span>
                                                                    </h5>
                                                                    <span className="text-[11px] text-theme-text/60">
                                                                        Revisa CVs, cambia la etapa de selección y coordina entrevistas.
                                                                    </span>
                                                                </div>

                                                                {oferta.postulaciones && oferta.postulaciones.length > 0 ? (
                                                                    <div className="bg-theme-card border border-theme-border rounded-2xl overflow-hidden shadow-xs divide-y divide-theme-border">
                                                                        {oferta.postulaciones.map((p) => {
                                                                            const etapaInfo = ETAPAS_POSTULACION.find((e) => e.value === p.estado) || ETAPAS_POSTULACION[0];
                                                                            const isContratado = p.estado === 'CONTRATADO';

                                                                            return (
                                                                                <div
                                                                                    key={p.id}
                                                                                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                                                                >
                                                                                    {/* Datos del Estudiante */}
                                                                                    <div className="flex items-start sm:items-center gap-3.5 flex-1">
                                                                                        <img
                                                                                            src={publicAsset(
                                                                                                p.foto_perfil ||
                                                                                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                                                    p.nombre || 'E'
                                                                                                )}&background=2563eb&color=fff&bold=true`
                                                                                            )}
                                                                                            alt="Avatar"
                                                                                            className="w-11 h-11 rounded-2xl object-cover border border-theme-border shadow-xs shrink-0"
                                                                                        />
                                                                                        <div className="space-y-1">
                                                                                            <div className="flex items-center gap-2">
                                                                                                <h6 className="text-sm font-extrabold text-theme-text">
                                                                                                    {p.nombre}
                                                                                                </h6>
                                                                                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-theme-bg border border-theme-border text-theme-text/70">
                                                                                                    RU: {p.registro_universitario || 'N/A'}
                                                                                                </span>
                                                                                            </div>
                                                                                            <p className="text-xs text-theme-text/60">
                                                                                                {p.carrera} • Semestre {p.semestre || 'Avanzado'}
                                                                                            </p>
                                                                                            <p className="text-[11px] text-theme-text/50">
                                                                                                Postulado el: <strong>{formatFecha(p.fecha_postulacion)}</strong>
                                                                                            </p>

                                                                                            {/* Información de Pasantía si está Contratado */}
                                                                                            {isContratado && (
                                                                                                <div className="mt-1.5 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center gap-2">
                                                                                                    <span className="font-bold">✓ Pasante en funciones:</span>
                                                                                                    <span>
                                                                                                        Del <strong>{formatFecha(p.fecha_inicio_pasantia)}</strong> al <strong>{formatFecha(p.fecha_fin_pasantia)}</strong> ({p.duracion_meses || 3} meses)
                                                                                                    </span>
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        onClick={() => handleRenovar(p.id, 3)}
                                                                                                        className="ml-auto px-2 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] shadow-xs cursor-pointer transition-all"
                                                                                                        title="Renovar pasantía por 3 meses adicionales"
                                                                                                    >
                                                                                                        🔄 Renovar (+3m)
                                                                                                    </button>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Acciones y Selector de Estado */}
                                                                                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                                                                        {/* Botón Ver CV */}
                                                                                        {p.cv_url ? (
                                                                                            <a
                                                                                                href={p.cv_url}
                                                                                                target="_blank"
                                                                                                rel="noopener noreferrer"
                                                                                                className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center gap-1.5 shadow-xs"
                                                                                            >
                                                                                                <DocumentTextIcon className="w-3.5 h-3.5" />
                                                                                                <span>Ver CV 📄</span>
                                                                                            </a>
                                                                                        ) : (
                                                                                            <span className="px-2.5 py-1.5 rounded-xl bg-theme-bg border border-theme-border text-[11px] text-theme-text/40 italic">
                                                                                                Sin CV adjunto
                                                                                            </span>
                                                                                        )}

                                                                                        {/* Selector de Etapa de Selección */}
                                                                                        <div className="relative">
                                                                                            <select
                                                                                                value={p.estado}
                                                                                                onChange={(e) => handleCambiarEstado(p, e.target.value)}
                                                                                                className={`px-3 py-2 rounded-xl text-xs font-black cursor-pointer border border-theme-border focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${etapaInfo.color}`}
                                                                                            >
                                                                                                {ETAPAS_POSTULACION.map((opt) => (
                                                                                                    <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                                                                                                        Etapa: {opt.label}
                                                                                                    </option>
                                                                                                ))}
                                                                                            </select>
                                                                                        </div>

                                                                                        {/* Botón Chatear Directamente con Candidato */}
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => {
                                                                                                setActiveTabEmpresa('mensajes');
                                                                                                selectChat(p.id);
                                                                                            }}
                                                                                            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                                                                        >
                                                                                            <ChatBubbleIcon className="w-3.5 h-3.5" />
                                                                                            <span>Chatear 💬</span>
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-center py-8 bg-theme-bg border border-theme-border rounded-2xl p-6 text-theme-text/50 text-xs">
                                                                        Aún no se han recibido postulaciones en esta convocatoria.
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 bg-theme-card border border-theme-border rounded-3xl p-6 text-theme-text/50 text-xs">
                                        No se encontraron convocatorias publicadas con los criterios de búsqueda.
                                    </div>
                                )}
                            </div>
                        )}

                        {/* PESTAÑA B: BANDEJA DE MENSAJES DIRECTOS CON CANDIDATOS (SPLIT-VIEW) */}
                        {activeTabEmpresa === 'mensajes' && (
                            <div className="space-y-4 animate-fade-in">
                                {conversaciones.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-12 rounded-3xl border border-theme-border bg-theme-card overflow-hidden shadow-sm h-[680px] max-h-[680px]">
                                        {/* COLUMNA 1: LISTA DE CHATS CANDIDATOS (IZQUIERDA) */}
                                        <div className="col-span-12 md:col-span-4 lg:col-span-4 border-r border-theme-border flex flex-col h-full min-h-0 bg-theme-card overflow-hidden">
                                            <div className="p-3.5 border-b border-theme-border space-y-2 shrink-0">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-black uppercase tracking-wider text-theme-text">
                                                        Candidatos
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                        {conversaciones.length}
                                                    </span>
                                                </div>
                                                <div className="relative">
                                                    <MagnifyingGlassIcon className="w-3.5 h-3.5 text-theme-text/40 absolute left-3 top-2.5" />
                                                    <input
                                                        type="text"
                                                        value={searchChat}
                                                        onChange={(e) => setSearchChat(e.target.value)}
                                                        placeholder="Buscar por candidato o vacante..."
                                                        className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    />
                                                </div>
                                            </div>

                                            {/* LISTA SCROLLABLE */}
                                            <div className="flex-1 overflow-y-auto divide-y divide-theme-border/60 scrollbar-thin">
                                                {filteredConversaciones.map((c) => {
                                                    const isSelected = c.id === selectedPostulacionId;
                                                    const ultMsg =
                                                        (mensajesPorPostulacion[c.id] &&
                                                            mensajesPorPostulacion[c.id].slice(-1)[0]) ||
                                                        (c.mensajes && c.mensajes[0]);
                                                    const etapaInfo = ETAPAS_POSTULACION.find((e) => e.value === c.estado) || ETAPAS_POSTULACION[0];

                                                    return (
                                                        <button
                                                            key={c.id}
                                                            type="button"
                                                            onClick={() => selectChat(c.id)}
                                                            className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-blue-600'
                                                                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                                                            }`}
                                                        >
                                                            <img
                                                                src={publicAsset(
                                                                    c.estudiante?.user?.avatar_url ||
                                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                        c.estudiante?.user?.name || 'C'
                                                                    )}&background=2563eb&color=fff&size=128&bold=true`
                                                                )}
                                                                alt="Avatar"
                                                                className="w-10 h-10 rounded-xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between gap-1 mb-0.5">
                                                                    <h4 className="text-xs font-black text-theme-text truncate">
                                                                        {c.estudiante?.user?.name || 'Candidato'}
                                                                    </h4>
                                                                    <div className="flex items-center gap-1 shrink-0">
                                                                        {c.chat_bloqueado && (
                                                                            <span title="Respuestas del postulante bloqueadas" className="text-[10px]">🔒</span>
                                                                        )}
                                                                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${etapaInfo.color}`}>
                                                                            {c.estado}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <p className="text-[11px] font-semibold text-theme-text/70 truncate">
                                                                    {c.oferta?.titulo}
                                                                </p>
                                                                {ultMsg && (
                                                                    <p className="text-[11px] text-theme-text/60 truncate mt-1">
                                                                        {ultMsg.mensaje}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* COLUMNA 2: CONTENIDO DEL CHAT SELECCIONADO (DERECHA) */}
                                        <div className="col-span-12 md:col-span-8 lg:col-span-8 flex flex-col h-full min-h-0 bg-theme-bg/30 overflow-hidden">
                                            {activePostulacion ? (
                                                <>
                                                    <div className="p-3.5 sm:p-4 bg-theme-card border-b border-theme-border flex items-center justify-between gap-3 shrink-0">
                                                        <div className="flex items-center gap-3">
                                                            <img
                                                                src={publicAsset(
                                                                    activePostulacion.estudiante?.user?.avatar_url ||
                                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                        activePostulacion.estudiante?.user?.name || 'C'
                                                                    )}&background=2563eb&color=fff&size=128&bold=true`
                                                                )}
                                                                alt="Avatar"
                                                                className="w-10 h-10 rounded-xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                                            />
                                                            <div>
                                                                <h3 className="text-xs sm:text-sm font-black text-theme-text">
                                                                    {activePostulacion.estudiante?.user?.name || 'Candidato'}
                                                                </h3>
                                                                <span className="text-[11px] text-theme-text/60 font-semibold">
                                                                    {activePostulacion.oferta?.titulo} • {activePostulacion.estudiante?.carrera || 'Estudiante'}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            {/* Botón para bloquear/permitir respuestas del postulante */}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleToggleBloqueo(activePostulacion.id)}
                                                                disabled={togglingBloqueo}
                                                                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
                                                                    activePostulacion.chat_bloqueado
                                                                        ? 'bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900 border border-amber-300 dark:border-amber-700'
                                                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-theme-border'
                                                                }`}
                                                                title={
                                                                    activePostulacion.chat_bloqueado
                                                                        ? 'Permitir que el postulante pueda responder en este chat'
                                                                        : 'Quitar permiso al postulante para enviar mensajes'
                                                                }
                                                            >
                                                                <span>
                                                                    {activePostulacion.chat_bloqueado
                                                                        ? '🔓 Permitir Respuestas'
                                                                        : '🔒 Bloquear Respuestas'}
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={handleGenerarMeet}
                                                                disabled={generandoMeet}
                                                                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                                                                title="Crear enlace de reunión en Google Meet"
                                                            >
                                                                <VideoCameraIcon className="w-3.5 h-3.5" />
                                                                <span>{generandoMeet ? 'Generando...' : 'Generar Meet'}</span>
                                                            </button>
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                                {activePostulacion.estado}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* MENSAJES */}
                                                    <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 scrollbar-thin">
                                                        {activeMensajes.length > 0 ? (
                                                            activeMensajes.map((msg) => {
                                                                const isMine = msg.remitente_id === user?.id;
                                                                const isMeet = !!msg.meet_url;
                                                                return (
                                                                    <div
                                                                        key={msg.id}
                                                                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                                                    >
                                                                        <div
                                                                            className={`max-w-md p-3.5 rounded-2xl text-xs space-y-2 shadow-xs ${
                                                                                isMine
                                                                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                                                                    : 'bg-theme-card text-theme-text border border-theme-border rounded-tl-none'
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 border-b border-white/10 pb-1">
                                                                                <span className="font-bold">
                                                                                    {msg.remitente?.name || (isMine ? 'Tú' : 'Candidato')}
                                                                                </span>
                                                                                <span>
                                                                                    {new Date(msg.created_at).toLocaleTimeString([], {
                                                                                        hour: '2-digit',
                                                                                        minute: '2-digit',
                                                                                    })}
                                                                                </span>
                                                                            </div>

                                                                            <p className="whitespace-pre-wrap leading-relaxed">{msg.mensaje}</p>

                                                                            {isMeet && (
                                                                                <div className="pt-2 border-t border-white/20">
                                                                                    <a
                                                                                        href={msg.meet_url}
                                                                                        target="_blank"
                                                                                        rel="noreferrer"
                                                                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs ${
                                                                                            isMine
                                                                                                ? 'bg-white text-blue-700 hover:bg-blue-50'
                                                                                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                                                                        }`}
                                                                                    >
                                                                                        <VideoCameraIcon className="w-3.5 h-3.5" />
                                                                                        <span>Unirse a Google Meet</span>
                                                                                    </a>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })
                                                        ) : (
                                                            <div className="h-full flex flex-col items-center justify-center text-center text-theme-text/50 p-6 space-y-2">
                                                                <ChatBubbleIcon className="w-8 h-8 text-theme-text/30" />
                                                                <p className="text-xs font-semibold">
                                                                    No hay mensajes aún con este candidato.
                                                                </p>
                                                                <p className="text-[11px] text-theme-text/40">
                                                                    Envía un mensaje o genera un enlace de Google Meet para coordinar su entrevista.
                                                                </p>
                                                            </div>
                                                        )}
                                                        <div ref={messagesEndRef} />
                                                    </div>

                                                    {/* AVISO DE RESPUESTAS BLOQUEADAS PARA LA EMPRESA */}
                                                    {activePostulacion.chat_bloqueado && (
                                                        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200/80 dark:border-amber-900/40 text-[11px] font-semibold text-amber-900 dark:text-amber-300 flex items-center justify-between shrink-0">
                                                            <span className="flex items-center gap-1.5">
                                                                <span>🔒 Respuestas del postulante deshabilitadas</span>
                                                            </span>
                                                            <span className="text-[10px] opacity-75">Solo la empresa puede enviar comunicados</span>
                                                        </div>
                                                    )}

                                                    {/* CAJA DE ENVIAR MENSAJE */}
                                                    <form onSubmit={handleEnviarMensaje} className="p-3 bg-theme-card border-t border-theme-border flex items-center gap-2 shrink-0">
                                                        <input
                                                            type="text"
                                                            value={nuevoMensaje}
                                                            onChange={(e) => setNuevoMensaje(e.target.value)}
                                                            placeholder="Escribe tu mensaje para el candidato..."
                                                            disabled={enviandoMensaje}
                                                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        />
                                                        <button
                                                            type="submit"
                                                            disabled={enviandoMensaje || !nuevoMensaje.trim()}
                                                            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                                                        >
                                                            <span>{enviandoMensaje ? 'Enviando...' : 'Enviar'}</span>
                                                        </button>
                                                    </form>
                                                </>
                                            ) : (
                                                <div className="h-full flex flex-col items-center justify-center text-center text-theme-text/50 p-8 space-y-2">
                                                    <ChatBubbleIcon className="w-10 h-10 text-theme-text/30" />
                                                    <h4 className="text-sm font-bold text-theme-text">Selecciona un candidato</h4>
                                                    <p className="text-xs text-theme-text/60 max-w-xs">
                                                        Haz clic en cualquier candidato de la lista izquierda para abrir la conversación.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8 space-y-2">
                                        <ChatBubbleIcon className="w-8 h-8 text-theme-text/40 mx-auto" />
                                        <h3 className="text-base font-bold text-theme-text">No tienes conversaciones con postulantes</h3>
                                        <p className="text-xs text-theme-text/60 max-w-sm mx-auto">
                                            Cuando los estudiantes se postulen a tus vacantes, aparecerán aquí para chatear y programar entrevistas.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ==================================================== */}
                {/* 3. VISTA PARA ESTUDIANTES (LAYOUT SPLIT EN 2 COLUMNAS) */}
                {/* ==================================================== */}
                {rol === 'ESTUDIANTE' && (
                    <div className="space-y-4 animate-fade-in">
                        <div>
                            <h1 className="text-2xl font-black text-theme-text tracking-tight">Centro de Mensajes & Entrevistas</h1>
                            <p className="text-xs text-theme-text/60">
                                Coordinación en tiempo real con postulantes y empresas.
                            </p>
                        </div>

                        {conversaciones.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-12 rounded-3xl border border-theme-border bg-theme-card overflow-hidden shadow-sm h-[680px] max-h-[680px]">
                                {/* COLUMNA 1: LISTA DE CHATS (IZQUIERDA) */}
                                <div className="col-span-12 md:col-span-4 lg:col-span-4 border-r border-theme-border flex flex-col h-full min-h-0 bg-theme-card overflow-hidden">
                                    <div className="p-3.5 border-b border-theme-border space-y-2 shrink-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-black uppercase tracking-wider text-theme-text">
                                                Conversaciones
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                {conversaciones.length}
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <MagnifyingGlassIcon className="w-3.5 h-3.5 text-theme-text/40 absolute left-3 top-2.5" />
                                            <input
                                                type="text"
                                                value={searchChat}
                                                onChange={(e) => setSearchChat(e.target.value)}
                                                placeholder="Buscar por cargo o empresa..."
                                                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>

                                    {/* LISTA SCROLLABLE DE CHATS */}
                                    <div className="flex-1 overflow-y-auto divide-y divide-theme-border/60 scrollbar-thin">
                                        {filteredConversaciones.map((c) => {
                                            const isSelected = c.id === selectedPostulacionId;
                                            const ultMsg =
                                                (mensajesPorPostulacion[c.id] &&
                                                    mensajesPorPostulacion[c.id].slice(-1)[0]) ||
                                                (c.mensajes && c.mensajes[0]);
                                            return (
                                                <button
                                                    key={c.id}
                                                    type="button"
                                                    onClick={() => selectChat(c.id)}
                                                    className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-4 border-blue-600'
                                                            : 'hover:bg-black/5 dark:hover:bg-white/5'
                                                    }`}
                                                >
                                                    <img
                                                        src={publicAsset(
                                                            c.oferta?.empresa?.logo_url ||
                                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                c.oferta?.empresa?.nombre_comercial || 'E'
                                                            )}&background=0D8ABC&color=fff&size=128&bold=true`
                                                        )}
                                                        alt="Logo"
                                                        className="w-10 h-10 rounded-xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-1 mb-0.5">
                                                            <h4 className="text-xs font-black text-theme-text truncate">
                                                                {c.oferta?.titulo}
                                                            </h4>
                                                            <div className="flex items-center gap-1 shrink-0">
                                                                {c.chat_bloqueado && (
                                                                    <span title="Chat cerrado para respuestas" className="text-[10px]">🔒</span>
                                                                )}
                                                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                                    {c.estado}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <p className="text-[11px] font-semibold text-theme-text/70 truncate">
                                                            {c.oferta?.empresa?.nombre_comercial}
                                                        </p>
                                                        {ultMsg && (
                                                            <p className="text-[11px] text-theme-text/60 truncate mt-1">
                                                                {ultMsg.mensaje}
                                                            </p>
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* COLUMNA 2: CONTENIDO DEL CHAT ACTIVO (DERECHA) */}
                                <div className="col-span-12 md:col-span-8 lg:col-span-8 flex flex-col h-full min-h-0 bg-theme-bg/30 overflow-hidden">
                                    {activePostulacion ? (
                                        <>
                                            {/* ENCABEZADO DEL CHAT SELECCIONADO */}
                                            <div className="p-3.5 sm:p-4 bg-theme-card border-b border-theme-border flex items-center justify-between gap-3 shrink-0">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={publicAsset(
                                                            activePostulacion.oferta?.empresa?.logo_url ||
                                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                activePostulacion.oferta?.empresa?.nombre_comercial || 'E'
                                                            )}&background=0D8ABC&color=fff&size=128&bold=true`
                                                        )}
                                                        alt="Logo"
                                                        className="w-10 h-10 rounded-xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                                    />
                                                    <div>
                                                        <h3 className="text-xs sm:text-sm font-black text-theme-text">
                                                            {activePostulacion.oferta?.titulo}
                                                        </h3>
                                                        <span className="text-[11px] text-theme-text/60 font-semibold">
                                                            {activePostulacion.oferta?.empresa?.nombre_comercial} • {activePostulacion.oferta?.ubicacion}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {isChatBloqueado && (
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-200 dark:border-red-800 flex items-center gap-1">
                                                            <span>🔒 Respuestas cerradas</span>
                                                        </span>
                                                    )}
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                        {activePostulacion.estado}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* LISTA DE MENSAJES (SCROLLABLE) */}
                                            <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 scrollbar-thin">
                                                {activeMensajes.length > 0 ? (
                                                    activeMensajes.map((msg) => {
                                                        const isMine = msg.remitente_id === user?.id;
                                                        const isMeet = !!msg.meet_url;
                                                        return (
                                                            <div
                                                                key={msg.id}
                                                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                                            >
                                                                <div
                                                                    className={`max-w-md p-3.5 rounded-2xl text-xs space-y-2 shadow-xs ${
                                                                        isMine
                                                                            ? 'bg-blue-600 text-white rounded-tr-none'
                                                                            : 'bg-theme-card text-theme-text border border-theme-border rounded-tl-none'
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 border-b border-white/10 pb-1">
                                                                        <span className="font-bold">
                                                                            {msg.remitente?.name || (isMine ? 'Tú' : 'Reclutador')}
                                                                        </span>
                                                                        <span>
                                                                            {new Date(msg.created_at).toLocaleTimeString([], {
                                                                                hour: '2-digit',
                                                                                minute: '2-digit',
                                                                            })}
                                                                        </span>
                                                                    </div>

                                                                    <p className="whitespace-pre-wrap leading-relaxed">{msg.mensaje}</p>

                                                                    {isMeet && (
                                                                        <div className="pt-2 border-t border-white/20">
                                                                            <a
                                                                                href={msg.meet_url}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs ${
                                                                                    isMine
                                                                                        ? 'bg-white text-blue-700 hover:bg-blue-50'
                                                                                        : 'bg-blue-600 text-white hover:bg-blue-700'
                                                                                }`}
                                                                            >
                                                                                <VideoCameraIcon className="w-3.5 h-3.5" />
                                                                                <span>Unirse a Google Meet</span>
                                                                            </a>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center text-center text-theme-text/50 p-6 space-y-2">
                                                        <ChatBubbleIcon className="w-8 h-8 text-theme-text/30" />
                                                        <p className="text-xs font-semibold">
                                                            {isChatBloqueado
                                                                ? 'Proceso concluido'
                                                                : !hasEmpresaInteractuado
                                                                ? 'En espera del contacto de la empresa'
                                                                : 'No hay mensajes en esta conversación.'}
                                                        </p>
                                                        <p className="text-[11px] text-theme-text/40 max-w-sm">
                                                            {isChatBloqueado
                                                                ? 'La postulación ha concluido y el canal de comunicación se encuentra cerrado.'
                                                                : !hasEmpresaInteractuado
                                                                ? `La empresa ${activePostulacion.oferta?.empresa?.nombre_comercial || ''} revisará tu postulación y se pondrá en contacto contigo si tu perfil es seleccionado.`
                                                                : 'Envía un mensaje para responder a la empresa.'}
                                                        </p>
                                                    </div>
                                                )}
                                                <div ref={messagesEndRef} />
                                            </div>

                                            {/* CAJA DE ENVIAR MENSAJE O AVISO DE BLOQUEO / ESPERA */}
                                            {isChatBloqueado ? (
                                                <div className="p-4 bg-slate-100 dark:bg-slate-900/60 border-t border-theme-border flex items-center gap-3 shrink-0">
                                                    <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                                                        <XMarkIcon className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                                            <span>Conversación Concluida</span>
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300">
                                                                Solo lectura
                                                            </span>
                                                        </h4>
                                                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                            La empresa ha concluido la etapa de comunicación o finalizado este proceso de postulación. No es posible enviar más respuestas.
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : !hasEmpresaInteractuado ? (
                                                <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-t border-amber-200 dark:border-amber-900/50 flex items-center gap-3 shrink-0">
                                                    <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                                                        <ClockIcon className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="text-xs font-black text-amber-900 dark:text-amber-200">
                                                            En espera de contacto de la empresa
                                                        </h4>
                                                        <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                                                            Para mantener un proceso ordenado, podrás responder en este chat una vez que {activePostulacion.oferta?.empresa?.nombre_comercial || 'la empresa'} inicie la conversación contigo o te convoque a entrevista.
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <form onSubmit={handleEnviarMensaje} className="p-3 bg-theme-card border-t border-theme-border flex items-center gap-2 shrink-0">
                                                    <input
                                                        type="text"
                                                        value={nuevoMensaje}
                                                        onChange={(e) => setNuevoMensaje(e.target.value)}
                                                        placeholder="Escribe tu mensaje aquí..."
                                                        disabled={enviandoMensaje}
                                                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={enviandoMensaje || !nuevoMensaje.trim()}
                                                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                                                    >
                                                        <span>{enviandoMensaje ? 'Enviando...' : 'Enviar'}</span>
                                                    </button>
                                                </form>
                                            )}
                                        </>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center text-theme-text/50 p-8 space-y-2">
                                            <ChatBubbleIcon className="w-10 h-10 text-theme-text/30" />
                                            <h4 className="text-sm font-bold text-theme-text">Selecciona una conversación</h4>
                                            <p className="text-xs text-theme-text/60 max-w-xs">
                                                Haz clic en cualquier chat de la lista izquierda para ver los mensajes.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8 space-y-2">
                                <ChatBubbleIcon className="w-8 h-8 text-theme-text/40 mx-auto" />
                                <h3 className="text-base font-bold text-theme-text">No tienes conversaciones activas</h3>
                                <p className="text-xs text-theme-text/60 max-w-sm mx-auto">
                                    Cuando te postules a una vacante o una empresa revise tu perfil, podrás chatear y coordinar entrevistas aquí.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ==================================================== */}
            {/* MODAL: FORMALIZAR CONTRATACIÓN DE PASANTE            */}
            {/* ==================================================== */}
            {showContratarModal && postulacionAContratar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-up">
                        <div className="flex items-start justify-between border-b border-theme-border pb-3">
                            <div>
                                <h3 className="text-base font-black text-theme-text flex items-center gap-2">
                                    <span>Formalizar Contratación de Pasante</span>
                                    <span>🎓</span>
                                </h3>
                                <p className="text-xs text-theme-text/60 mt-0.5">
                                    {postulacionAContratar.nombre} • {postulacionAContratar.carrera}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowContratarModal(false)}
                                className="text-theme-text/40 hover:text-red-500 font-bold text-lg cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={submitContratar} className="space-y-4">
                            <div>
                                <label className="block text-xs font-black text-theme-text mb-1">
                                    Fecha de Inicio de la Pasantía *
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={contratarForm.fecha_inicio_pasantia}
                                    onChange={(e) =>
                                        setContratarForm({ ...contratarForm, fecha_inicio_pasantia: e.target.value })
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-black text-theme-text mb-1">
                                    Duración del Convenio *
                                </label>
                                <select
                                    value={contratarForm.duracion_meses}
                                    onChange={(e) =>
                                        setContratarForm({
                                            ...contratarForm,
                                            duracion_meses: parseInt(e.target.value, 10),
                                        })
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                >
                                    <option value={1}>1 mes (Prueba técnica inicial)</option>
                                    <option value={2}>2 meses</option>
                                    <option value={3}>3 meses (Convenio Académico Estándar)</option>
                                    <option value={6}>6 meses (Semestre Completo)</option>
                                    <option value={12}>12 meses (Convenio Anual)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-black text-theme-text mb-1">
                                    Observaciones / Condiciones del Cargo (Opcional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={contratarForm.observaciones}
                                    onChange={(e) =>
                                        setContratarForm({ ...contratarForm, observaciones: e.target.value })
                                    }
                                    placeholder="Área de desempeño, tutor empresarial asignado..."
                                    className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-theme-border">
                                <button
                                    type="button"
                                    onClick={() => setShowContratarModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingContratar}
                                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-md cursor-pointer disabled:opacity-50"
                                >
                                    {submittingContratar ? 'Registrando...' : 'Confirmar Contratación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
