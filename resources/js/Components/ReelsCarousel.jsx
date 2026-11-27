import React, { useState, useRef } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import { VideoCameraIcon } from './Icons';

export default function ReelsCarousel({ reels = [] }) {
    const [selectedReel, setSelectedReel] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const videoRef = useRef(null);

    if (!reels || reels.length === 0) return null;

    const openReelModal = (reel) => {
        setSelectedReel(reel);
        setIsModalOpen(true);
        setIsLiked(false);
        axios.post(route('reels.ver', reel.id)).catch(() => {});
    };

    const closeReelModal = () => {
        setIsModalOpen(false);
        if (videoRef.current) {
            videoRef.current.pause();
        }
        setSelectedReel(null);
    };

    const getVideoType = (url = '') => {
        if (!url) return 'none';
        if (url.includes('youtube.com/shorts/') || url.includes('youtu.be/') || url.includes('youtube.com/watch')) {
            return 'youtube';
        }
        if (url.includes('tiktok.com')) {
            return 'tiktok';
        }
        return 'video';
    };

    const getYouTubeEmbedUrl = (url = '') => {
        let videoId = '';
        if (url.includes('/shorts/')) {
            videoId = url.split('/shorts/')[1]?.split('?')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('watch?v=')) {
            videoId = url.split('watch?v=')[1]?.split('&')[0];
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&controls=1&loop=1` : url;
    };

    const getTikTokEmbedUrl = (url = '') => {
        const match = url.match(/video\/(\d+)/);
        if (match && match[1]) {
            return `https://www.tiktok.com/embed/v2/${match[1]}`;
        }
        return url;
    };

    const toggleLike = () => {
        if (!selectedReel) return;
        axios.post(route('reels.like', selectedReel.id))
            .then((res) => {
                if (res.data?.ok) {
                    setSelectedReel((prev) => ({ ...prev, likes_count: res.data.likes }));
                    setIsLiked(true);
                }
            })
            .catch(() => {});
    };

    return (
        <div className="w-full py-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                        <VideoCameraIcon className="w-4 h-4" />
                    </span>
                    <div>
                        <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-theme-text flex items-center gap-2">
                            <span>Convocatorias en Video</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                9:16 Reels
                            </span>
                        </h3>
                    </div>
                </div>
                <span className="text-xs text-theme-text/60 hidden sm:inline">Descubre las empresas y vacantes en formato rápido</span>
            </div>

            {/* Carrusel Horizontal */}
            <div className="flex gap-3.5 overflow-x-auto pb-3 pt-1 scrollbar-thin">
                {reels.map((reel) => (
                    <div
                        key={reel.id}
                        onClick={() => openReelModal(reel)}
                        className="relative w-36 h-56 sm:w-40 sm:h-64 flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-slate-900 border border-theme-border"
                    >
                        <img
                            src={reel.miniatura_url || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80'}
                            alt={reel.titulo}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent flex flex-col justify-between p-3">
                            <div className="flex items-center justify-between">
                                <span className="px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-slate-200 text-[10px] font-semibold flex items-center gap-1">
                                    <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span>{reel.vistas_count || 0}</span>
                                </span>
                                <span className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                                    <svg className="w-3 h-3 fill-current ml-0.5" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                </span>
                            </div>
                            <div>
                                <h4 className="text-white text-xs font-bold line-clamp-2 leading-tight drop-shadow-sm">
                                    {reel.titulo}
                                </h4>
                                <span className="text-slate-300 text-[10px] truncate block mt-0.5 font-medium">
                                    {reel.empresa?.nombre_comercial || 'Empresa'}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL REEL PLAYER */}
            {isModalOpen && selectedReel && (
                <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="relative w-full max-w-sm bg-slate-950 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85vh] border border-slate-800">
                        <button
                            onClick={closeReelModal}
                            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black font-bold cursor-pointer"
                        >
                            ✕
                        </button>

                        {getVideoType(selectedReel.video_url) === 'youtube' && (
                            <iframe
                                src={getYouTubeEmbedUrl(selectedReel.video_url)}
                                title={selectedReel.titulo}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        )}

                        {getVideoType(selectedReel.video_url) === 'tiktok' && (
                            <iframe
                                src={getTikTokEmbedUrl(selectedReel.video_url)}
                                title={selectedReel.titulo}
                                className="w-full h-full border-0 bg-black"
                                allow="autoplay"
                                allowFullScreen
                            />
                        )}

                        {getVideoType(selectedReel.video_url) === 'video' && (
                            <video
                                ref={videoRef}
                                src={selectedReel.video_url}
                                className="w-full h-full object-cover"
                                controls
                                autoPlay
                                loop
                            />
                        )}

                        {/* Overlay Inferior */}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent p-5 text-white flex flex-col gap-3">
                            <div>
                                <h3 className="font-extrabold text-sm leading-tight">{selectedReel.titulo}</h3>
                                <p className="text-xs text-white/80 mt-1">{selectedReel.empresa?.nombre_comercial}</p>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <button
                                    onClick={toggleLike}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                                        isLiked ? 'bg-red-600 text-white' : 'bg-white/20 text-white hover:bg-white/30'
                                    }`}
                                >
                                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                    <span>{selectedReel.likes_count || 0}</span>
                                </button>

                                {selectedReel.oferta_id && (
                                    <Link
                                        href={route('ofertas.show', selectedReel.oferta_id)}
                                        className="flex-1 text-center py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md"
                                    >
                                        Postular a esta vacante →
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

