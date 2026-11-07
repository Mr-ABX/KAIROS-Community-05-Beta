
import React from 'react';
import { CarouselSlide, AspectRatio } from '../types';
import { Button } from './Button';

interface StudioCarouselModeProps {
    slides: CarouselSlide[];
    activeSlideId: string | null;
    setActiveSlideId: (id: string) => void;
    onRegenerateSlide: (slide: CarouselSlide) => void;
    aspectRatio?: AspectRatio;
    undo?: () => void;
    redo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    showTextOverlay?: boolean;
    setShowTextOverlay?: (v: boolean) => void;
}

export const StudioCarouselMode: React.FC<StudioCarouselModeProps> = ({ 
    slides, activeSlideId, setActiveSlideId, onRegenerateSlide, aspectRatio = '4:5',
    undo, redo, canUndo, canRedo, showTextOverlay = true, setShowTextOverlay
}) => {
    
    const activeSlide = slides.find(s => s.id === activeSlideId);

    const getAspectStyle = (ratio: string) => {
        const [w, h] = ratio.split(':').map(Number);
        return { aspectRatio: `${w} / ${h}` };
    };

    return (
        <div className="flex-1 bg-black relative flex flex-col min-w-0 z-10 overflow-hidden">
            {/* ACTIVE SLIDE VIEWPORT */}
            <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden bg-[#0c0c0e]">
                <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                
                {/* TOOLBAR */}
                <div className="absolute top-4 right-4 z-50 flex gap-2">
                    {/* Undo/Redo Group */}
                    <div className="flex bg-zinc-900 rounded-lg border border-zinc-800 p-0.5">
                        <button 
                            onClick={undo} 
                            disabled={!canUndo}
                            className="p-1.5 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Undo (Ctrl+Z)"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path></svg>
                        </button>
                        <div className="w-px bg-zinc-800 my-1"></div>
                        <button 
                            onClick={redo} 
                            disabled={!canRedo}
                            className="p-1.5 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Redo (Ctrl+Y)"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"></path></svg>
                        </button>
                    </div>

                    {/* View Options Group */}
                    {setShowTextOverlay && (
                        <div className="flex bg-zinc-900 rounded-lg border border-zinc-800 p-0.5 ml-2">
                            <button 
                                onClick={() => setShowTextOverlay(!showTextOverlay)}
                                className={`p-1.5 rounded-md transition-colors ${showTextOverlay ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}
                                title={showTextOverlay ? "Hide Text Overlay" : "Show Text Overlay"}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    {showTextOverlay ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    )}
                </div>

                {slides.length === 0 ? (
                    <div className="text-center opacity-40">
                        <div className="w-24 h-24 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl grayscale">🎞️</span>
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Narrative Empty</h3>
                        <p className="text-xs text-zinc-500">Define a topic in the sidebar to generate a slide deck.</p>
                    </div>
                ) : activeSlide ? (
                    <div 
                        className="relative h-full bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 transition-all"
                        style={{ ...getAspectStyle(aspectRatio), maxHeight: '80vh' }}
                    >
                        {/* Slide Content */}
                        <div className="relative flex-1 bg-zinc-950 overflow-hidden group">
                            {activeSlide.imageUrl ? (
                                <img src={activeSlide.imageUrl} className="w-full h-full object-cover" alt="Slide Visual" />
                            ) : activeSlide.isGenerating ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 z-20">
                                    <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest animate-pulse">Rendering Pixel Data...</span>
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-zinc-900/50 z-30">
                                    <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">Visual Concept</div>
                                    <p className="text-xs text-zinc-400 italic max-w-sm mb-12">"{activeSlide.visualPrompt}"</p>
                                    
                                    {/* Render Button - Positioned lower */}
                                    <div className="absolute bottom-8 left-0 right-0 flex justify-center">
                                        <Button 
                                            onClick={() => onRegenerateSlide(activeSlide)}
                                            className="shadow-lg shadow-indigo-500/20 relative z-50 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30"
                                        >
                                            Render Slide {activeSlide.order + 1}
                                        </Button>
                                    </div>
                                </div>
                            )}
                            
                            {/* Text Overlay Preview */}
                            {showTextOverlay && (
                                <div className="absolute inset-0 p-8 flex flex-col justify-center pointer-events-none bg-black/40 z-10">
                                    <div className="text-center space-y-4">
                                        <h2 className="text-3xl font-black text-white uppercase tracking-tight drop-shadow-lg leading-tight">{activeSlide.title}</h2>
                                        <p className="text-base font-medium text-white/90 drop-shadow-md max-w-md mx-auto leading-relaxed">{activeSlide.body}</p>
                                    </div>
                                </div>
                            )}

                            {/* Hover Actions - Visible only on image */}
                            {activeSlide.imageUrl && (
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                                    <button 
                                        onClick={() => onRegenerateSlide(activeSlide)}
                                        className="p-2 bg-black/60 hover:bg-indigo-600 text-white rounded-lg backdrop-blur-md transition-colors shadow-lg"
                                        title="Regenerate Visual"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        {/* Slide Metadata Footer */}
                        <div className="h-10 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between px-4 shrink-0">
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${activeSlide.type === 'title' ? 'bg-indigo-500' : activeSlide.type === 'cta' ? 'bg-emerald-500' : 'bg-zinc-500'}`}></span>
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{activeSlide.type} Slide</span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-600">ID: {activeSlide.id.split('-').pop()}</span>
                        </div>
                    </div>
                ) : null}
            </div>

            {/* FILMSTRIP NAV */}
            {slides.length > 0 && (
                <div className="h-40 border-t border-zinc-800 bg-zinc-950 p-4 flex gap-4 overflow-x-auto custom-scrollbar shrink-0 z-20">
                    {slides.map((slide, index) => (
                        <div 
                            key={slide.id}
                            onClick={() => setActiveSlideId(slide.id)}
                            className={`relative h-full rounded-lg overflow-hidden cursor-pointer transition-all flex-shrink-0 border-2 group ${
                                activeSlideId === slide.id 
                                ? 'border-indigo-500 ring-2 ring-indigo-500/20 scale-105 shadow-xl' 
                                : 'border-zinc-800 opacity-60 hover:opacity-100 hover:border-zinc-600'
                            }`}
                            style={getAspectStyle(aspectRatio)}
                        >
                            {slide.imageUrl ? (
                                <img src={slide.imageUrl} className="w-full h-full object-cover" alt="" />
                            ) : (
                                <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-2 text-center">
                                    <div className="text-[9px] font-bold text-zinc-600 uppercase mb-1">{slide.type}</div>
                                    <div className="text-[8px] text-zinc-700 leading-tight line-clamp-3">{slide.title}</div>
                                </div>
                            )}
                            
                            <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-[8px] font-mono text-white py-1 text-center">
                                {index + 1} / {slides.length}
                            </div>
                            
                            {slide.isGenerating && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>
                    ))}
                    
                    {/* Add Slide Placeholder */}
                    <div 
                        className="h-full rounded-lg border-2 border-dashed border-zinc-800 flex items-center justify-center text-zinc-600 cursor-not-allowed opacity-50 aspect-[4/5]"
                        style={getAspectStyle(aspectRatio)}
                    >
                        <span className="text-xl">+</span>
                    </div>
                </div>
            )}
        </div>
    );
};
