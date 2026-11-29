import EmpresaReels from '../../Components/EmpresaReels';
import CarreraOptions from '../../Components/CarreraOptions.jsx';
import { publicAsset } from '../../publicAsset.js';
﻿import React, { useState, useEffect, useMemo } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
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
    UserIcon,
    PlusIcon,
    TrashIcon,
    LinkIcon,
    PhotoIcon,
    EyeIcon,
    CameraIcon,
    GlobeAltIcon,
} from '../../Components/Icons';
import axios from 'axios';
import Swal from 'sweetalert2';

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

export default function Empresa({
    currentUser = {},
    empresa = {},
    suscripcion = {},
    misOfertas = [],
    misReels = [],
    postulacionesRecientes = [],
    alertasFinPasantia = [],
    planes = [],
    areasLaborales = [],
    habilidades = [],
    pagosRecientes = [],
    initialTab = 'candidatos',
}) {
    const { auth, flash } = usePage().props;
    const effectiveUser = currentUser?.id ? currentUser : (auth?.user || {});

    // Mostrar notificaciones flash automáticas (ej. retornos de Stripe)
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                icon: 'success',
                title: '¡Operación Exitosa!',
                text: flash.success,
                confirmButtonColor: '#2563eb',
            });
        }
        if (flash?.error) {
            Swal.fire({
                icon: 'error',
                title: 'Atención',
                text: flash.error,
                confirmButtonColor: '#dc2626',
            });
        }
        if (flash?.info) {
            Swal.fire({
                icon: 'info',
                title: 'Información',
                text: flash.info,
                confirmButtonColor: '#2563eb',
            });
        }
    }, [flash]);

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
            } else if (route().current('dashboard')) {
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

    // Módulo de Retroalimentación de Cierre (Rechazo / No Seleccionado)
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackPostulacion, setFeedbackPostulacion] = useState(null);
    const [feedbackForm, setFeedbackForm] = useState({
        motivo_cierre: 'No cumple con los conocimientos técnicos requeridos para el puesto',
        feedback_empresa: '',
    });
    const [savingFeedback, setSavingFeedback] = useState(false);

    // Módulo de Contratación (Pasantía Iniciada)
    const [showContratadoModal, setShowContratadoModal] = useState(false);
    const [contratadoPostulacion, setContratadoPostulacion] = useState(null);
    const [contratadoForm, setContratadoForm] = useState({
        fecha_inicio_pasantia: new Date().toISOString().split('T')[0],
        duracion_meses: 3,
        feedback_empresa: '',
    });
    const [savingContratado, setSavingContratado] = useState(false);
    const [savingEvaluacion, setSavingEvaluacion] = useState(false);

    // Módulo de Pagos y Suscripción
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('STRIPE');
    const [processingPayment, setProcessingPayment] = useState(false);
    const [cardData, setCardData] = useState({
        titular: '',
        numero: '',
        expira: '',
        cvv: '',
    });
    const [currentSub, setCurrentSub] = useState(suscripcion);

    // ====================================================
    // MÓDULO 1: MI PERFIL (USUARIO RECLUTADOR)
    // ====================================================
    const rawName = effectiveUser?.name || '';
    const nameParts = rawName.trim().split(' ');
    const initialNombre = nameParts[0] || '';
    const initialApellido = nameParts.slice(1).join(' ') || '';

    const [fotoPerfilPreview, setFotoPerfilPreview] = useState(effectiveUser?.foto_perfil || null);
    const {
        data: userData,
        setData: setUserData,
        post: postUserData,
        processing: savingUserData,
        errors: userErrors,
    } = useForm({
        nombre: initialNombre,
        apellido: initialApellido,
        cargo: effectiveUser?.cargo || 'Reclutador / Selección de Talento',
        telefono: effectiveUser?.telefono ? String(effectiveUser.telefono).replace(/^\+591\s*/, '') : '',
        codigo_pais: '+591',
        fecha_nacimiento: effectiveUser?.fecha_nacimiento ? String(effectiveUser.fecha_nacimiento).slice(0, 10) : '',
        linkedin_url: effectiveUser?.linkedin_url || '',
        bio: effectiveUser?.bio || '',
        foto_perfil: null,
    });

    const handleFotoPerfilChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setUserData('foto_perfil', file);
            setFotoPerfilPreview(URL.createObjectURL(file));
        }
    };

    const submitUserProfile = (e) => {
        e.preventDefault();
        postUserData(route('dashboard.empresa.perfil_usuario'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: '¡Perfil de usuario guardado exitosamente!',
                    showConfirmButton: false,
                    timer: 3000,
                });
            },
        });
    };

    // ====================================================
    // MÓDULO 2: PERFIL DE LA EMPRESA (INSTITUCIONAL & MARCA)
    // ====================================================
    const [logoPreview, setLogoPreview] = useState(empresa?.logo_url || null);
    const [bannerPreview, setBannerPreview] = useState(empresa?.banner_url || null);
    const [vistaClasica, setVistaClasica] = useState(false);

    const {
        data: empresaFormData,
        setData: setEmpresaFormData,
        post: postEmpresaData,
        processing: savingEmpresaData,
        errors: empresaErrors,
    } = useForm({
        nombre_empresa: empresa?.nombre_comercial || '',
        razon_social: empresa?.razon_social || '',
        nit: empresa?.nit || '',
        email: effectiveUser?.email || '',
        telefono: empresa?.telefono_contacto || '',
        sitio_web: empresa?.sitio_web || '',
        direccion: empresa?.direccion || '',
        pais: empresa?.pais || 'Bolivia',
        rubro: empresa?.sector_industrial || '',
        ubicacion: empresa?.ubicacion || 'Santa Cruz de la Sierra',
        descripcion: empresa?.descripcion || '',
        sector_empresa: empresa?.tipo_sector || 'Privada',
        color_marca: empresa?.color_marca || '#0d2b3f',
        color_cabecera_fondo: empresa?.color_cabecera_fondo || '#e4e5e6',
        color_cabecera_texto: empresa?.color_cabecera_texto || '#767474',
        video_youtube: empresa?.video_youtube || '',
        galeria: Array.isArray(empresa?.galeria) ? empresa.galeria : [],
        redes_sociales: empresa?.redes_sociales || {
            facebook: '',
            tiktok: '',
            instagram: '',
            linkedin: '',
            google: '',
        },
        testimonios: Array.isArray(empresa?.testimonios) ? empresa.testimonios : [],
        logo: null,
        banner: null,
    });

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEmpresaFormData('logo', file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const handleBannerChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEmpresaFormData('banner', file);
            setBannerPreview(URL.createObjectURL(file));
        }
    };

    const addGaleriaUrl = () => {
        Swal.fire({
            title: 'Agregar imagen a la Galería',
            input: 'url',
            inputLabel: 'Enlace web directo de la imagen',
            inputPlaceholder: 'https://images.unsplash.com/... o enlace de foto',
            showCancelButton: true,
            confirmButtonText: 'Agregar a la galería',
            cancelButtonText: 'Cancelar',
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                setEmpresaFormData('galeria', [...(empresaFormData.galeria || []), result.value]);
            }
        });
    };

    const removeGaleriaImage = (index) => {
        setEmpresaFormData('galeria', (empresaFormData.galeria || []).filter((_, i) => i !== index));
    };

    const addTestimonio = () => {
        Swal.fire({
            title: 'Agregar Testimonio de Colaborador / Pasante',
            html: `
                <div class="space-y-3 text-left">
                    <div>
                        <label class="block text-xs font-bold mb-1">Nombre Completo *</label>
                        <input id="swal-autor" class="swal2-input !m-0 !w-full text-xs" placeholder="Ej. Lic. Sofía Arteaga">
                    </div>
                    <div>
                        <label class="block text-xs font-bold mb-1">Cargo o Carrera *</label>
                        <input id="swal-cargo" class="swal2-input !m-0 !w-full text-xs" placeholder="Ej. Ex Pasante UAGRM - Backend Developer">
                    </div>
                    <div>
                        <label class="block text-xs font-bold mb-1">Testimonio / Opinión *</label>
                        <textarea id="swal-texto" class="swal2-textarea !m-0 !w-full text-xs" rows="3" placeholder="Compartir la experiencia de trabajar o realizar pasantías en la empresa..."></textarea>
                    </div>
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Agregar Testimonio',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
                const autor = document.getElementById('swal-autor').value.trim();
                const cargo = document.getElementById('swal-cargo').value.trim();
                const texto = document.getElementById('swal-texto').value.trim();
                if (!autor || !texto) {
                    Swal.showValidationMessage('Nombre y testimonio son requeridos');
                    return false;
                }
                return { autor, cargo, texto };
            }
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                setEmpresaFormData('testimonios', [...(empresaFormData.testimonios || []), result.value]);
            }
        });
    };

    const removeTestimonio = (index) => {
        setEmpresaFormData('testimonios', (empresaFormData.testimonios || []).filter((_, i) => i !== index));
    };

    const insertTextFormat = (prefix, suffix = '') => {
        const textarea = document.getElementById('empresa-sobre-nosotros-textarea');
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = empresaFormData.descripcion || '';
        const selected = text.substring(start, end);
        const replacement = `${prefix}${selected || 'texto'}${suffix}`;
        const newText = text.substring(0, start) + replacement + text.substring(end);
        setEmpresaFormData('descripcion', newText);
    };

    const submitEmpresaProfile = (e) => {
        e.preventDefault();
        postEmpresaData(route('dashboard.empresa.perfil_empresa'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: '¡Perfil de empresa actualizado con éxito!',
                    showConfirmButton: false,
                    timer: 3000,
                });
            },
        });
    };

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
        carrera_destinada: 'Todas las Carreras FICCT',

        habilidades: [],
    });

    // Formulario de Edición de Vacante Laboral
    const [editingOferta, setEditingOferta] = useState(null);
    const [showEditOfertaModal, setShowEditOfertaModal] = useState(false);

    const {
        data: editOfertaData,
        setData: setEditOfertaData,
        put: putEditOferta,
        processing: processingEditOferta,
        errors: editOfertaErrors,
        reset: resetEditOferta,
    } = useForm({
        titulo: '',
        area_id: '',
        descripcion: '',
        modalidad: 'PRESENCIAL',
        tipo_contrato: 'PASANTIA',
        ubicacion: 'Santa Cruz de la Sierra',
        salario: '0',
        vacantes: 1,
        fecha_cierre: '',
        carrera_destinada: 'Todas las Carreras FICCT',

        habilidades: [],
    });

    const openEditOfertaModal = (oferta) => {
        setEditingOferta(oferta);
        setEditOfertaData({
            titulo: oferta.titulo || '',
            area_id: oferta.area_id || (areasLaborales.length > 0 ? areasLaborales[0].id : ''),
            descripcion: oferta.descripcion || '',
            modalidad: oferta.modalidad || 'PRESENCIAL',
            tipo_contrato: oferta.tipo_contrato || 'PASANTIA',
            ubicacion: oferta.ubicacion || 'Santa Cruz de la Sierra',
            salario: oferta.salario !== null && oferta.salario !== undefined ? String(oferta.salario) : '0',
            vacantes: oferta.vacantes || 1,
            fecha_cierre: oferta.fecha_cierre ? String(oferta.fecha_cierre).slice(0, 10) : '',

            carrera_destinada: oferta.carrera_destinada || 'Todas las Carreras FICCT',
            habilidades: Array.isArray(oferta.habilidades) ? oferta.habilidades.map((h) => h.id || h) : [],
        });
        setShowEditOfertaModal(true);
    };

    const toggleHabilidadEditOferta = (id) => {
        const current = editOfertaData.habilidades || [];
        if (current.includes(id)) {
            setEditOfertaData('habilidades', current.filter((h) => h !== id));
        } else {
            setEditOfertaData('habilidades', [...current, id]);
        }
    };

    const submitEditOferta = (e) => {
        e.preventDefault();
        if (!editingOferta) return;

        putEditOferta(route('dashboard.ofertas.update', editingOferta.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowEditOfertaModal(false);
                setEditingOferta(null);
                Swal.fire({
                    icon: 'success',
                    title: '¡Vacante Actualizada!',
                    text: 'Los cambios de la convocatoria han sido guardados con éxito.',
                    confirmButtonColor: '#2563eb',
                });
            },
            onError: (errs) => {
                const firstErr = Object.values(errs)[0] || 'Por favor revisa los campos requeridos en el formulario.';
                Swal.fire({
                    icon: 'error',
                    title: 'Error al actualizar',
                    text: firstErr,
                    confirmButtonColor: '#dc2626',
                });
            },
        });
    };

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
                text: !empresa?.verificada
                    ? 'Tu empresa se encuentra en proceso de validación institucional. Las cuentas nuevas tienen habilitada 1 oferta preliminar mientras la Dirección de Carrera acredita tu empresa.'
                    : `Tu plan actual permite publicar hasta ${limiteOfertas} oferta(s). Por favor adquiere o renueva un plan superior en la pestaña de Planes.`,
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        postOferta(route('dashboard.ofertas.store'), {
            onSuccess: () => {
                resetOferta();
                Swal.fire({
                    icon: 'success',
                    title: empresa?.verificada ? '¡Vacante Creada!' : '¡Vacante Preliminar Registrada!',
                    text: empresa?.verificada
                        ? 'La oferta laboral ha sido registrada y publicada con éxito.'
                        : 'Tu vacante ha sido guardada en revisión institucional. Se publicará automáticamente en el catálogo universitario en cuanto la Dirección de Carrera acredite tu empresa.',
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

    const handleCambiarEstadoPostulacion = (postulacion, nuevoEstado) => {
        if (nuevoEstado === 'NO_SELECCIONADO') {
            setFeedbackPostulacion(postulacion);
            setFeedbackForm({
                motivo_cierre: 'No cumple con los conocimientos técnicos requeridos para el puesto',
                feedback_empresa: `Estimado(a) ${postulacion.estudiante?.user?.name || 'postulante'}, agradecemos tu postulación para '${postulacion.oferta?.titulo || 'el puesto'}'. Tras la evaluación técnica, en esta ocasión requerimos un perfil con mayor dominio práctico en las herramientas específicas de la vacante. ¡Te animamos a seguir fortaleciendo tus habilidades y postular en futuras convocatorias!`,
            });
            setShowFeedbackModal(true);
            return;
        }

        if (nuevoEstado === 'CONTRATADO') {
            setContratadoPostulacion(postulacion);
            setContratadoForm({
                fecha_inicio_pasantia: new Date().toISOString().split('T')[0],
                duracion_meses: 3,
                feedback_empresa: `¡Felicidades ${postulacion.estudiante?.user?.name || ''}! Has sido seleccionado(a) para incorporarte a nuestro equipo de trabajo en modalidad de pasantía laboral para '${postulacion.oferta?.titulo || 'el puesto'}'.`,
            });
            setShowContratadoModal(true);
            return;
        }

        router.patch(route('dashboard.postulaciones.estado', postulacion.id), {
            estado: nuevoEstado,
        });
    };

    const submitFeedbackModal = (e) => {
        e.preventDefault();
        if (!feedbackPostulacion) return;

        setSavingFeedback(true);
        router.patch(
            route('dashboard.postulaciones.estado', feedbackPostulacion.id),
            {
                estado: 'NO_SELECCIONADO',
                motivo_cierre: feedbackForm.motivo_cierre,
                feedback_empresa: feedbackForm.feedback_empresa,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowFeedbackModal(false);
                    setFeedbackPostulacion(null);
                    setSavingFeedback(false);
                    Swal.fire({
                        icon: 'info',
                        title: 'Proceso Finalizado con Retroalimentación',
                        text: 'El estado se actualizó a No Seleccionado y la retroalimentación fue enviada al postulante.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: () => {
                    setSavingFeedback(false);
                },
            }
        );
    };

    const submitContratadoModal = (e) => {
        e.preventDefault();
        if (!contratadoPostulacion) return;

        setSavingContratado(true);
        router.patch(
            route('dashboard.postulaciones.estado', contratadoPostulacion.id),
            {
                estado: 'CONTRATADO',
                fecha_inicio_pasantia: contratadoForm.fecha_inicio_pasantia,
                duracion_meses: contratadoForm.duracion_meses,
                feedback_empresa: contratadoForm.feedback_empresa,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowContratadoModal(false);
                    setContratadoPostulacion(null);
                    setSavingContratado(false);
                    Swal.fire({
                        icon: 'success',
                        title: '¡Candidato Contratado!',
                        text: 'La pasantía ha sido formalizada y el estudiante fue notificado en su panel.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: () => {
                    setSavingContratado(false);
                },
            }
        );
    };

    const handleSelectPlan = (plan) => {
        if (!empresa?.id) {
            Swal.fire({
                icon: 'warning',
                title: 'Empresa no encontrada',
                text: 'Debes completar el registro de tu empresa para adquirir un plan.',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        // Si es gratuito, activar directamente previa confirmación
        if (plan.es_gratuito || parseFloat(plan.precio) <= 0) {
            Swal.fire({
                title: `¿Activar ${plan.nombre}?`,
                text: 'Este plan es gratuito y se activará inmediatamente en tu cuenta.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, activar ahora',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: '#2563eb',
            }).then(async (result) => {
                if (result.isConfirmed) {
                    try {
                        const response = await axios.post(route('stripe.checkout'), {
                            plan_id: plan.id,
                        });
                        if (response.data.status === 'success') {
                            Swal.fire({
                                icon: 'success',
                                title: '¡Plan Activado!',
                                text: response.data.message || 'Tu plan gratuito ya se encuentra activo.',
                                confirmButtonColor: '#2563eb',
                            });
                            router.reload();
                        }
                    } catch (err) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: err.response?.data?.message || 'No se pudo activar el plan.',
                            confirmButtonColor: '#dc2626',
                        });
                    }
                }
            });
            return;
        }

        setSelectedPlan(plan);
        setShowPaymentModal(true);
    };

    const handleProcessPayment = async () => {
        if (!selectedPlan || !empresa?.id) return;

        setProcessingPayment(true);

        if (paymentMethod === 'STRIPE') {
            try {
                const response = await axios.post(route('stripe.checkout'), {
                    plan_id: selectedPlan.id,
                });

                if (response.data.status === 'success' && response.data.checkout_url) {
                    // Redirigir a la pasarela segura de Stripe Checkout
                    window.location.href = response.data.checkout_url;
                    return;
                } else {
                    throw new Error(response.data.message || 'No se pudo generar la sesión de Stripe.');
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error con Stripe',
                    text: error.response?.data?.message || error.message || 'No se pudo conectar con la pasarela de pagos de Stripe.',
                    confirmButtonColor: '#dc2626',
                });
                setProcessingPayment(false);
            }
            return;
        }

        // Método QR Simple (BNB Interbancario)
        try {
            const response = await axios.post(route('api.pagos.simular'), {
                empresa_id: empresa.id,
                plan_id: selectedPlan.id,
                metodo_pago: 'QR',
            });

            if (response.data.status === 'success') {
                setCurrentSub(response.data.data.suscripcion);
                setShowPaymentModal(false);
                Swal.fire({
                    icon: 'success',
                    title: '¡Pago QR Aprobado!',
                    html: `
                        <div class="text-xs text-left space-y-2 mt-2">
                            <p><strong>Plan Activado:</strong> ${selectedPlan.nombre}</p>
                            <p><strong>Referencia BNB:</strong> ${response.data.data.pago.referencia_pago}</p>
                            <p><strong>Monto:</strong> ${selectedPlan.precio} BOB</p>
                            <p><strong>Método:</strong> QR Simple BNB (Interbancario)</p>
                            <p class="text-emerald-600 font-bold mt-2">✓ Tu cuota de ofertas laborales se ha ampliado inmediatamente.</p>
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
                text: error.response?.data?.message || 'No se pudo registrar la confirmación del pago QR.',
                confirmButtonColor: '#dc2626',
            });
        } finally {
            setProcessingPayment(false);
        }
    };

    return (
        <DashboardLayout
            title={activeTab === 'reels' ? 'Reels' : 'Panel de Reclutamiento'}
            subtitle={activeTab === 'reels' ? 'Comparte contenido sobre tu empresa, tecnología o educación' : 'Gestión de Convocatorias, Candidatos y Pagos de Suscripción'}
        >
            <Head title="Panel de Reclutamiento - FICCT-JOBS" />

            <div className="max-w-7xl mx-auto space-y-6">
                {activeTab === 'reels' && <EmpresaReels reels={misReels} />}
                
                {/* ==================================================== */}
                {/* ENCABEZADO INSTITUCIONAL DE LA EMPRESA & ACCIONES   */}
                {/* ==================================================== */}
                {(activeTab === 'candidatos' || activeTab === 'publicar' || activeTab === 'planes' || activeTab === 'todos') && (
                    <>
                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <img
                            src={publicAsset(
                                empresa?.logo_url ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    empresa?.nombre_comercial || 'E'
                                )}&background=2563eb&color=fff&bold=true`
                            )}
                            alt="Logo"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    empresa?.nombre_comercial || 'E'
                                )}&background=2563eb&color=fff&bold=true`;
                            }}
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

                    <div className="flex items-center gap-2.5">
                        <div className="p-2.5 px-4 rounded-2xl bg-theme-bg border border-theme-border text-theme-text flex items-center gap-3">
                            <CreditCardIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                            <div className="text-xs">
                                <span className="font-extrabold block text-theme-text leading-tight">
                                    Plan {currentSub?.plan?.nombre || 'Básico Gratuito'}
                                </span>
                                <span className="text-theme-text/60 text-[10px] font-mono">
                                    Cupo: {ofertasActivasCount} / {limiteOfertas} ofertas
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* BANNER DE SOLICITUD PENDIENTE DE VERIFICACIÓN POR LA DIRECCIÓN */}
                {!empresa?.verificada && (
                    <div className="p-4 sm:p-5 rounded-3xl bg-blue-500/10 border-2 border-blue-500/30 text-blue-950 dark:text-blue-200 shadow-sm animate-fade-in flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-3.5 flex-1">
                            <span className="p-3 rounded-2xl bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xl shrink-0">
                                ⏳
                            </span>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white">
                                        Cuenta en Validación Institucional
                                    </span>
                                    <span className="text-xs font-semibold text-theme-text/60">
                                        Modo Cuenta Nueva (1 Vacante Preliminar)
                                    </span>
                                </div>
                                <h4 className="text-sm font-black text-theme-text">
                                    Tu empresa está en proceso de revisión por la Dirección de Carrera (FICCT)
                                </h4>
                                <p className="text-xs text-theme-text/70 leading-relaxed">
                                    Tienes habilitada <strong>1 vacante preliminar</strong> para cargar tus requerimientos laborales. Tu oferta se guardará en revisión institucional y se publicará automáticamente en el catálogo universitario en cuanto la Dirección de Carrera acredite tu cuenta.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => setTab('publicar')}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                            >
                                <BriefcaseIcon className="w-4 h-4" />
                                <span>{ofertasActivasCount >= 1 ? 'Ver mi Vacante' : 'Cargar 1ra Vacante'}</span>
                            </button>
                            <Link
                                href={route('chat.index')}
                                className="px-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5 font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
                            >
                                <ChatBubbleIcon className="w-4 h-4 text-blue-500" />
                                <span>Chatear con Dirección</span>
                            </Link>
                        </div>
                    </div>
                )}

                {/* BANNER DE ALERTA: RECORDATORIO DE EVALUACIÓN DE CIERRE DE PASANTÍA */}
                {alertasFinPasantia && alertasFinPasantia.length > 0 && (
                    <div className="p-4 sm:p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-950 dark:text-amber-200 shadow-sm animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-3.5 flex-1">
                            <span className="p-3 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xl shrink-0">
                                ⏰
                            </span>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white">
                                        Recordatorio de Conclusión de Pasantía
                                    </span>
                                    <span className="text-xs font-semibold text-theme-text/60">
                                        {alertasFinPasantia.length} pasante(s) por evaluar
                                    </span>
                                </div>
                                <h4 className="text-sm font-black text-theme-text">
                                    Periodo de pasantía laboral próximo a vencer o concluido
                                </h4>
                                <p className="text-xs text-theme-text/70">
                                    Para la convalidación de horas del estudiante, el tutor o RRHH debe registrar la calificación de desempeño (1 al 10). La evaluación es remitida de forma privada a la Dirección de Carrera.
                                </p>
                                <div className="pt-1 flex flex-wrap gap-2">
                                    {alertasFinPasantia.map((a) => (
                                        <button
                                            key={a.id}
                                            type="button"
                                            onClick={() => openEvaluacionModal(a)}
                                            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <span>📝 Calificar a {a.estudiante?.user?.name || 'Pasante'}</span>
                                            <span className="opacity-75 text-[10px]">({formatFecha(a.fecha_fin_pasantia)})</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                    </>
                )}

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
                                        <span>Candidatos Postulados</span>
                                    </h2>
                                    <p className="text-xs text-theme-text/60">
                                        Evalúa perfiles, cambia etapas del proceso, coordina por chat y califica pasantes para la convalidación de carrera.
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
                                                <th className="py-3 px-3">Curriculum Vitae (PDF)</th>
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
                                                    <td className="py-3 px-3">
                                                        {p.cv_aprobado ? (
                                                            <a
                                                                href={`/dashboard/postulaciones/${p.id}/cv`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-extrabold text-[11px] hover:bg-emerald-100 transition-colors shadow-xs"
                                                                title="Ver o Descargar Curriculum Vitae Oficial (PDF) con Visto Bueno de Dirección/Secretaría"
                                                            >
                                                                <span>📄 Ver CV PDF</span>
                                                            </a>
                                                        ) : (
                                                            <span className="text-xs text-theme-text/40 italic">
                                                                En revisión
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-3 text-theme-text/60 font-mono">
                                                        {formatFecha(p.created_at)}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <select
                                                            value={p.estado}
                                                            onChange={(e) => handleCambiarEstadoPostulacion(p, e.target.value)}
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
                                        {!empresa?.verificada ? 'Cupo Preliminar (Cuenta en Validación)' : 'Estado de Cuota de Publicación'}
                                    </h3>
                                </div>
                                <p className="text-xs text-theme-text/60 mt-1">
                                    {!empresa?.verificada ? (
                                        <>Tienes <strong className="text-theme-text font-bold">{ofertasActivasCount} de 1</strong> vacante preliminar registrada. Tu oferta permanecerá en revisión hasta que la Dirección acredite tu empresa.</>
                                    ) : (
                                        <>Tienes <strong className="text-theme-text font-bold">{ofertasActivasCount} de {limiteOfertas}</strong> ofertas activas permitidas bajo el <strong className="text-blue-600 dark:text-blue-400">{currentSub?.plan?.nombre || 'Plan Básico'}</strong>.</>
                                    )}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="w-36 bg-theme-bg rounded-full h-3 border border-theme-border overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-300 ${
                                            cupoAlcanzado ? 'bg-amber-500' : 'bg-blue-600'
                                        }`}
                                        style={{ width: `${Math.min(100, (ofertasActivasCount / (!empresa?.verificada ? 1 : limiteOfertas)) * 100)}%` }}
                                    />
                                </div>
                                {cupoAlcanzado && empresa?.verificada && (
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

                        {cupoAlcanzado && !empresa?.verificada && (
                            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs flex items-center justify-between gap-3">
                                <div>
                                    <span className="font-bold">Vacante preliminar registrada:</span> Ya has redactado tu primera posición laboral{' '}
                                    <span className="font-semibold underline">"{misOfertas[0]?.titulo}"</span>. Permanece en revisión institucional y se publicará automáticamente en el catálogo universitario cuando la Dirección de Carrera acredite tu empresa.
                                </div>
                                <Link
                                    href={route('chat.index')}
                                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0"
                                >
                                    💬 Chatear con Dirección
                                </Link>
                            </div>
                        )}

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

                                        {/* Carrera FICCT Destinada */}
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">
                                                Carrera FICCT Destinada *
                                            </label>
                                            <select
                                                value={ofertaData.carrera_destinada}
                                                onChange={(e) => setOfertaData('carrera_destinada', e.target.value)}
                                                className="w-full rounded-xl bg-theme-bg border border-theme-border text-theme-text p-2.5 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer font-bold"
                                            >
                                                <option value="Todas las Carreras FICCT">Todas las Carreras FICCT</option>
                                                <CarreraOptions />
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
                                                <div className="flex items-center gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditOfertaModal(o)}
                                                        className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
                                                        title="Editar información de la vacante"
                                                    >
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                        <span>Editar</span>
                                                    </button>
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
                                    <span className="text-xs text-blue-200 font-mono">
                                        Válido hasta: {formatFecha(currentSub?.fecha_fin)}
                                    </span>
                                </div>
                                <h2 className="text-2xl font-black tracking-tight">
                                    {currentSub?.plan?.nombre?.toUpperCase().startsWith('PLAN')
                                        ? currentSub.plan.nombre
                                        : `Plan ${currentSub?.plan?.nombre || 'Básico Gratuito'}`}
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
                                        Renueva tu membresía o cambia a un plan superior para aumentar tu cupo de convocatorias.
                                    </p>
                                </div>
                                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    <span>Pasarela Stripe Oficial Activa</span>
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
                                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                                                        : 'bg-theme-card border border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                                }`}
                                            >
                                                {isCurrent
                                                    ? '🔄 Renovar Plan (+30 días)'
                                                    : currentSub?.id
                                                    ? '⚡ Cambiar a este Plan'
                                                    : 'Adquirir Plan'}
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
                                                        {formatFecha(pago.created_at)}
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

                {/* ==================================================== */}
                {/* PESTAÑA 4: MI PERFIL (USUARIO RECLUTADOR)            */}
                {/* ==================================================== */}
                {(activeTab === 'mi_perfil' || activeTab === 'perfil') && (
                    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
                        <div>
                            <h1 className="text-2xl font-black text-theme-text">Mi perfil</h1>
                            <p className="text-xs text-theme-text/60 mt-1">¿Listo para encontrar un nuevo talento?</p>
                        </div>

                        <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm">
                            <h2 className="text-sm font-black text-theme-text mb-6">Información de Usuario</h2>

                            <form onSubmit={submitUserProfile} className="space-y-6 text-xs">
                                {/* FOTO DE PERFIL */}
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-theme-text">Foto de perfil</label>
                                    <div className="flex flex-col items-center sm:items-start gap-2">
                                        <div className="relative group">
                                            <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-theme-border flex items-center justify-center overflow-hidden shadow-inner">
                                                {fotoPerfilPreview || effectiveUser?.foto_perfil ? (
                                                    <img
                                                        src={publicAsset(fotoPerfilPreview || effectiveUser?.foto_perfil)}
                                                        alt="Avatar"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <UserIcon className="w-10 h-10 text-theme-text/40" />
                                                )}
                                            </div>
                                        </div>
                                        <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-theme-text/80 hover:text-blue-600 font-semibold py-1 transition-colors">
                                            <CameraIcon className="w-4 h-4 text-theme-text/60" />
                                            <span>📷 Cambiar foto</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFotoPerfilChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* CORREO ELECTRÓNICO */}
                                <div>
                                    <label className="block font-bold text-theme-text mb-1.5">
                                        Correo electrónico <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        value={effectiveUser?.email || ''}
                                        disabled
                                        className="w-full rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-theme-border/60 text-theme-text/70 p-3 text-xs cursor-not-allowed"
                                    />
                                </div>

                                {/* NOMBRE Y APELLIDO */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">
                                            Nombre <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={userData.nombre}
                                            onChange={(e) => setUserData('nombre', e.target.value)}
                                            required
                                            placeholder="Nombre"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                        />
                                        {userErrors.nombre && <p className="text-red-500 text-[11px] mt-1">{userErrors.nombre}</p>}
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">
                                            Apellido <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={userData.apellido}
                                            onChange={(e) => setUserData('apellido', e.target.value)}
                                            required
                                            placeholder="Apellido"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                        />
                                        {userErrors.apellido && <p className="text-red-500 text-[11px] mt-1">{userErrors.apellido}</p>}
                                    </div>
                                </div>

                                {/* CARGO DIRECTO */}
                                <div>
                                    <label className="block font-bold text-theme-text mb-1.5">
                                        Cargo directo <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={userData.cargo}
                                        onChange={(e) => setUserData('cargo', e.target.value)}
                                        className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer transition-all"
                                    >
                                        <option value="">-- Seleccione cargo --</option>
                                        <option value="Reclutador / Selección de Talento">Reclutador / Selección de Talento</option>
                                        <option value="Gerente de Recursos Humanos">Gerente de Recursos Humanos</option>
                                        <option value="Jefe de Talento Humano">Jefe de Talento Humano</option>
                                        <option value="Director General / CEO">Director General / CEO</option>
                                        <option value="Líder Técnico / Evaluador">Líder Técnico / Evaluador</option>
                                        <option value="Coordinador de Prácticas y Pasantías">Coordinador de Prácticas y Pasantías</option>
                                        <option value="Representante Legal">Representante Legal</option>
                                    </select>
                                    {userErrors.cargo && <p className="text-red-500 text-[11px] mt-1">{userErrors.cargo}</p>}
                                </div>

                                {/* NÚMERO DE CELULAR Y FECHA DE NACIMIENTO */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">
                                            Número de celular <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40 focus-within:ring-2 focus-within:ring-blue-500">
                                            <select
                                                value={userData.codigo_pais}
                                                onChange={(e) => setUserData('codigo_pais', e.target.value)}
                                                className="bg-transparent border-0 py-3 pl-3 pr-8 text-xs font-bold text-theme-text focus:ring-0 cursor-pointer"
                                            >
                                                <option value="+591">BO +591</option>
                                                <option value="+54">AR +54</option>
                                                <option value="+55">BR +55</option>
                                                <option value="+56">CL +56</option>
                                                <option value="+57">CO +57</option>
                                                <option value="+51">PE +51</option>
                                            </select>
                                            <input
                                                type="tel"
                                                value={userData.telefono}
                                                onChange={(e) => setUserData('telefono', e.target.value)}
                                                placeholder="63453019"
                                                className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                            />
                                        </div>
                                        {userErrors.telefono && <p className="text-red-500 text-[11px] mt-1">{userErrors.telefono}</p>}
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">
                                            Fecha de nacimiento
                                        </label>
                                        <input
                                            type="date"
                                            value={userData.fecha_nacimiento}
                                            onChange={(e) => setUserData('fecha_nacimiento', e.target.value)}
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all cursor-pointer"
                                        />
                                        {userErrors.fecha_nacimiento && <p className="text-red-500 text-[11px] mt-1">{userErrors.fecha_nacimiento}</p>}
                                    </div>
                                </div>

                                {/* LINKEDIN */}
                                <div>
                                    <label className="block font-bold text-theme-text mb-1.5">
                                        LinkedIn <span className="text-theme-text/40 font-normal">(Opcional)</span>
                                    </label>
                                    <input
                                        type="url"
                                        value={userData.linkedin_url}
                                        onChange={(e) => setUserData('linkedin_url', e.target.value)}
                                        placeholder="https://linkedin.com/in/tu-perfil"
                                        className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                    />
                                    {userErrors.linkedin_url && <p className="text-red-500 text-[11px] mt-1">{userErrors.linkedin_url}</p>}
                                </div>

                                {/* DESCRIPCIÓN / BIO */}
                                <div>
                                    <label className="block font-bold text-theme-text mb-1.5">
                                        Descripción / Bio
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={userData.bio}
                                        onChange={(e) => setUserData('bio', e.target.value)}
                                        placeholder="Breve descripción profesional..."
                                        className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                                    />
                                    {userErrors.bio && <p className="text-red-500 text-[11px] mt-1">{userErrors.bio}</p>}
                                </div>

                                {/* BOTÓN GUARDAR */}
                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={savingUserData}
                                        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {savingUserData ? 'Guardando...' : 'Guardar cambios'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* ==================================================== */}
                {/* PESTAÑA 5: PERFIL DE LA EMPRESA                      */}
                {/* ==================================================== */}
                {(activeTab === 'perfil_empresa') && (
                    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
                        {/* ENCABEZADO SUPERIOR */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-theme-text">
                                    Edita el perfil de empresa: <span className="text-teal-600 dark:text-teal-400">{empresaFormData.nombre_empresa || empresa?.nombre_comercial}</span>
                                </h1>
                            </div>
                            <Link
                                href={empresa?.id ? route('empresas.perfil', empresa.id) : route('empresas.bienvenida')}
                                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer"
                            >
                                <EyeIcon className="w-4 h-4" />
                                <span>Ver empresa</span>
                            </Link>
                        </div>

                        <form onSubmit={submitEmpresaProfile} className="space-y-6 text-xs">
                            {/* SECCIÓN 1: LOGO */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-3">
                                <div>
                                    <label className="block text-xs font-black text-theme-text">
                                        Logo <span className="text-theme-text/50 font-normal">(Recomendado: 330x300px)</span>
                                    </label>
                                </div>
                                <label className="block border-2 border-dashed border-theme-border hover:border-teal-500 rounded-2xl p-6 text-center cursor-pointer hover:bg-theme-bg/50 transition-all group">
                                    {logoPreview ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <img
                                                src={publicAsset(logoPreview)}
                                                alt="Logo Preview"
                                                className="w-24 h-24 rounded-2xl object-cover border border-theme-border shadow-xs"
                                            />
                                            <span className="text-[11px] text-teal-600 font-bold group-hover:underline">
                                                Clic para cambiar logo
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="py-4 space-y-2">
                                            <PhotoIcon className="w-8 h-8 text-theme-text/40 mx-auto group-hover:scale-110 transition-transform text-teal-500" />
                                            <p className="text-xs text-theme-text/70">
                                                Clic para subir logo
                                            </p>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            {/* SECCIÓN 2: BANNER */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-3">
                                <div>
                                    <label className="block text-xs font-black text-theme-text">
                                        Banner <span className="text-theme-text/50 font-normal">(Recomendado: 1410x415px)</span>
                                    </label>
                                </div>
                                <label className="block border-2 border-dashed border-theme-border hover:border-teal-500 rounded-2xl p-6 text-center cursor-pointer hover:bg-theme-bg/50 transition-all group">
                                    {bannerPreview ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <img
                                                src={publicAsset(bannerPreview)}
                                                alt="Banner Preview"
                                                className="w-full h-36 rounded-2xl object-cover border border-theme-border shadow-xs"
                                            />
                                            <span className="text-[11px] text-teal-600 font-bold group-hover:underline">
                                                Clic para cambiar banner
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="py-6 space-y-2">
                                            <PhotoIcon className="w-8 h-8 text-theme-text/40 mx-auto group-hover:scale-110 transition-transform text-teal-500" />
                                            <p className="text-xs text-theme-text/70">
                                                Clic para subir banner
                                            </p>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleBannerChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>

                            {/* SECCIÓN 3: DATOS DE LA EMPRESA */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                                <div className="flex items-center justify-between border-b border-theme-border/60 pb-3">
                                    <h3 className="text-sm font-black text-theme-text">Datos de la empresa</h3>
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs font-bold text-theme-text/70 flex items-center gap-2 cursor-pointer">
                                            <span>Vista clásica</span>
                                            <button
                                                type="button"
                                                onClick={() => setVistaClasica(!vistaClasica)}
                                                className={`w-9 h-5 rounded-full p-0.5 transition-colors ${
                                                    vistaClasica ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                                                }`}
                                            >
                                                <div
                                                    className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                                                        vistaClasica ? 'translate-x-4' : 'translate-x-0'
                                                    }`}
                                                />
                                            </button>
                                        </label>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Nombre de empresa</label>
                                        <input
                                            type="text"
                                            value={empresaFormData.nombre_empresa}
                                            onChange={(e) => setEmpresaFormData('nombre_empresa', e.target.value)}
                                            placeholder="Nombre de la empresa"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Correo electrónico</label>
                                        <input
                                            type="email"
                                            value={empresaFormData.email}
                                            onChange={(e) => setEmpresaFormData('email', e.target.value)}
                                            placeholder="contacto@empresa.com"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Teléfono</label>
                                        <input
                                            type="text"
                                            value={empresaFormData.telefono}
                                            onChange={(e) => setEmpresaFormData('telefono', e.target.value)}
                                            placeholder="Teléfono o celular"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Sitio web</label>
                                        <input
                                            type="url"
                                            value={empresaFormData.sitio_web}
                                            onChange={(e) => setEmpresaFormData('sitio_web', e.target.value)}
                                            placeholder="https://empresa.com"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Dirección</label>
                                        <input
                                            type="text"
                                            value={empresaFormData.direccion}
                                            onChange={(e) => setEmpresaFormData('direccion', e.target.value)}
                                            placeholder="Dirección fiscal u operativa"
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">País</label>
                                        <select
                                            value={empresaFormData.pais}
                                            onChange={(e) => setEmpresaFormData('pais', e.target.value)}
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
                                        >
                                            <option value="Bolivia">Bolivia</option>
                                            <option value="Argentina">Argentina</option>
                                            <option value="Chile">Chile</option>
                                            <option value="Colombia">Colombia</option>
                                            <option value="Perú">Perú</option>
                                            <option value="México">México</option>
                                            <option value="Otro">Otro</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Rubro / área de la empresa</label>
                                        <select
                                            value={empresaFormData.rubro}
                                            onChange={(e) => setEmpresaFormData('rubro', e.target.value)}
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
                                        >
                                            <option value="">-- Seleccione --</option>
                                            <option value="Tecnología y Software">Tecnología y Software</option>
                                            <option value="Telecomunicaciones">Telecomunicaciones</option>
                                            <option value="Banca, FinTech y Servicios Financieros">Banca, FinTech y Servicios Financieros</option>
                                            <option value="Industria Farmacéutica y Salud">Industria Farmacéutica y Salud</option>
                                            <option value="Agroindustria, Alimentos y Logística">Agroindustria, Alimentos y Logística</option>
                                            <option value="Comercio y Retail">Comercio y Retail</option>
                                            <option value="Construcción e Ingeniería">Construcción e Ingeniería</option>
                                            <option value="Educación y Formación">Educación y Formación</option>
                                            <option value="Servicios Empresariales">Servicios Empresariales</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5">Ubicación</label>
                                        <select
                                            value={empresaFormData.ubicacion}
                                            onChange={(e) => setEmpresaFormData('ubicacion', e.target.value)}
                                            className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none cursor-pointer"
                                        >
                                            <option value="">-- Selecciona ubicación --</option>
                                            <option value="Santa Cruz de la Sierra">Santa Cruz de la Sierra</option>
                                            <option value="La Paz">La Paz</option>
                                            <option value="Cochabamba">Cochabamba</option>
                                            <option value="Sucre">Sucre</option>
                                            <option value="Tarija">Tarija</option>
                                            <option value="Oruro">Oruro</option>
                                            <option value="Potosí">Potosí</option>
                                            <option value="Beni">Beni</option>
                                            <option value="Pando">Pando</option>
                                            <option value="Remoto / Todo Bolivia">Remoto / Todo Bolivia</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 4: SOBRE LA EMPRESA & SECTOR & COLORES */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                <div>
                                    <label className="block font-bold text-theme-text mb-1.5">Sobre la empresa</label>
                                    
                                    {/* BARRA DE HERRAMIENTAS DE FORMATO */}
                                    <div className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 dark:bg-slate-800/60 border border-theme-border rounded-t-xl text-theme-text/80 text-xs">
                                        <span className="px-2 py-1 text-[11px] font-bold text-theme-text/60 border-r border-theme-border mr-1">16px ▾</span>
                                        <button
                                            type="button"
                                            onClick={() => insertTextFormat('**', '**')}
                                            className="px-2 py-1 font-black rounded hover:bg-black/10 dark:hover:bg-white/10"
                                            title="Negrita"
                                        >
                                            B
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => insertTextFormat('*', '*')}
                                            className="px-2 py-1 italic font-serif font-bold rounded hover:bg-black/10 dark:hover:bg-white/10"
                                            title="Cursiva"
                                        >
                                            I
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => insertTextFormat('<u>', '</u>')}
                                            className="px-2 py-1 underline font-bold rounded hover:bg-black/10 dark:hover:bg-white/10"
                                            title="Subrayado"
                                        >
                                            U
                                        </button>
                                        <span className="border-r border-theme-border h-4 mx-1"></span>
                                        <button
                                            type="button"
                                            onClick={() => insertTextFormat('\n• ')}
                                            className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 font-bold"
                                            title="Lista con viñetas"
                                        >
                                            • List
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => insertTextFormat('\n1. ')}
                                            className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 font-bold"
                                            title="Lista numerada"
                                        >
                                            1. List
                                        </button>
                                    </div>
                                    <textarea
                                        id="empresa-sobre-nosotros-textarea"
                                        rows={5}
                                        value={empresaFormData.descripcion}
                                        onChange={(e) => setEmpresaFormData('descripcion', e.target.value)}
                                        placeholder="Escribe la historia, visión, cultura y qué hace única a tu empresa..."
                                        className="w-full rounded-b-xl bg-slate-100/70 dark:bg-slate-900/40 border border-t-0 border-theme-border text-theme-text p-3.5 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none transition-all resize-y"
                                    />
                                </div>

                                {/* SECTOR DE LA EMPRESA */}
                                <div className="space-y-2">
                                    <label className="block font-bold text-theme-text">
                                        Sector de la empresa <span className="text-red-500">*</span>
                                    </label>
                                    <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border max-w-sm space-y-2">
                                        <label className="flex items-center gap-2.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="tipo_sector"
                                                value="Privada"
                                                checked={empresaFormData.sector_empresa === 'Privada'}
                                                onChange={(e) => setEmpresaFormData('sector_empresa', e.target.value)}
                                                className="text-teal-600 focus:ring-teal-500"
                                            />
                                            <span className="text-xs font-semibold text-theme-text">Privada</span>
                                        </label>
                                        <label className="flex items-center gap-2.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="tipo_sector"
                                                value="Pública"
                                                checked={empresaFormData.sector_empresa === 'Pública'}
                                                onChange={(e) => setEmpresaFormData('sector_empresa', e.target.value)}
                                                className="text-teal-600 focus:ring-teal-500"
                                            />
                                            <span className="text-xs font-semibold text-theme-text">Pública</span>
                                        </label>
                                    </div>
                                </div>

                                {/* COLORES DE MARCA */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5 text-[11px]">Color de marca</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={empresaFormData.color_marca}
                                                onChange={(e) => setEmpresaFormData('color_marca', e.target.value)}
                                                className="w-9 h-9 rounded-xl border border-theme-border cursor-pointer p-0.5 bg-transparent"
                                            />
                                            <input
                                                type="text"
                                                value={empresaFormData.color_marca}
                                                onChange={(e) => setEmpresaFormData('color_marca', e.target.value)}
                                                className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5 text-[11px]">Color de fondo de cabecera</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={empresaFormData.color_cabecera_fondo}
                                                onChange={(e) => setEmpresaFormData('color_cabecera_fondo', e.target.value)}
                                                className="w-9 h-9 rounded-xl border border-theme-border cursor-pointer p-0.5 bg-transparent"
                                            />
                                            <input
                                                type="text"
                                                value={empresaFormData.color_cabecera_fondo}
                                                onChange={(e) => setEmpresaFormData('color_cabecera_fondo', e.target.value)}
                                                className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block font-bold text-theme-text mb-1.5 text-[11px]">Color de texto de cabecera</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={empresaFormData.color_cabecera_texto}
                                                onChange={(e) => setEmpresaFormData('color_cabecera_texto', e.target.value)}
                                                className="w-9 h-9 rounded-xl border border-theme-border cursor-pointer p-0.5 bg-transparent"
                                            />
                                            <input
                                                type="text"
                                                value={empresaFormData.color_cabecera_texto}
                                                onChange={(e) => setEmpresaFormData('color_cabecera_texto', e.target.value)}
                                                className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text px-3 py-2 text-xs font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 5: PRESENTACIÓN DEL EMPLEADOR */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                                <h3 className="text-sm font-black text-theme-text">Presentación del empleador</h3>

                                <div className="space-y-1.5">
                                    <label className="block font-bold text-theme-text">Video de YouTube</label>
                                    <p className="text-[11px] text-theme-text/60">Presenta en un video tu empresa</p>
                                    <input
                                        type="url"
                                        value={empresaFormData.video_youtube}
                                        onChange={(e) => setEmpresaFormData('video_youtube', e.target.value)}
                                        placeholder="Link de video de YouTube (https://www.youtube.com/watch?v=...)"
                                        className="w-full rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-theme-border text-theme-text p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block font-bold text-theme-text">
                                        Galería <span className="text-theme-text/50 font-normal">(Recomendado: 1080x1920px)</span>
                                    </label>
                                    <p className="text-[11px] text-theme-text/60">Muestra imágenes de tu empresa</p>
                                    
                                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-1">
                                        {(empresaFormData.galeria || []).map((imgUrl, idx) => (
                                            <div key={idx} className="relative group rounded-2xl overflow-hidden border border-theme-border aspect-square bg-slate-100 dark:bg-slate-800">
                                                <img src={publicAsset(imgUrl)} alt={`Foto ${idx}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeGaleriaImage(idx)}
                                                    className="absolute top-1 right-1 p-1 rounded-lg bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                    title="Eliminar foto"
                                                >
                                                    <XMarkIcon className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={addGaleriaUrl}
                                            className="border-2 border-dashed border-theme-border hover:border-teal-500 rounded-2xl aspect-square flex flex-col items-center justify-center p-3 text-theme-text/60 hover:text-teal-600 hover:bg-theme-bg/50 transition-all cursor-pointer group"
                                        >
                                            <PlusIcon className="w-6 h-6 group-hover:scale-110 transition-transform text-teal-600" />
                                            <span className="text-[10px] font-bold mt-1">Agregar</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 6: REDES SOCIALES */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-theme-border/60 pb-3">
                                    <h3 className="text-sm font-black text-theme-text">Redes sociales</h3>
                                    <span className="text-[11px] text-theme-text/50">Inserta el link de tu perfil</span>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40">
                                        <span className="w-10 flex items-center justify-center text-blue-600 font-bold font-serif text-base border-r border-theme-border/60">
                                            f
                                        </span>
                                        <input
                                            type="url"
                                            value={empresaFormData.redes_sociales?.facebook || ''}
                                            onChange={(e) => setEmpresaFormData('redes_sociales', {
                                                ...empresaFormData.redes_sociales,
                                                facebook: e.target.value
                                            })}
                                            placeholder="https://facebook.com/empresa"
                                            className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex items-center rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40">
                                        <span className="w-10 flex items-center justify-center text-slate-800 dark:text-white font-bold text-xs border-r border-theme-border/60">
                                            ♪
                                        </span>
                                        <input
                                            type="url"
                                            value={empresaFormData.redes_sociales?.tiktok || ''}
                                            onChange={(e) => setEmpresaFormData('redes_sociales', {
                                                ...empresaFormData.redes_sociales,
                                                tiktok: e.target.value
                                            })}
                                            placeholder="https://tiktok.com/@empresa"
                                            className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex items-center rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40">
                                        <span className="w-10 flex items-center justify-center text-pink-600 font-bold text-xs border-r border-theme-border/60">
                                            📷
                                        </span>
                                        <input
                                            type="url"
                                            value={empresaFormData.redes_sociales?.instagram || ''}
                                            onChange={(e) => setEmpresaFormData('redes_sociales', {
                                                ...empresaFormData.redes_sociales,
                                                instagram: e.target.value
                                            })}
                                            placeholder="https://instagram.com/empresa"
                                            className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex items-center rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40">
                                        <span className="w-10 flex items-center justify-center text-sky-600 font-bold text-xs border-r border-theme-border/60">
                                            in
                                        </span>
                                        <input
                                            type="url"
                                            value={empresaFormData.redes_sociales?.linkedin || ''}
                                            onChange={(e) => setEmpresaFormData('redes_sociales', {
                                                ...empresaFormData.redes_sociales,
                                                linkedin: e.target.value
                                            })}
                                            placeholder="https://linkedin.com/company/empresa"
                                            className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                        />
                                    </div>

                                    <div className="flex items-center rounded-xl overflow-hidden border border-theme-border bg-slate-100/70 dark:bg-slate-900/40">
                                        <span className="w-10 flex items-center justify-center text-emerald-600 font-bold text-xs border-r border-theme-border/60">
                                            🌐
                                        </span>
                                        <input
                                            type="url"
                                            value={empresaFormData.redes_sociales?.google || ''}
                                            onChange={(e) => setEmpresaFormData('redes_sociales', {
                                                ...empresaFormData.redes_sociales,
                                                google: e.target.value
                                            })}
                                            placeholder="https://google.com/search?q=empresa o sitio corporativo"
                                            className="w-full bg-transparent border-0 p-3 text-xs text-theme-text focus:ring-0 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* SECCIÓN 7: TESTIMONIOS */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-theme-border/60 pb-3">
                                    <h3 className="text-sm font-black text-theme-text">Testimonios</h3>
                                    <button
                                        type="button"
                                        onClick={addTestimonio}
                                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <PlusIcon className="w-4 h-4" />
                                        <span>Agregar testimonio</span>
                                    </button>
                                </div>

                                {(empresaFormData.testimonios || []).length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {empresaFormData.testimonios.map((t, idx) => (
                                            <div key={idx} className="p-4 rounded-2xl bg-theme-bg border border-theme-border flex items-start justify-between gap-3">
                                                <div className="space-y-1">
                                                    <strong className="text-xs font-black text-theme-text block">{t.autor}</strong>
                                                    <span className="text-[10px] text-teal-600 dark:text-teal-400 font-bold block">{t.cargo}</span>
                                                    <p className="text-xs text-theme-text/80 italic mt-1 leading-relaxed">"{t.texto}"</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeTestimonio(idx)}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                                                    title="Eliminar testimonio"
                                                >
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-theme-text/50 text-xs">
                                        No has añadido testimonios de colaboradores o pasantes aún.
                                    </div>
                                )}
                            </div>

                            {/* BOTÓN FINAL DE GUARDAR */}
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={savingEmpresaData}
                                    className="px-8 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                                >
                                    <span>💾</span>
                                    <span>{savingEmpresaData ? 'Guardando cambios...' : 'Guardar cambios'}</span>
                                </button>
                            </div>
                        </form>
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
                                    onClick={() => setPaymentMethod('STRIPE')}
                                    className={`p-3 rounded-2xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                                        paymentMethod === 'STRIPE'
                                            ? 'border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-500/20'
                                            : 'border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <div className="flex items-center gap-1">
                                        <CreditCardIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                        <span className="font-black text-sm text-[#635BFF]">stripe</span>
                                    </div>
                                    <span className="text-[11px] leading-tight">Tarjeta Débito/Crédito</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('QR_PAGOFACIL')}
                                    className={`p-3 rounded-2xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                                        paymentMethod === 'QR_PAGOFACIL'
                                            ? 'border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-2 ring-emerald-500/20'
                                            : 'border-theme-border text-theme-text hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                >
                                    <div className="flex items-center gap-1">
                                        <QrCodeIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                        <span className="font-black text-xs text-emerald-700 dark:text-emerald-400">BNB</span>
                                    </div>
                                    <span className="text-[11px] leading-tight">QR Simple (Bolivia)</span>
                                </button>
                            </div>
                        </div>

                        {/* VISTA SEGÚN MÉTODO */}
                        {paymentMethod === 'STRIPE' ? (
                            <div className="p-4 bg-theme-bg rounded-2xl border border-theme-border space-y-3 text-xs">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-extrabold text-[10px]">
                                            Pasarela Stripe Oficial
                                        </span>
                                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                                            ● Modo Sandbox Test
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-theme-text/60">
                                        <span>VISA</span> • <span>MC</span> • <span>AMEX</span>
                                    </div>
                                </div>

                                <p className="text-[11px] text-theme-text/80 leading-relaxed">
                                    Serás redirigido a la pasarela segura de <strong>Stripe Checkout</strong> para completar el pago de forma encriptada bajo estándares internacionales PCI-DSS.
                                </p>

                                <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 rounded-xl space-y-1">
                                    <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                                        💳 Tarjeta de Prueba Stripe:
                                    </p>
                                    <p className="font-mono text-[11px] text-theme-text select-all font-bold">
                                        4242 4242 4242 4242
                                    </p>
                                    <p className="text-[10px] text-theme-text/60">
                                        Vencimiento: cualquier mes/año futuro • CVC: 123
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center p-4 bg-theme-bg rounded-2xl border border-theme-border space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-extrabold text-[10px]">
                                        ✓ QR Simple BNB Interbancario
                                    </span>
                                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                                        Monto: {selectedPlan.precio} BOB
                                    </span>
                                </div>

                                <div className="inline-block p-2 bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden max-w-[210px] mx-auto">
                                    <img
                                        src={publicAsset('/images/qr_pago_bnb.jpg')}
                                        alt="Código QR Simple BNB"
                                        className="w-full h-auto rounded-xl mx-auto object-contain max-h-72"
                                    />
                                </div>

                                <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 rounded-xl p-2.5 text-left space-y-1 text-xs">
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-theme-text/60">Beneficiario:</span>
                                        <strong className="text-theme-text font-bold">Callapa Calizaya Fernando</strong>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-theme-text/60">Entidad:</span>
                                        <strong className="text-emerald-600 dark:text-emerald-400 font-bold">Banco Nacional de Bolivia (BNB)</strong>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-theme-text/60">Monto del Plan:</span>
                                        <strong className="text-theme-text font-black">{selectedPlan.precio} BOB</strong>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-theme-text/60">Vigencia QR:</span>
                                        <span className="text-theme-text/80 font-medium">Hasta Noviembre 2027</span>
                                    </div>
                                </div>

                                <p className="text-[10px] text-theme-text/60 leading-tight">
                                    Escanea este QR desde la app de cualquier banco boliviano (BNB, Banco Unión, BCP, FIE, Ganadero, Mercantil, etc.). Una vez realizada la transferencia, presiona el botón inferior para activar tu plan.
                                </p>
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
                                className={`flex-1 py-2.5 rounded-xl text-white font-bold text-xs transition-all shadow-md disabled:opacity-50 cursor-pointer ${
                                    paymentMethod === 'STRIPE'
                                        ? 'bg-[#635BFF] hover:bg-[#5349e4]'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                            >
                                {processingPayment
                                    ? 'Conectando...'
                                    : paymentMethod === 'STRIPE'
                                    ? `Pagar con Stripe (${selectedPlan.precio} BOB)`
                                    : `Confirmar Pago QR (${selectedPlan.precio} BOB)`}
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
                                src={publicAsset(
                                    evaluandoPostulacion.estudiante?.user?.foto_perfil ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        evaluandoPostulacion.estudiante?.user?.name || 'P'
                                    )}&background=2563eb&color=fff&bold=true`
                                )}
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
            {/* MODAL DE EDICIÓN DE VACANTE LABORAL */}
            {showEditOfertaModal && editingOferta && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
                        {/* Header del Modal */}
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <h3 className="text-lg font-black text-theme-text flex items-center gap-2">
                                    <span>✏️</span>
                                    <span>Editar Convocatoria Laboral</span>
                                </h3>
                                <p className="text-xs text-theme-text/60 mt-1">
                                    Modifica los requisitos, remuneración o detalles del puesto.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowEditOfertaModal(false);
                                    setEditingOferta(null);
                                }}
                                className="text-theme-text/40 hover:text-red-500 text-2xl font-bold cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={submitEditOferta} className="space-y-4">
                            {/* Título del Puesto */}
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Título del Puesto / Vacante *
                                </label>
                                <input
                                    type="text"
                                    value={editOfertaData.titulo}
                                    onChange={(e) => setEditOfertaData('titulo', e.target.value)}
                                    placeholder="Ej: Desarrollador Backend Junior (PHP / Laravel)"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {editOfertaErrors.titulo && (
                                    <p className="text-red-500 text-[11px] mt-1 font-semibold">{editOfertaErrors.titulo}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {/* Área Laboral */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Área Profesional *
                                    </label>
                                    <select
                                        value={editOfertaData.area_id}
                                        onChange={(e) => setEditOfertaData('area_id', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        required
                                    >
                                        {areasLaborales.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Carrera Destinada */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Carrera FICCT Destinada
                                    </label>
                                    <select
                                        value={editOfertaData.carrera_destinada}
                                        onChange={(e) => setEditOfertaData('carrera_destinada', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                    >
                                        <option value="Todas las Carreras FICCT">Todas las Carreras FICCT</option>
                                        <CarreraOptions />
                                    </select>
                                </div>

                                {/* Modalidad */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Modalidad *
                                    </label>
                                    <select
                                        value={editOfertaData.modalidad}
                                        onChange={(e) => setEditOfertaData('modalidad', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        required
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
                                        value={editOfertaData.tipo_contrato}
                                        onChange={(e) => setEditOfertaData('tipo_contrato', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        required
                                    >
                                        <option value="PASANTIA">Pasantía Universitaria</option>
                                        <option value="TIEMPO_COMPLETO">Tiempo Completo</option>
                                        <option value="MEDIO_TIEMPO">Medio Tiempo</option>
                                        <option value="POR_PROYECTO">Por Proyecto / Freelance</option>
                                    </select>
                                </div>

                                {/* Ubicación */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Ubicación / Ciudad
                                    </label>
                                    <input
                                        type="text"
                                        value={editOfertaData.ubicacion}
                                        onChange={(e) => setEditOfertaData('ubicacion', e.target.value)}
                                        placeholder="Santa Cruz de la Sierra"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                    />
                                </div>

                                {/* Salario */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Salario Ofrecido Mensual (Bs.)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={editOfertaData.salario}
                                        onChange={(e) => setEditOfertaData('salario', e.target.value)}
                                        placeholder="0.00 (A convenir)"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none font-mono"
                                    />
                                </div>

                                {/* Vacantes */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        N.º de Vacantes *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="50"
                                        value={editOfertaData.vacantes}
                                        onChange={(e) => setEditOfertaData('vacantes', parseInt(e.target.value, 10) || 1)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none font-mono"
                                        required
                                    />
                                </div>

                                {/* Fecha Límite */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Fecha Límite de Postulación
                                    </label>
                                    <input
                                        type="date"
                                        value={editOfertaData.fecha_cierre}
                                        onChange={(e) => setEditOfertaData('fecha_cierre', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Descripción */}
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Descripción del Empleo y Responsabilidades *
                                </label>
                                <textarea
                                    rows="4"
                                    value={editOfertaData.descripcion}
                                    onChange={(e) => setEditOfertaData('descripcion', e.target.value)}
                                    placeholder="Detalle qué funciones desempeñará el postulante, requisitos académicos y beneficios..."
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                {editOfertaErrors.descripcion && (
                                    <p className="text-red-500 text-[11px] mt-1 font-semibold">{editOfertaErrors.descripcion}</p>
                                )}
                            </div>

                            {/* Habilidades Técnicas */}
                            {habilidades.length > 0 && (
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1.5">
                                        Habilidades Requeridas (Selecciona las aplicables):
                                    </label>
                                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2.5 rounded-2xl bg-theme-bg border border-theme-border">
                                        {habilidades.map((h) => {
                                            const isChecked = (editOfertaData.habilidades || []).includes(h.id);
                                            return (
                                                <button
                                                    key={h.id}
                                                    type="button"
                                                    onClick={() => toggleHabilidadEditOferta(h.id)}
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

                            {/* Botones de acción */}
                            <div className="flex items-center gap-3 pt-3 border-t border-theme-border">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditOfertaModal(false);
                                        setEditingOferta(null);
                                    }}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingEditOferta}
                                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {processingEditOferta ? (
                                        <span>Guardando cambios...</span>
                                    ) : (
                                        <>
                                            <span>Guardar Cambios</span>
                                            <span>💾</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* MODAL DE FEEDBACK AL NO SELECCIONAR POSTULANTE */}
            {showFeedbackModal && feedbackPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        {/* Header del Modal */}
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <h3 className="text-lg font-black text-theme-text flex items-center gap-2">
                                    <span>📋</span>
                                    <span>Finalizar Postulación con Retroalimentación</span>
                                </h3>
                                <p className="text-xs text-theme-text/60 mt-1">
                                    Candidato: <strong className="text-theme-text">{feedbackPostulacion.estudiante?.user?.name}</strong> • Puesto: <strong className="text-theme-text">{feedbackPostulacion.oferta?.titulo}</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowFeedbackModal(false);
                                    setFeedbackPostulacion(null);
                                }}
                                className="text-theme-text/40 hover:text-red-500 text-2xl font-bold cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={submitFeedbackModal} className="space-y-4">
                            {/* Selector rápido de Motivo */}
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1.5">
                                    Motivo de la Decisión *
                                </label>
                                <select
                                    value={feedbackForm.motivo_cierre}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFeedbackForm(prev => ({
                                            ...prev,
                                            motivo_cierre: val,
                                            feedback_empresa: val === 'No cumple con los conocimientos técnicos requeridos para el puesto'
                                                ? `Estimado(a) ${feedbackPostulacion.estudiante?.user?.name || 'postulante'}, agradecemos tu postulación para '${feedbackPostulacion.oferta?.titulo || 'el puesto'}'. Tras la evaluación técnica, en esta ocasión requerimos un perfil con mayor dominio práctico en las herramientas específicas de la vacante. ¡Te animamos a seguir fortaleciendo tus habilidades y postular en futuras convocatorias!`
                                                : val === 'Se seleccionó a otro perfil con mayor avance curricular o experiencia'
                                                ? `Estimado(a) ${feedbackPostulacion.estudiante?.user?.name || 'postulante'}, el nivel de los candidatos ha sido muy competitivo. Hemos decidido continuar con otro perfil que contaba con mayor avance académico o experiencia previa afin. ¡Te deseamos mucho éxito en tu camino profesional!`
                                                : val === 'El cupo de vacantes para este puesto ya fue cubierto en su totalidad'
                                                ? `Estimado(a) ${feedbackPostulacion.estudiante?.user?.name || 'postulante'}, te informamos que las vacantes disponibles para '${feedbackPostulacion.oferta?.titulo || 'este puesto'}' han sido cubiertas en su totalidad. Guardamos tus datos para próximas búsquedas laborales. ¡Muchos éxitos!`
                                                : val === 'Incompatibilidad de horarios o disponibilidad con la modalidad requerida'
                                                ? `Estimado(a) ${feedbackPostulacion.estudiante?.user?.name || 'postulante'}, debido a incompatibilidad de horarios con la jornada requerida para el puesto, no pudimos avanzar en esta ocasión. Esperamos coincidir en próximas oportunidades.`
                                                : prev.feedback_empresa
                                        }));
                                    }}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                                    required
                                >
                                    <option value="No cumple con los conocimientos técnicos requeridos para el puesto">
                                        No cumple con los conocimientos técnicos requeridos para el puesto
                                    </option>
                                    <option value="Se seleccionó a otro perfil con mayor avance curricular o experiencia">
                                        Se seleccionó a otro perfil con mayor avance curricular o experiencia
                                    </option>
                                    <option value="El cupo de vacantes para este puesto ya fue cubierto en su totalidad">
                                        El cupo de vacantes para este puesto ya fue cubierto en su totalidad
                                    </option>
                                    <option value="Incompatibilidad de horarios o disponibilidad con la modalidad requerida">
                                        Incompatibilidad de horarios o disponibilidad con la modalidad requerida
                                    </option>
                                    <option value="Otro motivo institucional">
                                        Otro motivo institucional
                                    </option>
                                </select>
                            </div>

                            {/* Mensaje de retroalimentación y aliento */}
                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Mensaje de Retroalimentación y Aliento para el Estudiante *
                                </label>
                                <p className="text-[11px] text-theme-text/60 mb-2">
                                    Este mensaje aparecerá en el panel del estudiante y en su campanita de notificaciones.
                                </p>
                                <textarea
                                    rows="4"
                                    value={feedbackForm.feedback_empresa}
                                    onChange={(e) => setFeedbackForm({ ...feedbackForm, feedback_empresa: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"
                                    placeholder="Escribe un mensaje constructivo y de agradecimiento..."
                                    required
                                />
                            </div>

                            {/* Botones */}
                            <div className="flex items-center gap-3 pt-3 border-t border-theme-border">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFeedbackModal(false);
                                        setFeedbackPostulacion(null);
                                    }}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingFeedback}
                                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {savingFeedback ? (
                                        <span>Guardando y Notificando...</span>
                                    ) : (
                                        <>
                                            <span>Finalizar y Enviar Feedback</span>
                                            <span>📤</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DE CONTRATACIÓN DE PASANTE */}
            {showContratadoModal && contratadoPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <h3 className="text-lg font-black text-theme-text flex items-center gap-2">
                                    <span>🎉</span>
                                    <span>Formalizar Pasantía / Contratación</span>
                                </h3>
                                <p className="text-xs text-theme-text/60 mt-1">
                                    Estudiante: <strong className="text-theme-text">{contratadoPostulacion.estudiante?.user?.name}</strong> • Puesto: <strong className="text-theme-text">{contratadoPostulacion.oferta?.titulo}</strong>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowContratadoModal(false);
                                    setContratadoPostulacion(null);
                                }}
                                className="text-theme-text/40 hover:text-red-500 text-2xl font-bold cursor-pointer transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={submitContratadoModal} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Fecha de Inicio Estimada *
                                    </label>
                                    <input
                                        type="date"
                                        value={contratadoForm.fecha_inicio_pasantia}
                                        onChange={(e) => setContratadoForm({ ...contratadoForm, fecha_inicio_pasantia: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Duración de Pasantía *
                                    </label>
                                    <select
                                        value={contratadoForm.duracion_meses}
                                        onChange={(e) => setContratadoForm({ ...contratadoForm, duracion_meses: parseInt(e.target.value, 10) })}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        required
                                    >
                                        <option value={1}>1 Mes</option>
                                        <option value={2}>2 Meses</option>
                                        <option value={3}>3 Meses (Estándar)</option>
                                        <option value={6}>6 Meses</option>
                                        <option value={12}>12 Meses</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-theme-text mb-1">
                                    Mensaje de Bienvenida y Felicitación *
                                </label>
                                <textarea
                                    rows="3"
                                    value={contratadoForm.feedback_empresa}
                                    onChange={(e) => setContratadoForm({ ...contratadoForm, feedback_empresa: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-3 border-t border-theme-border">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowContratadoModal(false);
                                        setContratadoPostulacion(null);
                                    }}
                                    className="flex-1 py-2.5 rounded-xl border border-theme-border text-theme-text font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingContratado}
                                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    {savingContratado ? (
                                        <span>Confirmando...</span>
                                    ) : (
                                        <>
                                            <span>Confirmar Contratación</span>
                                            <span>🎉</span>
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
