
import React, { useState, useRef, useEffect } from 'react';
import { SectionHeader, RangeControl } from './StudioShared';
import { Button } from './Button';
import { CarouselSlide, GenerationConfig, StagePreset, TonePreset, PosePreset, ExpressionPreset, StudioTask, CarouselStyle, ContentLength, CarouselGenerationMode } from '../types';
import { StudioPromptPanel } from './StudioPromptPanel';

interface StudioCarouselSidebarProps {
    topic: string;
    setTopic: (t: string) => void;
    slideCount: number;
    setSlideCount: (n: number) => void;
    
    // New Props for Style/Length
    carouselStyle: CarouselStyle;
    setCarouselStyle: (s: CarouselStyle) => void;
    contentLength: ContentLength;
    setContentLength: (l: ContentLength) => void;
    carouselGenerationMode: CarouselGenerationMode;
    setCarouselGenerationMode: (m: CarouselGenerationMode) => void;

    isGeneratingPlan: boolean;
    onGeneratePlan: () => void;
    slides: CarouselSlide[];
    isRendering: boolean;
    onRenderSlides: () => void;
    onUpdateSlide?: (id: string, updates: Partial<CarouselSlide>) => void;

    // --- Studio Controls Props (Subset for Carousel) ---
    editPrompt: string;
    setEditPrompt: (v: string) => void;
    prompt: string;
    setPrompt: (v: any) => void;
    selectedTone: TonePreset | null;
    setSelectedTone: (v: TonePreset | null) => void;
    selectedStage: StagePreset | null;
    setSelectedStage: (v: StagePreset | null) => void;
    smartSuggestions: string[];
    selectedProps: string[];
    toggleProp: (v: string) => void;
    customProp: string;
    setCustomProp: (v: string) => void;
    addCustomProp: () => void;
    filteredElements: Record<string, string[]>;
    config: GenerationConfig;
    setConfig: (updater: (prev: GenerationConfig) => GenerationConfig) => void;
}

const CAROUSEL_STYLES = [
    { id: 'standard', label: 'Standard', desc: 'Distinct standalone visuals for each slide.' },
    { id: 'seamless', label: 'Seamless', desc: 'Continuous panoramic background flow across slides.' },
    { id: 'editorial', label: 'Editorial', desc: 'Minimalist layout with heavy negative space.' }
];

