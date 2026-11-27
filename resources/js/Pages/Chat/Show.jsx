import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { VideoCameraIcon, CalendarDaysIcon } from '@/Components/Icons';

export default function Show({ postulacion, mensajes = [], isReadOnly = false }) {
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

        post(route('chat.store', postulacion.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('mensaje');
                scrollToBottom();
            },
        });
    };

    const generarMeet = () => {
        if (processingMeet) return;
        postMeet(route('chat.meet', postulacion.id), {
            preserveScroll: true,
            onSuccess: () => {
                scrollToBottom();
            },
        });
    };

    const buildGoogleCalendarUrl = (meetUrl) => {
        const title = encodeURIComponent(`Entrevista Laboral: ${postulacion.oferta?.titulo || 'Vacante'}`);
        const details = encodeURIComponent(
            `Entrevista para la posición de ${postulacion.oferta?.titulo || 'Vacante'} en ${postulacion.oferta?.empresa?.nombre_comercial || 'Empresa'}.\n\nEnlace de Meet: ${meetUrl}`
        );
        const location = encodeURIComponent(meetUrl || 'Google Meet Virtual');
        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    };

    const otherPartyName = currentUser?.id === postulacion?.estudiante?.user_id
        ? (postulacion?.oferta?.empresa?.nombre_comercial || 'Empresa')
        : (postulacion?.estudiante?.user?.name || 'Postulante');

    return (
        <DashboardLayout
            title={`Chat: ${postulacion?.oferta?.titulo || 'Entrevista'}`}
            subtitle="Conversación directa y coordinación de entrevistas"
        >
            <Head title={`Chat - ${postulacion?.oferta?.titulo || 'Entrevista'}`} />

            <div className="max-w-4xl mx-auto flex flex-col h-[82vh]">
                {/* CABECERA DEL CHAT */}
                <div className="bg-theme-card border border-theme-border rounded-t-3xl p-4 flex items-center justify-between shadow-sm shrink-0">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('chat.index')}
                            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-theme-text transition-colors"
                        >
                            ←
                        </Link>
                        <div>
                            <h2 className="text-sm font-extrabold text-theme-text">
                                {postulacion?.oferta?.titulo}
                            </h2>
                            <span className="text-xs text-theme-text/60 font-semibold">
                                {otherPartyName}
                            </span>
                        </div>
                    </div>

                    {/* Botón Generador de Google Meet (Solo para Empresa, Oculto para el Estudiante) */}
                    {isReadOnly ? (
                        <span className="px-3 py-1 rounded-full text-[10px] font-black bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-300 dark:border-purple-800 flex items-center gap-1">
                            <span>🛡️ Modo Supervisión</span>
                        </span>
                    ) : currentUser?.rol_nombre !== 'ESTUDIANTE' && currentUser?.rol_id !== 3 && currentUser?.id !== postulacion?.estudiante?.user_id ? (
                        <button
                            onClick={generarMeet}
                            disabled={processingMeet}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                            title="Crear enlace de reunión en Google Meet"
                        >
                            <VideoCameraIcon className="w-4 h-4 text-blue-100" />
                            <span className="hidden sm:inline">Generar Google Meet</span>
                        </button>
                    ) : null}
                </div>

                {/* CUERPO DE MENSAJES (SCROLLABLE) */}
                <div className="flex-1 bg-theme-bg/50 border-x border-theme-border p-4 overflow-y-auto space-y-4">
                    {mensajes.map((msg) => {
                        const isMine = msg.remitente_id === currentUser?.id;
                        return (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-md p-3.5 rounded-2xl text-xs space-y-2 shadow-sm ${
                                        isMine
                                            ? 'bg-blue-600 text-white rounded-tr-none'
                                            : 'bg-theme-card text-theme-text border border-theme-border rounded-tl-none'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-4 text-[10px] opacity-75 font-semibold">
                                        <span>{msg.remitente?.name || 'Usuario'}</span>
                                        <span>
                                            {new Date(msg.created_at).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>

                                    <p className="leading-relaxed whitespace-pre-line font-medium">
                                        {msg.mensaje}
                                    </p>

                                    {/* PÍLDORA DE GOOGLE MEET & CALENDAR SYNC */}
                                    {msg.meet_url && (
                                        <div className={`pt-2.5 mt-2 border-t space-y-2 ${isMine ? 'border-white/20' : 'border-theme-border'}`}>
                                            <a
                                                href={msg.meet_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-semibold text-xs shadow-xs transition-all ${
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
                                                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-semibold text-xs transition-all border ${
                                                    isMine
                                                        ? 'bg-blue-700 hover:bg-blue-800 text-white border-blue-400/40'
                                                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                                                }`}
                                            >
                                                <CalendarDaysIcon className={`w-4 h-4 ${isMine ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`} />
                                                <span>Agendar en Google Calendar</span>
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {mensajes.length === 0 && (
                        <div className="text-center py-12 text-theme-text/50 text-xs">
                            Inicia la conversación enviando un mensaje al reclutador o estudiante.
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* FOOTER INPUT DE MENSAJE (O NOTA DE SOLO LECTURA EN MODO SUPERVISIÓN) */}
                <div className="bg-theme-card border border-theme-border rounded-b-3xl p-3 shadow-sm shrink-0">
                    {!isReadOnly ? (
                        <form onSubmit={enviarMensaje} className="flex gap-2">
                            <input
                                type="text"
                                value={data.mensaje}
                                onChange={(e) => setData('mensaje', e.target.value)}
                                placeholder="Escribe tu mensaje aquí..."
                                className="flex-1 text-xs rounded-xl bg-theme-bg border border-theme-border text-theme-text px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={processing || !data.mensaje.trim()}
                                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md disabled:opacity-40"
                            >
                                Enviar
                            </button>
                        </form>
                    ) : (
                        <div className="p-3 text-center text-xs font-semibold text-theme-text/80 bg-blue-50/60 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-900 flex items-center justify-center gap-2">
                            <span className="text-blue-600 dark:text-blue-400 font-black">🛡️ Supervisión Institucional:</span>
                            <span>Esta conversación está en modo de solo lectura para fines de auditoría y convalidación académica de la FICCT.</span>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
