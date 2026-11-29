import { publicAsset } from '../publicAsset.js';
import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export default function ComunicadosCarousel({ comunicados = [] }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    const slides = comunicados && comunicados.length > 0 ? comunicados : [
        {
            id: 1,
            titulo: 'Convocatoria Oficial de Pasantías FICCT 2026',
            imagen_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80',
            enlace_url: '/ofertas',
            redirigir: true,
        },
        {
            id: 2,
            titulo: 'Feria de Empleabilidad Tecnológica e Innovación',
            imagen_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&q=80',
            enlace_url: '/ofertas',
            redirigir: true,
        },
        {
            id: 3,
            titulo: 'Acreditación y Homologación de Prácticas',
            imagen_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80',
            enlace_url: '/ofertas',
            redirigir: false,
        },
    ];

    // Rotación automática si hay más de 1 imagen y no hay hover
    useEffect(() => {
        if (isHovered || slides.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 5500);
        return () => clearInterval(interval);
    }, [isHovered, slides.length]);

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    };

    const currentSlide = slides[currentIndex] || slides[0];
    const hasRedirection = Boolean(currentSlide?.redirigir && currentSlide?.enlace_url);

    const renderSlideImage = (slide) => (
        <img
            src={publicAsset(slide.imagen_url)}
            alt={slide.titulo || 'Comunicado Oficial FICCT'}
            className="w-full h-full object-cover object-center transform transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
    );

    return (
        <div className="w-full relative mb-8">
            {/* CONTENEDOR PRINCIPAL DEL BANNER / CARRUSEL LIMPIO (SIN TEXTO ENCIMA) */}
            <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`relative w-full h-[220px] sm:h-[340px] md:h-[400px] lg:h-[440px] rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-slate-950 group select-none ${
                    hasRedirection ? 'cursor-pointer' : 'cursor-default'
                }`}
            >
                {/* Slides con transición suave de opacidad */}
                {slides.map((slide, idx) => {
                    const isActive = idx === currentIndex;
                    const canRedirect = Boolean(slide.redirigir && slide.enlace_url);

                    return (
                        <div
                            key={slide.id || idx}
                            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                            }`}
                        >
                            {canRedirect ? (
                                slide.enlace_url.startsWith('http') ? (
                                    <a
                                        href={slide.enlace_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block w-full h-full"
                                        title={slide.titulo || 'Ver información'}
                                    >
                                        {renderSlideImage(slide)}
                                    </a>
                                ) : (
                                    <Link
                                        href={slide.enlace_url}
                                        className="block w-full h-full"
                                        title={slide.titulo || 'Ver información'}
                                    >
                                        {renderSlideImage(slide)}
                                    </Link>
                                )
                            ) : (
                                renderSlideImage(slide)
                            )}
                        </div>
                    );
                })}

                {/* Flechas de navegación Anterior / Siguiente (Solo si hay múltiples imágenes) */}
                {slides.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                prevSlide();
                            }}
                            aria-label="Slide anterior"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-black/40 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 cursor-pointer shadow-xl hover:scale-105"
                        >
                            <ChevronLeftIcon className="w-6 h-6" />
                        </button>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                nextSlide();
                            }}
                            aria-label="Siguiente slide"
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-black/40 hover:bg-blue-600 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 cursor-pointer shadow-xl hover:scale-105"
                        >
                            <ChevronRightIcon className="w-6 h-6" />
                        </button>

                        {/* Indicadores de paginación (dots inferiores minimalistas y limpios) */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-md">
                            {slides.map((_, dotIdx) => (
                                <button
                                    key={dotIdx}
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        e.preventDefault();
                                        setCurrentIndex(dotIdx);
                                    }}
                                    aria-label={`Ir al slide ${dotIdx + 1}`}
                                    className={`transition-all duration-300 rounded-full cursor-pointer ${
                                        dotIdx === currentIndex
                                            ? 'w-6 h-2 bg-blue-500 shadow-sm'
                                            : 'w-2 h-2 bg-white/50 hover:bg-white/80'
                                    }`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
