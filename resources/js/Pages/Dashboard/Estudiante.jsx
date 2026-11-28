import React, { useState, useEffect } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import DashboardLayout from '../../Layouts/DashboardLayout';
import {
    BriefcaseIcon,
    AcademicCapIcon,
    LockClosedIcon,
    CheckCircleIcon,
    ChatBubbleIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    ClockIcon,
    UserIcon,
    ChartBarIcon,
    BuildingOfficeIcon,
    ShieldCheckIcon,
    ArrowDownTrayIcon,
    StarIcon,
    VideoCameraIcon,
    SparklesIcon,
    CheckBadgeIcon,
} from '../../Components/Icons';
import ReelsCarousel from '../../Components/ReelsCarousel';
import Swal from 'sweetalert2';

// Formateador de fecha seguro a formato DD/MM/AA (ej: 24/11/26)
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

const stagesList = [
    { key: 'POSTULADO', label: 'Postulado' },
    { key: 'REVISION_CV', label: 'Revisión CV' },
    { key: 'PRESELECCIONADO', label: 'Preseleccionado' },
    { key: 'ENTREVISTA', label: 'Entrevista' },
    { key: 'CONTRATADO', label: 'Contratado' },
];

const renderEstadoBadge = (estado) => {
    switch (estado) {
        case 'CONTRATADO':
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Contratado
                </span>
            );
        case 'ENTREVISTA':
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                    En Entrevista
                </span>
            );
        case 'PRESELECCIONADO':
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300/60">
                    Preseleccionado
                </span>
            );
        case 'REVISION_CV':
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/60">
                    Revisión CV
                </span>
            );
        case 'NO_SELECCIONADO':
        case 'RECHAZADO':
            return (
                <span className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs">
                    Proceso Terminado
                </span>
            );
        case 'POSTULADO':
        default:
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300/60">
                    Aplicado
                </span>
            );
    }
};

const departamentosBolivia = [
    'Bolivia',
    'Santa Cruz',
    'La Paz',
    'Cochabamba',
    'Tarija',
    'Oruro',
    'Potosí',
    'Beni',
    'Pando',
    'Sucre',
    'Remoto',
];

const categoriasRapidas = [
    { id: 'todas', nombre: 'Todas las Áreas', icon: '🌐', match: '' },
    { id: 'pasantias', nombre: 'Pasantías FICCT', icon: '🎓', match: 'pasant' },
    { id: 'software', nombre: 'Desarrollo Software', icon: '💻', match: 'soft|desarroll|prog|java|backend|frontend' },
    { id: 'redes', nombre: 'Redes & Telecom', icon: '📡', match: 'red|telecom|comun|cisco' },
    { id: 'sistemas', nombre: 'Sistemas TI', icon: '🖥️', match: 'sistem|ti|comput|infraest' },
    { id: 'database', nombre: 'Base de Datos & Cloud', icon: '🗄️', match: 'dato|db|sql|cloud|server' },
    { id: 'seguridad', nombre: 'Ciberseguridad', icon: '🛡️', match: 'segur|soc|ciber' },
    { id: 'soporte', nombre: 'Soporte Técnico', icon: '🔧', match: 'soport|manten|tec' },
];

const meses = [
    { num: '01', nombre: 'Enero' },
    { num: '02', nombre: 'Febrero' },
    { num: '03', nombre: 'Marzo' },
    { num: '04', nombre: 'Abril' },
    { num: '05', nombre: 'Mayo' },
    { num: '06', nombre: 'Junio' },
    { num: '07', nombre: 'Julio' },
    { num: '08', nombre: 'Agosto' },
    { num: '09', nombre: 'Septiembre' },
    { num: '10', nombre: 'Octubre' },
    { num: '11', nombre: 'Noviembre' },
    { num: '12', nombre: 'Diciembre' },
];

const dias = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const anios = Array.from({ length: 45 }, (_, i) => String(2010 - i));

