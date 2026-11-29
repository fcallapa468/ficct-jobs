import { reelVideo } from '../reelVideo.js';
import { publicAsset } from '../publicAsset.js';
import React, { useState, useRef } from 'react';
import axios from 'axios';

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
    };

    const closeReelModal = () => {
        setIsModalOpen(false);
        if (videoRef.current) {
            videoRef.current.pause();
        }
        setSelectedReel(null);
    };

    const source = selectedReel ? reelVideo(selectedReel.video_url) : {};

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
        <div className="w-full pb-4 pt-9 sm:pt-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {reels.map((reel) => {
                    const youtubeThumbnail = reelVideo(reel.video_url).thumbnail;
                    const thumbnail = reel.thumbnail_url || youtubeThumbnail;
                    return (
                    <button
                        type="button"
                        key={reel.id}
                        onClick={() => openReelModal(reel)}
                        className="group relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-theme-border bg-gradient-to-br from-indigo-900 to-slate-950 text-left shadow-sm hover:shadow-lg"
                    >
                        {thumbnail && (
                            <img src={publicAsset(thumbnail)} alt="" loading="lazy" className={youtubeThumbnail ? 'w-full object-contain' : 'h-full w-full object-cover'} />
                        )}
                        <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-4">
                            <div className="flex justify-end">
                                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white">
                                    <svg className="w-3 h-3 fill-current ml-0.5" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                </span>
                            </div>
                            <div>
                                <h4 className="text-white text-xs font-bold line-clamp-2 leading-tight drop-shadow-sm">
                                    {reel.titulo}
                                </h4>
                                {reel.descripcion && <p className="mt-1 line-clamp-3 text-xs text-slate-200">{reel.descripcion}</p>}
                                <span className="text-slate-300 text-[10px] truncate block mt-0.5 font-medium">
                                    {reel.empresa?.nombre_comercial || 'Empresa'}
                                </span>
                            </div>
                        </div>
                    </button>
                    );
                })}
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

                        <div className="min-h-0 flex-1 bg-black">
                            {source.embed ? (
                                <iframe src={source.embed} title={selectedReel.titulo} className="h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                            ) : source.direct ? (
                                <video ref={videoRef} src={publicAsset(selectedReel.video_url)} className="h-full w-full object-contain" controls playsInline />
                            ) : (
                                <p className="p-8 text-center text-sm text-white">Abre el enlace original para reproducir este reel.</p>
                            )}
                        </div>
                        <div className="flex flex-col gap-3 bg-slate-950 p-4 text-white">
                            <div>
                                <h3 className="font-extrabold text-sm leading-tight">{selectedReel.titulo}</h3>
                                <p className="text-xs text-white/80 mt-1">{selectedReel.empresa?.nombre_comercial}</p>
                                {selectedReel.descripcion && <p className="mt-2 text-sm text-white/90">{selectedReel.descripcion}</p>}
                            </div>

                            {source.url && (
                                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-300 underline">
                                    Abrir video original
                                </a>
                            )}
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


                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