export const StudioCarouselSidebar: React.FC<StudioCarouselSidebarProps> = (props) => {
    const [isStyleDropdownOpen, setIsStyleDropdownOpen] = useState(false);
    const styleDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (styleDropdownRef.current && !styleDropdownRef.current.contains(e.target as Node)) {
                setIsStyleDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selectedStyleObj = CAROUSEL_STYLES.find(s => s.id === props.carouselStyle) || CAROUSEL_STYLES[0];

    // Cost Calc
    const costPerSlide = props.config.model === 'gemini-3-pro-image-preview' ? 4 : 1;
    const totalRenderCost = props.slides.length * costPerSlide;
    const isPro = costPerSlide > 1;

    return (
        <div className="w-[340px] bg-cockpit-bg border-l border-cockpit-border flex flex-col z-20 shrink-0 shadow-xl">
            <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-8">
                
                {/* 1. NARRATIVE CONFIG */}
                <div>
                    <SectionHeader title="Narrative Architecture" />
                    <div className="space-y-4">
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Content Context / Brief</label>
                            <textarea 
                                value={props.topic}
                                onChange={(e) => props.setTopic(e.target.value)}
                                placeholder="Paste your blog post, describe the topic, or list specific hooks..." 
                                className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-zinc-700"
                            />
                        </div>
                        
                        <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4">
                            <RangeControl 
                                label="Slide Count" 
                                value={props.slideCount} 
                                min={3} max={10} 
                                onChange={props.setSlideCount} 
                                unit=" Slides"
                            />
                        </div>
                    </div>
                </div>

                {/* 2. CAROUSEL TOOLS */}
                <div className="animate-in slide-in-from-right-2">
                    <SectionHeader title="Carousel Tools" />
                    <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-4">
                        
                        {/* Carousel Style Dropdown */}
                        <div className="relative" ref={styleDropdownRef}>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Carousel Style</label>
                            <button
                                onClick={() => setIsStyleDropdownOpen(!isStyleDropdownOpen)}
                                className="w-full flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-all text-left group"
                            >
                                <div>
                                    <div className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider">{selectedStyleObj.label}</div>
                                    <div className="text-[9px] text-zinc-500">{selectedStyleObj.desc}</div>
                                </div>
                                <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isStyleDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </button>

                            {isStyleDropdownOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden">
                                    {CAROUSEL_STYLES.map((style) => (
                                        <button
                                            key={style.id}
                                            onClick={() => { props.setCarouselStyle(style.id as CarouselStyle); setIsStyleDropdownOpen(false); }}
                                            className={`w-full text-left p-3 border-b border-zinc-800 last:border-0 hover:bg-zinc-900 transition-colors ${props.carouselStyle === style.id ? 'bg-zinc-900' : ''}`}
                                        >
                                            <div className={`text-[10px] font-bold uppercase tracking-wider ${props.carouselStyle === style.id ? 'text-white' : 'text-zinc-400'}`}>{style.label}</div>
                                            <div className="text-[9px] text-zinc-600 leading-tight">{style.desc}</div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Content Length */}
                        <div>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Content Density</label>
                            <div className="flex bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg">
                                <button 
                                    onClick={() => props.setContentLength('short')}
                                    className={`flex-1 py-1.5 text-[8px] font-bold uppercase rounded-md transition-all ${props.contentLength === 'short' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Short
                                </button>
                                <button 
                                    onClick={() => props.setContentLength('medium')}
                                    className={`flex-1 py-1.5 text-[8px] font-bold uppercase rounded-md transition-all ${props.contentLength === 'medium' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Medium
                                </button>
                                <button 
                                    onClick={() => props.setContentLength('long')}
                                    className={`flex-1 py-1.5 text-[8px] font-bold uppercase rounded-md transition-all ${props.contentLength === 'long' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Long
                                </button>
                            </div>
                        </div>

                        {/* Generation Mode Selector (Visual Only vs Visual + Text) */}
                        <div>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Generation Mode</label>
                            <div className="flex bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg">
                                <button 
                                    onClick={() => props.setCarouselGenerationMode('visual-only')}
                                    className={`flex-1 py-1.5 text-[8px] font-bold uppercase rounded-md transition-all ${props.carouselGenerationMode === 'visual-only' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Visual Only
                                </button>
                                <button 
                                    onClick={() => props.setCarouselGenerationMode('visual-text')}
                                    className={`flex-1 py-1.5 text-[8px] font-bold uppercase rounded-md transition-all ${props.carouselGenerationMode === 'visual-text' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Visual + Text
                                </button>
                            </div>
                        </div>

                    </div>
                </div>

                {/* 3. SLIDE PREVIEW LIST (Editable) */}
                {props.slides.length > 0 && (
                    <div className="animate-in slide-in-from-right-4">
                        <SectionHeader title="Sequence Blueprint" />
                        <div className="space-y-3 mb-8">
                            {props.slides.map((slide, idx) => (
                                <div key={slide.id} className="p-3 bg-zinc-900/40 border border-zinc-800 rounded-lg flex gap-3 group hover:border-zinc-700 transition-colors">
                                    <div className="text-[9px] font-mono text-zinc-600 pt-1.5">{idx + 1}</div>
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-[9px] font-bold uppercase tracking-wider ${slide.type === 'title' ? 'text-indigo-400' : 'text-zinc-300'}`}>{slide.type}</span>
                                            {slide.imageUrl && <span className="text-[8px] text-emerald-500">Rendered</span>}
                                        </div>
                                        
                                        <input 
                                            type="text"
                                            value={slide.title}
                                            onChange={(e) => props.onUpdateSlide?.(slide.id, { title: e.target.value })}
                                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded px-2 py-1.5 text-[10px] text-zinc-200 focus:border-indigo-500 outline-none transition-colors placeholder:text-zinc-700 font-bold"
                                            placeholder="Slide Title"
                                        />
                                        
                                        <textarea
                                            value={slide.body}
                                            onChange={(e) => props.onUpdateSlide?.(slide.id, { body: e.target.value })}
                                            rows={2}
                                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded px-2 py-1.5 text-[10px] text-zinc-400 focus:border-indigo-500 outline-none resize-none transition-colors placeholder:text-zinc-700"
                                            placeholder="Body text..."
                                        />

                                        <div className="pt-2 border-t border-zinc-800/50">
                                            <label className="block text-[8px] font-bold text-zinc-600 uppercase tracking-widest mb-1">Visual Concept</label>
                                            <textarea
                                                value={slide.visualPrompt}
                                                onChange={(e) => props.onUpdateSlide?.(slide.id, { visualPrompt: e.target.value })}
                                                rows={2}
                                                className="w-full bg-zinc-950/30 border border-zinc-800 rounded px-2 py-1.5 text-[9px] text-zinc-500 focus:border-indigo-500/50 outline-none resize-none transition-colors placeholder:text-zinc-700 italic"
                                                placeholder="Visual description..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* --- STUDIO CONTROLS IN CAROUSEL MODE --- */}
                        <div className="border-t border-zinc-800 pt-8 space-y-8">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Visual Customization</h3>
                            
                            {/* GLOBAL PROMPT OVERRIDE */}
                            <div>
                                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Global Creative Instruction</label>
                                <textarea 
                                    value={props.prompt}
                                    onChange={(e) => props.setPrompt(e.target.value)}
                                    placeholder="e.g. Apply a consistent neon-noir lighting style to all slides. Make the background textures feel like brushed metal..." 
                                    className="w-full h-32 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-sm text-gray-200 outline-none focus:border-indigo-500 transition-all resize-none font-sans"
                                />
                            </div>

                            <StudioPromptPanel 
                                activeTab='generate' // Force enabled for suggestions/props
                                prompt={props.prompt} // BIND TO GLOBAL PROMPT
                                setPrompt={props.setPrompt} // BIND TO GLOBAL PROMPT SETTER
                                editPrompt={props.editPrompt} setEditPrompt={props.setEditPrompt} 
                                selectedStage={props.selectedStage} setSelectedStage={props.setSelectedStage} 
                                smartSuggestions={props.smartSuggestions} 
                                selectedProps={props.selectedProps} toggleProp={props.toggleProp} 
                                customProp={props.customProp} setCustomProp={props.setCustomProp} addCustomProp={props.addCustomProp} 
                                filteredElements={props.filteredElements} 
                                config={props.config} setConfig={props.setConfig} 
                            />
                        </div>
                    </div>
                )}

            </div>

            <div className="p-5 border-t border-cockpit-border bg-cockpit-bg z-10 space-y-3">
                {props.slides.length === 0 ? (
                    <Button 
                        onClick={props.onGeneratePlan} 
                        isLoading={props.isGeneratingPlan} 
                        disabled={!props.topic}
                        className="w-full py-4 text-xs font-bold uppercase tracking-widest shadow-lg bg-indigo-600 hover:bg-indigo-500"
                    >
                        Generate Blueprint
                    </Button>
                ) : (
                    <>
                        <div className="flex items-center justify-between px-2">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Total Render Cost</span>
                            
                            {/* CHIP DESIGN FOR COST */}
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${isPro ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                <span className="text-[10px] font-bold uppercase tracking-wide">{totalRenderCost} Energy ({costPerSlide}/slide)</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Button 
                                onClick={props.onGeneratePlan} 
                                isLoading={props.isGeneratingPlan} 
                                variant="secondary"
                                className="text-[9px] uppercase font-bold tracking-wider"
                            >
                                Regen Plan
                            </Button>
                            <Button 
                                onClick={props.onRenderSlides} 
                                isLoading={props.isRendering} 
                                className="text-[9px] uppercase font-bold tracking-wider bg-emerald-600 hover:bg-emerald-500 border-emerald-500/30"
                            >
                                Render All ({props.slides.length})
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