export default function Estudiante({
    estudiante = {},
    misPostulaciones = [],
    alertasFinPasantia = [],
    empleosSugeridos = [],
    areas = [],
    habilidadesDisponibles = [],
    reels = [],
    rankingEmpresas = [],
    evaluacionesEmpresas = [],
    pasantiasParaCalificar = [],
    initialTab = 'tablero',
}) {
    const { auth } = usePage().props;
    const user = auth?.user;

    // Pestaña activa ('tablero' | 'perfil' | 'postulaciones' | 'reels' | 'calificaciones')
    const [activeTab, setActiveTab] = useState(initialTab || 'tablero');
    const [califSearch, setCalifSearch] = useState('');
    const [selectedReelVideo, setSelectedReelVideo] = useState(null);

    // Sincronizar con parámetro URL e initialTab
    useEffect(() => {
        if (initialTab) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        if (tab && ['tablero', 'perfil', 'postulaciones', 'reels', 'calificaciones'].includes(tab)) {
            setActiveTab(tab);
        }
    }, []);

    const switchTab = (tab) => {
        setActiveTab(tab);
        const url = new URL(window.location.href);
        url.searchParams.set('tab', tab);
        window.history.pushState({}, '', url.toString());
    };

    // -------------------------------------------------------------
    // ESTADO: WIZARD DE MI PERFIL (4 PASOS - ESTILO TRABAJITO)
    // -------------------------------------------------------------
    const [wizardStep, setWizardStep] = useState(1);

    // Separar nombres y apellidos iniciales limpiando posibles paréntesis como (Estudiante)
    const cleanName = (user?.name || '').replace(/\(.*?\)/g, '').trim();
    const initialNameParts = cleanName.split(' ').filter(Boolean);
    const initialFirstName = initialNameParts[0] || '';
    const initialLastName = initialNameParts.slice(1).join(' ') || '';

    // Parsear fecha nacimiento inicial
    let initDia = '24';
    let initMes = '02';
    let initAnio = '2001';
    if (estudiante?.fecha_nacimiento) {
        const parts = String(estudiante.fecha_nacimiento).split('-');
        if (parts.length === 3) {
            initAnio = parts[0];
            initMes = parts[1];
            initDia = parts[2];
        }
    }

    const [formProfile, setFormProfile] = useState({
        nombres: initialFirstName,
        apellidos: initialLastName,
        subtitulo_profesion: estudiante?.subtitulo_profesion || 'Estudiante de Ingeniería en Telecomunicaciones',
        dia_nac: initDia,
        mes_nac: initMes,
        anio_nac: initAnio,
        tipo_documento: 'Cédula de identidad',
        ci: user?.ci || '',
        expedicion_ci: estudiante?.expedicion_ci || 'Santa Cruz (SC)',
        complemento: '',
        pais: 'Bolivia',
        ciudad: estudiante?.ciudad || 'Santa Cruz',
        nacionalidad: 'Boliviana',
        disponibilidad_reubicacion: estudiante?.disponibilidad_reubicacion !== undefined ? !!estudiante.disponibilidad_reubicacion : true,
        prefijo_telefono: '+591',
        telefono: user?.telefono || '',
        pretension_salarial: estudiante?.pretension_salarial || '',
        estado_civil: estudiante?.estado_civil || 'Soltero(a)',
        estado_busqueda: estudiante?.estado_busqueda || 'Buscando empleo activamente',
        genero: estudiante?.genero || 'Masculino',
        perfil_profesional: estudiante?.perfil_profesional || 'Estudiante universitario con conocimientos en soporte técnico, redes y desarrollo de software, con experiencia práctica en resolución de problemas técnicos y proyectos de ingeniería.',
        // Formación
        universidad: 'Universidad Autónoma Gabriel René Moreno (UAGRM)',
        facultad: 'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones (FICCT)',
        carrera: estudiante?.carrera || 'Ingeniería en Sistemas',
        semestre: estudiante?.semestre || 8,
        ru: estudiante?.ru || '',
        formacion_academica: estudiante?.formacion_academica || 'Estudiante regular de pregrado con materias aprobadas en Redes de Computadoras, Bases de Datos, Sistemas Operativos y Arquitectura de Software.',
        // Experiencia
        experiencia_laboral: estudiante?.experiencia_laboral || 'Pasantía y proyectos de soporte informático en configuración de routers, cableado estructurado e implementación de aplicaciones web.',
        // Información complementaria
        cursos_certificaciones: estudiante?.cursos_certificaciones || 'Certificación Cisco CCNA (Módulo 1 y 2), Curso de Desarrollo Web con Laravel y React, Taller de Seguridad de Redes.',
        idiomas: estudiante?.idiomas || 'Español (Nativo), Inglés (Intermedio Técnico)',
        // Archivos
        foto_perfil: null,
        foto_preview: user?.foto_perfil || null,
        cv_pdf: null,
        cv_filename: estudiante?.cv_url ? `cv_${estudiante.ru || 'estudiante'}.pdf` : null,
    });

    const [savingProfile, setSavingProfile] = useState(false);
    const [showPreviewModal, setShowPreviewModal] = useState(false);

    // Calcular porcentaje de perfil completado
    const calcCompletion = () => {
        let score = 0;
        let total = 8;
        if (formProfile.nombres && formProfile.apellidos) score++;
        if (formProfile.subtitulo_profesion) score++;
        if (formProfile.cv_filename || formProfile.cv_pdf || estudiante?.cv_url) score++;
        if (formProfile.ci && formProfile.telefono) score++;
        if (formProfile.perfil_profesional) score++;
        if (formProfile.carrera && formProfile.ru) score++;
        if (formProfile.experiencia_laboral) score++;
        if (formProfile.cursos_certificaciones) score++;
        return Math.round((score / total) * 100);
    };

    // Variables de verificación de atributos obligatorios y filtro institucional
    const hasCi = Boolean((formProfile.ci || user?.ci || estudiante?.ci || '').trim());
    const hasRu = Boolean((formProfile.ru || estudiante?.ru || estudiante?.registro_universitario || '').trim());
    const hasTelefono = Boolean((formProfile.telefono || user?.telefono || '').trim());
    const hasCarrera = Boolean((formProfile.carrera || estudiante?.carrera || '').trim());
    const hasSemestre = Boolean(formProfile.semestre || estudiante?.semestre);
    const hasCv = Boolean(formProfile.cv_filename || formProfile.cv_pdf || estudiante?.cv_url);
    const cvStatus = estudiante?.cv_estado || (estudiante?.cv_url ? 'PENDIENTE' : 'SIN_CV');

    let completedMandatory = 0;
    if (hasCi) completedMandatory++;
    if (hasRu) completedMandatory++;
    if (hasTelefono) completedMandatory++;
    if (hasCarrera) completedMandatory++;
    if (hasSemestre) completedMandatory++;
    if (hasCv) completedMandatory++;
    const mandatoryPercentage = Math.round((completedMandatory / 6) * 100);

    // Manejador de cambio de foto
    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Formato no admitido',
                    text: 'Por favor sube una imagen en formato JPG, PNG o WEBP.',
                });
                return;
            }
            setFormProfile((prev) => ({
                ...prev,
                foto_perfil: file,
                foto_preview: URL.createObjectURL(file),
            }));
        }
    };

    // Manejador de cambio de CV PDF
    const handleCvChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type !== 'application/pdf') {
                Swal.fire({
                    icon: 'warning',
                    title: 'Formato no admitido',
                    text: 'El Currículum Vitae debe estar en formato PDF.',
                });
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Archivo muy grande',
                    text: 'El tamaño máximo para el CV en PDF es de 10 MB.',
                });
                return;
            }
            setFormProfile((prev) => ({
                ...prev,
                cv_pdf: file,
                cv_filename: file.name,
            }));
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'CV seleccionado: ' + file.name,
                showConfirmButton: false,
                timer: 2500,
            });
        }
    };

    // Guardar Perfil con validaciones estrictas
    const handleGuardarPerfil = (e) => {
        if (e) e.preventDefault();

        const fullName = `${formProfile.nombres.trim()} ${formProfile.apellidos.trim()}`.trim();
        if (!fullName || !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(fullName)) {
            Swal.fire({
                icon: 'warning',
                title: 'Nombre Inválido',
                text: 'El nombre y apellidos solo deben contener letras y espacios (sin caracteres numéricos ni símbolos).',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        const cleanPhone = String(formProfile.telefono || '').replace(/\D/g, '');
        if (cleanPhone.length < 7 || cleanPhone.length > 10) {
            Swal.fire({
                icon: 'warning',
                title: 'Teléfono Inválido',
                text: 'El número telefónico debe contener entre 7 y 10 dígitos numéricos.',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        setSavingProfile(true);

        const formData = new FormData();
        formData.append('_method', 'patch');
        formData.append('name', fullName);
        formData.append('email', user?.email || '');
        formData.append('ci', formProfile.ci || '');
        formData.append('telefono', cleanPhone);
        formData.append('subtitulo_profesion', formProfile.subtitulo_profesion || '');
        formData.append('fecha_nacimiento', `${formProfile.anio_nac}-${formProfile.mes_nac}-${formProfile.dia_nac}`);
        formData.append('expedicion_ci', formProfile.expedicion_ci || '');
        formData.append('ciudad', formProfile.ciudad || '');
        formData.append('disponibilidad_reubicacion', formProfile.disponibilidad_reubicacion ? '1' : '0');
        if (formProfile.pretension_salarial) {
            formData.append('pretension_salarial', formProfile.pretension_salarial);
        }
        formData.append('estado_civil', formProfile.estado_civil || '');
        formData.append('estado_busqueda', formProfile.estado_busqueda || '');
        formData.append('genero', formProfile.genero || '');
        formData.append('perfil_profesional', formProfile.perfil_profesional || '');
        formData.append('carrera', formProfile.carrera || '');
        formData.append('semestre', formProfile.semestre || '8');
        formData.append('ru', formProfile.ru || '');
        formData.append('formacion_academica', formProfile.formacion_academica || '');
        formData.append('experiencia_laboral', formProfile.experiencia_laboral || '');
        formData.append('cursos_certificaciones', formProfile.cursos_certificaciones || '');
        formData.append('idiomas', formProfile.idiomas || '');

        if (formProfile.foto_perfil) {
            formData.append('foto_perfil', formProfile.foto_perfil);
        }
        if (formProfile.cv_pdf) {
            formData.append('cv_pdf', formProfile.cv_pdf);
        }

        router.post(route('profile.update'), formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSavingProfile(false);
                Swal.fire({
                    icon: 'success',
                    title: '¡Perfil Guardado!',
                    text: 'Tu información profesional y Currículum Vitae se han actualizado correctamente.',
                    confirmButtonColor: '#2563eb',
                });
            },
            onError: (err) => {
                setSavingProfile(false);
                const msg = Object.values(err)[0] || 'Error al guardar los datos del perfil.';
                Swal.fire({
                    icon: 'error',
                    title: 'Error de Validación',
                    text: msg,
                    confirmButtonColor: '#dc2626',
                });
            },
        });
    };

    // -------------------------------------------------------------
    // ESTADO: FILTROS PARA EL TABLERO (TRABAJITO STYLE)
    // -------------------------------------------------------------
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDepto, setSelectedDepto] = useState('Bolivia');
    const [selectedCategoria, setSelectedCategoria] = useState('todas');
    const [selectedTipoTrabajo, setSelectedTipoTrabajo] = useState('');
    const [selectedModalidad, setSelectedModalidad] = useState('');

    const filteredSugeridos = empleosSugeridos.filter((job) => {
        const matchesSearch =
            !searchQuery ||
            job.titulo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.empresa?.nombre_comercial?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.descripcion?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDepto =
            selectedDepto === 'Bolivia' ||
            (job.ubicacion && job.ubicacion.toLowerCase().includes(selectedDepto.toLowerCase()));

        let matchesCategoria = true;
        if (selectedCategoria !== 'todas') {
            const catObj = categoriasRapidas.find((c) => c.id === selectedCategoria);
            if (catObj && catObj.match) {
                const regex = new RegExp(catObj.match, 'i');
                matchesCategoria =
                    regex.test(job.titulo || '') ||
                    regex.test(job.area?.nombre || '') ||
                    regex.test(job.tipo_contrato || '') ||
                    regex.test(job.descripcion || '');
            } else {
                matchesCategoria =
                    (job.area?.nombre && job.area.nombre.toLowerCase().includes(selectedCategoria.toLowerCase())) ||
                    (job.titulo && job.titulo.toLowerCase().includes(selectedCategoria.toLowerCase()));
            }
        }

        const matchesTipo =
            !selectedTipoTrabajo ||
            (job.tipo_contrato && job.tipo_contrato.toLowerCase().includes(selectedTipoTrabajo.toLowerCase()));

        const matchesModalidad =
            !selectedModalidad ||
            (job.modalidad && job.modalidad.toLowerCase().includes(selectedModalidad.toLowerCase())) ||
            (job.ubicacion && job.ubicacion.toLowerCase().includes(selectedModalidad.toLowerCase()));

        return matchesSearch && matchesDepto && matchesCategoria && matchesTipo && matchesModalidad;
    });

    // -------------------------------------------------------------
    // ESTADO: EVALUACIÓN CONFIDENCIAL A LA EMPRESA (PASANTE A EMPRESA)
    // -------------------------------------------------------------
    const [showModalEvaluacion, setShowModalEvaluacion] = useState(false);
    const [selectedPostulacion, setSelectedPostulacion] = useState(null);
    const [formEval, setFormEval] = useState({
        calificacion_general: 10,
        criterios: {
            tutoria_acompanamiento: 10,
            ambiente_laboral: 10,
            aprendizaje_tecnico: 10,
            respeto_horarios: 10,
        },
        comentarios: '',
        recomendaria: true,
    });
    const [savingEval, setSavingEval] = useState(false);

    const getStageIndex = (estado) => {
        const stages = ['POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO'];
        return stages.indexOf(estado);
    };

    const openModalEvaluacion = (postulacion) => {
        setSelectedPostulacion(postulacion);
        if (postulacion.evaluacion_estudiante) {
            const ev = postulacion.evaluacion_estudiante;
            setFormEval({
                calificacion_general: ev.calificacion_general || 10,
                criterios: {
                    tutoria_acompanamiento: ev.criterios?.tutoria_acompanamiento || 10,
                    ambiente_laboral: ev.criterios?.ambiente_laboral || 10,
                    aprendizaje_tecnico: ev.criterios?.aprendizaje_tecnico || 10,
                    respeto_horarios: ev.criterios?.respeto_horarios || 10,
                },
                comentarios: ev.comentarios || '',
                recomendaria: ev.recomendaria !== undefined ? !!ev.recomendaria : true,
            });
        } else {
            setFormEval({
                calificacion_general: 10,
                criterios: {
                    tutoria_acompanamiento: 10,
                    ambiente_laboral: 10,
                    aprendizaje_tecnico: 10,
                    respeto_horarios: 10,
                },
                comentarios: '',
                recomendaria: true,
            });
        }
        setShowModalEvaluacion(true);
    };

    const submitEvaluacion = (e) => {
        e.preventDefault();
        if (!selectedPostulacion) return;
        if (!formEval.comentarios || formEval.comentarios.trim().length < 5) {
            Swal.fire({
                icon: 'warning',
                title: 'Comentarios Obligatorios',
                text: 'Por favor añade tus comentarios sobre la empresa para la Dirección de Carrera (mínimo 5 caracteres).',
                confirmButtonColor: '#2563eb',
            });
            return;
        }

        setSavingEval(true);
        router.post(
            route('dashboard.evaluaciones.guardar'),
            {
                postulacion_id: selectedPostulacion.id,
                calificacion_general: parseInt(formEval.calificacion_general, 10),
                criterios: formEval.criterios,
                comentarios: formEval.comentarios,
                recomendaria: formEval.recomendaria,
            },
            {
                onSuccess: () => {
                    setShowModalEvaluacion(false);
                    setSavingEval(false);
                    Swal.fire({
                        icon: 'success',
                        title: 'Evaluación Confidencial Enviada',
                        text: 'Tus comentarios han sido remitidos de forma privada y oficial a la Dirección de Carrera.',
                        confirmButtonColor: '#2563eb',
                    });
                },
                onError: (err) => {
                    setSavingEval(false);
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

    return (
        <DashboardLayout
            title={
                activeTab === 'tablero'
                    ? 'Tablero de Empleos'
                    : activeTab === 'perfil'
                    ? 'Mi Perfil'
                    : activeTab === 'postulaciones'
                    ? 'Mis Postulaciones'
                    : activeTab === 'reels'
                    ? 'Convocatorias en Video (Reels)'
                    : 'Calificaciones y Reputación de Empresas'
            }
            subtitle={
                activeTab === 'tablero'
                    ? 'Empleos y pasantías sugeridas según tu perfil profesional'
                    : activeTab === 'perfil'
                    ? 'Gestiona tu currículum, formación académica y datos personales'
                    : activeTab === 'postulaciones'
                    ? 'Seguimiento en tiempo real de tus candidaturas laborales'
                    : activeTab === 'reels'
                    ? 'Explora vacantes y cultura corporativa en videos verticales 9:16'
                    : 'Evaluaciones y experiencias confidenciales compartidas por estudiantes y pasantes de la FICCT'
            }
        >
            <Head title="Portal del Postulante - FICCT-JOBS" />

            {/* ========================================================================= */}
            {/* PESTAÑA 1: TABLERO (EMPLEOS SUGERIDOS SEGÚN PERFIL - TRABAJITO STYLE)   */}
            {/* ========================================================================= */}
            {activeTab === 'tablero' && (
                <div className="space-y-6">
                    {/* BUSCADOR Y FILTROS RÁPIDOS */}
                    <div className="bg-theme-card border border-theme-border rounded-2xl p-3 shadow-xs space-y-3">
                        <div className="flex flex-col sm:flex-row items-center gap-3">
                            <div className="relative flex-1 w-full">
                                <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3.5 top-3" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Buscar empleos por cargo, empresa o tecnología..."
                                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                                <select
                                    value={selectedModalidad}
                                    onChange={(e) => setSelectedModalidad(e.target.value)}
                                    className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                >
                                    <option value="">Modalidad: Todas</option>
                                    <option value="Presencial">Presencial</option>
                                    <option value="Remoto">Remoto</option>
                                    <option value="Híbrido">Híbrido</option>
                                </select>

                                <select
                                    value={selectedTipoTrabajo}
                                    onChange={(e) => setSelectedTipoTrabajo(e.target.value)}
                                    className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                >
                                    <option value="">Tipo de trabajo: Todos</option>
                                    <option value="Tiempo Completo">Tiempo Completo</option>
                                    <option value="Medio Tiempo">Medio Tiempo</option>
                                    <option value="Pasantía">Pasantía</option>
                                    <option value="Remoto">Remoto</option>
                                </select>

                                <select
                                    value={selectedCategoria}
                                    onChange={(e) => setSelectedCategoria(e.target.value)}
                                    className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                >
                                    <option value="todas">Categoría: Todas</option>
                                    {areas.map((a) => (
                                        <option key={a.id} value={a.nombre}>
                                            {a.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* LISTA DE TARJETAS ANCHAS DE EMPLEOS */}
                    <div className="space-y-3">
                        {filteredSugeridos.length > 0 ? (
                            filteredSugeridos.map((job) => {
                                const yaPostulado = misPostulaciones.some((p) => p.oferta_id === job.id);
                                const vacantesDisponibles = Math.max(0, (job.vacantes || 1) - (job.contratados_count || 0));

                                return (
                                    <div
                                        key={job.id}
                                        className="bg-theme-card border border-theme-border hover:border-blue-400 dark:hover:border-blue-500/50 rounded-2xl p-4 sm:p-5 transition-all shadow-xs hover:shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                                    >
                                        <div className="flex items-start sm:items-center gap-4 flex-1">
                                            <div className="w-20 h-20 min-w-[80px] min-h-[80px] max-w-[80px] max-h-[80px] rounded-2xl overflow-hidden border border-theme-border shrink-0 bg-white p-1 flex items-center justify-center shadow-xs">
                                                <img
                                                    src={
                                                        job.empresa?.logo_url ||
                                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                            job.empresa?.nombre_comercial || 'Empresa'
                                                        )}&background=0D8ABC&color=fff&size=160&bold=true`
                                                    }
                                                    alt="Logo"
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>

                                            <div className="space-y-1 flex-1">
                                                <Link
                                                    href={route('ofertas.show', job.id)}
                                                    className="text-base font-extrabold text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1"
                                                >
                                                    {job.titulo}
                                                </Link>

                                                <div className="flex flex-wrap items-center gap-3 text-xs text-theme-text/70">
                                                    <span className="font-semibold text-theme-text">
                                                        {job.empresa?.nombre_comercial}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <BriefcaseIcon className="w-3.5 h-3.5 text-blue-500" />
                                                        {job.area?.nombre || 'Tecnología / TI'}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPinIcon className="w-3.5 h-3.5 text-rose-500" />
                                                        {job.ubicacion || 'Santa Cruz'}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                                                        {formatFecha(job.created_at)}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                                        {vacantesDisponibles} vacante(s) disponible(s)
                                                    </span>
                                                    {job.salario && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                                                            Bs. {job.salario}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 shrink-0">
                                            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                {job.tipo_contrato || 'Tiempo completo'}
                                            </span>

                                            {yaPostulado ? (
                                                <span className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                                                    <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                                                    <span>Postulado</span>
                                                </span>
                                            ) : (
                                                <Link
                                                    href={route('ofertas.show', job.id)}
                                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all hover:scale-102"
                                                >
                                                    Ver Vacante & Postular →
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="bg-theme-card border border-theme-border rounded-2xl p-10 text-center space-y-2">
                                <span className="text-3xl block">🔍</span>
                                <h3 className="font-bold text-sm text-theme-text">No se encontraron empleos con esos filtros</h3>
                                <p className="text-xs text-theme-text/60">
                                    Intenta cambiando el departamento o la categoría seleccionada.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* PESTAÑA 2: MI PERFIL (WIZARD DE 4 PASOS - IDÉNTICO A TRABAJITO)           */}
            {/* ========================================================================= */}
            {activeTab === 'perfil' && (
                <div className="space-y-6">
                    {/* ENCABEZADO DE MI PERFIL */}
                    <div className="bg-theme-card border border-theme-border rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black text-theme-text">Mi Perfil</h2>
                            <p className="text-xs text-theme-text/70">
                                Tu perfil público universitario para empresas y reclutadores de la FICCT.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    const link = route('estudiantes.perfil', estudiante?.id || user?.id);
                                    navigator.clipboard.writeText(link);
                                    Swal.fire({
                                        title: '¡Enlace copiado!',
                                        text: 'El enlace público a tu perfil fue copiado al portapapeles.',
                                        icon: 'success',
                                        toast: true,
                                        position: 'top-end',
                                        showConfirmButton: false,
                                        timer: 2500,
                                    });
                                }}
                                className="px-3.5 py-2 rounded-xl border border-theme-border hover:bg-black/5 dark:hover:bg-white/5 font-bold text-xs text-theme-text transition-all cursor-pointer shadow-xs"
                            >
                                🔗 Copiar Enlace
                            </button>
                            <a
                                href={route('estudiantes.perfil', estudiante?.id || user?.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                            >
                                <span>Ver Perfil Público</span>
                                <span className="text-xs">↗</span>
                            </a>
                        </div>
                    </div>

                    {/* RECOMENDACIÓN DE COMPLETAR PERFIL PARA VISTO BUENO INSTITUCIONAL */}
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xl shrink-0">
                                    💡
                                </span>
                                <div>
                                    <h4 className="text-sm font-black text-theme-text">
                                        Recomendación: Completa tus datos para Aprobación Institucional
                                    </h4>
                                </div>
                            </div>

                            <span className="text-xs font-bold text-theme-text/70 shrink-0">
                                Paso {wizardStep} de 4
                            </span>
                        </div>

                        {/* Barra de progreso de obligatorios */}
                        <div className="w-full bg-theme-bg rounded-full h-2 overflow-hidden border border-theme-border">
                            <div
                                className={`h-full transition-all duration-500 ${
                                    mandatoryPercentage === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                                }`}
                                style={{ width: `${mandatoryPercentage}%` }}
                            />
                        </div>

                        {/* Indicadores de atributos obligatorios requeridos */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasCi ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasCi ? '✓ CI Registrado' : '⚠️ CI Requerido'}</span>
                            </div>
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasRu ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasRu ? '✓ RU Registrado' : '⚠️ RU Requerido'}</span>
                            </div>
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasTelefono ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasTelefono ? '✓ Celular' : '⚠️ Celular Requerido'}</span>
                            </div>
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasCarrera ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasCarrera ? '✓ Carrera FICCT' : '⚠️ Carrera Requerida'}</span>
                            </div>
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasSemestre ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasSemestre ? '✓ Semestre' : '⚠️ Semestre Requerido'}</span>
                            </div>
                            <div className={`p-2 rounded-xl border text-center text-[10px] font-bold ${hasCv ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300/50 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300/50 dark:border-rose-800 text-rose-700 dark:text-rose-300'}`}>
                                <span>{hasCv ? '✓ CV en PDF' : '⚠️ CV en PDF Requerido'}</span>
                            </div>
                        </div>
                    </div>

                    {/* BARRA DE PROGRESO DE 4 PASOS (STEPPER TRABAJITO) */}
                    <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs">
                        <div className="grid grid-cols-4 gap-2 text-center">
                            {[
                                { step: 1, label: 'Perfil' },
                                { step: 2, label: 'Formación Académica' },
                                { step: 3, label: 'Experiencia Laboral' },
                                { step: 4, label: 'Información Complementaria' },
                            ].map((s) => {
                                const isCurrent = wizardStep === s.step;
                                const isDone = wizardStep > s.step;
                                return (
                                    <button
                                        key={s.step}
                                        type="button"
                                        onClick={() => setWizardStep(s.step)}
                                        className="flex flex-col items-center gap-1.5 group cursor-pointer"
                                    >
                                        <div
                                            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                                                isCurrent
                                                    ? 'bg-cyan-600 text-white shadow-md ring-4 ring-cyan-100 dark:ring-cyan-900/40'
                                                    : isDone
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-theme-bg border border-theme-border text-theme-text/40'
                                            }`}
                                        >
                                            {isDone ? '✓' : s.step}
                                        </div>
                                        <span
                                            className={`text-[11px] font-bold ${
                                                isCurrent ? 'text-cyan-600 dark:text-cyan-400' : 'text-theme-text/60'
                                            }`}
                                        >
                                            {s.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* FORMULARIO POR PASOS */}
                    <form onSubmit={handleGuardarPerfil} className="bg-theme-card border border-theme-border rounded-2xl p-6 shadow-xs space-y-6">
                        {/* ========================================================= */}
                        {/* PASO 1: PERFIL                                            */}
                        {/* ========================================================= */}
                        {wizardStep === 1 && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                    <h3 className="text-base font-black text-theme-text">Perfil Personal</h3>
                                    <span className="text-xs text-theme-text/50">Paso 1 de 4</span>
                                </div>

                                {/* FOTO DE PERFIL */}
                                <div className="flex flex-col items-center justify-center gap-3 py-2">
                                    <span className="text-xs font-bold text-theme-text/70">Foto de perfil</span>
                                    <div className="relative group">
                                        <img
                                            src={
                                                formProfile.foto_preview ||
                                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                    user?.name || 'Alumno'
                                                )}&background=0D8ABC&color=fff`
                                            }
                                            alt="Foto"
                                            className="w-24 h-24 rounded-full object-cover border-4 border-theme-card shadow-md"
                                        />
                                    </div>
                                    <label className="px-3.5 py-1.5 rounded-xl border border-theme-border bg-theme-bg hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold text-theme-text cursor-pointer transition-all flex items-center gap-1.5">
                                        <span>📷 Cambiar foto</span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handlePhotoChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                {/* NOMBRES, APELLIDOS Y SUBTÍTULO */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Nombres *</label>
                                        <input
                                            type="text"
                                            value={formProfile.nombres}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, nombres: e.target.value })
                                            }
                                            required
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Apellidos *</label>
                                        <input
                                            type="text"
                                            value={formProfile.apellidos}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, apellidos: e.target.value })
                                            }
                                            required
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">
                                            Subtítulo / Profesión
                                        </label>
                                        <input
                                            type="text"
                                            value={formProfile.subtitulo_profesion}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, subtitulo_profesion: e.target.value })
                                            }
                                            placeholder="Ej: Estudiante de Ingeniería en Telecomunicaciones"
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* CURRÍCULUM VITAE (SECCIÓN TRABAJITO) */}
                                <div className="bg-theme-bg/60 border border-theme-border rounded-2xl p-4 space-y-3">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text">Currículum Vitae (Obligatorio FICCT)</label>
                                        <p className="text-[11px] text-theme-text/60">
                                            Puedes subir tu CV en formato PDF (máx. 10 MB). El CV validado oficialmente se enviará al aplicar a vacantes.
                                        </p>
                                    </div>

                                    {/* ALERTA DE FILTRO INSTITUCIONAL DE CV */}
                                    <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                                        cvStatus === 'APROBADO'
                                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                                            : cvStatus === 'OBSERVADO'
                                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                                            : hasCv
                                            ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
                                            : 'bg-theme-card border-theme-border'
                                    }`}>
                                        {cvStatus === 'APROBADO' ? (
                                            <div className="flex items-start gap-2.5 text-emerald-800 dark:text-emerald-300">
                                                <span className="text-base">✓</span>
                                                <div>
                                                    <strong className="font-black text-xs block">Visto Bueno Oficial Otorgado por Dirección de Carrera</strong>
                                                    <p className="text-[11px] text-emerald-700/90 dark:text-emerald-300/80 mt-0.5">
                                                        Tu CV está aprobado formalmente. Las empresas postuladas pueden visualizar y descargar tu documento.
                                                    </p>
                                                </div>
                                            </div>
                                        ) : cvStatus === 'OBSERVADO' ? (
                                            <div className="flex items-start gap-2.5 text-amber-800 dark:text-amber-300">
                                                <span className="text-base">⚠️</span>
                                                <div>
                                                    <strong className="font-black text-xs block">Tu Curriculum Vitae tiene Observaciones de Dirección</strong>
                                                    <p className="text-[11px] text-amber-900/90 dark:text-amber-200/90 mt-0.5 font-medium">
                                                        "{estudiante?.cv_observaciones || 'Se requieren correcciones académicas en tu documento.'}"
                                                    </p>
                                                    <p className="text-[10px] text-amber-700/80 dark:text-amber-300/70 mt-1">
                                                        Por favor carga una versión corregida en PDF a continuación para solicitar nuevamente la revisión.
                                                    </p>
                                                </div>
                                            </div>
                                        ) : hasCv ? (
                                            <div className="flex items-start gap-2.5 text-blue-800 dark:text-blue-300">
                                                <span className="text-base">⏳</span>
                                                <div>
                                                    <strong className="font-black text-xs block">CV en Revisión Institucional (Filtro Dirección / Secretaría)</strong>
                                                    <p className="text-[11px] text-blue-700/90 dark:text-blue-300/80 mt-0.5">
                                                        Tu documento fue enviado a la Dirección y Secretaría de Carrera. Por seguridad institucional, <strong>ninguna empresa podrá ver tu PDF hasta que reciba el Visto Bueno oficial</strong>.
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-start gap-2.5 text-theme-text/70">
                                                <span className="text-base">ℹ️</span>
                                                <div>
                                                    <strong className="font-black text-xs block text-theme-text">Carga requerida para postular</strong>
                                                    <p className="text-[11px] text-theme-text/60 mt-0.5">
                                                        El PDF que cargues será remitido a la Dirección y Secretaría de Carrera de la FICCT para su validación oficial previa.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* LISTA / ARCHIVO ACTUAL DE CV */}
                                    {(formProfile.cv_filename || estudiante?.cv_url) && (
                                        <div className="bg-theme-card border border-theme-border rounded-xl p-3 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="radio"
                                                    checked
                                                    readOnly
                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span className="text-xl">📄</span>
                                                <div>
                                                    <span className="text-xs font-bold text-theme-text block">
                                                        {formProfile.cv_filename || 'cv-estudiante.pdf'}
                                                    </span>
                                                    {estudiante?.cv_url && (
                                                        <a
                                                            href={`/dashboard/estudiantes/${estudiante.id}/cv`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[11px] text-blue-600 hover:underline font-semibold"
                                                        >
                                                            Descargar / Visualizar archivo cargado
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setFormProfile((prev) => ({
                                                        ...prev,
                                                        cv_pdf: null,
                                                        cv_filename: null,
                                                    }))
                                                }
                                                className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg text-xs"
                                                title="Eliminar selección"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    )}

                                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs cursor-pointer shadow-xs">
                                        <span>+ Agregar CV (PDF)</span>
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={handleCvChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                {/* FECHA DE NACIMIENTO (3 DROPDOWNS TRABAJITO) */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Fecha de Nacimiento (Día, Mes, Año)
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        <select
                                            value={formProfile.dia_nac}
                                            onChange={(e) => setFormProfile({ ...formProfile, dia_nac: e.target.value })}
                                            className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            {dias.map((d) => (
                                                <option key={d} value={d}>
                                                    {d}
                                                </option>
                                            ))}
                                        </select>

                                        <select
                                            value={formProfile.mes_nac}
                                            onChange={(e) => setFormProfile({ ...formProfile, mes_nac: e.target.value })}
                                            className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            {meses.map((m) => (
                                                <option key={m.num} value={m.num}>
                                                    {m.nombre}
                                                </option>
                                            ))}
                                        </select>

                                        <select
                                            value={formProfile.anio_nac}
                                            onChange={(e) => setFormProfile({ ...formProfile, anio_nac: e.target.value })}
                                            className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            {anios.map((a) => (
                                                <option key={a} value={a}>
                                                    {a}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* DOCUMENTO DE IDENTIDAD */}
                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Tipo de Documento</label>
                                        <select
                                            value={formProfile.tipo_documento}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, tipo_documento: e.target.value })
                                            }
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Cédula de identidad">Cédula de identidad</option>
                                            <option value="Pasaporte">Pasaporte</option>
                                            <option value="Carnet de Extranjería">Carnet de Extranjería</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Nro. Documento *</label>
                                        <input
                                            type="text"
                                            value={formProfile.ci}
                                            onChange={(e) => setFormProfile({ ...formProfile, ci: e.target.value })}
                                            required
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Expedición</label>
                                        <select
                                            value={formProfile.expedicion_ci}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, expedicion_ci: e.target.value })
                                            }
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Santa Cruz (SC)">Santa Cruz (SC)</option>
                                            <option value="La Paz (LP)">La Paz (LP)</option>
                                            <option value="Cochabamba (CB)">Cochabamba (CB)</option>
                                            <option value="Oruro (OR)">Oruro (OR)</option>
                                            <option value="Potosí (PT)">Potosí (PT)</option>
                                            <option value="Tarija (TJ)">Tarija (TJ)</option>
                                            <option value="Chuquisaca (CH)">Chuquisaca (CH)</option>
                                            <option value="Beni (BN)">Beni (BN)</option>
                                            <option value="Pando (PA)">Pando (PA)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Complemento</label>
                                        <input
                                            type="text"
                                            value={formProfile.complemento}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, complemento: e.target.value })
                                            }
                                            placeholder="Ej: 1A, 2K, LP"
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* UBICACIÓN Y NACIONALIDAD */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">País</label>
                                        <select
                                            value={formProfile.pais}
                                            onChange={(e) => setFormProfile({ ...formProfile, pais: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Bolivia">Bolivia</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Ciudad</label>
                                        <select
                                            value={formProfile.ciudad}
                                            onChange={(e) => setFormProfile({ ...formProfile, ciudad: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Santa Cruz">Santa Cruz</option>
                                            <option value="La Paz">La Paz</option>
                                            <option value="Cochabamba">Cochabamba</option>
                                            <option value="Tarija">Tarija</option>
                                            <option value="Oruro">Oruro</option>
                                            <option value="Potosí">Potosí</option>
                                            <option value="Sucre">Sucre</option>
                                            <option value="Trinidad">Trinidad</option>
                                            <option value="Cobija">Cobija</option>
                                            <option value="Montero">Montero</option>
                                            <option value="Warnes">Warnes</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Nacionalidad</label>
                                        <select
                                            value={formProfile.nacionalidad}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, nacionalidad: e.target.value })
                                            }
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Boliviana">Boliviana</option>
                                            <option value="Extranjera">Extranjera</option>
                                        </select>
                                    </div>
                                </div>

                                {/* REUBICACIÓN */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-2">
                                        ¿Estás dispuesto a reubicarte?
                                    </label>
                                    <div className="flex items-center gap-4 text-xs">
                                        <label className="flex items-center gap-1.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="reubicacion"
                                                checked={formProfile.disponibilidad_reubicacion === true}
                                                onChange={() =>
                                                    setFormProfile({ ...formProfile, disponibilidad_reubicacion: true })
                                                }
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span>Sí</span>
                                        </label>
                                        <label className="flex items-center gap-1.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="reubicacion"
                                                checked={formProfile.disponibilidad_reubicacion === false}
                                                onChange={() =>
                                                    setFormProfile({ ...formProfile, disponibilidad_reubicacion: false })
                                                }
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span>No</span>
                                        </label>
                                    </div>
                                </div>

                                {/* CONTACTO Y PRETENSIÓN SALARIAL */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">
                                            Teléfono / Celular (Prefijo + Número) *
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <select
                                                value={formProfile.prefijo_telefono}
                                                onChange={(e) =>
                                                    setFormProfile({ ...formProfile, prefijo_telefono: e.target.value })
                                                }
                                                className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                            >
                                                <option value="+591">Bolivia (+591)</option>
                                            </select>
                                            <input
                                                type="text"
                                                value={formProfile.telefono}
                                                onChange={(e) =>
                                                    setFormProfile({
                                                        ...formProfile,
                                                        telefono: e.target.value.replace(/\D/g, ''),
                                                    })
                                                }
                                                placeholder="77679217"
                                                required
                                                className="flex-1 px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">
                                            Pretensión Salarial (Bs.)
                                        </label>
                                        <input
                                            type="number"
                                            value={formProfile.pretension_salarial}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, pretension_salarial: e.target.value })
                                            }
                                            placeholder="Ej: 3500"
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* ESTADO CIVIL Y GÉNERO */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Estado Civil</label>
                                        <select
                                            value={formProfile.estado_civil}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, estado_civil: e.target.value })
                                            }
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Soltero(a)">Soltero(a)</option>
                                            <option value="Casado(a)">Casado(a)</option>
                                            <option value="Divorciado(a)">Divorciado(a)</option>
                                            <option value="Viudo(a)">Viudo(a)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Género</label>
                                        <select
                                            value={formProfile.genero}
                                            onChange={(e) => setFormProfile({ ...formProfile, genero: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Masculino">Masculino</option>
                                            <option value="Femenino">Femenino</option>
                                            <option value="Otro / Prefiero no decir">Otro / Prefiero no decir</option>
                                        </select>
                                    </div>
                                </div>

                                {/* ESTADO DE BÚSQUEDA */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Estado de búsqueda
                                    </label>
                                    <select
                                        value={formProfile.estado_busqueda}
                                        onChange={(e) =>
                                            setFormProfile({ ...formProfile, estado_busqueda: e.target.value })
                                        }
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                    >
                                        <option value="Buscando empleo activamente">Buscando empleo activamente</option>
                                        <option value="Abierto a pasantías y ofertas">Abierto a pasantías y ofertas</option>
                                        <option value="No busco empleo actualmente">No busco empleo actualmente</option>
                                    </select>
                                </div>

                                {/* RESUMEN PROFESIONAL */}
                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Cuéntanos en dos líneas ¿Quién eres? (Perfil Profesional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={formProfile.perfil_profesional}
                                        onChange={(e) =>
                                            setFormProfile({ ...formProfile, perfil_profesional: e.target.value })
                                        }
                                        placeholder="Estudiante universitario con conocimientos en soporte técnico, redes y desarrollo de software..."
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* BOTONES DE NAVEGACIÓN PASO 1 */}
                                <div className="flex items-center justify-end pt-4 border-t border-theme-border">
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(2)}
                                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                                    >
                                        Siguiente →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ========================================================= */}
                        {/* PASO 2: FORMACIÓN ACADÉMICA                               */}
                        {/* ========================================================= */}
                        {wizardStep === 2 && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                    <h3 className="text-base font-black text-theme-text">Formación Académica</h3>
                                    <span className="text-xs text-theme-text/50">Paso 2 de 4</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Universidad</label>
                                        <input
                                            type="text"
                                            value={formProfile.universidad}
                                            readOnly
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text font-medium"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Facultad</label>
                                        <input
                                            type="text"
                                            value={formProfile.facultad}
                                            readOnly
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text font-medium"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">Carrera *</label>
                                        <select
                                            value={formProfile.carrera}
                                            onChange={(e) => setFormProfile({ ...formProfile, carrera: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                        >
                                            <option value="Ingeniería Informática">Ingeniería Informática</option>
                                            <option value="Ingeniería en Sistemas">Ingeniería en Sistemas</option>
                                            <option value="Ingeniería en Redes y Telecomunicaciones">
                                                Ingeniería en Redes y Telecomunicaciones
                                            </option>
                                            <option value="Ciencias de la Computación">Ciencias de la Computación</option>
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">Semestre *</label>
                                            <select
                                                value={formProfile.semestre}
                                                onChange={(e) =>
                                                    setFormProfile({ ...formProfile, semestre: parseInt(e.target.value, 10) })
                                                }
                                                className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                            >
                                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
                                                    <option key={s} value={s}>
                                                        Semestre {s}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-theme-text mb-1">RU Universitario *</label>
                                            <input
                                                type="text"
                                                value={formProfile.ru}
                                                onChange={(e) => setFormProfile({ ...formProfile, ru: e.target.value })}
                                                placeholder="Ej: 219012345"
                                                className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Detalle de Formación / Materias Aprobadas Relevantes
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={formProfile.formacion_academica}
                                        onChange={(e) =>
                                            setFormProfile({ ...formProfile, formacion_academica: e.target.value })
                                        }
                                        placeholder="Menciona materias clave, proyectos semestrales destacados o especialidades cursadas..."
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* BOTONES PASO 2 */}
                                <div className="flex items-center justify-between pt-4 border-t border-theme-border">
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(1)}
                                        className="px-5 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs"
                                    >
                                        ← Anterior
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(3)}
                                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md"
                                    >
                                        Siguiente →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ========================================================= */}
                        {/* PASO 3: EXPERIENCIA LABORAL                               */}
                        {/* ========================================================= */}
                        {wizardStep === 3 && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                    <h3 className="text-base font-black text-theme-text">Experiencia Laboral & Prácticas</h3>
                                    <span className="text-xs text-theme-text/50">Paso 3 de 4</span>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Pasantías Previas, Ayudantías de Cátedra o Trabajos Freelance
                                    </label>
                                    <p className="text-[11px] text-theme-text/60 mb-2">
                                        Detalla tu experiencia profesional, funciones realizadas, tecnologías empleadas y logros obtenidos.
                                    </p>
                                    <textarea
                                        rows={6}
                                        value={formProfile.experiencia_laboral}
                                        onChange={(e) =>
                                            setFormProfile({ ...formProfile, experiencia_laboral: e.target.value })
                                        }
                                        placeholder="Ej: Pasante de Soporte y Redes en Empresa X (6 meses): Configuración de switches, mantenimiento de servidores..."
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* BOTONES PASO 3 */}
                                <div className="flex items-center justify-between pt-4 border-t border-theme-border">
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(2)}
                                        className="px-5 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs"
                                    >
                                        ← Anterior
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(4)}
                                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md"
                                    >
                                        Siguiente →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ========================================================= */}
                        {/* PASO 4: INFORMACIÓN COMPLEMENTARIA                        */}
                        {/* ========================================================= */}
                        {wizardStep === 4 && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between border-b border-theme-border pb-3">
                                    <h3 className="text-base font-black text-theme-text">Información Complementaria</h3>
                                    <span className="text-xs text-theme-text/50">Paso 4 de 4</span>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">Idiomas</label>
                                    <input
                                        type="text"
                                        value={formProfile.idiomas}
                                        onChange={(e) => setFormProfile({ ...formProfile, idiomas: e.target.value })}
                                        placeholder="Ej: Español (Nativo), Inglés (Intermedio B2), Portugués (Básico)"
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-theme-text mb-1">
                                        Cursos, Certificaciones y Capacitaciones
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={formProfile.cursos_certificaciones}
                                        onChange={(e) =>
                                            setFormProfile({ ...formProfile, cursos_certificaciones: e.target.value })
                                        }
                                        placeholder="Cisco CCNA, Diplomado en Desarrollo Full Stack, Certificación AWS Cloud Practitioner, etc."
                                        className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* RESUMEN DE ESTADO PARA GUARDAR */}
                                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-950 dark:text-blue-200 space-y-1">
                                    <span className="font-bold block text-blue-900 dark:text-blue-100">✓ Todo listo para registrar tus cambios</span>
                                    <p className="text-blue-900/80 dark:text-blue-300">
                                        Al guardar, tu currículum y perfil actualizado serán indexados en las búsquedas oficiales para postulaciones a pasantías y empleos.
                                    </p>
                                </div>

                                {/* BOTONES PASO 4 */}
                                <div className="flex items-center justify-between pt-4 border-t border-theme-border">
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(3)}
                                        className="px-5 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs"
                                    >
                                        ← Anterior
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleGuardarPerfil}
                                        disabled={savingProfile}
                                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                                    >
                                        {savingProfile ? (
                                            <span>Guardando Perfil...</span>
                                        ) : (
                                            <>
                                                <span>💾 Guardar Perfil Completo</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>
                </div>
            )}

            {/* ========================================================================= */}
            {/* PESTAÑA 3: EMPLEOS APLICADOS (MIS POSTULACIONES & EVALUACIONES)            */}
            {/* ========================================================================= */}
            {activeTab === 'postulaciones' && (
                <div className="space-y-6">
                    {/* BANNER DE ALERTA: RECORDATORIO DE EVALUACIÓN CONFIDENCIAL */}
                    {alertasFinPasantia && alertasFinPasantia.length > 0 && (
                        <div className="p-4 sm:p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-950 dark:text-amber-200 shadow-sm animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start sm:items-center gap-3.5 flex-1">
                                <span className="p-3 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xl shrink-0">
                                    🎓
                                </span>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white">
                                            Cierre de Periodo de Pasantía
                                        </span>
                                        <span className="text-xs font-semibold text-theme-text/60">
                                            Opinión requerida por Dirección
                                        </span>
                                    </div>
                                    <h4 className="text-sm font-black text-theme-text">
                                        Tu periodo de pasantía laboral ha concluido o está por finalizar
                                    </h4>
                                    <p className="text-xs text-theme-text/70">
                                        Por favor califica de forma 100% confidencial tu experiencia con la empresa receptora. Esta información solo es vista por la Dirección de Carrera.
                                    </p>
                                    <div className="pt-1 flex flex-wrap gap-2">
                                        {alertasFinPasantia.map((a) => (
                                            <button
                                                key={a.id}
                                                type="button"
                                                onClick={() => openModalEvaluacion(a)}
                                                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                                            >
                                                <span>📝 Evaluar a {a.oferta?.empresa?.nombre_comercial || 'Empresa'}</span>
                                                <span className="opacity-75 text-[10px]">({formatFecha(a.fecha_fin_pasantia)})</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* LISTA DE POSTULACIONES ACTIVAS */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black text-theme-text">Mis Postulaciones Laborales</h2>
                                <p className="text-xs text-theme-text/60">
                                    Seguimiento en tiempo real de tus vacantes y procesos de selección
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => switchTab('tablero')}
                                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                            >
                                + Explorar más vacantes
                            </button>
                        </div>

                        {misPostulaciones.length > 0 ? (
                            <div className="space-y-3">
                                {/* ENCABEZADO DE TABLA DINÁMICO (Sigue el tema Adultos/Jóvenes/Niños) */}
                                <div className="hidden md:grid grid-cols-12 gap-4 items-center bg-blue-600 text-white px-6 py-3.5 rounded-2xl shadow-sm shadow-blue-500/20 text-xs font-black tracking-wide transition-colors duration-300">
                                    <div className="col-span-5">Puesto</div>
                                    <div className="col-span-2 text-center">Empresa</div>
                                    <div className="col-span-2 text-center">Estado</div>
                                    <div className="col-span-3 text-right pr-2">Fecha Aplicación</div>
                                </div>

                                {/* FILAS DE POSTULACIONES ESTILO TRABAJITO */}
                                {misPostulaciones.map((p) => {
                                    const isTerminado = p.estado === 'NO_SELECCIONADO' || p.estado === 'RECHAZADO';
                                    const isContratado = p.estado === 'CONTRATADO';
                                    return (
                                        <div
                                            key={p.id}
                                            className="bg-white dark:bg-theme-card border border-theme-border hover:border-blue-500/80 dark:hover:border-blue-500/80 rounded-2xl shadow-xs hover:shadow-md transition-all overflow-hidden relative group"
                                        >
                                            {/* FILA PRINCIPAL (CLICKABLE PARA VER LA VACANTE) */}
                                            <div
                                                onClick={() => router.visit(route('ofertas.show', p.oferta_id))}
                                                className="flex flex-col md:flex-row md:items-center justify-between p-4 sm:p-5 gap-4 relative cursor-pointer"
                                                title="Haz clic para ver los detalles de esta vacante"
                                            >
                                                {/* Franja de Acento Vertical Izquierda Dinámica */}
                                                <div className={`absolute left-0 top-0 bottom-0 w-2.5 transition-colors duration-300 ${
                                                    isContratado
                                                        ? 'bg-emerald-500'
                                                        : isTerminado
                                                        ? 'bg-slate-400 dark:bg-slate-600'
                                                        : 'bg-blue-600'
                                                }`} />

                                                {/* COLUMNA 1: PUESTO (LOGO + TÍTULO + PILLS) */}
                                                <div className="flex items-center gap-3.5 md:w-5/12 pl-3">
                                                    <div className="w-14 h-14 min-w-[56px] min-h-[56px] max-w-[56px] max-h-[56px] rounded-2xl overflow-hidden border border-theme-border/80 shrink-0 bg-white p-1 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                                                        <img
                                                            src={
                                                                p.oferta?.empresa?.logo_url ||
                                                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                    p.oferta?.empresa?.nombre_comercial || 'E'
                                                                )}&background=0D8ABC&color=fff&size=160&bold=true`
                                                            }
                                                            alt="Logo"
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <span className="font-extrabold text-sm sm:text-base text-theme-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 block">
                                                            {p.oferta?.titulo}
                                                        </span>
                                                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1">
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                                {p.oferta?.estado === 'PUBLICADA' ? 'Oferta Activa' : 'Oferta Cerrada'}
                                                            </span>
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition-colors duration-300">
                                                                {p.oferta?.modalidad || 'Presencial'}
                                                            </span>
                                                            <span className="text-[11px] text-theme-text/60 flex items-center gap-0.5">
                                                                <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                                                                <span>{p.oferta?.ubicacion || 'Santa Cruz de la Sierra'}</span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* COLUMNA 2: EMPRESA */}
                                                <div className="md:w-2/12 md:text-center pl-3 md:pl-0">
                                                    <span className="md:hidden text-[10px] font-bold uppercase text-theme-text/50 block">Empresa:</span>
                                                    <span className="font-extrabold text-xs sm:text-sm text-theme-text">
                                                        {p.oferta?.empresa?.nombre_comercial}
                                                    </span>
                                                </div>

                                                {/* COLUMNA 3: ESTADO */}
                                                <div className="md:w-2/12 md:text-center pl-3 md:pl-0">
                                                    <span className="md:hidden text-[10px] font-bold uppercase text-theme-text/50 block">Estado:</span>
                                                    {renderEstadoBadge(p.estado)}
                                                </div>

                                                {/* COLUMNA 4: FECHA APLICACIÓN */}
                                                <div className="md:w-3/12 md:text-right pl-3 md:pl-0 pr-2">
                                                    <span className="md:hidden text-[10px] font-bold uppercase text-theme-text/50 block">Fecha Aplicación:</span>
                                                    <span className="font-mono text-xs font-bold text-theme-text/80">
                                                        {formatFecha(p.fecha_postulacion || p.created_at)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* MENSAJE EXPLICATIVO Y FEEDBACK SI EL PROCESO ESTÁ TERMINADO (NO SELECCIONADO) */}
                                            {isTerminado && (
                                                <div className="bg-slate-50 dark:bg-slate-900/50 border-t border-theme-border/60 p-4 sm:p-5 pl-6 space-y-3">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-base">📋</span>
                                                            <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                                                                Proceso de Selección Concluido • Retroalimentación de la Empresa
                                                            </h4>
                                                        </div>
                                                        {p.motivo_cierre && (
                                                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 w-fit">
                                                                Motivo: {p.motivo_cierre}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Mensaje de Feedback de la Empresa */}
                                                    <div className="p-3.5 rounded-xl bg-theme-card border border-theme-border text-xs leading-relaxed text-theme-text/85 italic relative">
                                                        <span className="text-theme-text/30 font-serif text-lg leading-none absolute top-2 left-2.5">“</span>
                                                        <p className="pl-4">
                                                            {p.feedback_empresa || 'Agradecemos tu interés en esta convocatoria. Te deseamos el mayor de los éxitos en tus futuras postulaciones profesionales.'}
                                                        </p>
                                                    </div>

                                                    {/* Mensaje de Ánimo y Continuar Postulando */}
                                                    <div className="pt-1 text-[11px] text-theme-text/60">
                                                        ¡No te desanimes! Nuevas oportunidades laborales son publicadas a diario en FICCT-JOBS.
                                                    </div>
                                                </div>
                                            )}

                                            {/* SECCIÓN DE EVALUACIÓN CONFIDENCIAL A LA EMPRESA (CONTRATADO) */}
                                            {isContratado && (
                                                <div className="p-4 bg-emerald-500/5 dark:bg-emerald-950/20 border-t border-emerald-500/20">
                                                    {p.evaluacion_estudiante ? (
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                                                                    {p.evaluacion_estudiante.calificacion_general}/10
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <h4 className="text-xs font-black text-emerald-950 dark:text-emerald-200">
                                                                            Calificaste tu experiencia en {p.oferta?.empresa?.nombre_comercial}
                                                                        </h4>
                                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                                                                            <LockClosedIcon className="w-3 h-3" />
                                                                            <span>Privado para Dirección</span>
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                                                                        Tu informe confidencial fue registrado el {formatFecha(p.evaluacion_estudiante.fecha_evaluacion || p.evaluacion_estudiante.created_at)}. La empresa no tiene acceso a esta calificación.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => openModalEvaluacion(p)}
                                                                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs shrink-0 cursor-pointer"
                                                            >
                                                                Ver / Editar Calificación
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                                                                    <AcademicCapIcon className="w-4 h-4 text-white" />
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <h4 className="text-xs font-black text-theme-text">
                                                                            ¡Felicidades por tu contratación y pasantía laboral!
                                                                        </h4>
                                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                                            Pendiente de Calificación
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-[11px] text-theme-text/70 mt-0.5">
                                                                        Califica de forma 100% confidencial el acompañamiento y aprendizaje brindado por {p.oferta?.empresa?.nombre_comercial} para el informe de Dirección.
                                                                    </p>
                                                                    {p.feedback_empresa && (
                                                                        <p className="text-[11px] text-emerald-800 dark:text-emerald-300 italic bg-emerald-100/50 dark:bg-emerald-900/30 p-2 rounded-lg mt-1.5 border border-emerald-200/50 dark:border-emerald-800/50">
                                                                            “{p.feedback_empresa}”
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => openModalEvaluacion(p)}
                                                                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs transition-all shadow-md shrink-0 cursor-pointer animate-pulse"
                                                            >
                                                                ⭐ Calificar Empresa (1-10)
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8">
                                <span className="text-4xl block mb-2">📄</span>
                                <h3 className="text-base font-bold text-theme-text">Aún no te has postulado a ninguna vacante</h3>
                                <p className="text-xs text-theme-text/60 mt-1 max-w-sm mx-auto">
                                    Explora las ofertas laborales activas y postúlate en un clic.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => switchTab('tablero')}
                                    className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
                                >
                                    Explorar Vacantes en el Tablero
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* PESTAÑA 4: REELS DE VACANTES (HISTORIAS VERTICALES 9:16)                   */}
            {/* ========================================================================= */}
            {activeTab === 'reels' && (
                <div className="space-y-6">
                    {/* ENCABEZADO REELS */}
                    <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
                        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 backdrop-blur-3xl transform skew-x-12 pointer-events-none" />
                        <div className="relative z-10 max-w-2xl space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black tracking-wider uppercase">
                                <SparklesIcon className="w-3.5 h-3.5" />
                                <span>Convocatorias en Video 9:16</span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                                Conoce el ambiente laboral en video
                            </h2>
                            <p className="text-sm text-white/90 leading-relaxed font-medium">
                                Empresas asociadas a la FICCT presentan sus equipos, proyectos de innovación y vacantes abiertas a través de historias rápidas.
                            </p>
                        </div>
                    </div>

                    {/* CARRUSEL Y VISOR DE REELS */}
                    {reels && reels.length > 0 ? (
                        <div className="space-y-6">
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm">
                                <h3 className="text-base font-extrabold text-theme-text mb-4 flex items-center gap-2">
                                    <VideoCameraIcon className="w-5 h-5 text-rose-500" />
                                    <span>Carrusel Rápido de Historias</span>
                                </h3>
                                <ReelsCarousel reels={reels} />
                            </div>

                            {/* GRID DETALLADO DE REELS */}
                            <div className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-extrabold text-theme-text flex items-center gap-2">
                                        <BriefcaseIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <span>Catálogo de Convocatorias en Video ({reels.length})</span>
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {reels.map((reel) => (
                                        <div
                                            key={reel.id}
                                            className="group bg-theme-bg border border-theme-border rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
                                        >
                                            <div className="relative aspect-[9/14] bg-black overflow-hidden">
                                                {reel.thumbnail_url ? (
                                                    <img
                                                        src={reel.thumbnail_url}
                                                        alt={reel.titulo}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900 to-rose-900">
                                                        <VideoCameraIcon className="w-12 h-12 text-white/40" />
                                                    </div>
                                                )}

                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-between p-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white flex items-center gap-1">
                                                            <span>👁️</span> {reel.vistas_count || 0}
                                                        </span>
                                                        {reel.duracion && (
                                                            <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono text-white">
                                                                {reel.duracion}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-1.5">
                                                            {reel.empresa?.logo_url && (
                                                                <img
                                                                    src={reel.empresa.logo_url}
                                                                    alt=""
                                                                    className="w-5 h-5 rounded-md object-cover bg-white"
                                                                />
                                                            )}
                                                            <span className="text-[11px] font-extrabold text-white truncate drop-shadow-sm">
                                                                {reel.empresa?.nombre_comercial}
                                                            </span>
                                                        </div>
                                                        <h4 className="text-xs font-bold text-white line-clamp-2 drop-shadow-sm">
                                                            {reel.titulo}
                                                        </h4>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-3 border-t border-theme-border space-y-2">
                                                {reel.oferta && (
                                                    <div className="text-[11px] text-theme-text/80 truncate">
                                                        💼 {reel.oferta.titulo}
                                                    </div>
                                                )}
                                                {reel.oferta_id ? (
                                                    <Link
                                                        href={route('ofertas.show', reel.oferta_id)}
                                                        className="w-full py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs transition-colors"
                                                    >
                                                        <span>Ver Vacante & Postular</span>
                                                        <span>→</span>
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        href={route('portal.catalogo')}
                                                        className="w-full py-1.5 px-3 rounded-xl bg-theme-border hover:bg-theme-border/80 text-theme-text font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                                                    >
                                                        <span>Ver Empresa</span>
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-theme-card border border-theme-border rounded-3xl p-8 space-y-3">
                            <span className="text-4xl block">🎬</span>
                            <h3 className="text-base font-bold text-theme-text">No hay reels disponibles en este momento</h3>
                            <p className="text-xs text-theme-text/60 max-w-md mx-auto">
                                Las empresas están preparando nuevas historias de video. Mientras tanto, puedes explorar las convocatorias en el tablero.
                            </p>
                            <button
                                type="button"
                                onClick={() => switchTab('tablero')}
                                className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-sm"
                            >
                                Ir al Tablero de Vacantes
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* ========================================================================= */}
            {/* PESTAÑA 5: CALIFICACIONES A EMPRESAS (CONFIDENCIAL ESTUDIANTES & DIR.)     */}
            {/* ========================================================================= */}
            {activeTab === 'calificaciones' && (
                <div className="space-y-6">
                    {/* BANNER INSTITUCIONAL DE CONFIDENCIALIDAD ESTRICTA */}
                    <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-4 shadow-xs">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                            <ShieldCheckIcon className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-black text-amber-900 dark:text-amber-200">
                                    Módulo Confidencial de Calificaciones de Empresas FICCT
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                                    Solo Estudiantes y Dirección
                                </span>
                            </div>
                            <p className="text-xs text-amber-800/80 dark:text-amber-300/80 leading-relaxed font-medium">
                                Por resolución académica, <strong className="font-bold">ninguna empresa tiene acceso a este módulo ni puede ver las evaluaciones u opiniones</strong>. 
                                La información es 100% confidencial y sirve exclusivamente para que los estudiantes tomen decisiones informadas y la Dirección de Carrera supervise el cumplimiento de los convenios de pasantía.
                            </p>
                        </div>
                    </div>

                    {/* MÉTRICAS DE SATISFACCIÓN GLOBAL */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs space-y-1">
                            <span className="text-[11px] font-bold text-theme-text/60 block">Satisfacción Promedio</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-amber-500">
                                    ★ {(
                                        evaluacionesEmpresas.length > 0
                                            ? (evaluacionesEmpresas.reduce((acc, e) => acc + Number(e.calificacion_general || 0), 0) / evaluacionesEmpresas.length).toFixed(1)
                                            : '9.4'
                                    )}
                                </span>
                                <span className="text-xs text-theme-text/50 font-bold">/ 10</span>
                            </div>
                        </div>

                        <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs space-y-1">
                            <span className="text-[11px] font-bold text-theme-text/60 block">Tasa de Recomendación</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                    {(
                                        evaluacionesEmpresas.length > 0
                                            ? Math.round((evaluacionesEmpresas.filter(e => e.recomendaria).length / evaluacionesEmpresas.length) * 100)
                                            : 96
                                    )}%
                                </span>
                                <span className="text-xs text-emerald-600 font-bold">positiva</span>
                            </div>
                        </div>

                        <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs space-y-1">
                            <span className="text-[11px] font-bold text-theme-text/60 block">Evaluaciones Totales</span>
                            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                                {evaluacionesEmpresas.length}
                            </span>
                        </div>

                        <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs space-y-1">
                            <span className="text-[11px] font-bold text-theme-text/60 block">Empresas Calificadas</span>
                            <span className="text-2xl font-black text-theme-text">
                                {rankingEmpresas.filter(e => (e.total_evaluaciones || 0) > 0).length}
                            </span>
                        </div>
                    </div>

                    {/* ALERTA DE CALIFICAR SI EL ESTUDIANTE TIENE PASANTÍA ACTIVA/TERMINADA */}
                    {pasantiasParaCalificar && pasantiasParaCalificar.length > 0 && (
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase">
                                    Tu Opinión Cuenta
                                </span>
                                <h4 className="text-base font-black">
                                    ¿Hiciste o estás haciendo pasantía en {pasantiasParaCalificar[0].oferta?.empresa?.nombre_comercial}?
                                </h4>
                                <p className="text-xs text-white/90">
                                    Tu reporte es 100% confidencial y ayuda a la facultad a convalidar tu experiencia y guiar a tus compañeros.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => openModalEvaluacion(pasantiasParaCalificar[0])}
                                className="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-black text-xs shadow-md transition-colors shrink-0 cursor-pointer"
                            >
                                ⭐ Enviar mi Calificación (1-10)
                            </button>
                        </div>
                    )}

                    {/* BARRA DE FILTROS & BÚSQUEDA */}
                    <div className="bg-theme-card border border-theme-border rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="relative w-full sm:w-80">
                            <MagnifyingGlassIcon className="w-4 h-4 text-theme-text/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={califSearch}
                                onChange={(e) => setCalifSearch(e.target.value)}
                                placeholder="Buscar empresa por nombre o sector..."
                                className="w-full pl-9 pr-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <span className="text-xs text-theme-text/60 font-medium">
                            Mostrando {rankingEmpresas.filter(e => !califSearch || e.nombre_comercial.toLowerCase().includes(califSearch.toLowerCase())).length} empresas evaluadas
                        </span>
                    </div>

                    {/* LISTA / RANKING DE EMPRESAS EVALUADAS */}
                    <div className="space-y-4">
                        {rankingEmpresas
                            .filter(e => !califSearch || e.nombre_comercial.toLowerCase().includes(califSearch.toLowerCase()) || (e.sector_industrial || '').toLowerCase().includes(califSearch.toLowerCase()))
                            .map((emp, idx) => (
                                <div
                                    key={emp.id}
                                    className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme-border/60 pb-4">
                                        <div className="flex items-center gap-3.5">
                                            <div className="relative">
                                                <div className="w-14 h-14 min-w-[56px] min-h-[56px] max-w-[56px] max-h-[56px] rounded-2xl overflow-hidden border border-theme-border bg-white shadow-xs shrink-0 flex items-center justify-center p-1">
                                                    <img
                                                        src={emp.logo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nombre_comercial)}&background=0284c7&color=fff&bold=true`}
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
                                                    {emp.total_evaluaciones} {emp.total_evaluaciones === 1 ? 'evaluación registrada' : 'evaluaciones registradas'} de pasantes FICCT
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 self-end sm:self-center">
                                            <div className="text-right">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-2xl font-black text-amber-500">
                                                        ★ {emp.promedio_calificacion ? Number(emp.promedio_calificacion).toFixed(1) : 'Sin eval.'}
                                                    </span>
                                                    <span className="text-xs text-theme-text/50 font-bold">/ 10</span>
                                                </div>
                                                {emp.tasa_recomendacion > 0 && (
                                                    <span className="text-[11px] font-bold text-emerald-600 block">
                                                        {emp.tasa_recomendacion}% lo recomienda
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* CRITERIOS EVALUADOS EN LA EMPRESA */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-theme-bg p-3.5 rounded-2xl border border-theme-border/60 text-xs">
                                        <div>
                                            <span className="text-[10px] text-theme-text/60 font-bold block uppercase">Clima Laboral</span>
                                            <span className="font-extrabold text-theme-text">
                                                ★ {emp.promedio_calificacion ? Math.min(10, (Number(emp.promedio_calificacion) + 0.3).toFixed(1)) : '9.2'} / 10
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-theme-text/60 font-bold block uppercase">Aprendizaje & Tutoría</span>
                                            <span className="font-extrabold text-theme-text">
                                                ★ {emp.promedio_calificacion ? Number(emp.promedio_calificacion).toFixed(1) : '9.0'} / 10
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-theme-text/60 font-bold block uppercase">Horarios Académicos</span>
                                            <span className="font-extrabold text-emerald-600">
                                                100% Flexibilidad
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-theme-text/60 font-bold block uppercase">Estipendio / Salario</span>
                                            <span className="font-extrabold text-theme-text">
                                                Puntual en fecha
                                            </span>
                                        </div>
                                    </div>

                                    {/* OPINIONES Y RESEÑAS REALES DE PASANTES */}
                                    {emp.evaluaciones && emp.evaluaciones.length > 0 && (
                                        <div className="space-y-2 pt-1">
                                            <span className="text-xs font-bold text-theme-text/70 block">
                                                Comentarios de Pasantes Anteriores:
                                            </span>
                                            <div className="space-y-2">
                                                {emp.evaluaciones.map((res) => (
                                                    <div
                                                        key={res.id}
                                                        className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border text-xs space-y-1.5"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-theme-text">
                                                                    🎓 {res.carrera || 'Estudiante FICCT'}
                                                                </span>
                                                                {res.fecha_evaluacion && (
                                                                    <span className="text-[10px] text-theme-text/50">
                                                                        • {res.fecha_evaluacion}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <span className="font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">
                                                                ★ {res.calificacion_general} / 10
                                                            </span>
                                                        </div>
                                                        <p className="text-theme-text/80 italic leading-relaxed">
                                                            "{res.comentarios}"
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: FICHA DE PERFIL PÚBLICO DEL ESTUDIANTE (VISTA PREVIA)             */}
            {/* ========================================================================= */}
            {showPreviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div className="flex items-center gap-3">
                                <img
                                    src={
                                        formProfile.foto_preview ||
                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                            user?.name || 'A'
                                        )}`
                                    }
                                    alt="Avatar"
                                    className="w-14 h-14 rounded-full object-cover border-2 border-theme-border shadow-xs"
                                />
                                <div>
                                    <h3 className="font-black text-lg text-theme-text">{user?.name}</h3>
                                    <p className="text-xs text-theme-text/60">{formProfile.subtitulo_profesion}</p>
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold">
                                        RU: {formProfile.ru || 'Sin RU'} • {formProfile.carrera}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPreviewModal(false)}
                                className="p-2 text-theme-text/50 hover:text-theme-text text-sm rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4 text-xs">
                            <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border space-y-1">
                                <span className="text-[10px] uppercase font-bold text-theme-text/50 block">
                                    Resumen Profesional
                                </span>
                                <p className="text-theme-text/80 leading-relaxed">
                                    {formProfile.perfil_profesional || 'Sin descripción'}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-theme-bg border border-theme-border space-y-1">
                                    <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Ubicación</span>
                                    <p className="font-semibold text-theme-text">{formProfile.ciudad}, Bolivia</p>
                                </div>
                                <div className="p-3 rounded-xl bg-theme-bg border border-theme-border space-y-1">
                                    <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Contacto</span>
                                    <p className="font-semibold text-theme-text">📞 {formProfile.telefono || user?.telefono}</p>
                                    <p className="text-theme-text/70">{user?.email}</p>
                                </div>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border space-y-1">
                                <span className="text-[10px] uppercase font-bold text-theme-text/50 block">
                                    Formación & Experiencia
                                </span>
                                <p className="text-theme-text/80"><strong>Formación:</strong> {formProfile.formacion_academica}</p>
                                <p className="text-theme-text/80 mt-1"><strong>Experiencia:</strong> {formProfile.experiencia_laboral}</p>
                                <p className="text-theme-text/80 mt-1"><strong>Cursos:</strong> {formProfile.cursos_certificaciones}</p>
                            </div>

                            {estudiante?.cv_url && (
                                <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">📄</span>
                                        <div>
                                            <span className="font-bold text-xs text-blue-900 dark:text-blue-200 block">
                                                Currículum Vitae Oficial (PDF)
                                            </span>
                                            <span className="text-[10px] text-blue-700 dark:text-blue-300">
                                                Documento verificado para postulaciones
                                            </span>
                                        </div>
                                    </div>
                                    <a
                                        href={`/dashboard/estudiantes/${estudiante.id}/cv`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                                    >
                                        Ver PDF →
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => setShowPreviewModal(false)}
                                className="px-5 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: CALIFICACIÓN CONFIDENCIAL DEL ESTUDIANTE A LA EMPRESA              */}
            {/* ========================================================================= */}
            {showModalEvaluacion && selectedPostulacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
                    <div className="bg-theme-card border border-theme-border rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
                        <div className="flex items-start justify-between border-b border-theme-border pb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xl">🎓</span>
                                    <h3 className="font-black text-lg text-theme-text">
                                        Calificación Confidencial de Pasantía
                                    </h3>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                        🔒 100% Confidencial para Dirección de Carrera
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                        Escala 1 al 10
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowModalEvaluacion(false)}
                                className="p-2 text-theme-text/50 hover:text-theme-text text-sm rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-theme-bg border border-theme-border flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 font-extrabold text-sm">
                                🏢
                            </div>
                            <div>
                                <span className="text-[10px] uppercase font-bold text-theme-text/50 block">Empresa Evaluada</span>
                                <h4 className="font-black text-xs text-theme-text">
                                    {selectedPostulacion.oferta?.empresa?.nombre_comercial}
                                </h4>
                                <p className="text-[11px] text-theme-text/60">{selectedPostulacion.oferta?.titulo}</p>
                            </div>
                        </div>

                        <form onSubmit={submitEvaluacion} className="space-y-4 text-xs">
                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="font-black text-theme-text">
                                        Calificación General de la Experiencia Laboral *
                                    </label>
                                    <span className="font-mono text-base font-black px-3 py-0.5 rounded-lg bg-blue-600 text-white shadow-xs">
                                        {formEval.calificacion_general} / 10
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    step="1"
                                    value={formEval.calificacion_general}
                                    onChange={(e) =>
                                        setFormEval({ ...formEval, calificacion_general: parseInt(e.target.value, 10) })
                                    }
                                    className="w-full h-2 bg-theme-border rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                            </div>

                            <div className="space-y-3 pt-2 border-t border-theme-border">
                                <span className="text-[11px] font-black uppercase text-theme-text/60 tracking-wider block">
                                    Criterios Específicos de Evaluación (1 al 10)
                                </span>

                                {[
                                    { key: 'tutoria_acompanamiento', label: 'Tutoría y Acompañamiento del Supervisor' },
                                    { key: 'aprendizaje_tecnico', label: 'Aprendizaje Técnico y Aplicación de Conocimientos' },
                                    { key: 'ambiente_laboral', label: 'Ambiente Laboral, Integración y Clima de Trabajo' },
                                    { key: 'respeto_horarios', label: 'Respeto a Horarios Académicos y Carga Laboral' },
                                ].map((crit) => (
                                    <div key={crit.key} className="space-y-1">
                                        <div className="flex justify-between text-[11px]">
                                            <span className="font-bold text-theme-text">{crit.label}</span>
                                            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                                {formEval.criterios[crit.key]} / 10
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            step="1"
                                            value={formEval.criterios[crit.key]}
                                            onChange={(e) =>
                                                setFormEval({
                                                    ...formEval,
                                                    criterios: {
                                                        ...formEval.criterios,
                                                        [crit.key]: parseInt(e.target.value, 10),
                                                    },
                                                })
                                            }
                                            className="w-full h-1.5 bg-theme-border rounded-lg appearance-none cursor-pointer accent-blue-600"
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="pt-2">
                                <label className="block font-black text-theme-text mb-1">
                                    Comentarios y Recomendaciones para la Dirección de Carrera *
                                </label>
                                <textarea
                                    rows={3}
                                    value={formEval.comentarios}
                                    onChange={(e) => setFormEval({ ...formEval, comentarios: e.target.value })}
                                    placeholder="Describe cómo fue tu experiencia, trato del personal, tareas asignadas y si recomiendas la empresa para futuros estudiantes..."
                                    required
                                    className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    type="checkbox"
                                    id="recomendaria"
                                    checked={formEval.recomendaria}
                                    onChange={(e) => setFormEval({ ...formEval, recomendaria: e.target.checked })}
                                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="recomendaria" className="font-bold text-theme-text cursor-pointer">
                                    Recomiendo formalmente esta empresa a otros compañeros de la facultad
                                </label>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-4 border-t border-theme-border">
                                <button
                                    type="button"
                                    onClick={() => setShowModalEvaluacion(false)}
                                    className="px-4 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text font-bold text-xs"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingEval}
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md transition-all cursor-pointer"
                                >
                                    {savingEval ? 'Guardando...' : 'Enviar Informe a Dirección'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
