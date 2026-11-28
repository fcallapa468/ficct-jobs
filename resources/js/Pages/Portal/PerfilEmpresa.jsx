import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    BuildingOfficeIcon,
    MapPinIcon,
    BriefcaseIcon,
    CheckCircleIcon,
    ArrowRightIcon,
    CalendarDaysIcon,
} from '../../Components/Icons';
import Swal from 'sweetalert2';

export default function PerfilEmpresa({ empresa, siguiendo = false }) {
    const { auth } = usePage().props;
    const [isFollowing, setIsFollowing] = useState(siguiendo);
    const ofertas = empresa?.ofertas || [];

    const handleFollow = () => {
        if (!auth?.user) {
            router.visit(route('login'));
            return;
        }

        router.post(route('empresas.seguir', empresa.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsFollowing(!isFollowing);
                Swal.fire({
                    title: !isFollowing ? '¡Empresa seguida!' : 'Has dejado de seguir',
                    text: !isFollowing ? `Ahora sigues a ${empresa.nombre_comercial}.` : 'Ya no recibirás alertas de esta empresa.',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                });
            },
        });
    };

    return (
        <AppLayout>
            <Head title={`${empresa.nombre_comercial} - Perfil Empresarial - FICCTJobs`} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs text-theme-text/60">
                    <Link href={route('home')} className="hover:underline">Inicio</Link>
                    <span>/</span>
                    <span className="text-theme-text font-bold">Empresas Aliadas</span>
                    <span>/</span>
                    <span className="truncate max-w-xs">{empresa.nombre_comercial}</span>
                </div>

                {/* TARJETA CABECERA DE LA EMPRESA */}
                <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm">
                    <div className="h-32 sm:h-44 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 relative p-6 flex items-end justify-between">
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-[11px] font-bold border border-white/20">
                                Convenio Activo FICCT
                            </span>
                        </div>
                    </div>

                    <div className="px-6 sm:px-8 pb-7">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                <div className="-mt-16 sm:-mt-20 shrink-0">
                                    <img
                                        src={empresa.logo_url && !empresa.logo_url.includes('name=Empresa') ? empresa.logo_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(empresa.nombre_comercial)}&background=0284c7&color=fff&bold=true`}
                                        alt={empresa.nombre_comercial}
                                        className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-theme-card shadow-xl bg-theme-card"
                                    />
                                </div>

                                <div className="pt-2 sm:pt-0 pb-1">
                                    <h1 className="text-xl sm:text-3xl font-black text-theme-text flex items-center gap-2">
                                        <span>{empresa.nombre_comercial}</span>
                                        {empresa.verificada && (
                                            <CheckCircleIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" title="Empresa Verificada Institucionalmente" />
                                        )}
                                    </h1>
                                    <p className="text-xs sm:text-sm font-semibold text-theme-text/80 mt-0.5">
                                        {empresa.razon_social} • {empresa.sector_industrial || 'Tecnología e Información'}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-theme-text/70">
                                        <span className="flex items-center gap-1">
                                            <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                                            {empresa.direccion || 'Santa Cruz, Bolivia'}
                                        </span>
                                        <span>•</span>
                                        <span className="font-bold text-blue-600 dark:text-blue-400">
                                            {ofertas.length} {ofertas.length === 1 ? 'vacante activa' : 'vacantes activas'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Acciones */}
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleFollow}
                                    className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-xs cursor-pointer ${
                                        isFollowing
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                                    }`}
                                >
                                    <span>{isFollowing ? '✓ Siguiendo' : '+ Seguir Empresa'}</span>
                                </button>

                                {empresa.sitio_web && (
                                    <a
                                        href={empresa.sitio_web.startsWith('http') ? empresa.sitio_web : `https://${empresa.sitio_web}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2.5 rounded-xl border border-theme-border hover:bg-black/5 dark:hover:bg-white/5 font-bold text-xs text-theme-text transition-colors shadow-xs"
                                    >
                                        <span>Sitio Web ↗</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Descripción de la Empresa */}
                        {empresa.descripcion && (
                            <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed max-w-3xl border-t border-theme-border/60 pt-4">
                                {empresa.descripcion}
                            </p>
                        )}
                    </div>
                </div>

                {/* VACANTES ACTIVAS DE ESTA EMPRESA */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-black text-theme-text">
                                Convocatorias Abiertas en {empresa.nombre_comercial}
                            </h2>
                            <p className="text-xs text-theme-text/60 mt-0.5">
                                Oportunidades laborales y pasantías oficiales para alumnos y titulados de la FICCT
                            </p>
                        </div>
                    </div>

                    {ofertas.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {ofertas.map((o) => (
                                <Link
                                    key={o.id}
                                    href={route('ofertas.show', o.id)}
                                    className="p-5 rounded-2xl bg-theme-card border border-theme-border hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between group"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-2.5">
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                                                {o.modalidad}
                                            </span>
                                            <span className="text-[11px] font-semibold text-theme-text/80">
                                                {o.area?.nombre || 'Tecnología'}
                                            </span>
                                        </div>

                                        <h3 className="font-extrabold text-sm text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2 leading-snug">
                                            {o.titulo}
                                        </h3>

                                        <p className="text-xs text-theme-text/80 line-clamp-2 leading-relaxed mb-4">
                                            {o.descripcion}
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-theme-border/60 flex items-center justify-between">
                                        <span className="text-xs font-black text-theme-text">
                                            {o.salario > 0 ? `Bs. ${Number(o.salario).toLocaleString()}` : 'A convenir'}
                                        </span>
                                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                            <span>Ver detalle</span>
                                            <ArrowRightIcon className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="p-12 text-center rounded-3xl bg-theme-card border border-theme-border">
                            <BriefcaseIcon className="w-10 h-10 mx-auto text-theme-text/30 mb-3" />
                            <h3 className="font-bold text-sm text-theme-text">No hay convocatorias abiertas en este momento</h3>
                            <p className="text-xs text-theme-text/60 mt-1 max-w-sm mx-auto">
                                Sigue a {empresa.nombre_comercial} para recibir alertas de nuevas vacantes laborales.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
