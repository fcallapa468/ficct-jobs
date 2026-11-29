import { router, useForm } from '@inertiajs/react';
import Swal from 'sweetalert2';
import { useState } from 'react';

export default function EmpresaReels({ reels }) {
    const { data, setData, post, reset, errors, processing } = useForm({
        titulo: '',
        descripcion: '',
        video_url: '',
        portada: null,
    });
    const [uploadingCover, setUploadingCover] = useState(null);
    function submit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        post(route('dashboard.reels.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                form.elements.portada.value = '';
            },
        });
    }
    function guardarPortada(reel, event) {
        const input = event.currentTarget;
        const portada = input.files?.[0];
        if (!portada) return;
        input.value = '';
        setUploadingCover(reel.id);
        router.post(route('dashboard.reels.cover', reel.id), { portada }, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errors) => Swal.fire('No se pudo actualizar la portada', errors.portada, 'error'),
            onFinish: () => setUploadingCover(null),
        });
    }
    async function retirar(reel) {
        const result = await Swal.fire({
            title: '¿Retirar este reel?',
            text: reel.titulo,
            showCancelButton: true,
            confirmButtonText: 'Retirar',
            cancelButtonText: 'Cancelar',
        });
        if (result.isConfirmed) router.delete(route('dashboard.reels.destroy', reel.id), { preserveScroll: true });
    }
    const inputClass = 'mt-1 w-full rounded-xl border border-theme-border bg-theme-bg px-3 py-2 text-sm text-theme-text';

    return (
        <section className="space-y-5">
            <form onSubmit={submit} className="space-y-4 rounded-2xl border border-theme-border bg-theme-card p-5">
                <h2 className="text-lg font-bold text-theme-text">Compartir un reel</h2>
                <label className="block text-sm font-semibold text-theme-text">
                    Título
                    <input required maxLength={150} className={inputClass} value={data.titulo} onChange={(e) => setData('titulo', e.target.value)} />
                    {errors.titulo && <span className="text-sm text-rose-700 dark:text-rose-300">{errors.titulo}</span>}
                </label>
                <label className="block text-sm font-semibold text-theme-text">
                    Enlace del video
                    <input required type="url" maxLength={500} className={inputClass} value={data.video_url} onChange={(e) => setData('video_url', e.target.value)} />
                    <span className="mt-1 block text-xs font-normal text-theme-text/70">Pega la URL completa de un video público de TikTok, Facebook o YouTube. En TikTok, usa el enlace que contiene /video/.</span>
                    {errors.video_url && <span className="text-sm text-rose-700 dark:text-rose-300">{errors.video_url}</span>}
                </label>
                <label className="block text-sm font-semibold text-theme-text">
                    Descripción breve
                    <textarea required rows={3} maxLength={280} className={inputClass} value={data.descripcion} onChange={(e) => setData('descripcion', e.target.value)} />
                    {errors.descripcion && <span className="text-sm text-rose-700 dark:text-rose-300">{errors.descripcion}</span>}
                </label>
                <label className="block text-sm font-semibold text-theme-text">
                    Portada opcional
                    <input name="portada" type="file" accept="image/jpeg,image/png,image/webp" className={inputClass}
                        onChange={(e) => setData('portada', e.currentTarget.files?.[0] ?? null)} />
                    <span className="mt-1 block text-xs font-normal text-theme-text/70">Puedes usar una captura del video en JPG, PNG o WebP de hasta 2 MB.</span>
                    {errors.portada && <span className="text-sm text-rose-700 dark:text-rose-300">{errors.portada}</span>}
                </label>
                <button type="submit" disabled={processing} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                    Publicar reel
                </button>
            </form>
            {reels.length > 0 && (
                <div className="rounded-2xl border border-theme-border bg-theme-card p-5">
                    <h2 className="mb-3 text-lg font-bold text-theme-text">Mis reels</h2>
                    <ul className="divide-y divide-theme-border">
                        {reels.map((reel) => (
                            <li key={reel.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <p className="text-sm font-semibold text-theme-text">{reel.titulo}</p>
                                <div className="flex flex-wrap gap-2">
                                    <label className="cursor-pointer rounded-lg border border-theme-border px-3 py-1 text-xs font-semibold text-theme-text focus-within:ring-2 focus-within:ring-blue-500">
                                        {uploadingCover === reel.id ? 'Subiendo…' : reel.thumbnail_url ? 'Cambiar portada' : 'Agregar portada'}
                                        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp"
                                            disabled={uploadingCover !== null}
                                            onChange={(event) => guardarPortada(reel, event)} />
                                    </label>
                                    <button type="button" onClick={() => retirar(reel)} className="rounded-lg border border-theme-border px-3 py-1 text-xs font-semibold text-theme-text">
                                        Retirar
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}
