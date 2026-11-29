import CarreraOptions from '../../Components/CarreraOptions.jsx';
import { appPath } from '../../appPath.js';
import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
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
    MegaphoneIcon,
    TrashIcon,
    PlusIcon,
    LinkIcon,
    EyeIcon,
    StarIcon,
} from '../../Components/Icons';
import { Chart, registerables } from 'chart.js';
import Swal from 'sweetalert2';

Chart.register(...registerables);

// Formateador de fecha seguro a formato DD/MM/AA (ej: 09/12/26)
const formatFecha = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    try {
        const str = String(dateStr).trim();
        const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (isoMatch) {
            const [, yyyy, mm, dd] = isoMatch;
            return `${dd}/${mm}/${yyyy.slice(-2)}`;
        }
        const usMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
        if (usMatch) {
            let [, p1, p2, yr] = usMatch;
            let n1 = parseInt(p1, 10);
            let n2 = parseInt(p2, 10);
            let y = yr.length === 4 ? yr.slice(-2) : yr;
            if (n1 > 12 && n2 <= 12) {
                return `${String(n1).padStart(2, '0')}/${String(n2).padStart(2, '0')}/${y}`;
            }
            return `${String(n2).padStart(2, '0')}/${String(n1).padStart(2, '0')}/${y}`;
        }
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const anio = String(d.getFullYear()).slice(-2);
        return `${dia}/${mes}/${anio}`;
    } catch {
        return dateStr;
    }
};

