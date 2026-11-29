import { publicAsset } from '../../publicAsset.js';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    BriefcaseIcon,
    ChatBubbleIcon,
    DocumentTextIcon,
    ShieldCheckIcon,
    UserPlusIcon,
} from '../../Components/Icons';

const pasos = [
    {
        icon: UserPlusIcon,
        titulo: 'Registra tu empresa',
        texto: 'Crea una cuenta empresarial y completa los datos de tu organización.',
    },
    {
        icon: ShieldCheckIcon,
        titulo: 'Valida tu registro',
        texto: 'Dirección de Carrera revisa la información de tu empresa. Mientras tanto, puedes preparar tu primera oferta.',
    },
    {
        icon: BriefcaseIcon,
        titulo: 'Publica tu oferta',
        texto: 'Con la cuenta acreditada, podrás publicar vacantes o pasantías en el catálogo y recibir postulaciones.',
    },
];

const funciones = [
    { icon: BriefcaseIcon, titulo: 'Revisa candidatos', texto: 'Consulta las postulaciones de tus ofertas y registra el avance de la selección.' },
    { icon: DocumentTextIcon, titulo: 'Consulta CV aprobados', texto: 'Accede al currículum de quienes postularon, con el visto bueno de la FICCT.' },
    { icon: ChatBubbleIcon, titulo: 'Coordina entrevistas', texto: 'Contacta a los candidatos y coordina la entrevista desde el chat de la postulación.' },
];

const whatsappCita = `https://wa.me/59161500638?text=${encodeURIComponent('Hola, quisiera solicitar una cita con Dirección de Carrera para consultar sobre la validación de mi empresa en FICCT-JOBS.')}`;

export default function Empresas() {
    const { auth } = usePage().props;
    return (
        <AppLayout>
            <Head title="Empresas - FICCT-JOBS" />

            <div className="mx-auto max-w-7xl space-y-12 px-4 pt-6 sm:px-6 sm:pt-9 lg:px-8">
                <section className="grid overflow-hidden rounded-3xl border border-theme-border bg-theme-card shadow-sm lg:grid-cols-[1.15fr_1fr]">
                    <div className="flex flex-col justify-center px-6 py-9 sm:p-10 lg:p-12">
                        <p className="mb-3 text-sm font-bold text-blue-700 dark:text-blue-400">Portal para empresas</p>
                        <h1 className="max-w-xl text-3xl font-black leading-tight tracking-tight text-theme-text sm:text-4xl lg:text-5xl">
                            Publica vacantes y pasantías para estudiantes de la FICCT
                        </h1>
                        <p className="mt-4 max-w-lg text-sm leading-relaxed text-theme-text/75 sm:text-base">
                            Recibe postulaciones y gestiona tu proceso de selección desde el panel de FICCT-JOBS.
                        </p>
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            {auth?.user ? (
                                <Link href={route('dashboard')} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700">
                                    Ir a mi panel
                                </Link>
                            ) : (
                                <>
                                    <Link href={route('register', { tipo: 'empresa' })} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700">
                                        Registrar empresa
                                    </Link>
                                    <Link href={route('login')} className="rounded-xl border border-theme-border bg-theme-bg px-5 py-3 text-sm font-bold text-theme-text transition-colors hover:border-blue-500">
                                        Iniciar sesión
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="relative min-h-52 overflow-hidden bg-theme-bg sm:min-h-64">
                        <img
                            src={publicAsset('/images/ficct-fondo.jpg')}
                            alt="Edificio de la FICCT en el Módulo 236 de la Ciudad Universitaria"
                            className="absolute inset-0 h-full w-full object-cover object-center"
                            width="1365"
                            height="768"
                        />
                    </div>
                </section>

                <section aria-labelledby="como-funciona">
                    <h2 id="como-funciona" className="mb-4 text-xl font-extrabold text-theme-text sm:text-2xl">Cómo funciona</h2>
                    <ol className="grid gap-4 md:grid-cols-3">
                        {pasos.map(({ icon: Icon, titulo, texto }) => (
                            <li key={titulo} className="rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm">
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                    <Icon aria-hidden="true" className="h-5 w-5" />
                                </div>
                                <h3 className="font-bold text-theme-text">{titulo}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-theme-text/75">{texto}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section aria-labelledby="panel-empresa">
                    <h2 id="panel-empresa" className="mb-4 text-xl font-extrabold text-theme-text sm:text-2xl">Qué puedes hacer desde tu panel</h2>
                    <ul className="grid gap-4 md:grid-cols-3">
                        {funciones.map(({ icon: Icon, titulo, texto }) => (
                            <li key={titulo} className="flex items-start gap-3 rounded-2xl border border-theme-border bg-theme-card p-5">
                                <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" />
                                <div>
                                    <h3 className="font-bold text-theme-text">{titulo}</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-theme-text/75">{texto}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-theme-border bg-theme-card p-5 sm:p-6">
                    <div>
                        <h2 className="font-extrabold text-theme-text">¿Necesitas coordinar con Dirección?</h2>
                        <p className="mt-1 text-sm text-theme-text/75">Solicita una cita presencial o virtual para consultar sobre la validación de tu empresa.</p>
                    </div>
                    <a
                        href={whatsappCita}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-theme-border bg-theme-bg px-4 py-2.5 text-sm font-bold text-theme-text transition-colors hover:border-blue-500"
                    >
                        <ChatBubbleIcon aria-hidden="true" className="h-5 w-5" />
                        Solicitar cita por WhatsApp
                    </a>
                </section>
            </div>

        </AppLayout>
    );
}
