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
} from '../../Components/Icons';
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
    initialTab = 'tablero',
}) {
    const { auth } = usePage().props;
    const user = auth?.user;

    // Pestaña activa ('tablero' | 'perfil' | 'postulaciones')
    const [activeTab, setActiveTab] = useState(initialTab || 'tablero');

    // Sincronizar con parámetro URL e initialTab
    useEffect(() => {
        if (initialTab) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        if (tab && ['tablero', 'perfil', 'postulaciones'].includes(tab)) {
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
        licencia_conducir: estudiante?.licencia_conducir ? 'SI' : 'SI',
        categoria_licencia: estudiante?.licencia_conducir || 'A',
        prefijo_telefono: '+591',
        telefono: user?.telefono || '',
        pretension_salarial: estudiante?.pretension_salarial || '',
        estado_civil: estudiante?.estado_civil || 'Soltero(a)',
        vehiculo_auto: (estudiante?.vehiculo_propio || '').includes('Automóvil'),
        vehiculo_moto: (estudiante?.vehiculo_propio || '').includes('Motocicleta'),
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
        formData.append('licencia_conducir', formProfile.licencia_conducir === 'SI' ? formProfile.categoria_licencia : '');
        if (formProfile.pretension_salarial) {
            formData.append('pretension_salarial', formProfile.pretension_salarial);
        }
        formData.append('estado_civil', formProfile.estado_civil || '');

        const vehiculos = [];
        if (formProfile.vehiculo_auto) vehiculos.push('Automóvil');
        if (formProfile.vehiculo_moto) vehiculos.push('Motocicleta');
        formData.append('vehiculo_propio', vehiculos.join(', '));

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
            title={activeTab === 'tablero' ? 'Tablero de Empleos' : activeTab === 'perfil' ? 'Mi Perfil' : 'Mis Postulaciones'}
            subtitle={
                activeTab === 'tablero'
                    ? 'Empleos y pasantías sugeridas según tu perfil profesional'
                    : activeTab === 'perfil'
                    ? 'Gestiona tu currículum, formación académica y datos personales'
                    : 'Seguimiento en tiempo real de tus candidaturas laborales'
            }
        >
            <Head title="Portal del Postulante - FICCTJobs" />

            {/* ========================================================================= */}
            {/* PESTAÑA 1: TABLERO (EMPLEOS SUGERIDOS SEGÚN PERFIL - TRABAJITO STYLE)   */}
            {/* ========================================================================= */}
            {activeTab === 'tablero' && (
                <div className="space-y-6">
                    {/* ENCABEZADO PRINCIPAL DE TABLERO */}
                    <div className="space-y-1">
                        <h1 className="text-2xl sm:text-3xl font-black text-theme-text tracking-tight">
                            Empleos sugeridos según tu perfil profesional
                        </h1>
                        <p className="text-xs text-theme-text/60">
                            Oportunidades de empleo y pasantías validadas por la FICCT para {estudiante?.carrera || 'Ingeniería'}
                        </p>
                    </div>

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
                                            <img
                                                src={
                                                    job.empresa?.logo_url ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        job.empresa?.nombre_comercial || 'Empresa'
                                                    )}&background=0D8ABC&color=fff&size=160&bold=true`
                                                }
                                                alt="Logo"
                                                className="w-20 h-20 rounded-2xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                            />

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
                            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 flex items-center gap-2">
                                <span className="font-bold">Enlace Público:</span>
                                <a
                                    href={route('estudiantes.perfil', estudiante?.id || user?.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline hover:text-blue-800 dark:hover:text-blue-300"
                                >
                                    {route('estudiantes.perfil', estudiante?.id || user?.id)}
                                </a>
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

                    {/* CORREO ELECTRÓNICO ACTUAL */}
                    <div className="bg-theme-card border border-theme-border rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
                        <div>
                            <span className="text-[10px] uppercase font-bold text-theme-text/50 block">
                                Correo Electrónico Actual
                            </span>
                            <span className="font-bold text-xs text-theme-text">{user?.email}</span>
                        </div>
                        <Link
                            href={route('profile.edit')}
                            className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-xs"
                        >
                            Editar
                        </Link>
                    </div>

                    {/* ALERTA DE PERFIL INCOMPLETO */}
                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded-2xl p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="text-xl">⚠️</span>
                            <div>
                                <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200">
                                    Perfil: {calcCompletion()}% completado. Mejora tu visibilidad completando tus datos.
                                </h4>
                                <div className="w-48 bg-amber-200 dark:bg-amber-900 rounded-full h-1.5 mt-1.5 overflow-hidden">
                                    <div
                                        className="bg-amber-600 h-1.5 rounded-full transition-all duration-500"
                                        style={{ width: `${calcCompletion()}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                            Paso {wizardStep} de 4
                        </span>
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
                                        <label className="block text-xs font-bold text-theme-text">Currículum Vitae</label>
                                        <p className="text-[11px] text-theme-text/60">
                                            Puedes subir tu CV en formato PDF (máx. 10 MB). El CV predeterminado se enviará al aplicar a vacantes.
                                        </p>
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
                                                            href={estudiante.cv_url}
                                                            target="_blank"
                                                            rel="noreferrer"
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

                                {/* REUBICACIÓN Y LICENCIA DE CONDUCIR */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-2">
                                            ¿Tienes licencia de conducir?
                                        </label>
                                        <div className="flex items-center gap-4 text-xs">
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="licencia"
                                                    checked={formProfile.licencia_conducir === 'SI'}
                                                    onChange={() =>
                                                        setFormProfile({ ...formProfile, licencia_conducir: 'SI' })
                                                    }
                                                    className="w-4 h-4 text-blue-600"
                                                />
                                                <span>Sí</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="licencia"
                                                    checked={formProfile.licencia_conducir === 'NO'}
                                                    onChange={() =>
                                                        setFormProfile({ ...formProfile, licencia_conducir: 'NO' })
                                                    }
                                                    className="w-4 h-4 text-blue-600"
                                                />
                                                <span>No</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-theme-text mb-1">
                                            Categoría de licencia
                                        </label>
                                        <input
                                            type="text"
                                            value={formProfile.categoria_licencia}
                                            onChange={(e) =>
                                                setFormProfile({ ...formProfile, categoria_licencia: e.target.value })
                                            }
                                            placeholder="Ej: A, B, C, M"
                                            disabled={formProfile.licencia_conducir !== 'SI'}
                                            className="w-full px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-xs text-theme-text focus:outline-none disabled:opacity-50"
                                        />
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

                                {/* ESTADO CIVIL Y VEHÍCULO PROPIO */}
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
                                        <label className="block text-xs font-bold text-theme-text mb-2">Vehículo propio</label>
                                        <div className="flex items-center gap-4 text-xs pt-1">
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formProfile.vehiculo_auto}
                                                    onChange={(e) =>
                                                        setFormProfile({
                                                            ...formProfile,
                                                            vehiculo_auto: e.target.checked,
                                                        })
                                                    }
                                                    className="w-4 h-4 rounded text-blue-600"
                                                />
                                                <span>Automóvil</span>
                                            </label>

                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formProfile.vehiculo_moto}
                                                    onChange={(e) =>
                                                        setFormProfile({
                                                            ...formProfile,
                                                            vehiculo_moto: e.target.checked,
                                                        })
                                                    }
                                                    className="w-4 h-4 rounded text-blue-600"
                                                />
                                                <span>Motocicleta</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* ESTADO DE BÚSQUEDA Y GÉNERO */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                            <div className="space-y-4">
                                {misPostulaciones.map((p) => {
                                    const currentStageIndex = getStageIndex(p.estado);
                                    return (
                                        <div
                                            key={p.id}
                                            className="bg-theme-card border border-theme-border rounded-3xl p-6 shadow-sm space-y-5"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={
                                                            p.oferta?.empresa?.logo_url ||
                                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                                p.oferta?.empresa?.nombre_comercial || 'E'
                                                            )}&background=0D8ABC&color=fff&size=160&bold=true`
                                                        }
                                                        alt="Logo"
                                                        className="w-16 h-16 rounded-2xl object-cover border border-theme-border shrink-0 bg-white shadow-xs"
                                                    />
                                                    <div>
                                                        <h3 className="text-base font-extrabold text-theme-text">
                                                            {p.oferta?.titulo}
                                                        </h3>
                                                        <span className="text-xs text-theme-text/60 font-semibold">
                                                            {p.oferta?.empresa?.nombre_comercial} • {p.oferta?.ubicacion}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={route('chat.show', p.id)}
                                                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                                                    >
                                                        <ChatBubbleIcon className="w-4 h-4 text-blue-100" />
                                                        <span>Chat & Meet</span>
                                                    </Link>
                                                    <Link
                                                        href={route('ofertas.show', p.oferta_id)}
                                                        className="px-3 py-2 rounded-xl bg-theme-bg border border-theme-border text-theme-text text-xs font-bold hover:bg-black/5"
                                                    >
                                                        Ver Vacante
                                                    </Link>
                                                </div>
                                            </div>

                                            {/* BARRA DE PROGRESO DE ETAPAS */}
                                            <div className="pt-2">
                                                <div className="grid grid-cols-5 gap-1 sm:gap-2 text-center text-[10px] sm:text-xs">
                                                    {stagesList.map((stage, idx) => {
                                                        const isCompleted = currentStageIndex >= idx;
                                                        const isCurrent = currentStageIndex === idx;
                                                        return (
                                                            <div key={stage.key} className="flex flex-col items-center">
                                                                <div
                                                                    className={`w-full py-1.5 rounded-lg font-bold text-center transition-all ${
                                                                        isCurrent
                                                                            ? 'bg-blue-600 text-white shadow-md'
                                                                            : isCompleted
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                                            : 'bg-theme-bg border border-theme-border text-theme-text/40'
                                                                    }`}
                                                                >
                                                                    {isCompleted ? '✓ ' : ''}
                                                                    {stage.label}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* SECCIÓN DE EVALUACIÓN CONFIDENCIAL A LA EMPRESA (CONTRATADO) */}
                                            {p.estado === 'CONTRATADO' && (
                                                <div className="pt-2 border-t border-theme-border/60">
                                                    {p.evaluacion_estudiante ? (
                                                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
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
                                                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs shrink-0 cursor-pointer"
                                                            >
                                                                Ver / Editar Calificación
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-blue-500/10 to-indigo-500/15 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                                                                    <AcademicCapIcon className="w-5 h-5 text-white" />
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
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => openModalEvaluacion(p)}
                                                                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs transition-all shadow-md shrink-0 cursor-pointer animate-pulse"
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
                                        href={estudiante.cv_url}
                                        target="_blank"
                                        rel="noreferrer"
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