export default function Admin({
    metricas = {},
    bitacoras = [],
    visitasPaginas = [],
    metricasEmpleos = [],
    metricasEstudiantes = [],
    graficoAreas = [],
    graficoPostulaciones = [],
    ofertasRecientes = [],
    pasantias = [],
    metricasPasantias = {},
    empresasFinanzas = [],
    citasValidacion = [],
    metricasFinancieras = {},
    pagosRecientes = [],
    estudiantesSeguimiento = [],
    rankingEmpresas = [],
    comunicados = [],
    planes = [],
    isSecretaria = false,
    initialTab = 'resumen',
}) {
    // Control de pestañas: 'resumen', 'bitacora', 'visitas', 'ofertas', 'pasantias', 'finanzas', 'estudiantes', 'calificaciones', 'todos'
    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const t = urlParams.get('tab');
            if (t) return t;
        }
        return initialTab || 'resumen';
    });

    const [subTabMetricas, setSubTabMetricas] = useState('empleos'); // 'empleos' | 'estudiantes' | 'paginas'
    const [selectedEstudianteFicha, setSelectedEstudianteFicha] = useState(null);

    // Modal edición de membresía / plan institucional (Dirección)
    const [editingSubEmpresa, setEditingSubEmpresa] = useState(null);
    const [subFormData, setSubFormData] = useState({
        plan_id: '',
        estado: 'ACTIVA',
        fecha_fin: '',
    });
    const [savingSub, setSavingSub] = useState(false);

    const handleOpenEditSub = (emp) => {
        const ultSub = emp.suscripciones && emp.suscripciones.length > 0 ? emp.suscripciones[emp.suscripciones.length - 1] : null;
        setEditingSubEmpresa(emp);
        setSubFormData({
            plan_id: ultSub?.plan_id || (planes[0]?.id || 1),
            estado: ultSub?.estado || 'ACTIVA',
            fecha_fin: ultSub?.fecha_fin ? ultSub.fecha_fin.split('T')[0] : new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
        });
    };

    const handleSaveSub = (e) => {
        e.preventDefault();
        if (!editingSubEmpresa) return;
        setSavingSub(true);
        router.post(route('dashboard.empresas.suscripcion', editingSubEmpresa.id), subFormData, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingSubEmpresa(null);
                Swal.fire({
                    icon: 'success',
                    title: 'Membresía Actualizada',
                    text: 'El plan institucional de la empresa fue actualizado exitosamente.',
                    confirmButtonColor: '#2563eb',
                });
            },
            onError: (errors) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: Object.values(errors)[0] || 'No se pudo actualizar la suscripción.',
                    confirmButtonColor: '#dc2626',
                });
            },
            onFinish: () => setSavingSub(false),
        });
    };

    const { url: pageUrl } = usePage();

    useEffect(() => {
        if (!pageUrl) return;
        const currentUrl = new URL(pageUrl, window.location.origin);
        const query = currentUrl.searchParams.get('tab');
        if (query) {
            setActiveTab(query);
        } else if (appPath(currentUrl.pathname) === new URL(route('dashboard')).pathname) {
            setActiveTab('resumen');
        }
    }, [pageUrl]);

    useEffect(() => {
        if (initialTab) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    useEffect(() => {
        const handleLocationChange = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const t = urlParams.get('tab');
            if (t) {
                setActiveTab(t);
            } else if (route().current('dashboard')) {
                setActiveTab('resumen');
            }

            const subtabParam = urlParams.get('subtab');
            if (subtabParam === 'pendientes') {
                setFiltroEmpresas('PENDIENTES');
            }

            // Si la URL solicita abrir la ficha de un estudiante (desde notificaciones)
            const ruParam = urlParams.get('ru');
            const estIdParam = urlParams.get('estudiante_id');
            if (ruParam || estIdParam) {
                const found = (estudiantesSeguimiento || []).find(
                    (e) => String(e.registro_universitario) === String(ruParam) || String(e.id) === String(estIdParam)
                );
                if (found) setSelectedEstudianteFicha(found);
            }
        };

        handleLocationChange();
        window.addEventListener('popstate', handleLocationChange);
        return () => window.removeEventListener('popstate', handleLocationChange);
    }, []);

    const setTab = (tab) => {
        setActiveTab(tab);
        const url = new URL(window.location);
        if (tab === 'resumen') {
            url.searchParams.delete('tab');
        } else {
            url.searchParams.set('tab', tab);
        }
        window.history.replaceState({}, '', url);
    };

    const [searchBitacora, setSearchBitacora] = useState('');
    const [filterAction, setFilterAction] = useState('TODOS');
    const [searchPasantia, setSearchPasantia] = useState('');
    const [selectedFichaPasantia, setSelectedFichaPasantia] = useState(null);

    // Módulo de Seguimiento de Estudiantes State
    const [searchEstudiante, setSearchEstudiante] = useState('');
    const [filtroEstadoEstudiante, setFiltroEstadoEstudiante] = useState('TODOS');
    const [filtroCvEstudiante, setFiltroCvEstudiante] = useState('TODOS');
    const [expandedEstudianteId, setExpandedEstudianteId] = useState(null);

    // Módulo de Comunicados & Banners de Portada State
    const [comunicadosList, setComunicadosList] = useState(comunicados || []);
    useEffect(() => {
        setComunicadosList(comunicados || []);
    }, [comunicados]);

    // Módulo de Calificaciones a Empresas (Supervisión Director) State
    const [searchCalifEmpresas, setSearchCalifEmpresas] = useState('');
    const [expandedCalifEmpresaId, setExpandedCalifEmpresaId] = useState(null);

    const [formComunicado, setFormComunicado] = useState({
        titulo: '',
        categoria: 'CONVOCATORIA OFICIAL',
        carrera: 'Todas las Carreras FICCT',
        imagen_tipo: 'url',
        imagen_url: '',
        imagen_file: null,
        redirigir: true,
        enlace_url: '/ofertas',
    });
    const [previewImage, setPreviewImage] = useState('');
    const [submittingComunicado, setSubmittingComunicado] = useState(false);
    const [filtroComunicado, setFiltroComunicado] = useState('TODOS');
    const [searchComunicado, setSearchComunicado] = useState('');

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormComunicado((prev) => ({ ...prev, imagen_file: file }));
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleSubirComunicado = (e) => {
        e.preventDefault();
        if (!formComunicado.titulo.trim()) {
            Swal.fire({ icon: 'warning', title: 'Campo Requerido', text: 'Por favor ingresa un título para el comunicado.' });
            return;
        }

        if (formComunicado.imagen_tipo === 'url' && !formComunicado.imagen_url.trim()) {
            Swal.fire({ icon: 'warning', title: 'Imagen Requerida', text: 'Por favor ingresa la URL de la imagen del banner.' });
            return;
        }

        if (formComunicado.imagen_tipo === 'archivo' && !formComunicado.imagen_file) {
            Swal.fire({ icon: 'warning', title: 'Imagen Requerida', text: 'Por favor selecciona un archivo de imagen.' });
            return;
        }

        setSubmittingComunicado(true);
        const data = new FormData();
        data.append('titulo', formComunicado.titulo);
        data.append('categoria', formComunicado.categoria);
        data.append('carrera', formComunicado.carrera);
        data.append('redirigir', formComunicado.redirigir ? '1' : '0');
        data.append('enlace_url', formComunicado.redirigir ? (formComunicado.enlace_url || '/ofertas') : '');

        if (formComunicado.imagen_tipo === 'archivo' && formComunicado.imagen_file) {
            data.append('imagen', formComunicado.imagen_file);
        } else {
            data.append('imagen_url', formComunicado.imagen_url);
        }

        router.post(route('dashboard.comunicados.store'), data, {
            forceFormData: true,
            onSuccess: () => {
                setSubmittingComunicado(false);
                setFormComunicado({
                    titulo: '',
                    categoria: 'CONVOCATORIA OFICIAL',
                    carrera: 'Todas las Carreras FICCT',
                    imagen_tipo: 'url',
                    imagen_url: '',
                    imagen_file: null,
                    redirigir: true,
                    enlace_url: '/ofertas',
                });
                setPreviewImage('');
                Swal.fire({
                    icon: 'success',
                    title: '¡Banner Publicado!',
                    text: 'El comunicado se proyectará en el carrusel de la portada sin texto invasivo encima.',
                    timer: 3000,
                    showConfirmButton: false,
                });
            },
            onError: (err) => {
                setSubmittingComunicado(false);
                Swal.fire({
                    icon: 'error',
                    title: 'Error al Publicar',
                    text: Object.values(err)[0] || 'Ocurrió un error al guardar el comunicado.',
                });
            },
        });
    };

    const handleToggleActivoComunicado = (c) => {
        router.patch(route('dashboard.comunicados.toggle_activo', c.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'info',
                    title: c.activo ? 'Comunicado Ocultado de Portada' : 'Comunicado Activado en Portada',
                    timer: 2000,
                    showConfirmButton: false,
                });
            },
        });
    };

    const handleToggleRedirigirComunicado = (c) => {
        router.patch(route('dashboard.comunicados.toggle_redirigir', c.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'info',
                    title: c.redirigir ? 'Redirección Desactivada (Solo Imagen)' : 'Redirección Activada',
                    timer: 2000,
                    showConfirmButton: false,
                });
            },
        });
    };

    const handleEliminarComunicado = (c) => {
        Swal.fire({
            title: '¿Eliminar Comunicado?',
            text: `Se eliminará "${c.titulo}" de la portada de FICCT-JOBS. Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Sí, Eliminar Banner',
            cancelButtonText: 'Cancelar',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('dashboard.comunicados.destroy', c.id), {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire('Eliminado', 'El comunicado ha sido removido.', 'success');
                    },
                });
            }
        });
    };

    const filteredEstudiantesSeguimiento = useMemo(() => {
        let list = estudiantesSeguimiento || [];
        if (filtroEstadoEstudiante !== 'TODOS') {
            list = list.filter((e) => e.estado_laboral === filtroEstadoEstudiante);
        }
        if (filtroCvEstudiante !== 'TODOS') {
            list = list.filter((e) => {
                const st = e.cv_estado || (e.cv_url ? 'PENDIENTE' : 'SIN_CV');
                return st === filtroCvEstudiante;
            });
        }
        if (!searchEstudiante.trim()) return list;
        const q = searchEstudiante.toLowerCase().trim();
        return list.filter((e) => {
            const nom = e.nombre?.toLowerCase() || '';
            const ru = e.registro_universitario?.toLowerCase() || '';
            const car = e.carrera?.toLowerCase() || '';
            const emp = e.pasantia_actual?.empresa?.toLowerCase() || '';
            return nom.includes(q) || ru.includes(q) || car.includes(q) || emp.includes(q);
        });
    }, [estudiantesSeguimiento, filtroEstadoEstudiante, filtroCvEstudiante, searchEstudiante]);

    const handleValidarCv = (estudianteId, accion) => {
        if (accion === 'APROBAR') {
            Swal.fire({
                title: '¿Otorgar Visto Bueno Oficial?',
                text: 'El CV en PDF de este estudiante quedará aprobado institucionalmente y habilitado para que las empresas empleadoras lo vean en sus postulaciones.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#64748b',
                confirmButtonText: '✓ Sí, Otorgar Visto Bueno',
                cancelButtonText: 'Cancelar',
            }).then((res) => {
                if (res.isConfirmed) {
                    router.post(route('dashboard.estudiantes.validar_cv', estudianteId), {
                        accion: 'APROBAR',
                    }, {
                        preserveScroll: true,
                        onSuccess: () => {
                            if (selectedEstudianteFicha && selectedEstudianteFicha.id === estudianteId) {
                                setSelectedEstudianteFicha((prev) => ({
                                    ...prev,
                                    cv_estado: 'APROBADO',
                                    cv_observaciones: null,
                                }));
                            }
                        },
                    });
                }
            });
        } else {
            Swal.fire({
                title: 'Observar Curriculum Vitae',
                text: 'Ingresa las observaciones o correcciones académicas requeridas en el CV del estudiante:',
                input: 'textarea',
                inputPlaceholder: 'Ej: El CV no especifica carrera ni materias aprobadas, o el documento está desactualizado...',
                showCancelButton: true,
                confirmButtonColor: '#f59e0b',
                cancelButtonColor: '#64748b',
                confirmButtonText: 'Registrar Observación',
                cancelButtonText: 'Cancelar',
                inputValidator: (value) => {
                    if (!value || !value.trim()) {
                        return 'Debes ingresar el motivo de la observación.';
                    }
                },
            }).then((res) => {
                if (res.isConfirmed && res.value) {
                    router.post(route('dashboard.estudiantes.validar_cv', estudianteId), {
                        accion: 'OBSERVAR',
                        observaciones: res.value.trim(),
                    }, {
                        preserveScroll: true,
                        onSuccess: () => {
                            if (selectedEstudianteFicha && selectedEstudianteFicha.id === estudianteId) {
                                setSelectedEstudianteFicha((prev) => ({
                                    ...prev,
                                    cv_estado: 'OBSERVADO',
                                    cv_observaciones: res.value.trim(),
                                }));
                            }
                        },
                    });
                }
            });
        }
    };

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
    const [filtroEmpresas, setFiltroEmpresas] = useState(() => {
        if (typeof window !== 'undefined') {
            const p = new URLSearchParams(window.location.search).get('subtab');
            if (p === 'pendientes') return 'PENDIENTES';
        }
        return 'TODAS';
    }); // 'TODAS', 'PENDIENTES', 'VERIFICADAS'

    const filteredEmpresas = useMemo(() => {
        if (!empresasFinanzas) return [];
        let list = empresasFinanzas;
        if (filtroEmpresas === 'PENDIENTES') {
            list = list.filter((e) => !e.verificada);
        } else if (filtroEmpresas === 'VERIFICADAS') {
            list = list.filter((e) => e.verificada);
        }
        if (!searchEmpresa.trim()) return list;
        const q = searchEmpresa.toLowerCase();
        return list.filter((e) => {
            const nom = e.nombre_comercial?.toLowerCase() || '';
            const raz = e.razon_social?.toLowerCase() || '';
            const nit = e.nit?.toLowerCase() || '';
            const sec = e.sector_industrial?.toLowerCase() || '';
            return nom.includes(q) || raz.includes(q) || nit.includes(q) || sec.includes(q);
        });
    }, [empresasFinanzas, searchEmpresa, filtroEmpresas]);

    const filteredCitas = useMemo(() => {
        if (!citasValidacion) return [];
        let list = citasValidacion;
        if (filtroEmpresas === 'PENDIENTES') {
            list = list.filter((c) => c.estado === 'PENDIENTE');
        } else if (filtroEmpresas === 'VERIFICADAS') {
            list = list.filter((c) => c.estado === 'APROBADA' || c.estado === 'ATENDIDA');
        }
        if (!searchEmpresa.trim()) return list;
        const q = searchEmpresa.toLowerCase();
        return list.filter((c) => {
            const nom = c.empresa_nombre?.toLowerCase() || '';
            const rep = c.representante?.toLowerCase() || '';
            const nit = c.nit?.toLowerCase() || '';
            const email = c.email?.toLowerCase() || '';
            return nom.includes(q) || rep.includes(q) || nit.includes(q) || email.includes(q);
        });
    }, [citasValidacion, searchEmpresa, filtroEmpresas]);

    const handleActualizarCita = (citaId, nuevoEstado) => {
        Swal.fire({
            title: `¿Confirmar: ${nuevoEstado}?`,
            text: nuevoEstado === 'APROBADA'
                ? 'La solicitud se marcará como acreditada/aprobada institucionalmente.'
                : 'Se actualizará el estado de la solicitud.',
            icon: nuevoEstado === 'APROBADA' ? 'success' : 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: nuevoEstado === 'APROBADA' ? '#10b981' : '#ef4444',
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(
                    route('dashboard.citas.estado', citaId),
                    { estado: nuevoEstado },
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            Swal.fire({
                                icon: 'success',
                                title: 'Solicitud Actualizada',
                                text: `La solicitud fue marcada como ${nuevoEstado}.`,
                                timer: 2000,
                                showConfirmButton: false,
                            });
                        },
                        onError: (err) => {
                            Swal.fire({
                                icon: 'error',
                                title: 'Error',
                                text: Object.values(err)[0] || 'No se pudo actualizar la solicitud.',
                            });
                        },
                    }
                );
            }
        });
    };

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
        const esParaAcreditar = !empresa.verificada;
        Swal.fire({
            title: esParaAcreditar ? '¿Acreditar Empresa Oficialmente?' : '¿Desmarcar Verificación?',
            text: esParaAcreditar
                ? `Al acreditar a "${empresa.nombre_comercial}", su cuenta quedará habilitada para publicar y sus vacantes preliminares se publicarán automáticamente para los estudiantes.`
                : `¿Estás seguro de desmarcar la verificación de "${empresa.nombre_comercial}"?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: esParaAcreditar ? '✓ Sí, Acreditar Empresa' : 'Sí, desverificar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: esParaAcreditar ? '#10b981' : '#ef4444',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('dashboard.empresas.verificar', empresa.id), {}, {
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: esParaAcreditar ? '¡Empresa Acreditada!' : 'Estado Actualizado',
                            text: esParaAcreditar
                                ? `${empresa.nombre_comercial} ha sido acreditada y sus vacantes ya están visibles en el catálogo universitario.`
                                : `Acreditación de ${empresa.nombre_comercial} modificada con éxito.`,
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

    const panelTitle = isSecretaria
        ? 'Panel de Secretaría Académica'
        : activeTab === 'calificaciones'
        ? 'Supervisión de Calificaciones a Empresas'
        : 'Panel de Dirección';
    const panelSubtitle = isSecretaria
        ? 'Gestión Operativa de Convocatorias, Seguimiento y Verificación de Estudiantes'
        : activeTab === 'calificaciones'
        ? 'Auditoría confidencial de evaluaciones emitidas por pasantes y estudiantes hacia empresas aliadas'
        : 'Supervisión Integral de Empleabilidad, Seguridad y Métricas';

    return (
        <DashboardLayout title={panelTitle} subtitle={panelSubtitle}>
            <Head title={`${panelTitle} - FICCT-JOBS`} />

            <div className="space-y-6 max-w-7xl mx-auto">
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
                )}
                {/* ==================================================== */}
                {/* SECCIÓN 3: TRÁFICO Y MÉTRICAS DE CONVERSIÓN (TAB: visitas) */}
                {/* ==================================================== */}
                {(activeTab === 'visitas' || activeTab === 'todos') && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-theme-border pb-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                        <ArrowTrendingUpIcon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-black text-theme-text">Métricas de Conversión y Tráfico Focalizado</h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-0.5">
                                    Supervisión de atracción de talento: comparativa de visitas vs postulaciones por vacante y visualizaciones de perfiles estudiantiles.
                                </p>
                            </div>

                            {/* Selector de sub-vistas de métricas */}
                            <div className="flex items-center gap-1.5 p-1 bg-theme-bg border border-theme-border rounded-2xl">
                                <button
                                    type="button"
                                    onClick={() => setSubTabMetricas('empleos')}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        subTabMetricas === 'empleos'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    💼 Empleos ({metricasEmpleos.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSubTabMetricas('estudiantes')}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        subTabMetricas === 'estudiantes'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    🎓 Perfiles Alumnos ({metricasEstudiantes.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSubTabMetricas('paginas')}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        subTabMetricas === 'paginas'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    🌐 Tráfico Web
                                </button>
                            </div>
                        </div>

                        {/* SUB-VISTA A: MÉTRICAS DE EMPLEOS (VISITAS VS POSTULACIONES) */}
                        {subTabMetricas === 'empleos' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-xs text-theme-text/60">
                                    <span>Tarjetas de rendimiento de convocatorias: visitas totales vs postulaciones registradas</span>
                                    <span className="font-bold text-theme-text">{metricasEmpleos.length} vacantes analizadas</span>
                                </div>

                                <div className="space-y-4">
                                    {metricasEmpleos.length > 0 ? (
                                        metricasEmpleos.map((emp) => (
                                            <div
                                                key={emp.id}
                                                className="p-5 rounded-3xl bg-theme-bg/60 border border-theme-border hover:border-blue-500/40 transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 group"
                                            >
                                                {/* IZQUIERDA: EMPRESA, TÍTULO Y BADGES */}
                                                <div className="flex items-start gap-4 flex-1">
                                                    <img
                                                        src={publicAsset(
                                                            emp.empresa_logo ||
                                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                emp.empresa
                                                            )}&background=0284c7&color=fff&bold=true`
                                                        )}
                                                        alt="Logo"
                                                        className="w-12 h-12 rounded-2xl object-cover border border-theme-border shrink-0 shadow-xs"
                                                        onError={(e) => {
                                                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                emp.empresa
                                                            )}&background=0284c7&color=fff&bold=true`;
                                                        }}
                                                    />

                                                    <div className="space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-xs font-black text-theme-text/80">
                                                                {emp.empresa}
                                                            </span>
                                                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-theme-card border border-theme-border text-theme-text/70">
                                                                {emp.area}
                                                            </span>
                                                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                                                {emp.modalidad}
                                                            </span>

                                                            {/* ESTADO DE VISIBILIDAD / AUTO-HIDE */}
                                                            {emp.estado_visibilidad === 'OCULTA' ? (
                                                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center gap-1">
                                                                    <span>🔒 Oculta (Cupo Lleno / Vencida)</span>
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                                                                    <span>✓ Visible en Portal</span>
                                                                </span>
                                                            )}
                                                        </div>

                                                        <Link
                                                            href={route('ofertas.show', emp.id)}
                                                            className="text-base font-black text-theme-text group-hover:text-blue-600 transition-colors block leading-tight"
                                                        >
                                                            {emp.titulo}
                                                        </Link>

                                                        <div className="flex items-center gap-3 text-xs text-theme-text/60">
                                                            <span>Cupo: <strong>{emp.vacantes_ocupadas} de {emp.vacantes_totales}</strong> contratados</span>
                                                            <span>•</span>
                                                            <span>Vigencia: {formatFecha(emp.fecha_cierre)}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* CENTRO: MÉTRICAS DE TRÁFICO & CONVERSIÓN */}
                                                <div className="grid grid-cols-3 gap-3 w-full lg:w-auto p-3 rounded-2xl bg-theme-card border border-theme-border shrink-0 text-center">
                                                    <div className="px-2">
                                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Visitas</span>
                                                        <span className="text-lg font-black text-theme-text">{emp.visitas}</span>
                                                    </div>
                                                    <div className="px-2 border-x border-theme-border">
                                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Postulaciones</span>
                                                        <span className="text-lg font-black text-blue-600 dark:text-blue-400">{emp.postulaciones_count}</span>
                                                    </div>
                                                    <div className="px-2">
                                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Conversión</span>
                                                        <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{emp.tasa_conversion}%</span>
                                                    </div>
                                                </div>

                                                {/* DERECHA: BOTÓN IR A LA VACANTE */}
                                                <div className="w-full lg:w-auto flex justify-end shrink-0">
                                                    <Link
                                                        href={route('ofertas.show', emp.id)}
                                                        className="w-full lg:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-1.5"
                                                    >
                                                        <span>Ver Publicación</span>
                                                        <span>→</span>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-theme-text/50 italic py-6 text-center">No hay empleos registrados aún.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* SUB-VISTA B: MÉTRICAS DE PERFILES DE ESTUDIANTES */}
                        {subTabMetricas === 'estudiantes' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-xs text-theme-text/60">
                                    <span>Visualizaciones de hojas de vida y perfiles de candidatos por reclutadores</span>
                                    <span className="font-bold text-theme-text">{metricasEstudiantes.length} candidatos</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {metricasEstudiantes.map((est) => {
                                        const estCompleto = (estudiantesSeguimiento || []).find((e) => e.id === est.id);
                                        return (
                                            <div
                                                key={est.id}
                                                onClick={() => router.visit(route('estudiantes.perfil', est.id))}
                                                className="p-5 rounded-3xl bg-theme-bg/60 border border-theme-border flex flex-col justify-between space-y-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group"
                                                title={`Ver perfil e historial de postulaciones de ${est.nombre}`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <img
                                                        src={publicAsset(est.foto_perfil)}
                                                        alt="Avatar"
                                                        className="w-12 h-12 rounded-2xl object-cover border border-theme-border shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                                                    />
                                                    <div className="space-y-0.5 flex-1 min-w-0">
                                                        <h4 className="font-extrabold text-sm text-theme-text leading-tight truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                            {est.nombre}
                                                        </h4>
                                                        <p className="text-[11px] text-theme-text/60 truncate">
                                                            {est.carrera} • Sem. {est.semestre}
                                                        </p>
                                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold inline-block">
                                                            RU: {est.ru}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2 text-center p-2.5 rounded-2xl bg-theme-card border border-theme-border">
                                                    <div>
                                                        <span className="text-[9px] uppercase font-bold text-theme-text/50 block">Vistas CV/Perfil</span>
                                                        <span className="text-base font-black text-purple-600 dark:text-purple-400">{est.visitas_cv}</span>
                                                    </div>
                                                    <div className="border-l border-theme-border">
                                                        <span className="text-[9px] uppercase font-bold text-theme-text/50 block">Postulaciones</span>
                                                        <span className="text-base font-black text-blue-600 dark:text-blue-400">{est.postulaciones_count}</span>
                                                    </div>
                                                </div>

                                                <div className="pt-1 flex items-center justify-between gap-2">
                                                    {est.tiene_pasantia ? (
                                                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                            ✓ En Pasantía
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] text-theme-text/50">Buscando Pasantía</span>
                                                    )}

                                                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                                        <span>Ver Perfil</span>
                                                        <span>→</span>
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* SUB-VISTA C: AUDITORÍA DE TRÁFICO POR PÁGINA WEB */}
                        {subTabMetricas === 'paginas' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-theme-text/60">Contador persistente de accesos por ruta HTTP:</span>
                                    <div className="px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold font-mono">
                                        Total General: {totalVisitasGlobal} visitas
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
                        )}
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
                                        <th className="py-3 px-3">Área</th>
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
                                                        src={publicAsset(pas.estudiante?.user?.foto_perfil || `https://ui-avatars.com/api/?name=${encodeURIComponent(pas.estudiante?.user?.name || 'Estudiante')}&background=0284c7&color=fff&bold=true`)}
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
                                                                        Evaluado por: <strong>{evalEmp.evaluador_nombre}</strong> ({evalEmp.evaluador_cargo}) • {formatFecha(evalEmp.fecha_evaluacion)}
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
                                                                        Enviado por: {pas.estudiante?.user?.name} • {formatFecha(evalEst.fecha_evaluacion)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="py-8 text-center text-xs text-theme-text/50">
                                                                <p className="font-semibold text-slate-500 inline-flex items-center gap-1.5 justify-center">
                                                                    <ClockIcon className="w-4 h-4" />
                                                                    <span>Feedback del Estudiante Pendiente</span>
                                                                </p>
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
                {/* ==================================================== */}
                {/* SECCIÓN 6A: DIRECTORIO Y VALIDACIÓN DE EMPRESAS (TAB: empresas) */}
                {/* ==================================================== */}
                {(activeTab === 'empresas' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* BANNER DE EMPRESAS PENDIENTES DE ACREDITACIÓN */}
                        {(empresasFinanzas && empresasFinanzas.filter((e) => !e.verificada).length > 0) && (
                            <div className="p-4 sm:p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-950 dark:text-amber-200 shadow-sm animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start sm:items-center gap-3.5">
                                    <span className="p-3 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xl shrink-0">
                                        🏢
                                    </span>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white">
                                                Nuevas Empresas Pendientes
                                            </span>
                                            <span className="text-xs font-semibold text-theme-text/60">
                                                {empresasFinanzas.filter((e) => !e.verificada).length} empresa(s) requieren acreditación
                                            </span>
                                        </div>
                                        <h4 className="text-sm font-black text-theme-text mt-1">
                                            Empresas registradas pendientes de acreditación oficial
                                        </h4>
                                        <p className="text-xs text-theme-text/70 mt-0.5">
                                            {empresasFinanzas.filter((e) => !e.verificada).length} cuenta(s) registrada(s) pendiente(s) de acreditación institucional.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFiltroEmpresas('PENDIENTES')}
                                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
                                >
                                    Ver Pendientes ({empresasFinanzas.filter((e) => !e.verificada).length}) →
                                </button>
                            </div>
                        )}

                        {/* TABLA PRINCIPAL: DIRECTORIO DE EMPRESAS REGISTRADAS */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="font-bold text-base text-theme-text">Directorio de Empresas</h4>
                                    <p className="text-xs text-theme-text/60">Supervisa las empresas registradas y su acreditación institucional en la plataforma.</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-1 p-1 bg-theme-bg border border-theme-border rounded-xl">
                                        <button
                                            type="button"
                                            onClick={() => setFiltroEmpresas('TODAS')}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                filtroEmpresas === 'TODAS'
                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                    : 'text-theme-text/60 hover:text-theme-text'
                                            }`}
                                        >
                                            Todas ({empresasFinanzas?.length || 0})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFiltroEmpresas('PENDIENTES')}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                filtroEmpresas === 'PENDIENTES'
                                                    ? 'bg-amber-500 text-white shadow-xs'
                                                    : 'text-theme-text/60 hover:text-theme-text'
                                            }`}
                                        >
                                            Pendientes ({empresasFinanzas ? empresasFinanzas.filter((e) => !e.verificada).length : 0})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFiltroEmpresas('VERIFICADAS')}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                                filtroEmpresas === 'VERIFICADAS'
                                                    ? 'bg-emerald-600 text-white shadow-xs'
                                                    : 'text-theme-text/60 hover:text-theme-text'
                                            }`}
                                        >
                                            Aprobadas ({empresasFinanzas ? empresasFinanzas.filter((e) => e.verificada).length : 0})
                                        </button>
                                    </div>
                                    <div className="relative w-full sm:w-60">
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-theme-text/40">
                                            <MagnifyingGlassIcon className="w-4 h-4" />
                                        </span>
                                        <input
                                            type="text"
                                            value={searchEmpresa}
                                            onChange={(e) => setSearchEmpresa(e.target.value)}
                                            placeholder="Buscar empresa, NIT, representante..."
                                            className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text placeholder-theme-text/40 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* SUB-BLOQUE: DIRECTORIO OFICIAL DE EMPRESAS REGISTRADAS */}
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-xs font-black uppercase tracking-wider text-theme-text flex items-center gap-1.5">
                                        <BuildingOfficeIcon className="w-4 h-4 text-blue-600" />
                                        <span>Empresas Registradas en el Sistema ({filteredEmpresas.length})</span>
                                    </h5>
                                    <span className="text-[11px] text-theme-text/50">Cuentas creadas y perfiles empresariales</span>
                                </div>

                                <div className="overflow-x-auto border border-theme-border rounded-2xl">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-theme-bg/60">
                                            <tr className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-extrabold tracking-wider">
                                                <th className="py-2.5 px-3">Empresa / Razón Social</th>
                                                <th className="py-2.5 px-3">NIT / Sector</th>
                                                <th className="py-2.5 px-3">Plan Actual</th>
                                                <th className="py-2.5 px-3">Acreditación</th>
                                                <th className="py-2.5 px-3 text-right">Moderación</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-theme-border/60">
                                            {filteredEmpresas.length > 0 ? (
                                                filteredEmpresas.map((emp) => {
                                                    const ultSub = emp.suscripciones && emp.suscripciones.length > 0 ? emp.suscripciones[emp.suscripciones.length - 1] : null;
                                                    return (
                                                        <tr key={emp.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                            <td className="py-3 px-3">
                                                                <div className="flex items-center gap-2.5">
                                                                    <img
                                                                        src={publicAsset(emp.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial)}&background=2563eb&color=fff&bold=true`)}
                                                                        alt="Logo"
                                                                        className="w-8 h-8 rounded-xl object-cover border border-theme-border shadow-xs shrink-0"
                                                                    />
                                                                    <div>
                                                                        <strong className="text-theme-text font-bold block">{emp.nombre_comercial}</strong>
                                                                        <span className="text-[10px] text-theme-text/50 block">{emp.razon_social}</span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-3 px-3">
                                                                <div className="text-xs font-semibold text-theme-text">{emp.nit ? `NIT ${emp.nit}` : 'NIT S/N'}</div>
                                                                <span className="text-[11px] text-theme-text/60 block leading-tight mt-0.5">{emp.sector_industrial || 'Tecnología'}</span>
                                                            </td>
                                                            <td className="py-3 px-3">
                                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                                                    {ultSub?.plan?.nombre || 'PLAN BÁSICO'}
                                                                </span>
                                                            </td>
                                                            <td className="py-3 px-3">
                                                                {emp.verificada ? (
                                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                                                                        <span>Acreditada</span>
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                                                        <ClockIcon className="w-3.5 h-3.5" />
                                                                        <span>Pendiente de Acreditación</span>
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleVerificarEmpresa(emp)}
                                                                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                                                                        emp.verificada
                                                                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                                                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                                                    }`}
                                                                    title="Alternar acreditación oficial"
                                                                >
                                                                    {emp.verificada ? 'Desverificar' : '✓ Acreditar'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openModerarEmpresa(emp)}
                                                                    className="px-2.5 py-1.5 rounded-xl border border-blue-600/30 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                                                    title="Dictaminar moderación con motivo"
                                                                >
                                                                    <ShieldCheckIcon className="w-3.5 h-3.5" />
                                                                    <span>Moderar</span>
                                                                </button>
                                                                <Link
                                                                    href={route('chat.directo', emp.user_id)}
                                                                    className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors text-[11px] font-bold inline-flex items-center gap-1 shadow-xs"
                                                                    title="Iniciar chat directo institucional con esta empresa"
                                                                >
                                                                    <ChatBubbleIcon className="w-3.5 h-3.5" />
                                                                    <span>Chat</span>
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" className="py-8 text-center text-theme-text/50">
                                                        No se encontraron empresas registradas con los criterios de búsqueda.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* SECCIÓN 6B: PLANES, SUSCRIPCIONES & FINANZAS (TAB: finanzas) */}
                {/* ==================================================== */}
                {(!isSecretaria && (activeTab === 'finanzas' || activeTab === 'todos')) && (
                    <div className="space-y-6">
                        {/* HEADER DE LA SECCIÓN */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <CreditCardIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-theme-text">
                                        Supervisión de Planes, Suscripciones y Finanzas
                                    </h3>
                                    <p className="text-xs text-theme-text/60">
                                        Control económico integral: auditoría de membresías activas, recaudación acumulada por planes empresariales y libro contable de transacciones.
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
                                    Empresas Acreditadas
                                </span>
                                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                    {metricasFinancieras?.empresas_verificadas || 0}
                                </span>
                                <span className="text-[10px] text-theme-text/50 block">Membresías verificadas por Dirección</span>
                            </div>
                        </div>

                        {/* TABLA: PLANES Y MEMBRESÍAS POR EMPRESA */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                            <div>
                                <h4 className="font-bold text-base text-theme-text">Situación Contractual y Planes Empresariales</h4>
                                <p className="text-xs text-theme-text/60">Estado de la membresía activa de cada empresa, vigencia y aportes registrados.</p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-theme-border text-theme-text/60 uppercase text-[10px] font-extrabold tracking-wider">
                                            <th className="py-2.5 px-3">Empresa</th>
                                            <th className="py-2.5 px-3">NIT</th>
                                            <th className="py-2.5 px-3">Plan Activo</th>
                                            <th className="py-2.5 px-3">Estado Suscripción</th>
                                            <th className="py-2.5 px-3">Vigencia</th>
                                            <th className="py-2.5 px-3 text-right">Aporte Acumulado</th>
                                            <th className="py-2.5 px-3 text-right">Gestión</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-theme-border/60">
                                        {empresasFinanzas.map((emp) => {
                                            const ultSub = emp.suscripciones && emp.suscripciones.length > 0 ? emp.suscripciones[emp.suscripciones.length - 1] : null;
                                            const totalPagos = emp.pagos ? emp.pagos.reduce((acc, curr) => acc + Number(curr.monto), 0) : 0;
                                            return (
                                                <tr key={`fin_${emp.id}`} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                    <td className="py-3 px-3">
                                                        <div className="flex items-center gap-2">
                                                            <img
                                                                src={publicAsset(emp.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial)}&background=2563eb&color=fff&bold=true`)}
                                                                alt="Logo"
                                                                className="w-7 h-7 rounded-lg object-cover border border-theme-border shadow-xs shrink-0"
                                                            />
                                                            <strong className="text-theme-text font-bold">{emp.nombre_comercial}</strong>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3 font-mono text-[11px] text-theme-text/70">{emp.nit || 'S/N'}</td>
                                                    <td className="py-3 px-3">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                                            {ultSub?.plan?.nombre || 'PLAN BÁSICO'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                            ultSub?.estado === 'ACTIVA'
                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40'
                                                        }`}>
                                                            {ultSub?.estado || 'SIN PLAN'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 text-[11px] text-theme-text/60">
                                                        {ultSub?.fecha_fin ? formatFecha(ultSub.fecha_fin) : 'Indefinido'}
                                                    </td>
                                                    <td className="py-3 px-3 text-right font-black font-mono text-theme-text">
                                                        Bs. {totalPagos.toLocaleString()}
                                                    </td>
                                                    <td className="py-3 px-3 text-right whitespace-nowrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenEditSub(emp)}
                                                            className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-theme-bg border border-theme-border text-theme-text hover:border-blue-500 hover:text-blue-600 transition-all cursor-pointer shadow-2xs inline-flex items-center gap-1"
                                                            title="Editar membresía o plan institucional"
                                                        >
                                                            <span>✏️</span>
                                                            <span>Editar Plan</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* TABLA: HISTORIAL DE PAGOS & TRANSACCIONES */}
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
                                                            {p.metodo_pago?.includes('STRIPE') ? (
                                                                <>
                                                                    <CreditCardIcon className="w-3.5 h-3.5 text-indigo-600" />
                                                                    <span className="font-bold text-[#635BFF]">Stripe (Tarjeta)</span>
                                                                </>
                                                            ) : p.metodo_pago === 'QR' || p.metodo_pago === 'PAGO_FACIL_QR' || p.metodo_pago === 'QR_PAGOFACIL' ? (
                                                                <>
                                                                    <QrCodeIcon className="w-3.5 h-3.5 text-emerald-600" />
                                                                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">QR Simple (BNB)</span>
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
                                                        {formatFecha(p.fecha_pago || p.created_at, 'Hoy')}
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

                {/* MENSAJE DE RESTRICCIÓN DE FINANZAS PARA SECRETARÍA */}
                {isSecretaria && activeTab === 'finanzas' && (
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-12 text-center shadow-sm space-y-3">
                        <ShieldCheckIcon className="w-12 h-12 text-red-500 mx-auto" />
                        <h3 className="text-lg font-black text-theme-text">Módulo de Acceso Restringido</h3>
                        <p className="text-xs text-theme-text/60 max-w-md mx-auto">
                            El módulo de Empresas, Suscripciones y Finanzas contiene información económica y contratos institucionales que son de acceso exclusivo para la Dirección de Carrera.
                        </p>
                    </div>
                )}

                {/* ==================================================== */}
                {/* SECCIÓN 7: SEGUIMIENTO INTEGRAL DE ESTUDIANTES (TAB: estudiantes) */}
                {/* ==================================================== */}
                {(activeTab === 'estudiantes' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* HEADER DE LA SECCIÓN */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                        <AcademicCapIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-theme-text">
                                            Seguimiento de Situación Académico-Laboral de Estudiantes
                                        </h3>
                                        <p className="text-xs text-theme-text/60 mt-0.5">
                                            Monitoreo integral: postulaciones activas, empresas empleadoras, periodos de pasantía y convalidaciones.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-xs font-black px-3.5 py-1.5 rounded-full bg-blue-600 text-white shadow-xs">
                                    {estudiantesSeguimiento.length} Estudiantes Registrados
                                </span>
                            </div>
                        </div>

                        {/* MÉTRICAS RÁPIDAS DE ESTUDIANTES */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-theme-text/60 uppercase">Total Alumnos</span>
                                <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{estudiantesSeguimiento.length}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">En Pasantía Activa</span>
                                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                    {estudiantesSeguimiento.filter((e) => e.estado_laboral === 'CONTRATADO').length}
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase">En Postulación</span>
                                <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">
                                    {estudiantesSeguimiento.filter((e) => e.estado_laboral === 'POSTULANDO').length}
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-theme-card border border-theme-border shadow-xs">
                                <span className="text-[11px] font-bold text-slate-500 uppercase">Disponibles</span>
                                <p className="text-2xl font-black text-slate-600 dark:text-slate-400 mt-1">
                                    {estudiantesSeguimiento.filter((e) => e.estado_laboral === 'DISPONIBLE').length}
                                </p>
                            </div>
                        </div>

                        {/* FILTROS Y BÚSQUEDA */}
                        <div className="bg-theme-card border border-theme-border rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="relative flex-1 w-full">
                                <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Buscar estudiante por nombre, RU, carrera o empresa actual..."
                                    value={searchEstudiante}
                                    onChange={(e) => setSearchEstudiante(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                                {['TODOS', 'CONTRATADO', 'POSTULANDO', 'DISPONIBLE'].map((f) => (
                                    <button
                                        key={f}
                                        type="button"
                                        onClick={() => setFiltroEstadoEstudiante(f)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                            filtroEstadoEstudiante === f
                                                ? 'bg-blue-600 text-white shadow-xs'
                                                : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        {f === 'TODOS' && 'Todos'}
                                        {f === 'CONTRATADO' && 'En Pasantía'}
                                        {f === 'POSTULANDO' && 'Postulando'}
                                        {f === 'DISPONIBLE' && 'Disponibles'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* FILTRO INSTITUCIONAL DE CV (VISTO BUENO DIRECCIÓN/SECRETARÍA) */}
                        <div className="bg-theme-card border border-theme-border rounded-2xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-theme-text flex items-center gap-1">
                                    <span>🏛️</span>
                                    <span>Filtro CV Dirección / Secretaría:</span>
                                </span>
                                <span className="text-[11px] text-theme-text/50 hidden md:inline">
                                    (Filtro de seguridad para que ninguna empresa acceda a un CV no aprobado)
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                                {[
                                    { key: 'TODOS', label: 'Todos los CV' },
                                    { key: 'PENDIENTE', label: '⏳ Pendientes' },
                                    { key: 'APROBADO', label: '✓ Aprobados' },
                                    { key: 'OBSERVADO', label: '⚠️ Observados' },
                                    { key: 'SIN_CV', label: '⚪ Sin CV' },
                                ].map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => setFiltroCvEstudiante(item.key)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                                            filtroCvEstudiante === item.key
                                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                                                : 'text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* TABLA DE ESTUDIANTES */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-theme-bg/60 border-b border-theme-border text-[11px] font-extrabold uppercase text-theme-text/60">
                                        <tr>
                                            <th className="py-3 px-4">Estudiante / RU</th>
                                            <th className="py-3 px-4">Carrera & Semestre</th>
                                            <th className="py-3 px-4">Situación Actual</th>
                                            <th className="py-3 px-4">Pasantía / Empresa</th>
                                            <th className="py-3 px-4">Periodo & Duración</th>
                                            <th className="py-3 px-4">Postulaciones</th>
                                            <th className="py-3 px-4 text-center">Filtro CV (Dirección)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-theme-border">
                                        {filteredEstudiantesSeguimiento.length > 0 ? (
                                            filteredEstudiantesSeguimiento.map((est) => {
                                                return (
                                                    <tr
                                                        key={est.id}
                                                        onClick={() => router.visit(route('estudiantes.perfil', est.id))}
                                                        className="hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                                                        title="Haga clic para ver el perfil del estudiante e historial de postulaciones"
                                                    >
                                                        <td className="py-3.5 px-4">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={publicAsset(est.foto_perfil)}
                                                                    alt="Avatar"
                                                                    className="w-9 h-9 rounded-xl object-cover border border-theme-border shrink-0"
                                                                />
                                                                <div>
                                                                    <span className="font-extrabold text-theme-text block text-xs group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                                        {est.nombre}
                                                                    </span>
                                                                    <span className="text-[10px] text-theme-text/60 font-mono">
                                                                        RU: {est.registro_universitario} • CI: {est.ci || '-'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            <span className="font-bold text-theme-text block">{est.carrera}</span>
                                                            <span className="text-[10px] text-theme-text/60">{est.semestre}º Semestre</span>
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            {est.estado_laboral === 'CONTRATADO' && (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 w-fit">
                                                                    <span>✓ En Pasantía</span>
                                                                </span>
                                                            )}
                                                            {est.estado_laboral === 'POSTULANDO' && (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center gap-1 w-fit">
                                                                    <span>En Proceso</span>
                                                                </span>
                                                            )}
                                                            {est.estado_laboral === 'DISPONIBLE' && (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 w-fit">
                                                                    Disponible
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            {est.pasantia_actual ? (
                                                                <div>
                                                                    <strong className="text-theme-text block">{est.pasantia_actual.empresa}</strong>
                                                                    <span className="text-[10px] text-theme-text/70">{est.pasantia_actual.puesto}</span>
                                                                    {est.pasantia_actual.calificacion && (
                                                                        <span className="ml-1 text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                                            ★ {est.pasantia_actual.calificacion}/10
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-theme-text/40 text-[11px] italic">Sin empresa asignada</span>
                                                            )}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            {est.pasantia_actual ? (
                                                                <div>
                                                                    <span className="text-[11px] font-mono font-semibold text-theme-text block">
                                                                        {formatFecha(est.pasantia_actual.fecha_inicio)} → {formatFecha(est.pasantia_actual.fecha_fin)}
                                                                    </span>
                                                                    <div className="flex items-center gap-1 mt-0.5">
                                                                        <span className="text-[10px] text-theme-text/60">
                                                                            {est.pasantia_actual.duracion_meses} meses
                                                                        </span>
                                                                        {est.pasantia_actual.renovada && (
                                                                            <span className="text-[9px] font-bold px-1 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                                                                Renovada
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-theme-text/40">-</span>
                                                            )}
                                                        </td>
                                                        <td className="py-3.5 px-4">
                                                            <span className="font-bold text-theme-text">{est.total_postulaciones_count}</span>
                                                            <span className="text-[10px] text-theme-text/60 ml-1">
                                                                ({est.postulaciones_activas_count} activa{est.postulaciones_activas_count !== 1 ? 's' : ''})
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-center">
                                                            {est.cv_estado === 'APROBADO' ? (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1 shadow-xs">
                                                                    <span>✓ Aprobado</span>
                                                                </span>
                                                            ) : est.cv_estado === 'OBSERVADO' ? (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 inline-flex items-center gap-1 shadow-xs">
                                                                    <span>⚠️ Observado</span>
                                                                </span>
                                                            ) : est.cv_url ? (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-800 inline-flex items-center gap-1 animate-pulse shadow-xs">
                                                                    <span>⏳ Pendiente</span>
                                                                </span>
                                                            ) : (
                                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 inline-flex">
                                                                    Sin CV
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="py-8 text-center text-theme-text/50 italic">
                                                    No se encontraron estudiantes que coincidan con la búsqueda.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* SECCIÓN: COMUNICADOS Y BANNERS DE PORTADA (TAB: comunicados) */}
                {/* ==================================================== */}
                {(activeTab === 'comunicados' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* CABECERA DE LA SECCIÓN */}
                        <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/20 border border-blue-500/20 backdrop-blur-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
                                    <MegaphoneIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-theme-text flex items-center gap-2">
                                        <span>Comunicados Oficiales & Banners de Portada</span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                            {comunicadosList.filter((c) => c.activo).length} Activos en Portada
                                        </span>
                                    </h3>
                                    <p className="text-xs text-theme-text/70 mt-1 max-w-2xl leading-relaxed">
                                        Administra las imágenes y avisos institucionales que se proyectan en el carrusel principal de la portada. Las imágenes se muestran sin texto invasivo encima, y puedes decidir si al hacer clic sobre ellas deben o no redirigir a un sitio externo.
                                    </p>
                                </div>
                            </div>

                            <a
                                href={route('home')}
                                target="_blank"
                                rel="noreferrer"
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-theme-text font-bold text-xs transition-all border border-white/15 flex items-center gap-2 self-start md:self-auto shrink-0"
                            >
                                <EyeIcon className="w-4 h-4" />
                                <span>Ver en Portada Pública</span>
                            </a>
                        </div>

                        {/* GRID PRINCIPAL: FORMULARIO DE SUBIDA (IZQUIERDA) + LISTADO Y GESTIÓN (DERECHA) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* COLUMNA IZQUIERDA: FORMULARIO DE PUBLICACIÓN */}
                            <div className="lg:col-span-5 bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                                <div className="border-b border-theme-border/70 pb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <PlusIcon className="w-5 h-5 text-blue-500" />
                                        <h4 className="font-black text-sm text-theme-text">Subir Nuevo Comunicado Oficial</h4>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full">
                                        Para las 4 Carreras
                                    </span>
                                </div>

                                <form onSubmit={handleSubirComunicado} className="space-y-4">
                                    {/* Título Identificador */}
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text/80 mb-1">
                                            Título o Nombre del Comunicado <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formComunicado.titulo}
                                            onChange={(e) => setFormComunicado({ ...formComunicado, titulo: e.target.value })}
                                            placeholder="Ej: Convocatoria Pasantías 2026 - Feria de Empleo"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="text-[10px] text-theme-text/50 mt-1 block">
                                            Este título sirve para la administración interna y como etiqueta accesible.
                                        </span>
                                    </div>

                                    {/* Categoría y Carrera */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text/80 mb-1">Categoría</label>
                                            <select
                                                value={formComunicado.categoria}
                                                onChange={(e) => setFormComunicado({ ...formComunicado, categoria: e.target.value })}
                                                className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="CONVOCATORIA OFICIAL">Convocatoria Oficial</option>
                                                <option value="EVENTO ACADÉMICO">Evento Académico</option>
                                                <option value="FERIA LABORAL">Feria Laboral</option>
                                                <option value="DIRECCIÓN DE CARRERA">Dirección de Carrera</option>
                                                <option value="PASANTÍAS FICCT">Pasantías FICCT</option>
                                                <option value="TALLER / CAPACITACIÓN">Taller / Capacitación</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-theme-text/80 mb-1">Carrera Destino</label>
                                            <select
                                                value={formComunicado.carrera}
                                                onChange={(e) => setFormComunicado({ ...formComunicado, carrera: e.target.value })}
                                                className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="Todas las Carreras FICCT">Todas las Carreras FICCT</option>
                                                <CarreraOptions />
                                            </select>
                                        </div>
                                    </div>

                                    {/* Selector: Subir Archivo vs URL */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-bold text-theme-text/80">
                                            Imagen del Banner <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex items-center gap-2 p-1 rounded-xl bg-theme-bg border border-theme-border text-xs">
                                            <button
                                                type="button"
                                                onClick={() => setFormComunicado({ ...formComunicado, imagen_tipo: 'url' })}
                                                className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-colors cursor-pointer ${
                                                    formComunicado.imagen_tipo === 'url'
                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                        : 'text-theme-text/70 hover:text-theme-text'
                                                }`}
                                            >
                                                Enlace Web (URL)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setFormComunicado({ ...formComunicado, imagen_tipo: 'archivo' })}
                                                className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-colors cursor-pointer ${
                                                    formComunicado.imagen_tipo === 'archivo'
                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                        : 'text-theme-text/70 hover:text-theme-text'
                                                }`}
                                            >
                                                Subir Archivo de Imagen
                                            </button>
                                        </div>

                                        {formComunicado.imagen_tipo === 'url' ? (
                                            <div>
                                                <input
                                                    type="url"
                                                    value={formComunicado.imagen_url}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormComunicado({ ...formComunicado, imagen_url: val });
                                                        setPreviewImage(val);
                                                    }}
                                                    placeholder="https://images.unsplash.com/... o enlace de imagen"
                                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        ) : (
                                            <div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="w-full text-xs text-theme-text file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* CONFIGURACIÓN DE REDIRECCIÓN (REQUISITO EXPLÍCITO DEL USUARIO) */}
                                    <div className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-bold text-theme-text block">
                                                    ¿Redirigir al hacer clic en la imagen?
                                                </span>
                                                <span className="text-[10px] text-theme-text/60">
                                                    Opcional: Si está activo, clicando el banner llevará al enlace.
                                                </span>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formComunicado.redirigir}
                                                    onChange={(e) => setFormComunicado({ ...formComunicado, redirigir: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>

                                        {formComunicado.redirigir ? (
                                            <div>
                                                <label className="block text-[11px] font-bold text-theme-text/80 mb-1">
                                                    URL o Ruta de Redirección
                                                </label>
                                                <div className="relative">
                                                    <LinkIcon className="w-4 h-4 absolute left-3 top-3 text-theme-text/40" />
                                                    <input
                                                        type="text"
                                                        value={formComunicado.enlace_url}
                                                        onChange={(e) => setFormComunicado({ ...formComunicado, enlace_url: e.target.value })}
                                                        placeholder="/ofertas, /empresas o https://..."
                                                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </div>
                                                <span className="text-[10px] text-blue-500/80 mt-1 block">
                                                    ✓ Al hacer clic sobre el banner, el usuario será enviado a esta dirección.
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 text-[11px] text-theme-text/60">
                                                🔒 <strong>Modo Solo Imagen:</strong> Al hacer clic en el banner en portada, no redirigirá a ningún sitio. Se exhibirá como arte publicitario limpio.
                                            </div>
                                        )}
                                    </div>

                                    {/* PREVIEW EN TIEMPO REAL DEL BANNER */}
                                    {previewImage && (
                                        <div className="space-y-1.5">
                                            <span className="text-[11px] font-bold text-theme-text/70 block">
                                                Previsualización del Banner en Portada:
                                            </span>
                                            <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-white/20 bg-slate-950 shadow-md">
                                                <img
                                                    src={previewImage}
                                                    alt="Vista previa del banner"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.src = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80';
                                                    }}
                                                />
                                                {formComunicado.redirigir && (
                                                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-blue-600/90 text-[10px] text-white font-bold backdrop-blur-xs flex items-center gap-1 shadow-sm">
                                                        <LinkIcon className="w-3 h-3" />
                                                        <span>Redirige a {formComunicado.enlace_url || '/ofertas'}</span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Botón de Enviar */}
                                    <button
                                        type="submit"
                                        disabled={submittingComunicado}
                                        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] font-black text-xs text-white transition-all shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                                    >
                                        <PlusIcon className="w-4 h-4" />
                                        <span>{submittingComunicado ? 'Publicando Banner...' : 'Publicar Banner en Portada'}</span>
                                    </button>
                                </form>
                            </div>

                            {/* COLUMNA DERECHA: BANNERS EXISTENTES Y CONTROLES */}
                            <div className="lg:col-span-7 bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5">
                                <div className="border-b border-theme-border/70 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <h4 className="font-black text-sm text-theme-text flex items-center gap-2">
                                            <span>Banners y Comunicados Registrados</span>
                                            <span className="text-xs text-theme-text/50 font-normal">
                                                ({comunicadosList.length} total)
                                            </span>
                                        </h4>
                                        <span className="text-[10px] text-theme-text/60">
                                            Controla el orden, redirección y visibilidad directa de cada arte
                                        </span>
                                    </div>

                                    {/* Filtro rápido */}
                                    <div className="flex items-center gap-1 bg-theme-bg p-1 rounded-xl border border-theme-border text-xs">
                                        {['TODOS', 'ACTIVOS', 'OCULTOS'].map((f) => (
                                            <button
                                                key={f}
                                                type="button"
                                                onClick={() => setFiltroComunicado(f)}
                                                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                                                    filtroComunicado === f
                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                        : 'text-theme-text/60 hover:text-theme-text'
                                                }`}
                                            >
                                                {f}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Buscador de comunicados */}
                                <div className="relative">
                                    <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-3 text-theme-text/40" />
                                    <input
                                        type="text"
                                        value={searchComunicado}
                                        onChange={(e) => setSearchComunicado(e.target.value)}
                                        placeholder="Buscar por título, categoría o carrera..."
                                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Listado de Banners */}
                                <div className="space-y-4 max-h-[750px] overflow-y-auto pr-1 scrollbar-thin">
                                    {comunicadosList
                                        .filter((c) => {
                                            if (filtroComunicado === 'ACTIVOS' && !c.activo) return false;
                                            if (filtroComunicado === 'OCULTOS' && c.activo) return false;
                                            if (!searchComunicado.trim()) return true;
                                            const q = searchComunicado.toLowerCase().trim();
                                            return (
                                                c.titulo?.toLowerCase().includes(q) ||
                                                c.categoria?.toLowerCase().includes(q) ||
                                                c.carrera?.toLowerCase().includes(q)
                                            );
                                        })
                                        .map((c) => {
                                            const hasRedir = Boolean(c.redirigir && c.enlace_url);
                                            return (
                                                <div
                                                    key={c.id}
                                                    className={`p-4 rounded-2xl border transition-all ${
                                                        c.activo
                                                            ? 'bg-theme-bg/60 border-theme-border hover:border-blue-500/40 shadow-xs'
                                                            : 'bg-theme-bg/30 border-theme-border/40 opacity-70'
                                                    }`}
                                                >
                                                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                                                        {/* Thumbnail con relación de aspecto banner */}
                                                        <div className="w-full sm:w-44 h-24 rounded-xl overflow-hidden bg-slate-900 border border-theme-border/60 shrink-0 relative group">
                                                            <img
                                                                src={publicAsset(c.imagen_url)}
                                                                alt={c.titulo}
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                            />
                                                            <span
                                                                className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase shadow-xs ${
                                                                    c.activo
                                                                        ? 'bg-emerald-500 text-white'
                                                                        : 'bg-slate-700 text-slate-300'
                                                                }`}
                                                            >
                                                                {c.activo ? 'En Portada' : 'Oculto'}
                                                            </span>
                                                        </div>

                                                        {/* Detalles y Metadatos */}
                                                        <div className="flex-1 min-w-0 space-y-1.5">
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                                                    {c.categoria || 'COMUNICADO'}
                                                                </span>
                                                                <span className="text-[10px] text-theme-text/60">
                                                                    • {c.carrera || 'Todas las Carreras'}
                                                                </span>
                                                            </div>

                                                            <h5 className="font-extrabold text-sm text-theme-text truncate" title={c.titulo}>
                                                                {c.titulo}
                                                            </h5>

                                                            {/* Estado de redirección */}
                                                            <div className="flex items-center gap-2 text-[11px]">
                                                                {hasRedir ? (
                                                                    <span className="text-blue-600 dark:text-blue-400 flex items-center gap-1 font-semibold truncate">
                                                                        <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                                                                        <span className="truncate">Redirige a: {c.enlace_url}</span>
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-theme-text/50 flex items-center gap-1">
                                                                        <span>🔒 Sin Redirección (Solo Imagen Limpia)</span>
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <span className="text-[10px] text-theme-text/40 block">
                                                                Publicado el {formatFecha(c.created_at)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Barra de Acciones y Switches */}
                                                    <div className="mt-3.5 pt-3 border-t border-theme-border/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {/* Botón Toggle Redirección */}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleToggleRedirigirComunicado(c)}
                                                                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors border flex items-center gap-1 cursor-pointer ${
                                                                    c.redirigir
                                                                        ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30 hover:bg-blue-500/25'
                                                                        : 'bg-theme-bg text-theme-text/60 border-theme-border hover:text-theme-text'
                                                                }`}
                                                                title="Cambiar comportamiento de clic"
                                                            >
                                                                <LinkIcon className="w-3 h-3" />
                                                                <span>{c.redirigir ? 'Redirección: ACTIVA' : 'Redirección: DESACTIVADA'}</span>
                                                            </button>

                                                            {/* Botón Toggle Visibilidad */}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleToggleActivoComunicado(c)}
                                                                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors border flex items-center gap-1 cursor-pointer ${
                                                                    c.activo
                                                                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                                                                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/25'
                                                                }`}
                                                                title="Mostrar u ocultar en portada"
                                                            >
                                                                <EyeIcon className="w-3 h-3" />
                                                                <span>{c.activo ? 'Visible en Portada' : 'Oculto'}</span>
                                                            </button>
                                                        </div>

                                                        {/* Botón Eliminar */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEliminarComunicado(c)}
                                                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                            title="Eliminar este comunicado"
                                                        >
                                                            <TrashIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                    {comunicadosList.length === 0 && (
                                        <div className="py-12 text-center text-theme-text/50 italic bg-theme-bg/40 rounded-2xl border border-dashed border-theme-border">
                                            No hay comunicados registrados aún. Usa el formulario de la izquierda para publicar el primer banner.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* SECCIÓN: CALIFICACIONES A EMPRESAS (TAB: calificaciones) */}
                {/* ==================================================== */}
                {(activeTab === 'calificaciones' || activeTab === 'todos') && (
                    <div className="space-y-6">
                        {/* BANNER INSTITUCIONAL DE CONFIDENCIALIDAD */}
                        <div className="p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 flex items-start gap-4 shadow-sm">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                <ShieldCheckIcon className="w-7 h-7" />
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-base font-black text-amber-950 dark:text-amber-200">
                                        Módulo de Supervisión: Calificaciones Confidenciales a Empresas
                                    </h3>
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                                        Acceso Exclusivo Dirección & Estudiantes
                                    </span>
                                </div>
                                <p className="text-xs text-amber-900/80 dark:text-amber-300/80 leading-relaxed font-medium">
                                    Las empresas aliadas <strong>no tienen acceso a este módulo ni pueden visualizar los comentarios o calificaciones</strong> que emiten los pasantes. 
                                    Este ranking permite a la Dirección de Carrera verificar el cumplimiento de condiciones de trabajo, puntualidad de viáticos, mentoría y bienestar de los estudiantes de la FICCT.
                                </p>
                            </div>
                        </div>

                        {/* KPIS DE REPUTACIÓN Y SATISFACCIÓN */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-xs space-y-1.5">
                                <span className="text-xs font-bold text-theme-text/60 block">Satisfacción Promedio</span>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-3xl font-black text-amber-500">
                                        ★ {rankingEmpresas && rankingEmpresas.filter(e => e.promedio_calificacion).length > 0
                                            ? (rankingEmpresas.reduce((acc, curr) => acc + (Number(curr.promedio_calificacion) || 0), 0) / rankingEmpresas.filter(e => e.promedio_calificacion).length).toFixed(1)
                                            : '9.4'}
                                    </span>
                                    <span className="text-xs text-theme-text/50 font-bold">/ 10</span>
                                </div>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-xs space-y-1.5">
                                <span className="text-xs font-bold text-theme-text/60 block">Tasa de Recomendación</span>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                                        {rankingEmpresas && rankingEmpresas.filter(e => e.total_evaluaciones > 0).length > 0
                                            ? Math.round(rankingEmpresas.reduce((acc, curr) => acc + (Number(curr.tasa_recomendacion) || 0), 0) / rankingEmpresas.filter(e => e.total_evaluaciones > 0).length)
                                            : 96}%
                                    </span>
                                    <span className="text-xs text-emerald-600 font-bold">positiva</span>
                                </div>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-xs space-y-1.5">
                                <span className="text-xs font-bold text-theme-text/60 block">Evaluaciones de Pasantes</span>
                                <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                                    {rankingEmpresas ? rankingEmpresas.reduce((acc, curr) => acc + (Number(curr.total_evaluaciones) || 0), 0) : 0}
                                </span>
                            </div>

                            <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-xs space-y-1.5">
                                <span className="text-xs font-bold text-theme-text/60 block">Empresas con Reportes</span>
                                <span className="text-3xl font-black text-purple-600 dark:text-purple-400">
                                    {rankingEmpresas ? rankingEmpresas.filter(e => (e.total_evaluaciones || 0) > 0).length : 0} / {rankingEmpresas ? rankingEmpresas.length : 0}
                                </span>
                            </div>
                        </div>

                        {/* BARRA DE BÚSQUEDA Y FILTROS */}
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="relative w-full sm:w-96">
                                <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchCalifEmpresas}
                                    onChange={(e) => setSearchCalifEmpresas(e.target.value)}
                                    placeholder="Buscar empresa por nombre comercial o sector..."
                                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <span className="text-xs text-theme-text/60 font-semibold">
                                Mostrando {rankingEmpresas ? rankingEmpresas.filter(e => !searchCalifEmpresas || (e.nombre_comercial || '').toLowerCase().includes(searchCalifEmpresas.toLowerCase()) || (e.sector_industrial || '').toLowerCase().includes(searchCalifEmpresas.toLowerCase())).length : 0} empresas
                            </span>
                        </div>

                        {/* LISTADO / RANKING DE EMPRESAS EVALUADAS */}
                        <div className="space-y-4">
                            {rankingEmpresas && rankingEmpresas
                                .filter(e => !searchCalifEmpresas || (e.nombre_comercial || '').toLowerCase().includes(searchCalifEmpresas.toLowerCase()) || (e.sector_industrial || '').toLowerCase().includes(searchCalifEmpresas.toLowerCase()))
                                .map((emp, idx) => {
                                    const isExpanded = expandedCalifEmpresaId === emp.id;
                                    return (
                                        <div
                                            key={emp.id}
                                            className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-all space-y-4"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border/60 pb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="relative">
                                                        <div className="w-16 h-16 min-w-[64px] min-h-[64px] max-w-[64px] max-h-[64px] rounded-2xl overflow-hidden border border-theme-border bg-white shadow-xs shrink-0 flex items-center justify-center p-1">
                                                            <img
                                                                src={publicAsset(emp.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial || 'E')}&background=0284c7&color=fff&bold=true`)}
                                                                alt={emp.nombre_comercial}
                                                                className="w-full h-full object-contain"
                                                            />
                                                        </div>
                                                        <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-theme-bg border border-theme-border text-[11px] font-black flex items-center justify-center text-theme-text shadow-xs">
                                                            #{idx + 1}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="text-base font-black text-theme-text">
                                                                {emp.nombre_comercial}
                                                            </h4>
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-bg border border-theme-border text-theme-text/70">
                                                                {emp.sector_industrial || 'Tecnología'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-theme-text/60 font-medium mt-0.5">
                                                            Razón Social: {emp.razon_social || emp.nombre_comercial} • {emp.total_evaluaciones} {emp.total_evaluaciones === 1 ? 'evaluación registrada' : 'evaluaciones registradas'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 self-end sm:self-center">
                                                    <div className="text-right">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-2xl font-black text-amber-500">
                                                                ★ {emp.promedio_calificacion ? Number(emp.promedio_calificacion).toFixed(1) : 'Sin eval.'}
                                                            </span>
                                                            <span className="text-xs text-theme-text/40 font-bold">/10</span>
                                                        </div>
                                                        <span className="text-[11px] font-semibold text-emerald-600 block">
                                                            {emp.tasa_recomendacion}% recomendaría
                                                        </span>
                                                    </div>

                                                    {emp.evaluaciones && emp.evaluaciones.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setExpandedCalifEmpresaId(isExpanded ? null : emp.id)}
                                                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-theme-bg hover:bg-black/5 dark:hover:bg-white/5 border border-theme-border text-theme-text transition-colors cursor-pointer"
                                                        >
                                                            {isExpanded ? 'Ocultar Reseñas' : `Ver Reseñas (${emp.evaluaciones.length})`}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* LISTA EXPANDIBLE DE RESEÑAS DE PASANTES */}
                                            {isExpanded && emp.evaluaciones && emp.evaluaciones.length > 0 && (
                                                <div className="pt-2 space-y-3">
                                                    <h5 className="text-xs font-black uppercase tracking-wider text-theme-text/60">
                                                        Evaluaciones Detalladas de Pasantes FICCT:
                                                    </h5>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        {emp.evaluaciones.map((ev) => (
                                                            <div
                                                                key={ev.id}
                                                                className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border space-y-2.5"
                                                            >
                                                                <div className="flex items-center justify-between text-xs">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="font-bold text-amber-500 flex items-center gap-1">
                                                                            <StarIcon className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                                            {ev.calificacion_general}/10
                                                                        </span>
                                                                        <span className="text-[11px] text-theme-text/50 font-medium">
                                                                            • {ev.carrera}
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-[10px] text-theme-text/40">
                                                                        {ev.fecha_evaluacion}
                                                                    </span>
                                                                </div>

                                                                {ev.comentarios && (
                                                                    <p className="text-xs text-theme-text/80 italic leading-relaxed">
                                                                        "{ev.comentarios}"
                                                                    </p>
                                                                )}

                                                                {ev.criterios && typeof ev.criterios === 'object' && (
                                                                    <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-theme-border/50 text-[10px]">
                                                                        {Object.entries(ev.criterios).map(([k, v]) => (
                                                                            <div key={k} className="flex justify-between text-theme-text/60">
                                                                                <span className="capitalize">{k.replace('_', ' ')}:</span>
                                                                                <span className="font-bold text-theme-text">{v}/10</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                <div className="flex items-center justify-between pt-1 text-[11px]">
                                                                    <span className="text-theme-text/60">¿Recomendaría esta empresa?</span>
                                                                    <span className={`font-bold ${ev.recomendaria ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                                        {ev.recomendaria ? '✓ Sí, la recomienda' : '✗ No la recomienda'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                            {(!rankingEmpresas || rankingEmpresas.length === 0) && (
                                <div className="p-12 text-center text-theme-text/50 bg-theme-card border border-dashed border-theme-border rounded-3xl">
                                    No hay evaluaciones de pasantes registradas aún en el sistema.
                                </div>
                            )}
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
                                            <span>Fecha: {formatFecha(selectedFichaPasantia.evaluacion_empresa.fecha_evaluacion)}</span>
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

                {/* ==================================================== */}
                {/* MODAL: FICHA INTEGRAL DEL ESTUDIANTE (CV EN PDF, HISTORIAL Y CALIFICACIONES) */}
                {/* ==================================================== */}
                {selectedEstudianteFicha && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
                        <div className="bg-theme-card border border-theme-border rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 p-6 sm:p-8">
                            {/* CABECERA DE LA FICHA */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border pb-5">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={publicAsset(
                                            selectedEstudianteFicha.foto_perfil ||
                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                selectedEstudianteFicha.nombre || 'E'
                                            )}&background=0284c7&color=fff&bold=true`
                                        )}
                                        alt="Avatar"
                                        className="w-16 h-16 rounded-2xl object-cover border-2 border-theme-border shrink-0 shadow-md"
                                        onError={(e) => {
                                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                selectedEstudianteFicha.nombre || 'E'
                                            )}&background=0284c7&color=fff&bold=true`;
                                        }}
                                    />
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-xl font-black text-theme-text">
                                                {selectedEstudianteFicha.nombre}
                                            </h3>
                                            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                                RU: {selectedEstudianteFicha.registro_universitario || selectedEstudianteFicha.ru}
                                            </span>
                                        </div>
                                        <p className="text-xs text-theme-text/70 mt-0.5">
                                            {selectedEstudianteFicha.carrera} • Semestre {selectedEstudianteFicha.semestre} • CI: {selectedEstudianteFicha.ci || '-'}
                                        </p>
                                        <p className="text-[11px] text-theme-text/50 font-mono mt-0.5">
                                            📧 {selectedEstudianteFicha.email || '-'} • 📞 {selectedEstudianteFicha.telefono || 'Sin teléfono'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-center">
                                    {selectedEstudianteFicha.cv_url && (
                                        <a
                                            href={`/dashboard/estudiantes/${selectedEstudianteFicha.id}/cv`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-xs transition-all flex items-center gap-1.5"
                                        >
                                            <DocumentTextIcon className="w-4 h-4" />
                                            <span>Ver CV en PDF</span>
                                        </a>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setSelectedEstudianteFicha(null)}
                                        className="w-9 h-9 rounded-xl bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5 text-theme-text font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                                        title="Cerrar Ficha"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* ESTADO ACTUAL Y SITUACIÓN */}
                            <div className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-theme-text/60 uppercase text-[10px]">Situación Actual:</span>
                                    {selectedEstudianteFicha.estado_laboral === 'CONTRATADO' ? (
                                        <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                            ✓ En Pasantía Activa ({selectedEstudianteFicha.pasantia_actual?.empresa || 'Empresa Aliada'})
                                        </span>
                                    ) : (
                                        <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                            Buscando Convocatorias Laborales
                                        </span>
                                    )}
                                </div>

                                {selectedEstudianteFicha.pasantia_actual && (
                                    <div className="text-right text-[11px] text-theme-text/70">
                                        Periodo: <strong>{formatFecha(selectedEstudianteFicha.pasantia_actual.fecha_inicio)} → {formatFecha(selectedEstudianteFicha.pasantia_actual.fecha_fin)}</strong> ({selectedEstudianteFicha.pasantia_actual.duracion_meses} meses)
                                    </div>
                                )}
                            </div>

                            {/* FILTRO INSTITUCIONAL Y VISTO BUENO OFICIAL DE CV */}
                            <div className="p-5 rounded-2xl bg-theme-card border-2 border-theme-border shadow-xs space-y-3.5">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">🏛️</span>
                                            <h4 className="text-xs font-black uppercase tracking-wider text-theme-text">
                                                Filtro Institucional: Curriculum Vitae (Dirección / Secretaría)
                                            </h4>
                                        </div>
                                        <p className="text-[11px] text-theme-text/60">
                                            Las empresas empleadoras no pueden ver ni descargar el CV del estudiante hasta que la Dirección o Secretaría otorgue el Visto Bueno oficial.
                                        </p>
                                    </div>

                                    <div>
                                        {selectedEstudianteFicha.cv_estado === 'APROBADO' ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5">
                                                <span>✓ Visto Bueno Oficial Otorgado</span>
                                            </span>
                                        ) : selectedEstudianteFicha.cv_estado === 'OBSERVADO' ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1.5">
                                                <span>⚠️ CV Observado</span>
                                            </span>
                                        ) : selectedEstudianteFicha.cv_url ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center gap-1.5 animate-pulse">
                                                <span>⏳ Pendiente de Aprobación</span>
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                                Sin CV Registrado
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {selectedEstudianteFicha.cv_observaciones && (
                                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
                                        <strong className="block text-[11px] font-bold">Observaciones académicas registradas:</strong>
                                        <p className="mt-0.5">{selectedEstudianteFicha.cv_observaciones}</p>
                                    </div>
                                )}

                                {selectedEstudianteFicha.cv_url ? (
                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-theme-border">
                                        <a
                                            href={`/dashboard/estudiantes/${selectedEstudianteFicha.id}/cv`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                                        >
                                            <DocumentTextIcon className="w-4 h-4" />
                                            <span>Visualizar Documento PDF</span>
                                        </a>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleValidarCv(selectedEstudianteFicha.id, 'APROBAR')}
                                                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                                            >
                                                <span>✓ Otorgar Visto Bueno</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleValidarCv(selectedEstudianteFicha.id, 'OBSERVAR')}
                                                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                                            >
                                                <span>⚠️ Observar CV</span>
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-[11px] text-theme-text/50 italic pt-1">
                                        El estudiante aún no ha cargado su Curriculum Vitae en PDF.
                                    </div>
                                )}
                            </div>

                            {/* PERFIL PROFESIONAL, FORMACIÓN Y EXPERIENCIA */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-wider text-theme-text flex items-center gap-1.5">
                                    <span>Formación y Trayectoria del Estudiante</span>
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div className="p-4 rounded-2xl bg-theme-card border border-theme-border space-y-1">
                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Perfil Profesional</span>
                                        <p className="text-theme-text/80 leading-relaxed italic">
                                            {selectedEstudianteFicha.perfil_profesional || 'Perfil técnico en formación en la FICCT - UAGRM.'}
                                        </p>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-theme-card border border-theme-border space-y-1">
                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Formación Académica</span>
                                        <p className="text-theme-text/80 leading-relaxed">
                                            {selectedEstudianteFicha.formacion_academica || `Estudiante de ${selectedEstudianteFicha.carrera}, Semestre ${selectedEstudianteFicha.semestre}.`}
                                        </p>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-theme-card border border-theme-border space-y-1">
                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Experiencia Laboral Previa</span>
                                        <p className="text-theme-text/80 leading-relaxed">
                                            {selectedEstudianteFicha.experiencia_laboral || 'Sin experiencia laboral previa registrada.'}
                                        </p>
                                    </div>

                                    <div className="p-4 rounded-2xl bg-theme-card border border-theme-border space-y-1">
                                        <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Cursos y Certificaciones</span>
                                        <p className="text-theme-text/80 leading-relaxed">
                                            {selectedEstudianteFicha.cursos_certificaciones || 'Cursos y talleres formativos de la facultad.'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* HISTORIAL COMPLETO DE POSTULACIONES */}
                            <div className="space-y-3 pt-2 border-t border-theme-border">
                                <h4 className="text-xs font-black uppercase tracking-wider text-theme-text flex items-center justify-between">
                                    <span>Historial Completo de Postulaciones</span>
                                    <span className="text-[10px] text-theme-text/50 font-normal">
                                        {selectedEstudianteFicha.historial_postulaciones?.length || 0} postulaciones registradas
                                    </span>
                                </h4>

                                {selectedEstudianteFicha.historial_postulaciones && selectedEstudianteFicha.historial_postulaciones.length > 0 ? (
                                    <div className="rounded-2xl border border-theme-border overflow-hidden">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-theme-bg text-[10px] uppercase font-bold text-theme-text/60">
                                                <tr>
                                                    <th className="py-2.5 px-3">Vacante</th>
                                                    <th className="py-2.5 px-3">Empresa</th>
                                                    <th className="py-2.5 px-3">Fecha</th>
                                                    <th className="py-2.5 px-3">Estado</th>
                                                    <th className="py-2.5 px-3 text-right">Chat</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-theme-border">
                                                {selectedEstudianteFicha.historial_postulaciones.map((h) => (
                                                    <tr key={h.id} className="hover:bg-black/5 dark:hover:bg-white/5">
                                                        <td className="py-2.5 px-3 font-bold text-theme-text">{h.oferta}</td>
                                                        <td className="py-2.5 px-3 text-theme-text/70">{h.empresa}</td>
                                                        <td className="py-2.5 px-3 font-mono text-[11px] text-theme-text/60">{formatFecha(h.fecha_postulacion)}</td>
                                                        <td className="py-2.5 px-3">
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                                                h.estado === 'CONTRATADO'
                                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                                    : h.estado === 'RECHAZADO' || h.estado === 'NO_SELECCIONADO'
                                                                    ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                                            }`}>
                                                                {h.estado}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 px-3 text-right">
                                                            <Link
                                                                href={route('chat.show', h.id)}
                                                                className="text-blue-600 hover:underline font-bold text-[11px]"
                                                            >
                                                                Supervisar →
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-xs text-theme-text/50 italic py-2">Sin postulaciones registradas en el sistema.</p>
                                )}
                            </div>

                            {/* EVALUACIONES Y CALIFICACIONES DE EMPRESAS */}
                            <div className="space-y-3 pt-2 border-t border-theme-border">
                                <h4 className="text-xs font-black uppercase tracking-wider text-theme-text flex items-center justify-between">
                                    <span>Calificaciones y Evaluaciones Oficiales de Empresas</span>
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                                        Escala 1 a 10
                                    </span>
                                </h4>

                                {selectedEstudianteFicha.historial_postulaciones?.some((h) => h.evaluacion_empresa) ? (
                                    <div className="space-y-3">
                                        {selectedEstudianteFicha.historial_postulaciones
                                            .filter((h) => h.evaluacion_empresa)
                                            .map((h) => {
                                                const ev = h.evaluacion_empresa;
                                                return (
                                                    <div
                                                        key={h.id}
                                                        className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3 text-xs"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-baseline gap-2">
                                                                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                                                    {ev.calificacion_general} / 10
                                                                </span>
                                                                <span className="font-bold text-theme-text">
                                                                    en {h.empresa} ({h.oferta})
                                                                </span>
                                                            </div>

                                                            <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-600 text-white">
                                                                {ev.recomendaria ? '✓ Recomienda Contratación' : 'No Recomendado'}
                                                            </span>
                                                        </div>

                                                        {ev.criterios && (
                                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                                                <div className="p-2 rounded-xl bg-theme-card border border-theme-border/50">
                                                                    <span className="text-theme-text/60 block">Desempeño Técnico</span>
                                                                    <strong className="text-theme-text font-black">{ev.criterios.desempeno_tecnico || 9}/10</strong>
                                                                </div>
                                                                <div className="p-2 rounded-xl bg-theme-card border border-theme-border/50">
                                                                    <span className="text-theme-text/60 block">Puntualidad</span>
                                                                    <strong className="text-theme-text font-black">{ev.criterios.puntualidad_responsabilidad || 10}/10</strong>
                                                                </div>
                                                                <div className="p-2 rounded-xl bg-theme-card border border-theme-border/50">
                                                                    <span className="text-theme-text/60 block">Proactividad</span>
                                                                    <strong className="text-theme-text font-black">{ev.criterios.proactividad || 8}/10</strong>
                                                                </div>
                                                                <div className="p-2 rounded-xl bg-theme-card border border-theme-border/50">
                                                                    <span className="text-theme-text/60 block">Trabajo en Equipo</span>
                                                                    <strong className="text-theme-text font-black">{ev.criterios.trabajo_en_equipo || 9}/10</strong>
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="p-3 rounded-xl bg-theme-card/70 border border-theme-border/50">
                                                            <span className="text-[10px] uppercase font-bold text-theme-text/50 block mb-0.5">
                                                                Informe Cualitativo del Tutor Empresarial:
                                                            </span>
                                                            <p className="text-theme-text/80 italic">"{ev.comentarios}"</p>
                                                            <span className="text-[10px] text-theme-text/50 block mt-1">
                                                                Emitido por: <strong>{ev.evaluador_nombre}</strong> ({ev.evaluador_cargo}) • {formatFecha(ev.fecha_evaluacion)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-2xl bg-theme-bg/60 border border-theme-border text-center text-xs text-theme-text/50">
                                        Aún no hay calificaciones finales emitidas por empresas para este estudiante.
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 border-t border-theme-border flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setSelectedEstudianteFicha(null)}
                                    className="px-5 py-2.5 rounded-xl bg-theme-bg border border-theme-border hover:bg-black/5 dark:hover:bg-white/5 text-theme-text font-bold text-xs transition-colors cursor-pointer"
                                >
                                    Cerrar Ficha
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* MODAL: EDITAR / ASIGNAR PLAN Y MEMBRESÍA INSTITUCIONAL A EMPRESA */}
                {/* ==================================================== */}
                {editingSubEmpresa && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl space-y-6 relative">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                        <CreditCardIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-base md:text-lg font-black text-theme-text">
                                            Gestión de Membresía Empresarial
                                        </h3>
                                        <p className="text-xs text-theme-text/60">
                                            {editingSubEmpresa.nombre_comercial} {editingSubEmpresa.nit ? `• NIT: ${editingSubEmpresa.nit}` : ''}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setEditingSubEmpresa(null)}
                                    className="p-2 rounded-xl text-theme-text/40 hover:text-theme-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                >
                                    <XMarkIcon className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSaveSub} className="space-y-4">
                                {/* Seleccionar Plan */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1.5">
                                        Plan Institucional Asignado
                                    </label>
                                    <select
                                        value={subFormData.plan_id}
                                        onChange={(e) => setSubFormData({ ...subFormData, plan_id: e.target.value })}
                                        required
                                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text focus:ring-2 focus:ring-blue-500"
                                    >
                                        {planes && planes.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.nombre} — {parseFloat(p.precio) > 0 ? `Bs. ${p.precio} BOB` : 'Gratuito'} ({p.limite_ofertas} ofertas, {p.duracion_dias || 30} días)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Estado */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1.5">
                                        Estado de la Suscripción
                                    </label>
                                    <select
                                        value={subFormData.estado}
                                        onChange={(e) => setSubFormData({ ...subFormData, estado: e.target.value })}
                                        required
                                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="ACTIVA">ACTIVA (Habilitada para publicar convocatorias)</option>
                                        <option value="VENCIDA">VENCIDA (Expirada)</option>
                                        <option value="AGOTADA">AGOTADA (Cupo de ofertas alcanzado)</option>
                                        <option value="PENDIENTE_PAGO">PENDIENTE_PAGO (En espera de confirmación)</option>
                                    </select>
                                </div>

                                {/* Fecha Fin */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-bold text-theme-text">
                                            Fecha de Vencimiento
                                        </label>
                                        <div className="flex gap-1">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const d = new Date();
                                                    d.setDate(d.getDate() + 30);
                                                    setSubFormData({ ...subFormData, fecha_fin: d.toISOString().split('T')[0] });
                                                }}
                                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                                            >
                                                +30 días
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const d = new Date();
                                                    d.setDate(d.getDate() + 90);
                                                    setSubFormData({ ...subFormData, fecha_fin: d.toISOString().split('T')[0] });
                                                }}
                                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                                            >
                                                +90 días
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const d = new Date();
                                                    d.setDate(d.getDate() + 365);
                                                    setSubFormData({ ...subFormData, fecha_fin: d.toISOString().split('T')[0] });
                                                }}
                                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                                            >
                                                +1 año
                                            </button>
                                        </div>
                                    </div>
                                    <input
                                        type="date"
                                        value={subFormData.fecha_fin}
                                        onChange={(e) => setSubFormData({ ...subFormData, fecha_fin: e.target.value })}
                                        required
                                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-theme-bg border border-theme-border text-theme-text focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div className="pt-4 border-t border-theme-border flex items-center justify-end gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setEditingSubEmpresa(null)}
                                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-theme-text/70 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingSub}
                                        className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                    >
                                        {savingSub ? (
                                            <>
                                                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                <span>Guardando...</span>
                                            </>
                                        ) : (
                                            <span>Guardar Cambios</span>
                                        )}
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
