import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';
import {
    AcademicBuildingIcon,
    ChatBubbleIcon,
    ChartBarIcon,
    ShieldCheckIcon,
    BriefcaseIcon,
    DocumentTextIcon,
    BuildingOfficeIcon,
    AcademicCapIcon,
    CheckBadgeIcon,
    CalendarDaysIcon,
    MagnifyingGlassIcon,
    UsersIcon,
    ChartBarSquareIcon,
    ArrowTrendingUpIcon,
    QueueListIcon,
    LockClosedIcon,
    CheckIcon,
    XMarkIcon,
    ClockIcon,
    PrinterIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    BuildingLibraryIcon,
    QrCodeIcon,
    CreditCardIcon,
} from '../../Components/Icons';
import { Chart, registerables } from 'chart.js';
import Swal from 'sweetalert2';

Chart.register(...registerables);

export default function Admin({
    metricas = {},
    bitacoras = [],
    visitasPaginas = [],
    graficoAreas = [],
    graficoPostulaciones = [],
    ofertasRecientes = [],
    pasantias = [],
    metricasPasantias = {},
    empresasFinanzas = [],
    metricasFinancieras = {},
    pagosRecientes = [],
    initialTab = 'resumen',
}) {
    const [activeTab, setActiveTab] = useState(initialTab);
    const [searchBitacora, setSearchBitacora] = useState('');
    const [filterAction, setFilterAction] = useState('TODOS');
    const [searchPasantia, setSearchPasantia] = useState('');
    const [selectedFichaPasantia, setSelectedFichaPasantia] = useState(null);

    // Módulo de Finanzas & Moderación State
    const [searchEmpresa, setSearchEmpresa] = useState('');
    const [selectedOfertaModerar, setSelectedOfertaModerar] = useState(null);
    const [moderarOfertaForm, setModerarOfertaForm] = useState({
        estado: 'PUBLICADA',
        motivo: '',
        accion: 'APROBAR',
    });
    const [savingModerarOferta, setSavingModerarOferta] = useState(false);

    const [selectedEmpresaModerar, setSelectedEmpresaModerar] = useState(null);
    const [moderarEmpresaForm, setModerarEmpresaForm] = useState({
        accion: 'APROBAR',
        motivo: '',
    });
    const [savingModerarEmpresa, setSavingModerarEmpresa] = useState(false);

    const filteredEmpresas = useMemo(() => {
        if (!empresasFinanzas) return [];
        if (!searchEmpresa.trim()) return empresasFinanzas;
        const q = searchEmpresa.toLowerCase();
        return empresasFinanzas.filter((e) => {
            const nom = e.nombre_comercial?.toLowerCase() || '';
            const raz = e.razon_social?.toLowerCase() || '';
            const nit = e.nit?.toLowerCase() || '';
            const sec = e.sector_industrial?.toLowerCase() || '';
            return nom.includes(q) || raz.includes(q) || nit.includes(q) || sec.includes(q);
        });
    }, [empresasFinanzas, searchEmpresa]);

    const openModerarOferta = (oferta) => {
        setSelectedOfertaModerar(oferta);
        setModerarOfertaForm({
            estado: oferta.estado || 'PUBLICADA',
            motivo: '',
            accion: oferta.estado === 'PUBLICADA' ? 'APROBAR' : 'SUSPENDER',
        });
    };

    const submitModerarOferta = (e) => {
        e.preventDefault();
        if (!selectedOfertaModerar) return;
        setSavingModerarOferta(true);
        router.post(
            route('dashboard.ofertas.moderar', selectedOfertaModerar.id),
            {
                estado: moderarOfertaForm.estado,
                motivo: moderarOfertaForm.motivo,
                accion: moderarOfertaForm.accion,
            },
            {
                onSuccess: () => {
                    setSelectedOfertaModerar(null);
                    setSavingModerarOferta(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Dictamen de Moderación Guardado',
                        text: 'El estado de la vacante ha sido actualizado exitosamente.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: (err) => {
                    setSavingModerarOferta(false);
                    const msg = Object.values(err)[0] || 'Error al moderar la vacante.';
                    Swal.fire({
                        icon: 'error',
                        title: 'Error de Moderación',
                        text: msg,
                        confirmButtonColor: '#dc2626',
                    });
                },
            }
        );
    };

    const toggleVerificarEmpresa = (empresa) => {
        const accionTxt = empresa.verificada ? 'desmarcar la verificación de' : 'acreditar y verificar oficialmente a';
        Swal.fire({
            title: `¿Confirmar Acreditación?`,
            text: `¿Estás seguro de que deseas ${accionTxt} "${empresa.nombre_comercial}"?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#2563eb',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('dashboard.empresas.verificar', empresa.id), {}, {
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'Estado Actualizado',
                            text: `Acreditación de ${empresa.nombre_comercial} modificada con éxito.`,
                            confirmButtonColor: '#2563eb',
                        });
                    },
                });
            }
        });
    };

    const openModerarEmpresa = (empresa) => {
        setSelectedEmpresaModerar(empresa);
        setModerarEmpresaForm({
            accion: empresa.verificada ? 'APROBAR' : 'SUSPENDER',
            motivo: '',
        });
    };

    const submitModerarEmpresa = (e) => {
        e.preventDefault();
        if (!selectedEmpresaModerar) return;
        if (!moderarEmpresaForm.motivo || moderarEmpresaForm.motivo.trim().length < 5) {
            Swal.fire({
                icon: 'warning',
                title: 'Motivo Requerido',
                text: 'Por favor ingresa un dictamen o motivo de al menos 5 caracteres.',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        setSavingModerarEmpresa(true);
        router.post(
            route('dashboard.empresas.moderar', selectedEmpresaModerar.id),
            {
                accion: moderarEmpresaForm.accion,
                motivo: moderarEmpresaForm.motivo,
            },
            {
                onSuccess: () => {
                    setSelectedEmpresaModerar(null);
                    setSavingModerarEmpresa(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Moderación de Empresa Registrada',
                        text: 'El dictamen ha sido registrado en la bitácora institucional.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: (err) => {
                    setSavingModerarEmpresa(false);
                    const msg = Object.values(err)[0] || 'Error al moderar empresa.';
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: msg,
                        confirmButtonColor: '#dc2626',
                    });
                },
            }
        );
    };

    const filteredPasantias = useMemo(() => {
        if (!pasantias) return [];
        if (!searchPasantia.trim()) return pasantias;
        const q = searchPasantia.toLowerCase();
        return pasantias.filter((p) => {
            const estName = p.estudiante?.user?.name?.toLowerCase() || '';
            const ru = p.estudiante?.ru?.toLowerCase() || '';
            const empName = p.oferta?.empresa?.nombre_comercial?.toLowerCase() || '';
            const puesto = p.oferta?.titulo?.toLowerCase() || '';
            return estName.includes(q) || ru.includes(q) || empName.includes(q) || puesto.includes(q);
        });
    }, [pasantias, searchPasantia]);

    const barChartRef = useRef(null);
    const doughnutChartRef = useRef(null);
    const barInstance = useRef(null);
    const doughnutInstance = useRef(null);

    // Sincronizar parámetro tab de URL
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const t = urlParams.get('tab');
        if (t) setActiveTab(t);
    }, []);

    const setTab = (tab) => {
        setActiveTab(tab);
        const url = new URL(window.location);
        url.searchParams.set('tab', tab);
        window.history.replaceState({}, '', url);
    };

    // Renderizar Gráficos Chart.js
    useEffect(() => {
        if (activeTab === 'resumen' || activeTab === 'todos') {
            // 1. Gráfico de Barras: Ofertas por Área
            if (barChartRef.current) {
                if (barInstance.current) barInstance.current.destroy();
                barInstance.current = new Chart(barChartRef.current, {
                    type: 'bar',
                    data: {
                        labels: graficoAreas.map((g) => g.area),
                        datasets: [
                            {
                                label: 'Vacantes Publicadas',
                                backgroundColor: '#3b82f6',
                                borderRadius: 8,
                                data: graficoAreas.map((g) => g.count),
                            },
                        ],
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                    },
                });
            }

            // 2. Gráfico Dona: Postulaciones por Estado
            if (doughnutChartRef.current) {
                if (doughnutInstance.current) doughnutInstance.current.destroy();
                doughnutInstance.current = new Chart(doughnutChartRef.current, {
                    type: 'doughnut',
                    data: {
                        labels: graficoPostulaciones.map((g) => g.estado),
                        datasets: [
                            {
                                backgroundColor: ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'],
                                data: graficoPostulaciones.map((g) => parseInt(g.total)),
                            },
                        ],
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                    },
                });
            }
        }

        return () => {
            if (barInstance.current) barInstance.current.destroy();
            if (doughnutInstance.current) doughnutInstance.current.destroy();
        };
    }, [activeTab, graficoAreas, graficoPostulaciones]);

    // Filtrar Bitácora reactivamente
    const filteredBitacoras = useMemo(() => {
        let list = bitacoras || [];
        if (filterAction === 'EXITOSO') {
            list = list.filter((b) => b.accion && !b.accion.includes('FALLIDO'));
        } else if (filterAction === 'FALLIDO') {
            list = list.filter((b) => b.accion && b.accion.includes('FALLIDO'));
        }

        if (!searchBitacora.trim()) return list;
        const q = searchBitacora.toLowerCase().trim();
        return list.filter(
            (b) =>
                (b.user?.name && b.user.name.toLowerCase().includes(q)) ||
                (b.ip && b.ip.toLowerCase().includes(q)) ||
                (b.accion && b.accion.toLowerCase().includes(q)) ||
                (b.navegador && b.navegador.toLowerCase().includes(q))
        );
    }, [bitacoras, filterAction, searchBitacora]);

    const totalVisitasGlobal = useMemo(() => {
        return visitasPaginas?.reduce((acc, curr) => acc + (parseInt(curr.visitas) || 0), 0) || 0;
    }, [visitasPaginas]);

    return (
        <DashboardLayout title="Panel de Dirección" subtitle="Supervisión Integral de Empleabilidad, Seguridad y Métricas">
            <Head title="Panel de Dirección - Bolsa de Trabajos" />

            <div className="space-y-6 max-w-7xl mx-auto">
                {/* ENCABEZADO Y SELECTOR DE PESTAÑAS */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <AcademicBuildingIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                <h1 className="text-2xl font-black text-theme-text tracking-tight">Centro de Dirección y Control</h1>
                            </div>
                            <p className="text-xs text-theme-text/60 mt-0.5">
                                Gestión de usuarios, demanda laboral por áreas, auditoría en tiempo real y flujo de tráfico web.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link
                                href={route('home')}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2"
                            >
                                <BriefcaseIcon className="w-4 h-4 text-theme-text/70" />
                                <span>Ver Portal Público</span>
                            </Link>
                            <Link
                                href={route('chat.index')}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                            >
                                <ChatBubbleIcon className="w-4 h-4 text-white" />
                                <span>Sala Entrevistas</span>
                            </Link>
                        </div>
                    </div>

                    {/* SELECTOR DE PESTAÑAS (TABS) */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-theme-border/60">
                        <button
                            type="button"
                            onClick={() => setTab('resumen')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'resumen'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <ChartBarIcon className="w-4 h-4" />
                            <span>Resumen & Gráficos</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('bitacora')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'bitacora'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <ShieldCheckIcon className="w-4 h-4" />
                            <span>Bitácora & Seguridad</span>
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400 font-mono">
                                {bitacoras?.length || 0}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('visitas')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'visitas'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <ArrowTrendingUpIcon className="w-4 h-4" />
                            <span>Métricas de Tráfico</span>
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-500/20 text-blue-400 font-mono">
                                {totalVisitasGlobal}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('ofertas')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'ofertas'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <BriefcaseIcon className="w-4 h-4" />
                            <span>Vacantes</span>
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-400 font-mono">
                                {ofertasRecientes?.length || 0}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('pasantias')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'pasantias'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <AcademicCapIcon className="w-4 h-4" />
                            <span>Pasantías & Desempeño</span>
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-500/20 text-purple-400 font-mono font-bold">
                                {pasantias?.length || 0}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('finanzas')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                                activeTab === 'finanzas'
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                    : 'text-theme-text/70 bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                        >
                            <BuildingOfficeIcon className="w-4 h-4" />
                            <span>Empresas & Finanzas</span>
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                                {metricasFinancieras?.total_empresas || empresasFinanzas?.length || 0}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTab('todos')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ml-auto cursor-pointer ${
                                activeTab === 'todos'
                                    ? 'bg-indigo-600 text-white shadow-md'
                                    : 'text-theme-text/50 hover:text-theme-text bg-theme-bg border border-theme-border'
                            }`}
                            title="Ver todas las secciones a la vez"
                        >
                            <QueueListIcon className="w-4 h-4" />
                            <span>Vista Completa</span>
                        </button>
                    </div>
                </div>

                {/* ==================================================== */}
                {/* SECCIÓN 1: RESUMEN EJECUTIVO & GRÁFICOS (TAB: resumen) */}
                {/* ==================================================== */}
                {(activeTab === 'resumen' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* TARJETAS DE KPIS */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-sm group hover:border-blue-500/50 transition-all">
                                <div className="flex items-center justify-between text-theme-text/60">
                                    <span className="text-xs font-black uppercase tracking-wider">Usuarios Totales</span>
                                    <UsersIcon className="w-5 h-5 text-blue-500" />
                                </div>
                                <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-2">{metricas?.total_usuarios || 0}</p>
                                <span className="text-[11px] text-theme-text/50 block mt-1">Directores, empresas y postulantes</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-sm group hover:border-indigo-500/50 transition-all">
                                <div className="flex items-center justify-between text-theme-text/60">
                                    <span className="text-xs font-black uppercase tracking-wider">Vacantes Registradas</span>
                                    <BriefcaseIcon className="w-5 h-5 text-indigo-500" />
                                </div>
                                <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-2">{metricas?.total_ofertas || 0}</p>
                                <span className="text-[11px] text-theme-text/50 block mt-1">Ofertas publicadas activas</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-sm group hover:border-amber-500/50 transition-all">
                                <div className="flex items-center justify-between text-theme-text/60">
                                    <span className="text-xs font-black uppercase tracking-wider">Postulaciones</span>
                                    <DocumentTextIcon className="w-5 h-5 text-amber-500" />
                                </div>
                                <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-2">{metricas?.total_postulaciones || 0}</p>
                                <span className="text-[11px] text-theme-text/50 block mt-1">Candidaturas enviadas</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-sm group hover:border-emerald-500/50 transition-all">
                                <div className="flex items-center justify-between text-theme-text/60">
                                    <span className="text-xs font-black uppercase tracking-wider">Empresas Aliadas</span>
                                    <BuildingOfficeIcon className="w-5 h-5 text-emerald-500" />
                                </div>
                                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">{metricas?.total_empresas || 0}</p>
                                <span className="text-[11px] text-theme-text/50 block mt-1">Entidades empleadoras</span>
                            </div>
                        </div>

                        {/* GRÁFICOS ANALÍTICOS (CHART.JS) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="p-6 rounded-3xl bg-theme-card border border-theme-border shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-extrabold text-theme-text">Demanda Laboral por Área</h3>
                                        <p className="text-xs text-theme-text/60">Distribución de vacantes según especialidad técnica</p>
                                    </div>
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40">
                                        Especialidades
                                    </span>
                                </div>
                                <div className="h-64 relative">
                                    <canvas ref={barChartRef} />
                                </div>
                            </div>

                            <div className="p-6 rounded-3xl bg-theme-card border border-theme-border shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-extrabold text-theme-text">Embudo de Postulaciones</h3>
                                        <p className="text-xs text-theme-text/60">Etapas del proceso de selección de candidatos</p>
                                    </div>
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40">
                                        Estados
                                    </span>
                                </div>
                                <div className="h-64 relative">
                                    <canvas ref={doughnutChartRef} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}{/* ==================================================== */}
                {/* SECCIÓN 2: AUDITORÍA Y BITÁCORA (TAB: bitacora) */}
                {/* ==================================================== */}
                {(activeTab === 'bitacora' || activeTab === 'todos') && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                        <ShieldCheckIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-black text-theme-text">Matriz de Acceso y Bitácora de Seguridad</h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-0.5">
                                    Supervisión de ingresos, IPs, navegadores y detección de accesos en tiempo real.
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFilterAction('TODOS')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                        filterAction === 'TODOS'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-theme-bg text-theme-text border border-theme-border'
                                    }`}
                                >
                                    Todos ({bitacoras?.length || 0})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFilterAction('EXITOSO')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                        filterAction === 'EXITOSO'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-theme-bg text-theme-text border border-theme-border'
                                    }`}
                                >
                                    Exitosos
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFilterAction('FALLIDO')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                        filterAction === 'FALLIDO'
                                            ? 'bg-red-600 text-white'
                                            : 'bg-theme-bg text-theme-text border border-theme-border'
                                    }`}
                                >
                                    Fallidos
                                </button>
                            </div>
                        </div>

                        {/* Buscador reactivo de auditoría */}
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-theme-text/40">
                                <MagnifyingGlassIcon className="w-4 h-4" />
                            </span>
                            <input
                                type="text"
                                value={searchBitacora}
                                onChange={(e) => setSearchBitacora(e.target.value)}
                                placeholder="Filtrar por dirección IP, nombre de usuario, acción o navegador en tiempo real..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text placeholder-theme-text/40 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-xs transition-all"
                            />
                        </div>

                        {/* Tabla de auditoría */}
                        <div className="overflow-x-auto rounded-2xl border border-theme-border/60">
                            <table className="w-full text-left text-xs text-theme-text">
                                <thead className="border-b border-theme-border bg-theme-bg text-theme-text/60 uppercase text-[10px] font-black">
                                    <tr>
                                        <th className="py-3 px-3">Fecha / Hora</th>
                                        <th className="py-3 px-3">Usuario</th>
                                        <th className="py-3 px-3">Acción Registrada</th>
                                        <th className="py-3 px-3">Dirección IP</th>
                                        <th className="py-3 px-3">Navegador / Cliente</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-theme-border/60">
                                    {filteredBitacoras.map((b) => (
                                        <tr key={b.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                            <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap text-theme-text/80">
                                                {new Date(b.fecha_hora).toLocaleString()}
                                            </td>
                                            <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-blue-600/10 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
                                                        {(b.user?.name || 'A')[0]}
                                                    </div>
                                                    <span>{b.user?.name || 'Anónimo / Visitante'}</span>
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-3 whitespace-nowrap">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1.5 ${
                                                        b.accion && b.accion.includes('FALLIDO')
                                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                                            : b.accion && b.accion.includes('EXITOSO')
                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                                    }`}
                                                >
                                                    {b.accion && b.accion.includes('FALLIDO') ? (
                                                        <ExclamationTriangleIcon className="w-3.5 h-3.5 shrink-0" />
                                                    ) : (
                                                        <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                                    )}
                                                    <span>{b.accion}</span>
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap">
                                                <span className="px-2 py-0.5 rounded-md bg-theme-bg border border-theme-border text-theme-text font-bold">
                                                    {b.ip}
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 text-theme-text/60 truncate max-w-xs" title={b.navegador}>
                                                {b.navegador}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredBitacoras.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="py-8 text-center text-theme-text/50">
                                                No se encontraron eventos de auditoría con el filtro aplicado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}{/* ==================================================== */}
                {/* SECCIÓN 3: TRÁFICO Y VISITAS (TAB: visitas) */}
                {/* ==================================================== */}
                {(activeTab === 'visitas' || activeTab === 'todos') && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                        <ArrowTrendingUpIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-black text-theme-text">Métricas de Tráfico y Visitas por Página</h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-0.5">
                                    Conteo persistente de tráfico acumulado en cada sección web del sistema.
                                </p>
                            </div>

                            <div className="px-4 py-2 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-600/20 text-xs font-bold">
                                Total General: <strong className="text-sm font-mono">{totalVisitasGlobal}</strong> visitas
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {visitasPaginas.map((vp) => (
                                <div
                                    key={vp.id}
                                    className="p-4 rounded-2xl bg-theme-bg border border-theme-border flex flex-col justify-between space-y-3 hover:border-blue-500/40 transition-colors"
                                >
                                    <div>
                                        <span className="text-xs font-black text-theme-text/70 truncate block" title={vp.pagina}>
                                            {vp.pagina}
                                        </span>
                                        <p className="text-2xl font-black text-theme-text mt-1">
                                            {vp.visitas}{' '}
                                            <span className="text-xs font-normal text-theme-text/50">visitas</span>
                                        </p>
                                    </div>

                                    {/* Barra de progreso relativo */}
                                    <div className="space-y-1">
                                        <div className="w-full bg-theme-border/60 rounded-full h-1.5 overflow-hidden">
                                            <div
                                                className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.round(((parseInt(vp.visitas) || 0) / (totalVisitasGlobal || 1)) * 100)
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="text-[10px] text-theme-text/50 block truncate">
                                            Último ingreso: {new Date(vp.ultima_visita).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}{/* ==================================================== */}
                {/* SECCIÓN 4: VACANTES RECIENTES (TAB: ofertas) */}
                {/* ==================================================== */}
                {(activeTab === 'ofertas' || activeTab === 'todos') && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                        <BriefcaseIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-black text-theme-text">Supervisión de Ofertas Laborales Publicadas</h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-0.5">
                                    Revisión de convocatorias de empresas y postulaciones activas.
                                </p>
                            </div>

                            <Link href={route('ofertas')} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
                                Ver todas en el catálogo →
                            </Link>
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-theme-border/60">
                            <table className="w-full text-left text-xs text-theme-text">
                                <thead className="border-b border-theme-border bg-theme-bg text-theme-text/60 uppercase text-[10px] font-black">
                                    <tr>
                                        <th className="py-3 px-3">Título de la Vacante</th>
                                        <th className="py-3 px-3">Empresa Empleadora</th>
                                        <th className="py-3 px-3">Área Técnica</th>
                                        <th className="py-3 px-3">Modalidad / Salario</th>
                                        <th className="py-3 px-3">Estado</th>
                                        <th className="py-3 px-3 text-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-theme-border/60">
                                    {ofertasRecientes.map((o) => (
                                        <tr key={o.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                            <td className="py-3 px-3 font-bold text-theme-text">{o.titulo}</td>
                                            <td className="py-3 px-3 text-theme-text/80">
                                                {o.empresa?.nombre_comercial || 'Empresa Aliada'}
                                            </td>
                                            <td className="py-3 px-3">
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-bg border border-theme-border">
                                                    {o.area?.nombre || 'General'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-3 text-theme-text/70">
                                                {o.modalidad || 'Presencial'} • {o.salario ? `Bs. ${o.salario}` : 'A convenir'}
                                            </td>
                                            <td className="py-3 px-3">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                        o.estado === 'PUBLICADA'
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                                            : o.estado === 'PENDIENTE_MODERACION'
                                                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                                            : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800'
                                                    }`}
                                                >
                                                    {o.estado}
                                                </span>
                                            </td>
                                            <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openModerarOferta(o)}
                                                    className="px-2.5 py-1 rounded-lg border border-blue-600/30 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                                    title="Moderar estado de la convocatoria laboral"
                                                >
                                                    <ShieldCheckIcon className="w-3.5 h-3.5" />
                                                    <span>Moderar</span>
                                                </button>
                                                <Link
                                                    href={route('ofertas.show', o.id)}
                                                    className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors text-[11px] font-bold"
                                                >
                                                    Inspeccionar
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}

                                    {(!ofertasRecientes || ofertasRecientes.length === 0) && (
                                        <tr>
                                            <td colSpan="6" className="py-8 text-center text-theme-text/50">
                                                No hay ofertas registradas recientemente.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}{/* ==================================================== */}
                {/* SECCIÓN 5: PASANTÍAS Y EVALUACIÓN DE DESEMPEÑO (TAB: pasantias) */}
                {/* ==================================================== */}
                {(activeTab === 'pasantias' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* HEADER DE LA SECCIÓN */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                                        <AcademicCapIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-theme-text">
                                            Evaluación de Desempeño y Convalidación de Pasantías
                                        </h3>
                                        <p className="text-xs text-theme-text/60">
                                            Supervisión directa para la Dirección de Carrera. Consulta notas (1-10) e informes oficiales sin necesidad de intermediación telefónica.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Buscador de Pasantías */}
                            <div className="relative w-full md:w-72">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-theme-text/40">
                                    <MagnifyingGlassIcon className="w-4 h-4" />
                                </span>
                                <input
                                    type="text"
                                    value={searchPasantia}
                                    onChange={(e) => setSearchPasantia(e.target.value)}
                                    placeholder="Buscar por estudiante, RU o empresa..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text placeholder-theme-text/40 focus:ring-1 focus:ring-purple-500 shadow-xs"
                                />
                            </div>
                        </div>

                        {/* KPIS DE PASANTÍAS */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-theme-text/60">Total Pasantías</span>
                                <p className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
                                    {metricasPasantias?.total_pasantias || pasantias.length}
                                </p>
                                <span className="text-[10px] text-theme-text/50">Convenios y colocaciones</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-theme-text/60">Evaluadas por Empresas</span>
                                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                    {metricasPasantias?.total_evaluadas || 0}
                                </p>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Con informe formal</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-theme-text/60">Nota Promedio Empresas</span>
                                <div className="flex items-baseline gap-1 mt-1">
                                    <p className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400">
                                        {metricasPasantias?.promedio_empresa || 0}
                                    </p>
                                    <span className="text-xs text-theme-text/60 font-bold">/ 10</span>
                                </div>
                                <span className="text-[10px] text-theme-text/50">Desempeño técnico general</span>
                            </div>

                            <div className="p-5 rounded-3xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-theme-text/60">Tasa de Recomendación</span>
                                <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
                                    {metricasPasantias?.tasa_recomendacion || 0}%
                                </p>
                                <span className="text-[10px] text-theme-text/50">Para contratación laboral</span>
                            </div>
                        </div>

                        {/* LISTADO DE PASANTÍAS CON DOBLE EVALUACIÓN */}
                        <div className="space-y-4">
                            {filteredPasantias.length > 0 ? (
                                filteredPasantias.map((pas) => {
                                    const evalEmp = pas.evaluacion_empresa;
                                    const evalEst = pas.evaluacion_estudiante;
                                    return (
                                        <div
                                            key={pas.id}
                                            className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm hover:border-purple-500/40 transition-all space-y-5"
                                        >
                                            {/* Header de la Pasantía */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-theme-border/60">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={pas.estudiante?.user?.foto_perfil || `https://ui-avatars.com/api/?name=${encodeURIComponent(pas.estudiante?.user?.name || 'Estudiante')}&background=0284c7&color=fff&bold=true`}
                                                        alt="Estudiante"
                                                        className="w-12 h-12 rounded-2xl object-cover border border-theme-border shrink-0 shadow-xs"
                                                    />
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="text-base font-black text-theme-text">
                                                                {pas.estudiante?.user?.name}
                                                            </h4>
                                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-900">
                                                                RU: {pas.estudiante?.ru || 'S/R'}
                                                            </span>
                                                        </div>
                                                        <span className="text-xs text-theme-text/60">
                                                            {pas.estudiante?.carrera || 'Ingeniería'} • Semestre {pas.estudiante?.semestre || 8}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <div className="text-left sm:text-right">
                                                        <span className="text-xs font-bold text-theme-text block">
                                                            {pas.oferta?.empresa?.nombre_comercial}
                                                        </span>
                                                        <span className="text-[11px] text-theme-text/60">
                                                            {pas.oferta?.titulo}
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedFichaPasantia(pas)}
                                                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                                    >
                                                        <DocumentTextIcon className="w-4 h-4 text-purple-100" />
                                                        <span>Ficha de Convalidación</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* CUERPO: DOBLE EVALUACIÓN LADO A LADO */}
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                                {/* BLOQUE A: EVALUACIÓN DE LA EMPRESA (CONFIDENCIAL DIRECTOR - EMPRESA) */}
                                                <div className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-center justify-between mb-3">
                                                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                <CheckBadgeIcon className="w-3.5 h-3.5" />
                                                                <span>Evaluación de la Empresa al Pasante (1 a 10)</span>
                                                            </span>
                                                            <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 inline-flex items-center gap-1">
                                                                <LockClosedIcon className="w-3 h-3 text-slate-500" />
                                                                <span>Solo Dirección & Empresa</span>
                                                            </span>
                                                        </div>

                                                        {evalEmp ? (
                                                            <div className="space-y-3">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-baseline gap-1.5">
                                                                        <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                                                                            {evalEmp.calificacion_general}
                                                                        </span>
                                                                        <span className="text-xs text-theme-text/60 font-bold">/ 10</span>
                                                                        <span className="text-xs font-bold text-emerald-600 ml-1">
                                                                            ({evalEmp.calificacion_general >= 9 ? 'Sobresaliente' : evalEmp.calificacion_general >= 7 ? 'Muy Bueno' : 'Aprobatorio'})
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 inline-flex items-center gap-1">
                                                                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                                                                        <span>{evalEmp.recomendaria ? 'Recomienda Contratación' : 'No Recomendado'}</span>
                                                                    </span>
                                                                </div>

                                                                {/* Criterios de Desempeño */}
                                                                {evalEmp.criterios && (
                                                                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Desempeño Técnico:</span>
                                                                            <strong className="text-theme-text font-black">{evalEmp.criterios.desempeno_tecnico || 9} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Puntualidad & Plazos:</span>
                                                                            <strong className="text-theme-text font-black">{evalEmp.criterios.puntualidad_responsabilidad || 10} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Proactividad:</span>
                                                                            <strong className="text-theme-text font-black">{evalEmp.criterios.proactividad || 8} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Trabajo en Equipo:</span>
                                                                            <strong className="text-theme-text font-black">{evalEmp.criterios.trabajo_en_equipo || 9} / 10</strong>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Comentarios del Tutor */}
                                                                <div className="pt-2 border-t border-theme-border/50">
                                                                    <p className="text-xs text-theme-text/80 italic leading-relaxed bg-theme-card/60 p-3 rounded-xl border border-theme-border/40">
                                                                        "{evalEmp.comentarios}"
                                                                    </p>
                                                                    <span className="text-[10px] text-theme-text/50 block mt-1.5 font-medium">
                                                                        Evaluado por: <strong>{evalEmp.evaluador_nombre}</strong> ({evalEmp.evaluador_cargo}) • {evalEmp.fecha_evaluacion}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="py-8 text-center text-xs text-theme-text/50">
                                                                <p className="font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5 justify-center">
                                                                    <ClockIcon className="w-4 h-4" />
                                                                    <span>Evaluación de la Empresa Pendiente</span>
                                                                </p>
                                                                <span className="text-[11px] text-theme-text/50 mt-1 block">
                                                                    La empresa aún no ha emitido el informe final de desempeño para este pasante.
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* BLOQUE B: EVALUACIÓN DEL ESTUDIANTE A LA EMPRESA (FEEDBACK CONFIDENCIAL) */}
                                                <div className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-center justify-between mb-3">
                                                            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                                                                <AcademicCapIcon className="w-3.5 h-3.5" />
                                                                <span>Feedback del Pasante a la Empresa (1 a 10)</span>
                                                            </span>
                                                            <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 inline-flex items-center gap-1">
                                                                <LockClosedIcon className="w-3 h-3 text-blue-600" />
                                                                <span>Confidencial para Dirección</span>
                                                            </span>
                                                        </div>

                                                        {evalEst ? (
                                                            <div className="space-y-3">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-baseline gap-1.5">
                                                                        <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                                                                            {evalEst.calificacion_general}
                                                                        </span>
                                                                        <span className="text-xs text-theme-text/60 font-bold">/ 10</span>
                                                                        <span className="text-xs font-bold text-blue-600 ml-1">
                                                                            (Satisfacción Estudiantil)
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 inline-flex items-center gap-1">
                                                                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                                                                        <span>{evalEst.recomendaria ? 'Recomienda el Convenio' : 'No Recomendada'}</span>
                                                                    </span>
                                                                </div>

                                                                {/* Criterios del Estudiante */}
                                                                {evalEst.criterios && (
                                                                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Tutoría y Apoyo:</span>
                                                                            <strong className="text-theme-text font-black">{evalEst.criterios.tutoria_acompanamiento || 9} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Ambiente Laboral:</span>
                                                                            <strong className="text-theme-text font-black">{evalEst.criterios.ambiente_laboral || 10} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Aprendizaje Técnico:</span>
                                                                            <strong className="text-theme-text font-black">{evalEst.criterios.aprendizaje_practico || 9} / 10</strong>
                                                                        </div>
                                                                        <div className="bg-theme-card p-2 rounded-xl border border-theme-border/50">
                                                                            <span className="text-theme-text/60 block">Respeto a Horarios:</span>
                                                                            <strong className="text-theme-text font-black">{evalEst.criterios.cumplimiento_horarios || 9} / 10</strong>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Comentarios del Estudiante */}
                                                                <div className="pt-2 border-t border-theme-border/50">
                                                                    <p className="text-xs text-theme-text/80 italic leading-relaxed bg-theme-card/60 p-3 rounded-xl border border-theme-border/40">
                                                                        "{evalEst.comentarios}"
                                                                    </p>
                                                                    <span className="text-[10px] text-theme-text/50 block mt-1.5 font-medium">
                                                                        Enviado por: {pas.estudiante?.user?.name} • {evalEst.fecha_evaluacion}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="py-8 text-center text-xs text-theme-text/50">
                                                                <p className="font-semibold text-slate-500">⏳ Feedback del Estudiante Pendiente</p>
                                                                <span className="text-[11px] text-theme-text/50 mt-1 block">
                                                                    El estudiante aún no ha enviado su encuesta confidencial de experiencia.
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-12 bg-theme-card border border-theme-border rounded-3xl p-6 text-theme-text/60 text-xs">
                                    No se encontraron pasantías que coincidan con la búsqueda.
                                </div>
                            )}
                        </div>
                    </div>
                )}


{/* ==================================================== */}
                {/* SECCIÓN 6: EMPRESAS ALIADAS, SUSCRIPCIONES & CONTROL FINANCIERO (TAB: finanzas) */}
                {/* ==================================================== */}
                {(activeTab === 'finanzas' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* HEADER DE LA SECCIÓN */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <BuildingOfficeIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-theme-text">
                                        Supervisión de Empresas Aliadas, Suscripciones y Finanzas
                                    </h3>
                                    <p className="text-xs text-theme-text/60">
                                        Control económico integral: auditoría de membresías activas, recaudación por planes, acreditación institucional y moderación de empleadores.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* TARJETAS DE KPIS ECONÓMICOS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-1">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Recaudación Total (BOB)
                                </span>
                                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                    Bs. {Number(metricasFinancieras?.total_recaudado || 0).toLocaleString()}
                                </span>
                                <span className="text-[10px] text-theme-text/50 block">Fondos acumulados por membresías</span>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-1">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Suscripciones Activas
                                </span>
                                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                                    {metricasFinancieras?.empresas_activas || 0} / {metricasFinancieras?.total_empresas || 0}
                                </span>
                                <span className="text-[10px] text-theme-text/50 block">Empresas con membresía vigente</span>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-1">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Pagos Registrados
                                </span>
                                <span className="text-2xl font-black text-purple-600 dark:text-purple-400">
                                    {metricasFinancieras?.total_pagos || 0}
                                </span>
                                <span className="text-[10px] text-theme-text/50 block">Transacciones QR y transferencias</span>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-1">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Acreditación Institucional
                                </span>
                                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                    {metricasFinancieras?.empresas_verificadas || 0}
                                </span>
                                <span className="text-[10px] text-theme-text/50 block">Empresas acreditadas por Dirección</span>
                            </div>
                        </div>

                        {/* TABLA 1: DIRECTORIO DE EMPRESAS & SUSCRIPCIONES */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="font-bold text-base text-theme-text">Directorio de Empresas Empleadoras</h4>
                                    <p className="text-xs text-theme-text/60">Supervisa la situación contractual, planes contratados y acreditación de cada empresa.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="relative w-full sm:w-72">
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-theme-text/40">
                                            <MagnifyingGlassIcon className="w-4 h-4" />
                                        </span>
                                        <input
                                            type="text"
                                            value={searchEmpresa}
                                            onChange={(e) => setSearchEmpresa(e.target.value)}
                                            placeholder="Buscar por empresa, NIT o sector..."
                                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text placeholder-theme-text/40 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all"
                                        />
                                    </div>
                                    <span className="text-xs font-semibold text-theme-text/50 whitespace-nowrap">
                                        {filteredEmpresas.length} {filteredEmpresas.length === 1 ? 'empresa' : 'empresas'}
                                    </span>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-extrabold tracking-wider">
                                            <th className="py-2.5 px-2">Empresa / Razón Social</th>
                                            <th className="py-2.5 px-2">NIT / Sector</th>
                                            <th className="py-2.5 px-2">Plan Actual</th>
                                            <th className="py-2.5 px-2">Suscripción</th>
                                            <th className="py-2.5 px-2">Aporte Acumulado</th>
                                            <th className="py-2.5 px-2">Acreditación</th>
                                            <th className="py-2.5 px-2 text-right">Moderación</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-theme-border/60">
                                        {filteredEmpresas.map((emp) => {
                                            const ultSub = emp.suscripciones && emp.suscripciones.length > 0 ? emp.suscripciones[emp.suscripciones.length - 1] : null;
                                            const totalPagos = emp.pagos ? emp.pagos.reduce((acc, curr) => acc + Number(curr.monto), 0) : 0;
                                            return (
                                                <tr key={emp.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                    <td className="py-2.5 px-2">
                                                        <div className="flex items-center gap-2">
                                                            <img
                                                                src={emp.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial)}&background=2563eb&color=fff&bold=true`}
                                                                alt="Logo"
                                                                className="w-7 h-7 rounded-lg object-cover border border-theme-border shadow-xs shrink-0"
                                                            />
                                                            <div>
                                                                <strong className="text-theme-text font-bold block">{emp.nombre_comercial}</strong>
                                                                <span className="text-[10px] text-theme-text/50 block">{emp.razon_social}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-2.5 px-2">
                                                        <div className="text-xs font-semibold text-theme-text">{emp.nit ? `NIT ${emp.nit}` : 'NIT S/N'}</div>
                                                        <span className="text-[11px] text-theme-text/60 block leading-tight mt-0.5">{emp.sector_industrial || 'Tecnología'}</span>
                                                    </td>
                                                    <td className="py-2.5 px-2">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                                            {ultSub?.plan?.nombre || 'PLAN BÁSICO'}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 px-2">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                            ultSub?.estado === 'ACTIVA'
                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40'
                                                        }`}>
                                                            {ultSub?.estado || 'SIN PLAN'}
                                                        </span>
                                                        {ultSub?.fecha_fin && (
                                                            <span className="block text-[10px] text-theme-text/50 mt-0.5">
                                                                Vence: {new Date(ultSub.fecha_fin).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-2 font-bold text-theme-text font-mono">
                                                        Bs. {totalPagos.toLocaleString()}
                                                    </td>
                                                    <td className="py-2.5 px-2">
                                                        {emp.verificada ? (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                                <CheckBadgeIcon className="w-3.5 h-3.5" />
                                                                <span>Acreditada</span>
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                                                <ClockIcon className="w-3.5 h-3.5" />
                                                                <span>Pendiente</span>
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-2 text-right space-x-1 whitespace-nowrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleVerificarEmpresa(emp)}
                                                            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                                                emp.verificada
                                                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                                                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                                            }`}
                                                            title="Alternar acreditación oficial"
                                                        >
                                                            {emp.verificada ? 'Desverificar' : 'Acreditar'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => openModerarEmpresa(emp)}
                                                            className="px-2 py-1 rounded-lg border border-blue-600/30 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                                            title="Dictaminar moderación con motivo"
                                                        >
                                                            <ShieldCheckIcon className="w-3.5 h-3.5" />
                                                            <span>Moderar</span>
                                                        </button>
                                                        <Link
                                                            href={route('chat.directo', emp.user_id)}
                                                            className="px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors text-[11px] font-bold inline-flex items-center gap-1 shadow-xs"
                                                            title="Iniciar chat directo institucional con esta empresa"
                                                        >
                                                            <ChatBubbleIcon className="w-3.5 h-3.5" />
                                                            <span>Chat</span>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* TABLA 2: HISTORIAL DE PAGOS & TRANSACCIONES */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                            <div>
                                <h4 className="font-black text-base text-theme-text">Libro de Transacciones & Pagos Electrónicos</h4>
                                <p className="text-xs text-theme-text/60">Registro en tiempo real de transacciones generadas por adquisición de membresías empresariales.</p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-extrabold tracking-wider">
                                            <th className="py-3 px-3">Referencia</th>
                                            <th className="py-3 px-3">Empresa</th>
                                            <th className="py-3 px-3">Plan</th>
                                            <th className="py-3 px-3">Monto</th>
                                            <th className="py-3 px-3">Método</th>
                                            <th className="py-3 px-3">Fecha</th>
                                            <th className="py-3 px-3 text-right">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-theme-border/60">
                                        {pagosRecientes && pagosRecientes.length > 0 ? (
                                            pagosRecientes.map((p) => (
                                                <tr key={p.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                    <td className="py-3 px-3 font-mono text-theme-text font-bold">
                                                        {p.referencia_pago}
                                                    </td>
                                                    <td className="py-3 px-3 font-semibold text-theme-text">
                                                        {p.empresa?.nombre_comercial || 'Empresa'}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-bg border border-theme-border">
                                                            {p.suscripcion?.plan?.nombre || 'PLAN EMPRESA'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 font-black text-emerald-600 dark:text-emerald-400 font-mono">
                                                        Bs. {Number(p.monto).toLocaleString()}
                                                    </td>
                                                    <td className="py-3 px-3 text-theme-text/80">
                                                        <span className="inline-flex items-center gap-1.5 text-xs">
                                                            {p.metodo_pago === 'QR' || p.metodo_pago === 'PAGO_FACIL_QR' ? (
                                                                <>
                                                                    <QrCodeIcon className="w-3.5 h-3.5 text-blue-600" />
                                                                    <span>PagoFácil QR</span>
                                                                </>
                                                            ) : p.metodo_pago === 'TRANSFERENCIA' ? (
                                                                <>
                                                                    <BuildingLibraryIcon className="w-3.5 h-3.5 text-indigo-600" />
                                                                    <span>Transferencia</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CreditCardIcon className="w-3.5 h-3.5 text-emerald-600" />
                                                                    <span>Tarjeta</span>
                                                                </>
                                                            )}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 text-theme-text/60">
                                                        {p.fecha_pago ? new Date(p.fecha_pago).toLocaleDateString() : (p.created_at ? new Date(p.created_at).toLocaleDateString() : 'Hoy')}
                                                    </td>
                                                    <td className="py-3 px-3 text-right">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                            p.estado === 'APROBADO'
                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40'
                                                        }`}>
                                                            {p.estado}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="py-8 text-center text-theme-text/50">
                                                    No hay transacciones registradas.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL FICHA DE CONVALIDACIÓN ACADÉMICA */}
                {selectedFichaPasantia && (
                    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="relative w-full max-w-2xl bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between pb-4 border-b border-theme-border">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                                        <DocumentTextIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-black text-theme-text">
                                            Ficha de Convalidación Oficial de Pasantía
                                        </h4>
                                        <span className="text-[10px] text-theme-text/60">
                                            Facultad de Ciencias de la Computación y Telecomunicaciones - UAGRM
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedFichaPasantia(null)}
                                    className="w-8 h-8 rounded-full bg-theme-bg text-theme-text flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 font-bold cursor-pointer"
                                >
                                    <XMarkIcon className="w-5 h-5 text-theme-text/60" />
                                </button>
                            </div>

                            <div className="space-y-4 py-4 text-xs text-theme-text">
                                {/* Datos Generales */}
                                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-theme-bg border border-theme-border">
                                    <div>
                                        <span className="text-[10px] text-theme-text/60 block">Estudiante Pasante:</span>
                                        <strong className="text-sm font-black">{selectedFichaPasantia.estudiante?.user?.name}</strong>
                                        <span className="block text-theme-text/70 mt-0.5">RU: {selectedFichaPasantia.estudiante?.ru} • {selectedFichaPasantia.estudiante?.carrera}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-theme-text/60 block">Empresa Empleadora:</span>
                                        <strong className="text-sm font-black">{selectedFichaPasantia.oferta?.empresa?.nombre_comercial}</strong>
                                        <span className="block text-theme-text/70 mt-0.5">{selectedFichaPasantia.oferta?.titulo}</span>
                                    </div>
                                </div>

                                {/* Dictamen de Desempeño */}
                                {selectedFichaPasantia.evaluacion_empresa ? (
                                    <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-emerald-800 dark:text-emerald-300 uppercase text-[11px]">
                                                Calificación Asignada por la Empresa:
                                            </span>
                                            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                                {selectedFichaPasantia.evaluacion_empresa.calificacion_general} / 10
                                            </span>
                                        </div>
                                        <p className="text-xs text-emerald-900 dark:text-emerald-200 italic leading-relaxed">
                                            "{selectedFichaPasantia.evaluacion_empresa.comentarios}"
                                        </p>
                                        <div className="text-[10px] text-emerald-800 dark:text-emerald-400 pt-1 border-t border-emerald-200/50 flex justify-between">
                                            <span>Tutor: {selectedFichaPasantia.evaluacion_empresa.evaluador_nombre} ({selectedFichaPasantia.evaluacion_empresa.evaluador_cargo})</span>
                                            <span>Fecha: {selectedFichaPasantia.evaluacion_empresa.fecha_evaluacion}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-800 dark:text-amber-300 text-center">
                                        Pendiente de evaluación por la empresa empleadora.
                                    </div>
                                )}

                                {/* Sello de Convalidación */}
                                <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 text-center space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                                        Dictamen de la Dirección de Carrera
                                    </span>
                                    <p className="text-xs text-theme-text/80">
                                        {selectedFichaPasantia.evaluacion_empresa && selectedFichaPasantia.evaluacion_empresa.calificacion_general >= 7
                                            ? 'DICTAMEN INSTITUCIONAL: Aprobado satisfactoriamente. Cumple con las horas y competencias técnicas exigidas para la convalidación de la Pasantía Académica.'
                                            : 'DICTAMEN INSTITUCIONAL: En proceso de revisión o pendiente de convalidación académica.'}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-theme-border flex justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setSelectedFichaPasantia(null)}
                                    className="px-4 py-2 rounded-xl border border-theme-border text-theme-text text-xs font-semibold hover:bg-black/5 cursor-pointer"
                                >
                                    Cerrar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                                >
                                    <PrinterIcon className="w-4 h-4" />
                                    <span>Imprimir Ficha Oficial</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL MODERAR OFERTA LABORAL */}
                {selectedOfertaModerar && (
                    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                            <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                <div className="flex items-center gap-2">
                                    <ShieldCheckIcon className="w-5 h-5 text-blue-600" />
                                    <div>
                                        <h4 className="font-black text-base text-theme-text">Moderación de Vacante Laboral</h4>
                                        <p className="text-[11px] text-theme-text/60">Dictamen institucional de Dirección de Carrera</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedOfertaModerar(null)}
                                    className="w-8 h-8 rounded-full bg-theme-bg text-theme-text flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 font-bold cursor-pointer"
                                >
                                    <XMarkIcon className="w-5 h-5 text-theme-text/60" />
                                </button>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border text-xs space-y-1">
                                <strong className="text-theme-text text-sm block">{selectedOfertaModerar.titulo}</strong>
                                <span className="text-theme-text/60 block">Empresa: {selectedOfertaModerar.empresa?.nombre_comercial}</span>
                                <span className="text-[11px] text-theme-text/50 block">Estado actual: <strong>{selectedOfertaModerar.estado}</strong></span>
                            </div>

                            <form onSubmit={submitModerarOferta} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Nuevo Estado de la Vacante *
                                    </label>
                                    <select
                                        value={moderarOfertaForm.estado}
                                        onChange={(e) => setModerarOfertaForm({ ...moderarOfertaForm, estado: e.target.value })}
                                        className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs font-bold focus:ring-blue-500 cursor-pointer"
                                    >
                                        <option value="PUBLICADA">PUBLICADA (Aprobada y visible para estudiantes)</option>
                                        <option value="PENDIENTE_MODERACION">PENDIENTE DE MODERACIÓN (En revisión)</option>
                                        <option value="CERRADA">CERRADA / SUSPENDIDA (Oculta del catálogo)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Motivo o Dictamen de Moderación (Opcional)
                                    </label>
                                    <textarea
                                        value={moderarOfertaForm.motivo}
                                        onChange={(e) => setModerarOfertaForm({ ...moderarOfertaForm, motivo: e.target.value })}
                                        rows="3"
                                        placeholder="Explica la razón del dictamen (ej. Cumple con los convenios académicos / Requiere ajustar salario mínimo / Convocatoria irregular)..."
                                        className="w-full rounded-2xl bg-theme-bg border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedOfertaModerar(null)}
                                        className="flex-1 py-2 rounded-xl border border-theme-border text-theme-text font-bold text-xs cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingModerarOferta}
                                        className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                                    >
                                        {savingModerarOferta ? 'Guardando...' : 'Aplicar Moderación'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODAL MODERAR EMPRESA */}
                {selectedEmpresaModerar && (
                    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                            <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                <div className="flex items-center gap-2">
                                    <BuildingOfficeIcon className="w-5 h-5 text-emerald-600" />
                                    <div>
                                        <h4 className="font-black text-base text-theme-text">Moderación de Empresa Aliada</h4>
                                        <p className="text-[11px] text-theme-text/60">Acreditación y auditoría de empleador</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedEmpresaModerar(null)}
                                    className="w-8 h-8 rounded-full bg-theme-bg text-theme-text flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 font-bold cursor-pointer"
                                >
                                    <XMarkIcon className="w-5 h-5 text-theme-text/60" />
                                </button>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border text-xs space-y-1">
                                <strong className="text-theme-text text-sm block">{selectedEmpresaModerar.nombre_comercial}</strong>
                                <span className="text-theme-text/60 block">Razón Social: {selectedEmpresaModerar.razon_social}</span>
                                <span className="text-[11px] text-theme-text/50 block">NIT: {selectedEmpresaModerar.nit} • Sector: {selectedEmpresaModerar.sector_industrial}</span>
                            </div>

                            <form onSubmit={submitModerarEmpresa} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Acción Institucional *
                                    </label>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => setModerarEmpresaForm({ ...moderarEmpresaForm, accion: 'APROBAR' })}
                                            className={`p-2.5 rounded-xl border text-center font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                                moderarEmpresaForm.accion === 'APROBAR'
                                                    ? 'border-emerald-600 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : 'border-theme-border text-theme-text'
                                            }`}
                                        >
                                            <CheckIcon className="w-4 h-4" />
                                            <span>Acreditar / Aprobar</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setModerarEmpresaForm({ ...moderarEmpresaForm, accion: 'SUSPENDER' })}
                                            className={`p-2.5 rounded-xl border text-center font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                                moderarEmpresaForm.accion === 'SUSPENDER'
                                                    ? 'border-red-600 bg-red-500/10 text-red-600 dark:text-red-400'
                                                    : 'border-theme-border text-theme-text'
                                            }`}
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                            <span>Suspender Cuenta</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Motivo o Justificación del Dictamen *
                                    </label>
                                    <textarea
                                        value={moderarEmpresaForm.motivo}
                                        onChange={(e) => setModerarEmpresaForm({ ...moderarEmpresaForm, motivo: e.target.value })}
                                        required
                                        rows="3"
                                        placeholder="Ingresa el motivo del dictamen institucional (mínimo 5 caracteres)..."
                                        className="w-full rounded-2xl bg-theme-bg border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedEmpresaModerar(null)}
                                        className="flex-1 py-2 rounded-xl border border-theme-border text-theme-text font-bold text-xs cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingModerarEmpresa}
                                        className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                                    >
                                        {savingModerarEmpresa ? 'Registrando...' : 'Registrar Dictamen'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
