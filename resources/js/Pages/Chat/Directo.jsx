import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    VideoCameraIcon,
    ChatBubbleIcon,
    BuildingOfficeIcon,
    AcademicCapIcon,
    CalendarDaysIcon,
    CheckBadgeIcon,
    ClockIcon,
} from '@/Components/Icons';
import Swal from 'sweetalert2';

export default function Directo({ otroUser = {}, mensajes = [] }) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;
    const messagesEndRef = useRef(null);

    const { data, setData, post, processing, reset } = useForm({
        mensaje: '',
    });

    const { post: postMeet, processing: processingMeet } = useForm({});

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [mensajes]);

    const enviarMensaje = (e) => {
        e.preventDefault();
        if (!data.mensaje.trim() || processing) return;

        post(route('chat.directo.store', otroUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('mensaje');
                scrollToBottom();
            },
        });
    };

    const generarMeet = () => {
        if (processingMeet) return;
        postMeet(route('chat.directo.meet', otroUser.id), {
            preserveScroll: true,
            onSuccess: () => {
                scrollToBottom();
                Swal.fire({
                    icon: 'success',
                    title: 'Google Meet Creado',
                    text: 'Se ha generado un enlace oficial de Google Meet y se ha compartido en la conversación.',
                    confirmButtonColor: '#2563eb',
                });
            },
        });
    };

    const buildGoogleCalendarUrl = (meetUrl) => {
        const title = encodeURIComponent(
            `Reunión Institucional: Dirección de Carrera FICCT ↔ ${otroUser.empresa?.nombre_comercial || otroUser.name}`
        );
        const details = encodeURIComponent(
            `Reunión oficial de coordinación entre la Dirección de Carrera y ${otroUser.empresa?.nombre_comercial || otroUser.name}.\n\nEnlace de Google Meet: ${meetUrl}`
        );
        const location = encodeURIComponent(meetUrl || 'Google Meet Virtual');
        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    };

    const isOtherAnEmpresa = !!otroUser.empresa;
    const displayName = isOtherAnEmpresa
        ? otroUser.empresa.nombre_comercial
        : otroUser.name;
    const subtitleInfo = isOtherAnEmpresa
        ? `${otroUser.empresa.sector_industrial || 'Sector Empresarial'} • Rep: ${otroUser.empresa.representante_legal || otroUser.name}`
        : (otroUser.rol_nombre === 'DIRECTOR' ? 'Dirección de Carrera - FICCT UAGRM' : otroUser.email);

    const insertTemplate = (text) => {
        setData('mensaje', text);
    };

    return (
        <DashboardLayout
            title={`Canal Institucional: ${displayName}`}
            subtitle="Comunicación oficial entre Dirección de Carrera y Empresa"
        >
            <Head title={`Chat Institucional - ${displayName}`} />

            <div className="max-w-4xl mx-auto flex flex-col h-[84vh]">
                {/* CABECERA DEL CHAT */}
                <div className="bg-theme-card border border-theme-border rounded-t-3xl p-4 sm:p-5 flex items-center justify-between shadow-sm shrink-0">
                    <div className="flex items-center gap-3.5">
                        <Link
                            href={route('chat.index')}
                            className="p-2.5 rounded-xl bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                            title="Regresar a la lista de mensajes"
                        >
                            ←
                        </Link>

                        <div className="flex items-center gap-3">
                            <img
                                src={
                                    (isOtherAnEmpresa && otroUser.empresa.logo_url) ||
                                    otroUser.avatar_url ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=2563eb&color=fff&bold=true`
                                }
                                alt="Avatar"
                                className="w-11 h-11 rounded-2xl object-cover border border-theme-border shadow-xs shrink-0"
                            />
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-sm sm:text-base font-extrabold text-theme-text leading-tight">
                                        {displayName}
                                    </h2>
                                    {isOtherAnEmpresa && otroUser.empresa.verificada && (
                                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                            ✓ Verificada
                                        </span>
                                    )}
                                </div>
                                <p className="text-[11px] text-theme-text/60 font-semibold truncate max-w-xs sm:max-w-md">
                                    {subtitleInfo}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Botón Generador de Google Meet Institucional */}
                    <button
                        onClick={generarMeet}
                        disabled={processingMeet}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                        title="Crear enlace de reunión institucional en Google Meet"
                    >
                        <VideoCameraIcon className="w-4 h-4 text-blue-100" />
                        <span className="hidden sm:inline">Generar Google Meet</span>
                    </button>
                </div>

                {/* BANNER INSTITUCIONAL OFICIAL */}
                <div className="bg-blue-50/50 dark:bg-blue-950/20 border-x border-theme-border px-4 py-2 text-[11px] text-blue-800 dark:text-blue-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium">
                        <span>🏛️</span>
                        <span>Canal de interlocución oficial Dirección de Carrera ↔ Representación Empresarial.</span>
                    </span>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                        {mensajes.length} mensajes
                    </span>
                </div>

                {/* CUERPO DE MENSAJES (SCROLLABLE) */}
                <div className="flex-1 bg-theme-bg/60 border-x border-theme-border p-4 overflow-y-auto space-y-4">
                    {mensajes.length === 0 ? (
                        <div className="text-center py-16 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center mx-auto">
                                <ChatBubbleIcon className="w-6 h-6" />
                            </div>
                            <h3 className="text-sm font-bold text-theme-text">Inicio de Conversación Institucional</h3>
                            <p className="text-xs text-theme-text/60 max-w-sm mx-auto">
                                Este es el primer contacto directo entre la Dirección de Carrera y {displayName}. Envía un mensaje o programa una videollamada para coordinar convenios o seguimiento.
                            </p>
                            {/* Plantillas de inicio rápido */}
                            <div className="flex flex-wrap justify-center gap-2 pt-2 max-w-md mx-auto">
                                <button
                                    type="button"
                                    onClick={() =>
                                        insertTemplate(
                                            `Estimado/a ${otroUser.empresa?.representante_legal || displayName}, le saluda la Dirección de Carrera. Quisiéramos coordinar una breve reunión para formalizar el convenio de pasantías universitarias.`
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-theme-card border border-theme-border text-[11px] font-semibold text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                >
                                    📋 Convenio de Pasantías
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        insertTemplate(
                                            `Estimado/a ${otroUser.empresa?.representante_legal || displayName}, nos ponemos en contacto para consultar sobre el desempeño y seguimiento de los estudiantes de la FICCT en su empresa.`
                                        )
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-theme-card border border-theme-border text-[11px] font-semibold text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                >
                                    🎓 Seguimiento de Pasantes
                                </button>
                            </div>
                        </div>
                    ) : (
                        mensajes.map((msg) => {
                            const isMine = msg.remitente_id === currentUser?.id;
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                >
                                    <div
                                        className={`max-w-lg p-4 rounded-2xl text-xs space-y-2 shadow-sm ${
                                            isMine
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-theme-card text-theme-text border border-theme-border rounded-tl-none'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-4 text-[10px] opacity-80 font-bold">
                                            <span>{msg.remitente?.name || 'Usuario'}</span>
                                            <span>
                                                {new Date(msg.created_at).toLocaleTimeString([], {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>

                                        <p className="leading-relaxed whitespace-pre-line font-medium text-xs">
                                            {msg.mensaje}
                                        </p>

                                        {/* TARJETA DE GOOGLE MEET */}
                                        {msg.meet_url && (
                                            <div
                                                className={`pt-3 mt-2 border-t space-y-2 ${
                                                    isMine ? 'border-white/20' : 'border-theme-border'
                                                }`}
                                            >
                                                <a
                                                    href={msg.meet_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-bold text-xs shadow-xs transition-all ${
                                                        isMine
                                                            ? 'bg-white hover:bg-slate-100 text-emerald-700'
                                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                    }`}
                                                >
                                                    <VideoCameraIcon className="w-4 h-4" />
                                                    <span>Unirse a Google Meet</span>
                                                </a>

                                                <a
                                                    href={buildGoogleCalendarUrl(msg.meet_url)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-[10px] font-semibold transition-all ${
                                                        isMine
                                                            ? 'bg-blue-700/60 hover:bg-blue-700 text-white'
                                                            : 'bg-theme-bg hover:bg-black/5 text-theme-text/80'
                                                    }`}
                                                >
                                                    <CalendarDaysIcon className="w-3.5 h-3.5" />
                                                    <span>Agendar en Google Calendar</span>
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* FORMULARIO DE ENVÍO DE MENSAJE */}
                <div className="bg-theme-card border border-theme-border rounded-b-3xl p-4 shadow-sm shrink-0">
                    <form onSubmit={enviarMensaje} className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder={`Escribe un mensaje institucional para ${displayName}...`}
                            value={data.mensaje}
                            onChange={(e) => setData('mensaje', e.target.value)}
                            disabled={processing}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="submit"
                            disabled={!data.mensaje.trim() || processing}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-sm disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                            <span>Enviar</span>
                            <span>→</span>
                        </button>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
