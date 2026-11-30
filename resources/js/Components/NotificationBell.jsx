import React, { useState, useRef, useEffect } from 'react';
import { Link, router, usePage, usePoll } from '@inertiajs/react';

const refreshOptions = { only: ['notificaciones'], headers: { 'X-Ficct-Refresh': '1' } };

export default function NotificationBell() {
    const { notificaciones = [], auth } = usePage().props;
    const userId = auth?.user?.id;

    if (userId == null) {
        return null;
    }

    return <NotificationMenu key={userId} userId={userId} notifications={notificaciones} isEmpresa={auth.user.rol_id === 4} />;
}

function NotificationMenu({ userId, notifications, isEmpresa }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const storageKey = `ficct-notifications-read:${userId}`;
    const [readIds, setReadIds] = useState(() => loadReadIds(storageKey));
    const items = Array.isArray(notifications) ? notifications : [];
    const count = items.filter((item) => !readIds.has(item.id)).length;
    usePoll(15000, refreshOptions, { autoStart: isEmpresa });

    function toggleMenu() {
        if (!isOpen) {
            router.reload(refreshOptions);
        }
        setIsOpen(!isOpen);
    }

    function openNotification(id) {
        const next = new Set([...loadReadIds(storageKey), ...readIds, id]);
        setReadIds(next);
        try {
            window.localStorage.setItem(storageKey, JSON.stringify([...next]));
        } catch {
            // Mantener la lectura en memoria si el navegador bloquea el almacenamiento.
        }
        setIsOpen(false);
    }

    // Cerrar al hacer clic fuera del componente
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        function syncReadIds(event) {
            if (event.key === storageKey) {
                setReadIds(loadReadIds(storageKey));
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('storage', syncReadIds);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('storage', syncReadIds);
        };
    }, [storageKey]);

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Botón de la Campanita */}
            <button
                type="button"
                aria-expanded={isOpen}
                aria-label={`Notificaciones sin leer: ${count}`}
                onClick={toggleMenu}
                className={`relative p-2 rounded-full border transition-all duration-200 cursor-pointer flex items-center justify-center focus:outline-none ${
                    isOpen
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-theme-card/90 text-theme-text border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                }`}
                title="Ver notificaciones y recordatorios"
            >
                {/* SVG de Campanita */}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                </svg>

                {/* Badge rojo de conteo */}
                {count > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full text-[10px] font-black bg-red-500 text-white animate-pulse shadow-sm">
                        {count}
                    </span>
                )}
            </button>

            {/* Menú Desplegable Flotante */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-theme-card border border-theme-border shadow-2xl z-50 overflow-hidden animate-scale-up">
                    {/* Cabecera del Dropdown */}
                    <div className="p-4 border-b border-theme-border/60 flex items-center justify-between bg-black/[0.02] dark:bg-white/[0.02]">
                        <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-theme-text uppercase tracking-wider">
                                Notificaciones
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                {count} {count === 1 ? 'nueva' : 'nuevas'}
                            </span>
                        </div>
                        <span className="text-[10px] text-theme-text/50 font-medium">FICCT UAGRM</span>
                    </div>

                    {/* Lista de Notificaciones */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-theme-border/50">
                        {items.length > 0 ? (
                            items.map((n) => (
                                <Link
                                    key={n.id}
                                    href={n.ruta || '#'}
                                    onClick={() => openNotification(n.id)}
                                    data-read={readIds.has(n.id)}
                                    className="group flex items-start gap-3 p-3.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5 data-[read=true]:bg-slate-200 dark:data-[read=true]:bg-black/30"
                                >
                                    <span className="text-xl p-2 rounded-2xl bg-theme-bg border border-theme-border shrink-0 shadow-2xs group-hover:scale-110 transition-transform group-data-[read=true]:opacity-60">
                                        {n.icono || '🔔'}
                                    </span>
                                    <div className="space-y-1 flex-1">
                                        <div className="flex items-center justify-between gap-1">
                                            <h5 className="text-xs font-black text-theme-text group-hover:text-blue-600 transition-colors group-data-[read=true]:text-theme-text/70">
                                                {n.titulo}
                                            </h5>
                                            {readIds.has(n.id) ? (
                                                <span className="shrink-0 rounded-md bg-slate-300 px-1.5 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-slate-700 dark:text-slate-100">Leída</span>
                                            ) : n.urgente && (
                                                <span className="px-1.5 py-0.2 rounded-md text-[9px] font-black uppercase tracking-wider bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 shrink-0">
                                                    Urgente
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-theme-text/75 line-clamp-2 leading-relaxed group-data-[read=true]:text-theme-text/60">
                                            {n.mensaje}
                                        </p>
                                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block pt-0.5 group-data-[read=true]:text-theme-text/70 dark:group-data-[read=true]:text-theme-text/70">
                                            Ver detalle e ir a la sección →
                                        </span>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="text-center py-8 px-4 space-y-1">
                                <span className="text-2xl block">✨</span>
                                <p className="text-xs font-bold text-theme-text">No tienes notificaciones pendientes</p>
                                <p className="text-[11px] text-theme-text/50">
                                    Los recordatorios sobre pasantías y empresas aparecerán aquí.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function loadReadIds(storageKey) {
    try {
        const ids = JSON.parse(window.localStorage.getItem(storageKey));
        return new Set(Array.isArray(ids) ? ids : []);
    } catch {
        return new Set();
    }
}
