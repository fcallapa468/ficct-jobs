import React, { useState, useEffect, useMemo } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';
import {
    BriefcaseIcon,
    UsersIcon,
    AcademicCapIcon,
    BuildingOfficeIcon,
    CreditCardIcon,
    QrCodeIcon,
    CalendarDaysIcon,
    ChatBubbleIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    MapPinIcon,
    MagnifyingGlassIcon,
    ClockIcon,
    QueueListIcon,
    SparklesIcon,
    CheckIcon,
    XMarkIcon,
} from '../../Components/Icons';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function Empresa({
    empresa = {},
    suscripcion = {},
    misOfertas = [],
    postulacionesRecientes = [],
    planes = [],
    areasLaborales = [],
    habilidades = [],
    pagosRecientes = [],
    initialTab = 'candidatos',
}) {
    // Control de pestañas (Tabs): 'candidatos', 'publicar', 'planes', 'todos'
    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const t = urlParams.get('tab');
            if (t) return t;
        }
        return initialTab || 'candidatos';
    });

    // Sincronizar parámetro 'tab' de la URL cuando se navega por el sidebar o historial
    useEffect(() => {
        const handleLocationChange = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const t = urlParams.get('tab');
            if (t) {
                setActiveTab(t);
            } else if (window.location.pathname === '/dashboard') {
                setActiveTab('candidatos');
            }
        };

        handleLocationChange();
        window.addEventListener('popstate', handleLocationChange);
        return () => window.removeEventListener('popstate', handleLocationChange);
    }, []);

    const setTab = (tab) => {
        setActiveTab(tab);
        const url = new URL(window.location);
        if (tab === 'candidatos') {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }
        window.history.replaceState({}, '', url);
    };

    // Estados de filtrado en pestaña Candidatos
    const [searchPostulante, setSearchPostulante] = useState('');
    const [filterEstadoPostulacion, setFilterEstadoPostulacion] = useState('TODOS');

    // Módulo de Selección y Entrevista
    const [selectedPostulacion, setSelectedPostulacion] = useState(null);
    const [showEntrevistaModal, setShowEntrevistaModal] = useState(false);

    // Módulo de Evaluación de Pasante (1 al 10 - Exclusivo Empresa y Director)
    const [showEvaluacionModal, setShowEvaluacionModal] = useState(false);
    const [evaluandoPostulacion, setEvaluandoPostulacion] = useState(null);
    const [evalForm, setEvalForm] = useState({
        calificacion_general: 10,
        criterios: {
            desempeno_tecnico: 10,
            puntualidad_plazos: 10,
            proactividad: 10,
            trabajo_equipo: 10,
        },
        comentarios: '',
        recomendaria: true,
    });
    const [savingEvaluacion, setSavingEvaluacion] = useState(false);

    // Módulo de Pagos y Suscripción
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('QR_PAGOFACIL');
    const [processingPayment, setProcessingPayment] = useState(false);
    const [cardData, setCardData] = useState({
        titular: '',
        numero: '',
        expira: '',
        cvv: '',
    });
    const [currentSub, setCurrentSub] = useState(suscripcion);

    // Formulario de Creación de Vacante Laboral
    const [showCrearOfertaForm, setShowCrearOfertaForm] = useState(true);
    const {
        data: ofertaData,
        setData: setOfertaData,
        post: postOferta,
        processing: processingOferta,
        errors: ofertaErrors,
        reset: resetOferta,
    } = useForm({
        titulo: '',
        area_id: areasLaborales.length > 0 ? areasLaborales[0].id : '',
        descripcion: '',
        modalidad: 'PRESENCIAL',
        tipo_contrato: 'PASANTIA',
        ubicacion: 'Santa Cruz de la Sierra',
        salario: '2500',
        vacantes: 1,
        fecha_cierre: '',
        habilidades: [],
    });

    // Formulario de Entrevista
    const {
        data: entrevistaData,
        setData: setEntrevistaData,
        post: postEntrevista,
        processing: processingEntrevista,
        reset: resetEntrevista,
    } = useForm({
        fecha_hora: '',
        modalidad: 'VIRTUAL',
        lugar_o_enlace: 'https://meet.google.com/entrevista-laboral',
        entrevistador: empresa?.representante_legal || 'Reclutador Empresa',
        telefono_contacto: empresa?.telefono_contacto || '',
        mensaje_indicaciones: 'Por favor conéctate 5 minutos antes con cámara encendida.',
    });

    // Cálculo de cuota de ofertas
    const limiteOfertas = currentSub?.plan?.limite_ofertas || 1;
    const ofertasActivasCount = misOfertas.filter((o) => o.estado === 'PUBLICADA' || o.estado === 'PENDIENTE_MODERACION').length;
    const cupoAlcanzado = ofertasActivasCount >= limiteOfertas;

    // Filtrado de postulaciones
    const filteredPostulaciones = useMemo(() => {
        return postulacionesRecientes.filter((p) => {
            const matchesQuery =
                !searchPostulante.trim() ||
                p.estudiante?.user?.name?.toLowerCase().includes(searchPostulante.toLowerCase()) ||
                p.oferta?.titulo?.toLowerCase().includes(searchPostulante.toLowerCase()) ||
                p.estudiante?.carrera?.toLowerCase().includes(searchPostulante.toLowerCase());

            const matchesEstado =
                filterEstadoPostulacion === 'TODOS' || p.estado === filterEstadoPostulacion;

            return matchesQuery && matchesEstado;
        });
    }, [postulacionesRecientes, searchPostulante, filterEstadoPostulacion]);

    // Handlers
    const submitCrearOferta = (e) => {
        e.preventDefault();
        if (cupoAlcanzado) {
            Swal.fire({
                icon: 'warning',
                title: 'Límite de Publicaciones Alcanzado',
                text: `Tu plan actual permite publicar hasta ${limiteOfertas} oferta(s). Por favor adquiere o renueva un plan superior en la pestaña de Planes.`,
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        postOferta(route('dashboard.ofertas.store'), {
            onSuccess: () => {
                resetOferta();
                Swal.fire({
                    icon: 'success',
                    title: '¡Vacante Creada!',
                    text: 'La oferta laboral ha sido registrada y publicada con éxito.',
                    confirmButtonColor: '#2563eb',
                });
            },
        });
    };

    const toggleHabilidadOferta = (id) => {
        const current = ofertaData.habilidades || [];
        if (current.includes(id)) {
            setOfertaData('habilidades', current.filter((h) => h !== id));
        } else {
            setOfertaData('habilidades', [...current, id]);
        }
    };

    const cambiarEstadoOferta = (ofertaId, nuevoEstado) => {
        router.patch(route('dashboard.ofertas.estado', ofertaId), {
            estado: nuevoEstado,
        });
    };

    const openEntrevistaModal = (postulacion) => {
        setSelectedPostulacion(postulacion);
        setShowEntrevistaModal(true);
    };

    const submitEntrevista = (e) => {
        e.preventDefault();
        if (!selectedPostulacion) return;
        postEntrevista(route('dashboard.postulaciones.entrevista', selectedPostulacion.id), {
            onSuccess: () => {
                setShowEntrevistaModal(false);
                resetEntrevista();
                Swal.fire({
                    icon: 'success',
                    title: 'Entrevista Agendada',
                    text: 'Se enviaron las indicaciones y el enlace de Google Meet al candidato.',
                    confirmButtonColor: '#2563eb',
                });
            },
        });
    };

    const openEvaluacionModal = (postulacion) => {
        setEvaluandoPostulacion(postulacion);
        if (postulacion.evaluacion_empresa) {
            const ev = postulacion.evaluacion_empresa;
            setEvalForm({
                calificacion_general: ev.calificacion_general || 10,
                criterios: {
                    desempeno_tecnico: ev.criterios?.desempeno_tecnico || 10,
                    puntualidad_plazos: ev.criterios?.puntualidad_plazos || 10,
                    proactividad: ev.criterios?.proactividad || 10,
                    trabajo_equipo: ev.criterios?.trabajo_equipo || 10,
                },
                comentarios: ev.comentarios || '',
                recomendaria: ev.recomendaria !== undefined ? !!ev.recomendaria : true,
            });
        } else {
            setEvalForm({
                calificacion_general: 10,
                criterios: {
                    desempeno_tecnico: 10,
                    puntualidad_plazos: 10,
                    proactividad: 10,
                    trabajo_equipo: 10,
                },
                comentarios: '',
                recomendaria: true,
            });
        }
        setShowEvaluacionModal(true);
    };

    const submitEvaluacion = (e) => {
        e.preventDefault();
        if (!evaluandoPostulacion) return;
        if (!evalForm.comentarios || evalForm.comentarios.trim().length < 5) {
            Swal.fire({
                icon: 'warning',
                title: 'Informe Cualitativo Obligatorio',
                text: 'Por favor redacta un informe o comentario cualitativo sobre el desempeño del pasante (mínimo 5 caracteres).',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        setSavingEvaluacion(true);
        router.post(
            route('dashboard.evaluaciones.guardar'),
            {
                postulacion_id: evaluandoPostulacion.id,
                calificacion_general: parseInt(evalForm.calificacion_general, 10),
                criterios: evalForm.criterios,
                comentarios: evalForm.comentarios,
                recomendaria: evalForm.recomendaria,
            },
            {
                onSuccess: () => {
                    setShowEvaluacionModal(false);
                    setSavingEvaluacion(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Evaluación Remitida a Dirección',
                        text: 'El informe cualitativo y la calificación (1-10) han sido remitidos con éxito para la convalidación de pasantía.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: (err) => {
                    setSavingEvaluacion(false);
                    const msg = Object.values(err)[0] || 'Error al guardar la evaluación.';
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

    const cambiarEstadoPostulacion = (postulacionId, nuevoEstado) => {
        router.patch(route('dashboard.postulaciones.estado', postulacionId), {
            estado: nuevoEstado,
        });
    };

    const handleSelectPlan = (plan) => {
        setSelectedPlan(plan);
        setShowPaymentModal(true);
    };

    const handleProcessPayment = async () => {
        if (!selectedPlan || !empresa?.id) return;

        if (paymentMethod === 'TARJETA') {
            if (!cardData.titular || !cardData.numero || !cardData.expira || !cardData.cvv) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Datos Incompletos',
                    text: 'Por favor completa todos los campos de la tarjeta.',
                    confirmButtonColor: '#2563eb',
                });
                return;
            }
        }

        setProcessingPayment(true);
        try {
            const response = await axios.post('/api/v1/pagos/simular', {
                empresa_id: empresa.id,
                plan_id: selectedPlan.id,
                metodo_pago: paymentMethod,
            });

            if (response.data.status === 'success') {
                setCurrentSub(response.data.data.suscripcion);
                setShowPaymentModal(false);
                Swal.fire({
                    icon: 'success',
                    title: '¡Pago Exitoso!',
                    html: `
                        <div class="text-xs text-left space-y-2 mt-2">
                            <p><strong>Plan Activado:</strong> ${selectedPlan.nombre}</p>
                            <p><strong>Referencia:</strong> ${response.data.data.pago.referencia_pago}</p>
                            <p><strong>Monto:</strong> ${selectedPlan.precio} BOB</p>
                            <p><strong>Método:</strong> ${paymentMethod}</p>
                            <p class="text-green-600 font-bold mt-2">✓ Tu cuota de ofertas laborales se ha ampliado inmediatamente.</p>
                        </div>
                    `,
                    confirmButtonColor: '#2563eb',
                });
                router.reload({ only: ['suscripcion', 'misOfertas', 'pagosRecientes'] });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error al Procesar Pago',
                text: error.response?.data?.message || 'No se pudo conectar con la pasarela de pagos.',
                confirmButtonColor: '#dc2626',
            });
        } finally {
            setProcessingPayment(false);
        }
    };

    return (
        <DashboardLayout
            title="Panel de Reclutamiento"
            subtitle="Gestión de Convocatorias, Candidatos y Pagos de Suscripción"
        >
            <Head title="Panel de Reclutamiento - Empresa" />

            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* ==================================================== */}
                {/* ENCABEZADO INSTITUCIONAL DE LA EMPRESA & ACCIONES   */}
                {/* ==================================================== */}
                <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <img
                            src={
                                empresa?.logo_url ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    empresa?.nombre_comercial || 'E'
                                )}&background=2563eb&color=fff&bold=true`
                            }
                            alt="Logo"
                            className="w-16 h-16 rounded-2xl object-cover border border-theme-border shadow-xs shrink-0"
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-black text-theme-text">{empresa?.nombre_comercial}</h1>
                                {empresa?.verificada && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                        ✓ Verificada
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-theme-text/60 font-medium">
                                NIT: <span className="font-mono">{empresa?.nit}</span> • Sector: {empresa?.sector_industrial} • Contacto: {empresa?.representante_legal}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setTab('planes')}
                            className="p-2.5 px-4 rounded-2xl bg-blue-600/10 hover:bg-blue-600/15 border border-blue-600/20 text-blue-600 dark:text-blue-400 flex items-center gap-3 transition-colors text-left cursor-pointer"
                            title="Ver detalles o renovar suscripción"
                        >
                            <CreditCardIcon className="w-5 h-5 shrink-0" />
                            <div className="text-xs">
                                <span className="font-bold block leading-tight">
                                    Plan {currentSub?.plan?.nombre || 'Básico Gratuito'}
                                </span>
                                <span className="opacity-80 text-[10px]">
                                    Cupo: {ofertasActivasCount} / {limiteOfertas} ofertas
                                </span>
                            </div>
                        </button>

                        <Link
                            href={route('chat.index')}
                            className="p-2.5 px-4 rounded-2xl bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2 text-xs font-bold"
                            title="Ir a la sala de chats y entrevistas"
                        >
                            <ChatBubbleIcon className="w-4 h-4 text-theme-text/70" />
                            <span>Entrevistas</span>
                        </Link>

                        <Link
                            href={route('ofertas')}
                            className="p-2.5 px-4 rounded-2xl bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2 text-xs font-bold"
                            title="Explorar el catálogo público de empleos"
                        >
                            <BriefcaseIcon className="w-4 h-4 text-theme-text/70" />
                            <span>Catálogo</span>
                        </Link>
                    </div>
                </div>

                {/* ==================================================== */}
                {/* SELECTOR DE PESTAÑAS (TABS HORIZONTALES)            */}
                {/* ==================================================== */}
                <div className="flex flex-wrap items-center gap-2 border-b border-theme-border pb-3">
                    <button
                        type="button"
                        onClick={() => setTab('candidatos')}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                            activeTab === 'candidatos'
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                : 'text-theme-text/70 bg-theme-card border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                        <UsersIcon className="w-4 h-4" />
                        <span>Candidatos Postulados</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                activeTab === 'candidatos'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            }`}
                        >
                            {postulacionesRecientes.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab('publicar')}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                            activeTab === 'publicar'
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                : 'text-theme-text/70 bg-theme-card border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                        <BriefcaseIcon className="w-4 h-4" />
                        <span>Publicar Vacante & Mis Ofertas</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                activeTab === 'publicar'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            }`}
                        >
                            {misOfertas.length}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab('planes')}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                            activeTab === 'planes'
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                : 'text-theme-text/70 bg-theme-card border border-theme-border hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                    >
                        <CreditCardIcon className="w-4 h-4" />
                        <span>Planes & Suscripción</span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                activeTab === 'planes'
                                    ? 'bg-white/20 text-white'
                                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}
                        >
                            {currentSub?.plan?.nombre || 'Activo'}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab('todos')}
                        className={`px-3 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ml-auto ${
                            activeTab === 'todos'
                                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                                : 'text-theme-text/50 hover:text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                        title="Ver todas las secciones a la vez"
                    >
                        <QueueListIcon className="w-4 h-4" />
                        <span>Vista Completa</span>
                    </button>
                </div>

                {/* ==================================================== */}
                {/* PESTAÑA 1: GESTIÓN DE CANDIDATOS Y PASANTES         */}
                {/* ==================================================== */}
                {(activeTab === 'candidatos' || activeTab === 'todos') && (
                    <div className="space-y-6 animate-fade-in">
                        {/* MÉTRICAS DE POSTULANTES */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Total Postulaciones
                                </span>
                                <span className="text-2xl font-black text-theme-text mt-1 block">
                                    {postulacionesRecientes.length}
                                </span>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    En Entrevista
                                </span>
                                <span className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 block">
                                    {postulacionesRecientes.filter((p) => p.estado === 'ENTREVISTA').length}
                                </span>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Pasantes Contratados
                                </span>
                                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                                    {postulacionesRecientes.filter((p) => p.estado === 'CONTRATADO').length}
                                </span>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase tracking-wider block">
                                    Evaluaciones Enviadas
                                </span>
                                <span className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1 block">
                                    {postulacionesRecientes.filter((p) => p.evaluacion_empresa).length}
                                </span>
                            </div>
                        </div>

                        {/* TABLA PRINCIPAL DE POSTULANTES */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                                <div>
                                    <h2 className="text-lg font-black text-theme-text flex items-center gap-2">
                                        <UsersIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <span>Candidatos Postulados Recientes</span>
                                    </h2>
                                    <p className="text-xs text-theme-text/60">
                                        Evalúa perfiles, cambia etapas del proceso, agenda entrevistas Google Meet y califica pasantes para la convalidación de carrera.
                                    </p>
                                </div>

                                {/* Buscador y Filtro */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="relative">
                                        <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            placeholder="Buscar postulante o vacante..."
                                            value={searchPostulante}
                                            onChange={(e) => setSearchPostulante(e.target.value)}
                                            className="pl-9 pr-3 py-1.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 sm:w-60"
                                        />
                                    </div>

                                    <select
                                        value={filterEstadoPostulacion}
                                        onChange={(e) => setFilterEstadoPostulacion(e.target.value)}
                                        className="py-1.5 px-3 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    >
                                        <option value="TODOS">Todos los estados</option>
                                        <option value="POSTULADO">POSTULADO</option>
                                        <option value="REVISION_CV">REVISIÓN CV</option>
                                        <option value="PRESELECCIONADO">PRESELECCIONADO</option>
                                        <option value="ENTREVISTA">ENTREVISTA</option>
                                        <option value="CONTRATADO">CONTRATADO (PASANTE)</option>
                                        <option value="NO_SELECCIONADO">NO SELECCIONADO</option>
                                    </select>
                                </div>
                            </div>

                            {filteredPostulaciones.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-theme-text">
                                        <thead className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-black">
                                            <tr>
                                                <th className="py-3 px-3">Estudiante</th>
                                                <th className="py-3 px-3">Vacante</th>
                                                <th className="py-3 px-3">Fecha</th>
                                                <th className="py-3 px-3">Etapa / Estado</th>
                                                <th className="py-3 px-3 text-right">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-theme-border/60">
                                            {filteredPostulaciones.map((p) => (
                                                <tr key={p.id} className="hover:bg-theme-bg/50 transition-colors">
                                                    <td className="py-3 px-3">
                                                        <div className="font-bold">{p.estudiante?.user?.name || 'Postulante'}</div>
                                                        <div className="text-[10px] text-theme-text/50">
                                                            {p.estudiante?.carrera || 'Estudiante FICCT'} • RU: {p.estudiante?.ru || 'S/R'}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3 font-semibold text-blue-600 dark:text-blue-400">
                                                        {p.oferta?.titulo}
                                                    </td>
                                                    <td className="py-3 px-3 text-theme-text/60">
                                                        {new Date(p.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <select
                                                            value={p.estado}
                                                            onChange={(e) => cambiarEstadoPostulacion(p.id, e.target.value)}
                                                            className="rounded-lg bg-theme-bg border border-theme-border text-[11px] p-1 font-bold focus:ring-blue-500 cursor-pointer"
                                                        >
                                                            <option value="POSTULADO">POSTULADO</option>
                                                            <option value="REVISION_CV">REVISIÓN CV</option>
                                                            <option value="PRESELECCIONADO">PRESELECCIONADO</option>
                                                            <option value="ENTREVISTA">ENTREVISTA</option>
                                                            <option value="CONTRATADO">CONTRATADO (PASANTE)</option>
                                                            <option value="NO_SELECCIONADO">NO SELECCIONADO</option>
                                                        </select>
                                                    </td>
                                                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                                                        {(p.estado === 'CONTRATADO' || p.evaluacion_empresa) && (
                                                            p.evaluacion_empresa ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEvaluacionModal(p)}
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-xs"
                                                                    title="Ver o editar calificación confidencial remitida a Dirección de Carrera"
                                                                >
                                                                    <span>⭐ {p.evaluacion_empresa.calificacion_general}/10 Evaluado</span>
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEvaluacionModal(p)}
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-xs animate-pulse"
                                                                    title="Calificar desempeño de pasante (1-10) para convalidación de Dirección de Carrera"
                                                                >
                                                                    <span>⭐ Evaluar Pasante</span>
                                                                </button>
                                                            )
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEntrevistaModal(p)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] transition-colors cursor-pointer"
                                                            title="Agendar Entrevista"
                                                        >
                                                            <CalendarDaysIcon className="w-3.5 h-3.5 text-blue-100" />
                                                            <span>Entrevista</span>
                                                        </button>
                                                        <Link
                                                            href={route('chat.show', p.id)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[11px] transition-colors"
                                                        >
                                                            <ChatBubbleIcon className="w-3.5 h-3.5 text-slate-200" />
                                                            <span>Chat</span>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12 text-theme-text/50 text-xs space-y-2">
                                    <UsersIcon className="w-10 h-10 mx-auto text-theme-text/30" />
                                    <p className="font-bold">No se encontraron postulaciones con los filtros seleccionados.</p>
                                    <p className="text-[11px]">Cuando los estudiantes postulen a tus vacantes, aparecerán listados aquí.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* PESTAÑA 2: PUBLICAR VACANTE & MIS OFERTAS            */}
                {/* ==================================================== */}
                {(activeTab === 'publicar' || activeTab === 'todos') && (
                    <div className="space-y-6 animate-fade-in">
                        {/* BANNER DE CUOTA DE PUBLICACIÓN */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <BriefcaseIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    <h3 className="font-black text-base text-theme-text">
                                        Estado de Cuota de Publicación
                                    </h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-1">
                                    Tienes <strong className="text-theme-text font-bold">{ofertasActivasCount} de {limiteOfertas}</strong> ofertas activas permitidas bajo el <strong className="text-blue-600 dark:text-blue-400">{currentSub?.plan?.nombre || 'Plan Básico'}</strong>.
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="w-36 bg-theme-bg rounded-full h-3 border border-theme-border overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-300 ${
                                            cupoAlcanzado ? 'bg-amber-500' : 'bg-blue-600'
                                        }`}
                                        style={{ width: `${Math.min(100, (ofertasActivasCount / limiteOfertas) * 100)}%` }}
                                    />
                                </div>
                                {cupoAlcanzado && (
                                    <button
                                        type="button"
                                        onClick={() => setTab('planes')}
                                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                                    >
                                        Ampliar Cupo
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* FORMULARIO PARA PUBLICAR NUEVA VACANTE */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
                            <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                <div>
                                    <h2 className="text-lg font-black text-theme-text flex items-center gap-2">
                                        <BriefcaseIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <span>Publicar Nueva Convocatoria Laboral</span>
                                    </h2>
                                    <p className="text-xs text-theme-text/60">
                                        Completa los detalles de la posición para que aparezca en el catálogo universitario.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowCrearOfertaForm(!showCrearOfertaForm)}
                                    className="text-xs font-bold text-blue-600 hover:underline"
                                >
                                    {showCrearOfertaForm ? 'Ocultar Formulario' : 'Desplegar Formulario'}
                                </button>
                            </div>

                            {showCrearOfertaForm && (
                                <form onSubmit={submitCrearOferta} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Título de la Vacante */}
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Título de la Convocatoria / Puesto *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="Ej. Desarrollador Full Stack Jr. (Laravel + React)"
                                                value={ofertaData.titulo}
                                                onChange={(e) => setOfertaData('titulo', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                            />
                                            {ofertaErrors.titulo && (
                                                <span className="text-[10px] text-red-500 font-bold">{ofertaErrors.titulo}</span>
                                            )}
                                        </div>

                                        {/* Área Técnica */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Área Profesional / Técnica *
                                            </label>
                                            <select
                                                required
                                                value={ofertaData.area_id}
                                                onChange={(e) => setOfertaData('area_id', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer font-bold"
                                            >
                                                {areasLaborales.map((area) => (
                                                    <option key={area.id} value={area.id}>
                                                        {area.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Modalidad */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Modalidad de Trabajo *
                                            </label>
                                            <select
                                                value={ofertaData.modalidad}
                                                onChange={(e) => setOfertaData('modalidad', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                            >
                                                <option value="PRESENCIAL">Presencial</option>
                                                <option value="REMOTO">Remoto</option>
                                                <option value="HIBRIDO">Híbrido</option>
                                            </select>
                                        </div>

                                        {/* Tipo de Contrato */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Tipo de Contrato *
                                            </label>
                                            <select
                                                value={ofertaData.tipo_contrato}
                                                onChange={(e) => setOfertaData('tipo_contrato', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                            >
                                                <option value="PASANTIA">Pasantía Universitaria</option>
                                                <option value="TIEMPO_COMPLETO">Tiempo Completo</option>
                                                <option value="MEDIO_TIEMPO">Medio Tiempo</option>
                                                <option value="POR_PROYECTO">Por Proyecto / Consultoría</option>
                                            </select>
                                        </div>

                                        {/* Salario Mensual */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Salario Mensual Estimado (BOB)
                                            </label>
                                            <input
                                                type="number"
                                                step="50"
                                                min="0"
                                                placeholder="Ej. 2500"
                                                value={ofertaData.salario}
                                                onChange={(e) => setOfertaData('salario', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 font-mono"
                                            />
                                        </div>

                                        {/* Vacantes Disponibles */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Vacantes / Cupos *
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="50"
                                                value={ofertaData.vacantes}
                                                onChange={(e) => setOfertaData('vacantes', parseInt(e.target.value, 10))}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 font-mono"
                                            />
                                        </div>

                                        {/* Ubicación */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Ubicación / Ciudad
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Ej. Santa Cruz - Parque Industrial"
                                                value={ofertaData.ubicacion}
                                                onChange={(e) => setOfertaData('ubicacion', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>

                                        {/* Fecha de Cierre */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Fecha Límite de Postulación
                                            </label>
                                            <input
                                                type="date"
                                                value={ofertaData.fecha_cierre}
                                                onChange={(e) => setOfertaData('fecha_cierre', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 font-mono"
                                            />
                                        </div>
                                    </div>

                                    {/* Descripción Detallada */}
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">
                                            Descripción del Empleo y Responsabilidades *
                                        </label>
                                        <textarea
                                            required
                                            rows="4"
                                            placeholder="Detalla qué funciones desempeñará el postulante, los requisitos de formación académica y los beneficios ofrecidos..."
                                            value={ofertaData.descripcion}
                                            onChange={(e) => setOfertaData('descripcion', e.target.value)}
                                            className="w-full rounded-2xl bg-theme-bg border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                        {ofertaErrors.descripcion && (
                                            <span className="text-[10px] text-red-500 font-bold">{ofertaErrors.descripcion}</span>
                                        )}
                                    </div>

                                    {/* Habilidades Técnicas Requeridas */}
                                    {habilidades.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1.5">
                                                Habilidades Requeridas (Opcional - Selecciona las aplicables):
                                            </label>
                                            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-2xl bg-theme-bg border border-theme-border">
                                                {habilidades.map((h) => {
                                                    const isChecked = (ofertaData.habilidades || []).includes(h.id);
                                                    return (
                                                        <button
                                                            key={h.id}
                                                            type="button"
                                                            onClick={() => toggleHabilidadOferta(h.id)}
                                                            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                                                                isChecked
                                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                                    : 'bg-theme-card border border-theme-border text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                                            }`}
                                                        >
                                                            {isChecked ? '✓ ' : '+ '}
                                                            {h.nombre}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => resetOferta()}
                                            className="px-4 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 transition-colors cursor-pointer"
                                        >
                                            Limpiar Formulario
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processingOferta || cupoAlcanzado}
                                            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {processingOferta ? (
                                                <span>Publicando...</span>
                                            ) : (
                                                <>
                                                    <BriefcaseIcon className="w-4 h-4 text-white" />
                                                    <span>Publicar Vacante Laboral</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* LISTADO DE MIS VACANTES PUBLICADAS */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                <div>
                                    <h3 className="text-base font-black text-theme-text">Mis Convocatorias Publicadas</h3>
                                    <p className="text-xs text-theme-text/60">
                                        Listado de puestos registrados por tu empresa y estado de recepción de postulantes.
                                    </p>
                                </div>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40">
                                    {misOfertas.length} convocatorias
                                </span>
                            </div>

                            {misOfertas.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {misOfertas.map((o) => (
                                        <div
                                            key={o.id}
                                            className="p-4 rounded-2xl bg-theme-bg border border-theme-border space-y-3 flex flex-col justify-between"
                                        >
                                            <div className="space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4 className="font-extrabold text-sm text-theme-text leading-snug line-clamp-2">
                                                        {o.titulo}
                                                    </h4>
                                                    <span
                                                        className={`text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                                                            o.estado === 'PUBLICADA'
                                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                : o.estado === 'PENDIENTE_MODERACION'
                                                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                                                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                        }`}
                                                    >
                                                        {o.estado}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-theme-text/60 line-clamp-2">{o.descripcion}</p>

                                                <div className="flex flex-wrap items-center gap-2 text-[10px] text-theme-text/50">
                                                    <span>📍 {o.modalidad}</span>
                                                    <span>•</span>
                                                    <span>💼 {o.tipo_contrato}</span>
                                                    <span>•</span>
                                                    <span className="font-mono font-bold text-theme-text/70">
                                                        Bs. {parseFloat(o.salario).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-theme-border">
                                                <span className="font-bold text-blue-600 dark:text-blue-400">
                                                    👥 {o.postulaciones?.length || 0} candidatos
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    {o.estado === 'PUBLICADA' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => cambiarEstadoOferta(o.id, 'CERRADA')}
                                                            className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                                                            title="Cerrar recepción de postulaciones"
                                                        >
                                                            Pausar
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => cambiarEstadoOferta(o.id, 'PUBLICADA')}
                                                            className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
                                                            title="Reactivar publicación"
                                                        >
                                                            Reactivar
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={route('ofertas.show', o.id)}
                                                        className="text-blue-600 font-bold hover:underline"
                                                    >
                                                        Ver Oferta →
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 text-theme-text/50 text-xs">
                                    Aún no has registrado ofertas de empleo. Utiliza el formulario superior para crear la primera.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* PESTAÑA 3: MÓDULO DE PAGOS, PLANES Y SUSCRIPCIÓN     */}
                {/* ==================================================== */}
                {(activeTab === 'planes' || activeTab === 'todos') && (
                    <div className="space-y-6 animate-fade-in">
                        {/* ESTADO ACTUAL DE LA SUSCRIPCIÓN */}
                        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6 border border-blue-800/50">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-500 text-white uppercase tracking-wider">
                                        Membresía Empresarial
                                    </span>
                                    <span className="text-xs text-blue-200">
                                        Válido hasta: {currentSub?.fecha_fin || 'Vigente'}
                                    </span>
                                </div>
                                <h2 className="text-2xl font-black tracking-tight">
                                    Plan {currentSub?.plan?.nombre || 'Básico Gratuito'}
                                </h2>
                                <p className="text-xs text-blue-200/90 max-w-xl leading-relaxed">
                                    {currentSub?.plan?.descripcion || 'Disfruta de publicación de convocatorias institucionales, recepción directa de currículums universitarios y coordinación de entrevistas.'}
                                </p>
                            </div>

                            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shrink-0">
                                <span className="text-xs uppercase font-bold text-blue-200 block">Límite de Ofertas</span>
                                <span className="text-3xl font-black mt-1 block">
                                    {ofertasActivasCount} / {limiteOfertas}
                                </span>
                                <span className="text-[10px] text-blue-300 block mt-1">Convocatorias activas</span>
                            </div>
                        </div>

                        {/* CATÁLOGO DE PLANES DISPONIBLES */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border pb-3">
                                <div>
                                    <h3 className="text-base font-black text-theme-text flex items-center gap-2">
                                        <CreditCardIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <span>Catálogo de Planes y Suscripción</span>
                                    </h3>
                                    <p className="text-xs text-theme-text/60">
                                        Selecciona el plan que mejor se adapte a las necesidades de reclutamiento de tu organización.
                                    </p>
                                </div>
                                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                    Pasarela Simulada Activa
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {planes.map((plan) => {
                                    const isCurrent = currentSub?.plan_id === plan.id;
                                    return (
                                        <div
                                            key={plan.id}
                                            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                                                isCurrent
                                                    ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 shadow-md ring-2 ring-blue-500/20'
                                                    : 'border-theme-border bg-theme-bg/60 hover:border-blue-500/50'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-xs font-black uppercase tracking-wider text-theme-text/70">
                                                        {plan.nombre}
                                                    </span>
                                                    {isCurrent && (
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                                                            Activo
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mb-3">
                                                    <span className="text-2xl font-black text-theme-text">
                                                        {parseFloat(plan.precio) === 0 ? 'Gratis' : `${plan.precio} BOB`}
                                                    </span>
                                                    <span className="text-[11px] text-theme-text/50"> / {plan.duracion_dias || 30} días</span>
                                                </div>
                                                <p className="text-xs text-theme-text/60 mb-4 leading-relaxed">
                                                    {plan.descripcion}
                                                </p>
                                                <ul className="text-xs text-theme-text/70 space-y-1.5 mb-6">
                                                    <li className="flex items-center gap-1.5">
                                                        <span className="text-emerald-500 font-bold">✓</span> Hasta {plan.limite_ofertas} ofertas
                                                    </li>
                                                    <li className="flex items-center gap-1.5">
                                                        <span className="text-emerald-500 font-bold">✓</span> Publicación {plan.requiere_moderacion ? 'moderada' : 'inmediata'}
                                                    </li>
                                                    <li className="flex items-center gap-1.5">
                                                        <span className="text-emerald-500 font-bold">✓</span> Chat directo con postulantes
                                                    </li>
                                                    <li className="flex items-center gap-1.5">
                                                        <span className="text-emerald-500 font-bold">✓</span> Videollamadas Google Meet
                                                    </li>
                                                </ul>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleSelectPlan(plan)}
                                                className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer ${
                                                    isCurrent
                                                        ? 'bg-theme-card border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                                                }`}
                                            >
                                                {isCurrent ? 'Renovar Plan' : 'Adquirir Plan'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* HISTORIAL DE TRANSACCIONES / PAGOS */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-3">
                            <h3 className="text-base font-black text-theme-text flex items-center gap-2">
                                <ClockIcon className="w-4 h-4 text-theme-text/60" />
                                <span>Historial de Pagos y Facturación Electrónica</span>
                            </h3>

                            {pagosRecientes && pagosRecientes.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-theme-text">
                                        <thead className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-black">
                                            <tr>
                                                <th className="py-2.5 px-3">Referencia</th>
                                                <th className="py-2.5 px-3">Plan</th>
                                                <th className="py-2.5 px-3">Monto</th>
                                                <th className="py-2.5 px-3">Método</th>
                                                <th className="py-2.5 px-3">Fecha</th>
                                                <th className="py-2.5 px-3 text-right">Estado</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-theme-border/60">
                                            {pagosRecientes.map((pago) => (
                                                <tr key={pago.id} className="hover:bg-theme-bg/50">
                                                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                                                        {pago.referencia_pago}
                                                    </td>
                                                    <td className="py-2.5 px-3 font-bold">
                                                        {pago.suscripcion?.plan?.nombre || 'Suscripción'}
                                                    </td>
                                                    <td className="py-2.5 px-3 font-mono font-bold">
                                                        Bs. {parseFloat(pago.monto).toFixed(2)}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-theme-text/70">
                                                        {pago.metodo_pago}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-theme-text/60">
                                                        {new Date(pago.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-right">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                            {pago.estado}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-6 text-theme-text/50 text-xs">
                                    No se registran transacciones previas en tu cuenta.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* ==================================================== */}
            {/* MODAL DE PAGO ELECTRÓNICO (PASARELA SIMULADA)        */}
            {/* ==================================================== */}
            {showPaymentModal && selectedPlan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-theme-border pb-3">
                            <div>
                                <h3 className="font-black text-base text-theme-text">
                                    Adquirir {selectedPlan.nombre}
                                </h3>
                                <p className="text-xs text-theme-text/60">
                                    Total a pagar: <strong className="text-blue-600 text-sm">{selectedPlan.precio} BOB</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPaymentModal(false)}
                                className="text-theme-text/50 hover:text-red-500 text-xl font-bold cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {/* SELECTOR DE MÉTODO DE PAGO */}
                        <div className="space-y-2">
                            <label className="block text-xs font-bold text-theme-text">
                                Selecciona Método de Pago:
                            </label>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('QR_PAGOFACIL')}
                                    className={`p-3 rounded-xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                                        paymentMethod === 'QR_PAGOFACIL'
                                            ? 'border-blue-600 bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/20'
                                            : 'border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <QrCodeIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    <span>PagoFácil QR</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('TARJETA')}
                                    className={`p-3 rounded-xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                                        paymentMethod === 'TARJETA'
                                            ? 'border-blue-600 bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/20'
                                            : 'border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <CreditCardIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    <span>Tarjeta Débito/Crédito</span>
                                </button>
                            </div>
                        </div>

                        {/* VISTA SEGÚN MÉTODO */}
                        {paymentMethod === 'QR_PAGOFACIL' ? (
                            <div className="text-center p-4 bg-theme-bg rounded-2xl border border-theme-border space-y-3">
                                <div className="inline-block p-3 bg-white rounded-2xl shadow-md">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                                            `PAGOFACIL-BOLIVIA|${empresa?.id}|${selectedPlan.id}|${selectedPlan.precio}BOB|${Date.now()}`
                                        )}`}
                                        alt="QR de Pago"
                                        className="w-40 h-40 mx-auto"
                                    />
                                </div>
                                <p className="text-[11px] text-theme-text/60">
                                    Escanea este código QR desde tu app bancaria (Banco Unión, BCP, BNB, Banco FIE, etc.) para procesar la transacción.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3 text-xs">
                                <div>
                                    <label className="block font-bold text-theme-text mb-1">Nombre en la Tarjeta</label>
                                    <input
                                        type="text"
                                        placeholder="Ej. CARLOS MENDOZA"
                                        value={cardData.titular}
                                        onChange={(e) => setCardData({ ...cardData, titular: e.target.value })}
                                        className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-theme-text mb-1">Número de Tarjeta (16 dígitos)</label>
                                    <input
                                        type="text"
                                        maxLength={16}
                                        placeholder="4000 1234 5678 9010"
                                        value={cardData.numero}
                                        onChange={(e) => setCardData({ ...cardData, numero: e.target.value })}
                                        className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 font-mono text-xs focus:ring-blue-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1">Expira (MM/AA)</label>
                                        <input
                                            type="text"
                                            maxLength={5}
                                            placeholder="12/28"
                                            value={cardData.expira}
                                            onChange={(e) => setCardData({ ...cardData, expira: e.target.value })}
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1">CVV</label>
                                        <input
                                            type="password"
                                            maxLength={4}
                                            placeholder="123"
                                            value={cardData.cvv}
                                            onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                                            className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 font-mono text-xs focus:ring-blue-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowPaymentModal(false)}
                                className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleProcessPayment}
                                disabled={processingPayment}
                                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md disabled:opacity-50 cursor-pointer"
                            >
                                {processingPayment ? 'Procesando...' : `Confirmar Pago (${selectedPlan.precio} BOB)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================================================== */}
            {/* MODAL DE ENTREVISTA (GOOGLE MEET)                    */}
            {/* ==================================================== */}
            {showEntrevistaModal && selectedPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-theme-border pb-3">
                            <h3 className="font-black text-base text-theme-text">Agendar Entrevista Laboral</h3>
                            <button
                                type="button"
                                onClick={() => setShowEntrevistaModal(false)}
                                className="text-theme-text/50 hover:text-red-500 text-xl font-bold cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={submitEntrevista} className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-theme-text mb-1">Fecha y Hora *</label>
                                <input
                                    type="datetime-local"
                                    value={entrevistaData.fecha_hora}
                                    onChange={(e) => setEntrevistaData('fecha_hora', e.target.value)}
                                    required
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-theme-text mb-1">Modalidad</label>
                                <select
                                    value={entrevistaData.modalidad}
                                    onChange={(e) => setEntrevistaData('modalidad', e.target.value)}
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500 cursor-pointer"
                                >
                                    <option value="VIRTUAL">Virtual (Google Meet / Teams)</option>
                                    <option value="PRESENCIAL">Presencial (Oficinas de la Empresa)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-bold text-theme-text mb-1">Lugar o Enlace de Reunión *</label>
                                <input
                                    type="text"
                                    value={entrevistaData.lugar_o_enlace}
                                    onChange={(e) => setEntrevistaData('lugar_o_enlace', e.target.value)}
                                    required
                                    placeholder="https://meet.google.com/xxx-yyyy-zzz o Sala de Conferencias"
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-theme-text mb-1">Entrevistador Responsable *</label>
                                <input
                                    type="text"
                                    value={entrevistaData.entrevistador}
                                    onChange={(e) => setEntrevistaData('entrevistador', e.target.value)}
                                    required
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-theme-text mb-1">Instrucciones o Indicaciones</label>
                                <textarea
                                    value={entrevistaData.mensaje_indicaciones}
                                    onChange={(e) => setEntrevistaData('mensaje_indicaciones', e.target.value)}
                                    rows="2"
                                    className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowEntrevistaModal(false)}
                                    className="flex-1 py-2 rounded-xl border border-theme-border text-theme-text font-bold cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingEntrevista}
                                    className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
                                >
                                    {processingEntrevista ? 'Agendando...' : 'Confirmar Cita'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==================================================== */}
            {/* MODAL: EVALUACIÓN DE DESEMPEÑO DE PASANTÍA (1 AL 10) */}
            {/* EXCLUSIVO PARA EMPRESA Y DIRECTOR DE CARRERA        */}
            {/* ==================================================== */}
            {showEvaluacionModal && evaluandoPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        {/* Header del Modal */}
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xl">⭐</span>
                                    <h3 className="font-black text-lg text-theme-text">
                                        Evaluación de Desempeño de Pasantía
                                    </h3>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                                        🔒 Sección Confidencial: Solo Dirección & Empresa
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                        Escala 1 al 10
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowEvaluacionModal(false)}
                                className="text-theme-text/40 hover:text-red-500 text-2xl font-bold cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Ficha Resumen del Pasante */}
                        <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border flex items-center gap-3">
                            <img
                                src={
                                    evaluandoPostulacion.estudiante?.user?.foto_perfil ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        evaluandoPostulacion.estudiante?.user?.name || 'P'
                                    )}&background=2563eb&color=fff&bold=true`
                                }
                                alt="Pasante"
                                className="w-11 h-11 rounded-xl object-cover border border-theme-border shadow-xs"
                            />
                            <div className="flex-1 min-w-0">
                                <h4 className="font-black text-sm text-theme-text truncate">
                                    {evaluandoPostulacion.estudiante?.user?.name}
                                </h4>
                                <p className="text-[11px] text-theme-text/60 truncate">
                                    {evaluandoPostulacion.estudiante?.carrera || 'Ingeniería'} • RU: {evaluandoPostulacion.estudiante?.ru || 'S/R'}
                                </p>
                                <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 truncate">
                                    Puesto: {evaluandoPostulacion.oferta?.titulo}
                                </p>
                            </div>
                        </div>

                        {/* Aviso de Confidencialidad */}
                        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-900 dark:text-purple-300 leading-relaxed flex items-start gap-2">
                            <span className="text-base shrink-0">🛡️</span>
                            <span>
                                <strong>Garantía de privacidad:</strong> Este informe y nota (1 al 10) se transmiten directamente al sistema del Director de Carrera para la convalidación académica de la pasantía. <strong>El estudiante NO podrá visualizar esta evaluación.</strong>
                            </span>
                        </div>

                        <form onSubmit={submitEvaluacion} className="space-y-5">
                            {/* NOTA GENERAL (1 AL 10) */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-black text-theme-text">
                                        Calificación General del Desempeño (1 al 10) *
                                    </label>
                                    <span
                                        className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                                            evalForm.calificacion_general >= 9
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                : evalForm.calificacion_general >= 7
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                                                : evalForm.calificacion_general >= 5
                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                        }`}
                                    >
                                        Nota: {evalForm.calificacion_general} / 10 •{' '}
                                        {evalForm.calificacion_general >= 9
                                            ? 'Excelente'
                                            : evalForm.calificacion_general >= 7
                                            ? 'Bueno'
                                            : evalForm.calificacion_general >= 5
                                            ? 'Regular'
                                            : 'Insuficiente'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                                        const isSelected = parseInt(evalForm.calificacion_general, 10) === num;
                                        return (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => setEvalForm({ ...evalForm, calificacion_general: num })}
                                                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                                    isSelected
                                                        ? num >= 8
                                                            ? 'bg-emerald-600 text-white shadow-md scale-105'
                                                            : num >= 6
                                                            ? 'bg-blue-600 text-white shadow-md scale-105'
                                                            : 'bg-amber-600 text-white shadow-md scale-105'
                                                        : 'bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                }`}
                                            >
                                                {num}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* CRITERIOS ESPECÍFICOS (1 AL 10) */}
                            <div className="p-4 rounded-2xl bg-theme-bg border border-theme-border space-y-3">
                                <h4 className="text-xs font-black text-theme-text uppercase tracking-wider">
                                    Evaluación por Criterios (1 al 10)
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Rendimiento Técnico</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {evalForm.criterios.desempeno_tecnico}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={evalForm.criterios.desempeno_tecnico}
                                            onChange={(e) =>
                                                setEvalForm({
                                                    ...evalForm,
                                                    criterios: {
                                                        ...evalForm.criterios,
                                                        desempeno_tecnico: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Puntualidad y Plazos</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {evalForm.criterios.puntualidad_plazos}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={evalForm.criterios.puntualidad_plazos}
                                            onChange={(e) =>
                                                setEvalForm({
                                                    ...evalForm,
                                                    criterios: {
                                                        ...evalForm.criterios,
                                                        puntualidad_plazos: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Proactividad e Iniciativa</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {evalForm.criterios.proactividad}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={evalForm.criterios.proactividad}
                                            onChange={(e) =>
                                                setEvalForm({
                                                    ...evalForm,
                                                    criterios: {
                                                        ...evalForm.criterios,
                                                        proactividad: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex justify-between font-bold text-theme-text mb-1 text-[11px]">
                                            <span>Trabajo en Equipo</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-mono">
                                                {evalForm.criterios.trabajo_equipo}/10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={evalForm.criterios.trabajo_equipo}
                                            onChange={(e) =>
                                                setEvalForm({
                                                    ...evalForm,
                                                    criterios: {
                                                        ...evalForm.criterios,
                                                        trabajo_equipo: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full accent-blue-600 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* INFORME CUALITATIVO / COMENTARIOS */}
                            <div>
                                <label className="block text-xs font-black text-theme-text mb-1">
                                    Informe Cualitativo del Tutor / Comentarios para la Dirección *
                                </label>
                                <textarea
                                    value={evalForm.comentarios}
                                    onChange={(e) => setEvalForm({ ...evalForm, comentarios: e.target.value })}
                                    required
                                    rows="3"
                                    placeholder="Describe los proyectos realizados por el pasante, sus fortalezas técnicas, cumplimiento de objetivos y recomendaciones para su titulación..."
                                    className="w-full rounded-2xl bg-theme-bg border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                                <span className="text-[10px] text-theme-text/50">
                                    Mínimo 5 caracteres. Este texto será visible en la Ficha de Convalidación de la Dirección de Carrera.
                                </span>
                            </div>

                            {/* RECOMENDACIÓN PARA CONTRATACIÓN */}
                            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-theme-bg border border-theme-border">
                                <div>
                                    <h5 className="text-xs font-bold text-theme-text">
                                        ¿Recomienda la contratación laboral de este pasante al graduarse?
                                    </h5>
                                    <p className="text-[11px] text-theme-text/50">
                                        Información para el registro de inserción laboral de la facultad.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setEvalForm({ ...evalForm, recomendaria: true })}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                            evalForm.recomendaria
                                                ? 'bg-emerald-600 text-white shadow-sm'
                                                : 'bg-theme-card border border-theme-border text-theme-text/70'
                                        }`}
                                    >
                                        ✓ Sí
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setEvalForm({ ...evalForm, recomendaria: false })}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                            !evalForm.recomendaria
                                                ? 'bg-red-600 text-white shadow-sm'
                                                : 'bg-theme-card border border-theme-border text-theme-text/70'
                                        }`}
                                    >
                                        ✕ No
                                    </button>
                                </div>
                            </div>

                            {/* BOTONES DE ACCIÓN */}
                            <div className="flex items-center gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowEvaluacionModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingEvaluacion}
                                    className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {savingEvaluacion ? (
                                        <span>Remitiendo a Dirección...</span>
                                    ) : (
                                        <>
                                            <span>Remitir Evaluación (1-10) a Dirección</span>
                                            <span>📤</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
