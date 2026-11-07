
import React, { useRef, useState, useEffect } from 'react';
import { StylePreset, OutputFormat, AppMode } from '../types';
import { STYLE_PRESETS, OUTPUT_FORMATS, INFOGRAPHIC_LAYOUTS, INFOGRAPHIC_ELEMENTS, MANNEQUIN_STYLES, MANNEQUIN_BUILDS, MANNEQUIN_FRAMING, CREATOR_PLATFORMS, CREATOR_EMOTIONS, IDENTITY_STYLES, AD_OBJECTIVES } from '../constants';
import { SectionHeader } from './StudioShared';
import { generateStyleVariations, generateFormatVariations } from '../services/geminiService';
import { useToast } from './ToastSystem';

interface StudioStylePanelProps {
    selectedOutputFormat: OutputFormat | null;
    setSelectedOutputFormat: (f: OutputFormat | null) => void;
    selectedStyle: StylePreset | null;
    setSelectedStyle: (s: StylePreset | null) => void;
    styleReferenceImage: string | null;
    setStyleReferenceImage: (img: string | null) => void;
    sketchReferenceImage: string | null;
    setSketchReferenceImage: (img: string | null) => void;
    onStyleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSketchUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    mode: AppMode;
    useStyle: boolean;
    
    // Infographic Props
    infographicConfig: { layout: string; elements: string[]; contentStrategy?: string };
    setInfographicConfig: (v: any) => void;
    
    // Mannequin Props
    mannequinConfig: { style: string; build: string; framing: string };
    setMannequinConfig: (v: any) => void;

    // Creator Mode Props
    creatorConfig: { platform: string; emotion: string; textSpace: boolean };
    setCreatorConfig: (v: any) => void;

    // Identity Lab Props
    identityConfig: { style: string; complexity: string; background: string };
    setIdentityConfig: (v: any) => void;

    // Ad Creative Props
    adConfig: { objective: string };
    setAdConfig: (v: any) => void;

    useFormatTools: boolean;
    setUseFormatTools: (v: boolean) => void;

    onOpenPicker: (target: 'style' | 'sketch') => void;
    
    // DNA Lock State
    dnaLocked: boolean;
    setDnaLocked: (v: boolean) => void;
}

export const StudioStylePanel: React.FC<StudioStylePanelProps> = ({
    selectedOutputFormat, setSelectedOutputFormat,
    selectedStyle, setSelectedStyle,
    styleReferenceImage, setStyleReferenceImage,
    sketchReferenceImage, setSketchReferenceImage,
    onStyleUpload, onSketchUpload,
    mode, useStyle,
    infographicConfig, setInfographicConfig,
    mannequinConfig, setMannequinConfig,
    creatorConfig, setCreatorConfig,
    identityConfig, setIdentityConfig,
    adConfig, setAdConfig,
    useFormatTools, setUseFormatTools,
    onOpenPicker,
    dnaLocked, setDnaLocked
}) => {
    const [isOutputDropdownOpen, setIsOutputDropdownOpen] = useState(false);
    const [isStyleDropdownOpen, setIsStyleDropdownOpen] = useState(false);
    const { addToast } = useToast();
    
    // Custom Alchemist State
    const [customStyleInput, setCustomStyleInput] = useState('');
    const [customFormatInput, setCustomFormatInput] = useState('');
    const [isAnalyzingStyle, setIsAnalyzingStyle] = useState(false);
    const [isAnalyzingFormat, setIsAnalyzingFormat] = useState(false);
    const [generatedStyles, setGeneratedStyles] = useState<StylePreset[]>([]);
    const [generatedFormats, setGeneratedFormats] = useState<OutputFormat[]>([]);
    const [isAlchemistCollapsed, setIsAlchemistCollapsed] = useState(false);
    const [isStyleAlchemistCollapsed, setIsStyleAlchemistCollapsed] = useState(false);
    
    // Custom Element Input
    const [customElementInput, setCustomElementInput] = useState('');
    
    const outputRef = useRef<HTMLDivElement>(null);
    const styleRef = useRef<HTMLDivElement>(null);
    const styleInputRef = useRef<HTMLInputElement>(null);
    const sketchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (outputRef.current && !outputRef.current.contains(e.target as Node)) setIsOutputDropdownOpen(false);
            if (styleRef.current && !styleRef.current.contains(e.target as Node)) setIsStyleDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Toggle helper for infographic elements
    const toggleInfographicElement = (id: string) => {
        setInfographicConfig((prev: any) => {
            const exists = prev.elements.includes(id);
            return {
                ...prev,
                elements: exists 
                    ? prev.elements.filter((e: string) => e !== id) 
                    : [...prev.elements, id]
            };
        });
    };

    const addCustomInfographicElement = () => {
        if (!customElementInput.trim()) return;
        setInfographicConfig((prev: any) => ({
            ...prev,
            elements: [...prev.elements, customElementInput.trim()]
        }));
        setCustomElementInput('');
    };

    const handleAnalyzeFormat = async () => {
        if (!customFormatInput.trim()) return;
        setIsAnalyzingFormat(true);
        setIsAlchemistCollapsed(false);
        try {
            const variations = await generateFormatVariations(customFormatInput);
            setGeneratedFormats(variations);
        } catch (error) {
            console.error("Format generation failed", error);
            addToast("Failed to analyze format.", 'error');
        } finally {
            setIsAnalyzingFormat(false);
        }
    };

    const handleAnalyzeStyle = async () => {
        if (!customStyleInput.trim()) return;
        setIsAnalyzingStyle(true);
        setIsStyleAlchemistCollapsed(false);
        try {
            const variations = await generateStyleVariations(customStyleInput);
            setGeneratedStyles(variations);
        } catch (error) {
            console.error("Style generation failed", error);
            addToast("Failed to analyze style.", 'error');
        } finally {
            setIsAnalyzingStyle(false);
        }
    };

    const isInfographic = selectedOutputFormat?.id === 'infographic';
    const isMannequin = selectedOutputFormat?.id === 'mannequin';
    const isCreator = selectedOutputFormat?.id === 'creator-mode';
    const isIdentity = selectedOutputFormat?.id === 'identity-lab';
    const isAdCreative = selectedOutputFormat?.id === 'ad-creative';

    // Helper to render icon, handling potential Material Icon strings
    const renderIcon = (icon: string) => {
        if (icon && icon.length > 4 && /^[a-z0-9_]+$/i.test(icon)) {
            return <span className="material-symbols-outlined text-lg">{icon}</span>;
        }
        return <span className="text-lg">{icon}</span>;
    };

    // Active Checks
    const isAlchemistFormatActive = selectedOutputFormat && generatedFormats.some(f => f.id === selectedOutputFormat.id);
    const isAlchemistStyleActive = selectedStyle && generatedStyles.some(s => s.id === selectedStyle.id);

    return (
        <>
            {/* PART 1: OUTPUT FORMAT */}
            <div className="relative" ref={outputRef}>
                <SectionHeader title="Asset Format / Type" />
                <button
                    onClick={() => setIsOutputDropdownOpen(!isOutputDropdownOpen)}
                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group"
                >
                    <div className="flex items-center gap-3">
                        {selectedOutputFormat ? (
                            <>
                                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                                    {renderIcon(selectedOutputFormat.icon)}
                                </div>
                                <div className="text-left overflow-hidden">
                                    <div className="text-xs font-bold text-gray-200 truncate">{selectedOutputFormat.label}</div>
                                    <div className="text-[9px] text-zinc-500 truncate max-w-[150px]">{selectedOutputFormat.description}</div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 text-sm">✦</div>
                                <div className="text-left">
                                    <div className="text-xs font-bold text-gray-200">Standard Shot</div>
                                    <div className="text-[9px] text-zinc-500">No specific layout applied</div>
                                </div>
                            </>
                        )}
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isOutputDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isOutputDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => { setSelectedOutputFormat(null); setIsOutputDropdownOpen(false); }}
                                className={`col-span-2 flex items-center gap-3 p-2.5 rounded-lg border transition-all text-left ${selectedOutputFormat === null
                                        ? 'bg-zinc-800/80 border-zinc-600 shadow-sm'
                                        : 'bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-900 hover:border-zinc-700'
                                    }`}
                            >
                                <div className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center text-zinc-400 text-xs">✦</div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-gray-200">Standard Shot</span>
                                    <span className="text-[9px] text-zinc-500">Focus on the image itself</span>
                                </div>
                            </button>

                            {OUTPUT_FORMATS.map((format) => (
                                <button
                                    key={format.id}
                                    onClick={() => { setSelectedOutputFormat(format); setIsOutputDropdownOpen(false); }}
                                    className={`relative p-3 rounded-xl border flex items-center gap-3 transition-all group text-left ${selectedOutputFormat?.id === format.id
                                            ? 'bg-zinc-800 border-cockpit-accent shadow-[0_0_15px_rgba(124,58,237,0.15)] ring-1 ring-cockpit-accent/50'
                                            : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                                        }`}
                                >
                                    <div className="shrink-0">{renderIcon(format.icon)}</div>
                                    <div className="flex flex-col overflow-hidden">
                                        <div className={`text-[10px] font-bold ${selectedOutputFormat?.id === format.id ? 'text-white' : 'text-zinc-300'}`}>{format.label}</div>
                                        <div className="text-[8px] text-zinc-500 leading-tight">{format.description}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* FORMAT ALCHEMIST (Custom) */}
                <div className="mt-3 p-3 bg-gradient-to-br from-zinc-900/50 to-zinc-900/20 border border-zinc-800 rounded-xl transition-all duration-300">
                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <span className="text-lg">⚗️</span> Format Alchemist
                    </div>
                    
                    <div className="flex gap-2 mb-3">
                        <input 
                            type="text" 
                            value={customFormatInput}
                            onChange={(e) => setCustomFormatInput(e.target.value)}
                            placeholder="Describe Layout (e.g. 'Studio snoot')"
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 transition-colors"
                            onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeFormat()}
                        />
                        <button 
                            onClick={handleAnalyzeFormat}
                            disabled={isAnalyzingFormat || !customFormatInput.trim()}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-zinc-700"
                        >
                            {isAnalyzingFormat ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>}
                        </button>
                    </div>
                    
                    {generatedFormats.length > 0 && (
                        <div className="animate-in fade-in slide-in-from-top-2 border-t border-zinc-800/50 pt-3">
                            {isAlchemistCollapsed && isAlchemistFormatActive ? (
                                <div className="flex items-center justify-between p-2.5 bg-indigo-900/10 border border-indigo-500/30 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded bg-indigo-900/20 flex items-center justify-center text-indigo-300">{renderIcon(selectedOutputFormat.icon)}</div>
                                        <div>
                                            <div className="text-[10px] font-bold text-white uppercase tracking-wide flex items-center gap-2">Active Alchemy Selection<span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse"></span></div>
                                            <div className="text-[9px] text-zinc-500">{selectedOutputFormat.label}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsAlchemistCollapsed(false)} className="text-[9px] font-bold text-indigo-400 hover:text-white px-2 py-1 bg-indigo-900/30 rounded transition-all uppercase tracking-tighter">Change</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-2">
                                    {generatedFormats.map((fmt, idx) => (
                                        <button
                                            key={fmt.id}
                                            onClick={() => { setSelectedOutputFormat(fmt); setIsAlchemistCollapsed(true); }}
                                            className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all hover:scale-[1.02] ${selectedOutputFormat?.id === fmt.id ? 'bg-zinc-800 border-cockpit-accent shadow-md ring-1 ring-cockpit-accent/30' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'}`}
                                        >
                                            <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-400">{renderIcon(fmt.icon)}</div>
                                            <div className="flex-1 overflow-hidden">
                                                <div className="flex items-center gap-2 mb-0.5"><span className="text-[10px] font-bold text-white truncate">{fmt.label}</span>{idx === 0 && <span className="text-[8px] bg-indigo-900/50 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30 uppercase tracking-wide">Direct</span>}</div>
                                                <div className="text-[8px] text-zinc-500 truncate">{fmt.description}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* PART 2: FORMAT TOOLS WIDGET */}
            {selectedOutputFormat && (
                <div className={`mt-4 bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden transition-all duration-300 ${useFormatTools ? 'shadow-[0_0_20px_rgba(124,58,237,0.1)] border-zinc-700' : 'opacity-60 grayscale'}`}>
                    {/* Dark Header */}
                    <div className="p-3 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                        <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">
                            Format Tools: <span className="text-white">{selectedOutputFormat.label}</span>
                        </span>
                        <div 
                            className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${useFormatTools ? 'bg-purple-600' : 'bg-zinc-700'}`} 
                            onClick={() => setUseFormatTools(!useFormatTools)}
                        >
                            <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ${useFormatTools ? 'translate-x-4' : 'translate-x-0'}`} />
                        </div>
                    </div>

                    <div className={`p-4 transition-all duration-300 ${!useFormatTools ? 'pointer-events-none' : ''}`}>
                        {isInfographic ? (
                            <div className="space-y-6">
                                {/* Content Strategy */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Content Strategy</div>
                                    <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
                                        <button onClick={() => setInfographicConfig({ ...infographicConfig, contentStrategy: 'layout' })} className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${infographicConfig.contentStrategy === 'layout' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}>Layout Only</button>
                                        <button onClick={() => setInfographicConfig({ ...infographicConfig, contentStrategy: 'text' })} className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${infographicConfig.contentStrategy === 'text' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}>AI Text Gen</button>
                                    </div>
                                </div>

                                {/* Layout Architecture */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Layout Architecture</div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {INFOGRAPHIC_LAYOUTS.map(layout => (
                                            <button key={layout.id} onClick={() => setInfographicConfig({ ...infographicConfig, layout: infographicConfig.layout === layout.id ? '' : layout.id })} className={`p-3 rounded-xl border text-left transition-all group flex items-center gap-3 ${infographicConfig.layout === layout.id ? 'bg-zinc-800 border-zinc-600 text-white shadow-inner' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
                                                <span className="text-xl group-hover:scale-110 transition-transform">{layout.icon}</span>
                                                <span className="text-[9px] font-bold">{layout.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Visual Data Components */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Visual Data Components</div>
                                    <div className="flex gap-2 mb-3">
                                        <input type="text" value={customElementInput} onChange={(e) => setCustomElementInput(e.target.value)} placeholder="Add custom component..." className="flex-1 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-300 focus:border-purple-600 outline-none placeholder:text-zinc-700 transition-colors" onKeyDown={(e) => e.key === 'Enter' && addCustomInfographicElement()} />
                                        <button onClick={addCustomInfographicElement} disabled={!customElementInput.trim()} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white px-3 rounded-lg border border-zinc-700 transition-colors disabled:opacity-50"><span className="text-lg">+</span></button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {INFOGRAPHIC_ELEMENTS.map(el => (
                                            <button key={el.id} onClick={() => toggleInfographicElement(el.id)} className={`px-3 py-1.5 rounded-full border text-[9px] font-bold transition-all ${infographicConfig.elements.includes(el.id) ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>{el.label}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : isMannequin ? (
                            <div className="space-y-6">
                                {/* Mannequin Style Grid */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Display Style</div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {MANNEQUIN_STYLES.map(style => (
                                            <button key={style.id} onClick={() => setMannequinConfig({...mannequinConfig, style: style.id})} className={`p-3 rounded-xl border text-left transition-all group flex items-center gap-3 ${mannequinConfig.style === style.id ? 'bg-zinc-800 border-zinc-600 text-white shadow-inner' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
                                                <span className="text-xl">{style.icon}</span>
                                                <span className="text-[9px] font-bold">{style.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Build / Anatomy */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Physique Build</div>
                                    <div className="flex flex-wrap gap-2">
                                        {MANNEQUIN_BUILDS.map(build => (
                                            <button key={build.id} onClick={() => setMannequinConfig({...mannequinConfig, build: build.id})} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase transition-all border ${mannequinConfig.build === build.id ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}>{build.label}</button>
                                        ))}
                                    </div>
                                </div>

                                {/* Framing */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Framing Crop</div>
                                    <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
                                        {MANNEQUIN_FRAMING.map(frame => (
                                            <button key={frame.id} onClick={() => setMannequinConfig({...mannequinConfig, framing: frame.id})} className={`flex-1 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${mannequinConfig.framing === frame.id ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>{frame.label}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : isCreator ? (
                            <div className="space-y-6">
                                {/* Creator Platform */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Platform Optimize</div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {CREATOR_PLATFORMS.map(platform => (
                                            <button key={platform.id} onClick={() => setCreatorConfig({...creatorConfig, platform: platform.id})} className={`p-2.5 rounded-lg border text-left transition-all ${creatorConfig.platform === platform.id ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
                                                <span className="text-[10px] font-bold uppercase">{platform.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Emotions */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Key Emotion</div>
                                    <div className="flex flex-wrap gap-2">
                                        {CREATOR_EMOTIONS.map(emo => (
                                            <button key={emo.id} onClick={() => setCreatorConfig({...creatorConfig, emotion: emo.id})} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase transition-all border ${creatorConfig.emotion === emo.id ? 'bg-indigo-900/50 border-indigo-500 text-white' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}>{emo.label}</button>
                                        ))}
                                    </div>
                                </div>
                                {/* Negative Space */}
                                <div className="flex items-center justify-between p-3 bg-black border border-zinc-800 rounded-lg">
                                    <span className="text-[9px] font-bold text-zinc-400 uppercase">Text Negative Space</span>
                                    <button onClick={() => setCreatorConfig({...creatorConfig, textSpace: !creatorConfig.textSpace})} className={`w-8 h-4 rounded-full relative transition-all ${creatorConfig.textSpace ? 'bg-indigo-600' : 'bg-zinc-700'}`}>
                                        <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-all ${creatorConfig.textSpace ? 'left-5' : 'left-0.5'}`}></div>
                                    </button>
                                </div>
                            </div>
                        ) : isIdentity ? (
                            <div className="space-y-6">
                                {/* Style Matrix */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Vector Style</div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {IDENTITY_STYLES.map(style => (
                                            <button key={style.id} onClick={() => setIdentityConfig({...identityConfig, style: style.id})} className={`p-2.5 rounded-lg border text-left transition-all ${identityConfig.style === style.id ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
                                                <span className="text-[10px] font-bold uppercase">{style.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Complexity */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Detail Level</div>
                                    <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
                                        {['Simple', 'Medium', 'Detailed'].map(lvl => (
                                            <button key={lvl} onClick={() => setIdentityConfig({...identityConfig, complexity: lvl.toLowerCase()})} className={`flex-1 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${identityConfig.complexity === lvl.toLowerCase() ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>{lvl}</button>
                                        ))}
                                    </div>
                                </div>
                                {/* Background */}
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Background</div>
                                    <div className="flex gap-2">
                                        <button onClick={() => setIdentityConfig({...identityConfig, background: 'transparent'})} className={`flex-1 py-2 rounded-lg border text-[9px] font-bold uppercase ${identityConfig.background === 'transparent' ? 'bg-zinc-800 border-white/20 text-white' : 'bg-black border-zinc-800 text-zinc-500'}`}>Solid/Trans</button>
                                        <button onClick={() => setIdentityConfig({...identityConfig, background: 'context'})} className={`flex-1 py-2 rounded-lg border text-[9px] font-bold uppercase ${identityConfig.background === 'context' ? 'bg-zinc-800 border-white/20 text-white' : 'bg-black border-zinc-800 text-zinc-500'}`}>In Context</button>
                                    </div>
                                </div>
                            </div>
                        ) : isAdCreative ? (
                            <div className="space-y-6">
                                <div>
                                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Campaign Objective</div>
                                    <div className="grid grid-cols-1 gap-2">
                                        {AD_OBJECTIVES.map(obj => (
                                            <button key={obj.id} onClick={() => setAdConfig({...adConfig, objective: obj.id})} className={`p-3 rounded-xl border text-left transition-all group flex items-center gap-3 ${adConfig.objective === obj.id ? 'bg-zinc-800 border-zinc-600 text-white shadow-inner' : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
                                                <span className="text-xl">{obj.icon}</span>
                                                <div className="flex-1">
                                                    <div className="text-[10px] font-bold uppercase">{obj.label}</div>
                                                    <div className="text-[8px] opacity-70 leading-tight mt-0.5">{obj.prompt.substring(0, 50)}...</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6">
                                <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-zinc-700 flex items-center justify-center mx-auto mb-3 text-zinc-400">{selectedOutputFormat ? renderIcon(selectedOutputFormat.icon) : <span className="text-2xl opacity-50 filter grayscale">✦</span>}</div>
                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">No Specific Tools</p>
                                <p className="text-[9px] text-zinc-500 max-w-[200px] mx-auto">Advanced format controls are not available for {selectedOutputFormat.label} yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* PART 3: AESTHETIC ENGINE */}
            <div className={`${(!useStyle && mode === 'sandbox') ? 'opacity-40 pointer-events-none grayscale' : ''} transition-all duration-300 mt-6`} ref={styleRef}>
                
                <SectionHeader 
                    title="Aesthetic Engine" 
                    action={
                        <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold uppercase tracking-wider ${dnaLocked ? 'text-indigo-400' : 'text-zinc-500'}`}>
                                {dnaLocked ? 'DNA Locked' : 'Manual'}
                            </span>
                            <button 
                                onClick={() => setDnaLocked(!dnaLocked)}
                                className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-200 ${dnaLocked ? 'bg-indigo-600' : 'bg-zinc-800'}`}
                            >
                                <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ${dnaLocked ? 'translate-x-4' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    }
                />
                
                {/* WRAPPER FOR BLUR EFFECT */}
                <div className={`transition-all duration-300 ${dnaLocked ? 'opacity-50 blur-[1.5px] grayscale pointer-events-none select-none' : ''}`}>
                    <div className="relative mb-3">
                        <button
                            onClick={() => setIsStyleDropdownOpen(!isStyleDropdownOpen)}
                            className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                {selectedStyle ? (
                                    <>
                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg shrink-0" style={{ backgroundColor: `${selectedStyle.previewColor}20` }}>
                                            {renderIcon(selectedStyle.icon)}
                                        </div>
                                        <div className="text-left overflow-hidden">
                                            <div className="text-xs font-bold text-gray-200 truncate">{selectedStyle.name}</div>
                                            <div className="text-[9px] text-zinc-500 truncate max-w-[150px]">{selectedStyle.description}</div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 text-sm">Ø</div>
                                        <div className="text-left">
                                            <div className="text-xs font-bold text-gray-200">Neutral Studio</div>
                                            <div className="text-[9px] text-zinc-500">No modifiers applied</div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isStyleDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>

                        {isStyleDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => { setSelectedStyle(null); setIsStyleDropdownOpen(false); }}
                                        className={`col-span-2 flex items-center gap-3 p-2.5 rounded-lg border transition-all text-left ${selectedStyle === null ? 'bg-zinc-800/80 border-zinc-600 shadow-sm' : 'bg-zinc-900/30 border-zinc-800/50 hover:bg-zinc-900 hover:border-zinc-700'}`}
                                    >
                                        <div className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center text-zinc-400 text-xs">Ø</div>
                                        <span className="text-xs font-bold text-gray-200">Neutral Studio</span>
                                    </button>
                                    {STYLE_PRESETS.map((style) => (
                                        <button
                                            key={style.id}
                                            onClick={() => { setSelectedStyle(style); setIsStyleDropdownOpen(false); }}
                                            className={`relative p-2 rounded-lg border flex flex-col items-start gap-2 transition-all group ${selectedStyle?.id === style.id ? 'bg-zinc-800 border-cockpit-accent/50 shadow-[0_0_0_1px_rgba(124,58,237,0.3)]' : 'bg-zinc-900/30 border-zinc-800/50 hover:border-zinc-700 hover:bg-zinc-900'}`}
                                        >
                                            <div className="w-full aspect-video rounded-md mb-1 flex items-center justify-center text-xl relative overflow-hidden" style={{ backgroundColor: `${style.previewColor}10`, color: style.previewColor }}>
                                                <div className="absolute inset-0 opacity-20" style={{ background: `radial-gradient(circle at center, ${style.previewColor}, transparent 70%)` }}></div>
                                                <span className="relative z-10">{renderIcon(style.icon)}</span>
                                            </div>
                                            <div className="w-full">
                                                <div className="text-[10px] font-bold text-gray-200 truncate">{style.name}</div>
                                                <div className="text-[8px] text-zinc-500 truncate">{style.description}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* STYLE ALCHEMIST (Custom Style Logic) */}
                    <div className="p-3 bg-gradient-to-br from-zinc-900/50 to-zinc-900/20 border border-zinc-800 rounded-xl transition-all duration-300">
                        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                            <span className="text-lg">🎨</span> Style Alchemist
                        </div>
                        
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={customStyleInput}
                                onChange={(e) => setCustomStyleInput(e.target.value)}
                                placeholder="Describe Style (e.g. 'Neo-Noir Pastel')"
                                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 transition-colors"
                                onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeStyle()}
                            />
                            <button 
                                onClick={handleAnalyzeStyle}
                                disabled={isAnalyzingStyle || !customStyleInput.trim()}
                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-2 rounded-lg transition-colors border border-zinc-700 disabled:opacity-50"
                            >
                                {isAnalyzingStyle ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>}
                            </button>
                        </div>

                        {generatedStyles.length > 0 && (
                            <div className="animate-in fade-in slide-in-from-top-2 border-t border-zinc-800/50 pt-3">
                                {isStyleAlchemistCollapsed && isAlchemistStyleActive ? (
                                    <div className="flex items-center justify-between p-2.5 bg-purple-900/10 border border-purple-500/30 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded bg-purple-900/20 flex items-center justify-center text-purple-300" style={{ color: selectedStyle.previewColor }}>{renderIcon(selectedStyle.icon)}</div>
                                            <div>
                                                <div className="text-[10px] font-bold text-white uppercase tracking-wide flex items-center gap-2">Aesthetic Selection Active<span className="w-1 h-1 rounded-full bg-purple-400 animate-pulse"></span></div>
                                                <div className="text-[9px] text-zinc-500">{selectedStyle.name}</div>
                                            </div>
                                        </div>
                                        <button onClick={() => setIsStyleAlchemistCollapsed(false)} className="text-[9px] font-bold text-purple-400 hover:text-white px-2 py-1 bg-purple-900/30 rounded transition-all uppercase tracking-tighter">Change</button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-2">
                                        {generatedStyles.map((style, idx) => (
                                            <button
                                                key={style.id}
                                                onClick={() => { setSelectedStyle(style); setIsStyleAlchemistCollapsed(true); }}
                                                className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all hover:scale-[1.02] ${selectedStyle?.id === style.id ? 'bg-zinc-800 border-cockpit-accent shadow-md ring-1 ring-cockpit-accent/30' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'}`}
                                            >
                                                <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0" style={{ backgroundColor: `${style.previewColor}10`, color: style.previewColor }}>
                                                    {renderIcon(style.icon)}
                                                </div>
                                                <div className="flex-1 overflow-hidden">
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <span className="text-[10px] font-bold text-white truncate">{style.name}</span>
                                                        {idx === 0 && <span className="text-[8px] bg-purple-900/50 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30 uppercase tracking-wide">Direct</span>}
                                                    </div>
                                                    <div className="text-[8px] text-zinc-500 truncate">{style.description}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* DNA PROTOCOL BANNER */}
                {dnaLocked && (
                    <div className="mt-3 p-3 bg-indigo-900/10 border border-indigo-500/20 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-lg shadow-inner">🧬</div>
                        <div>
                            <div className="text-[9px] font-bold text-white uppercase tracking-widest mb-0.5">Brand DNA Protocol</div>
                            <div className="text-[9px] text-indigo-300 leading-tight">Visual style is being derived exclusively from Vault assets.</div>
                        </div>
                    </div>
                )}

                {/* STYLE & SKETCH UPLOADS */}
                <div className="mt-4 space-y-2">
                    <div className="flex gap-2">
                        <div onClick={() => styleInputRef.current?.click()} className={`flex-1 border border-dashed rounded-lg p-2.5 flex items-center gap-3 cursor-pointer transition-all ${styleReferenceImage ? 'bg-zinc-900 border-zinc-600' : 'bg-zinc-900/20 border-zinc-800 hover:border-zinc-700'}`}>
                            <div className="w-10 h-10 rounded bg-zinc-800/50 flex items-center justify-center overflow-hidden shrink-0">{styleReferenceImage ? <img src={styleReferenceImage} className="w-full h-full object-cover" /> : <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>}</div>
                            <div className="flex-1 overflow-hidden"><div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Style Transfer</div><div className="text-[9px] text-zinc-600 truncate">{styleReferenceImage ? 'Image Loaded' : 'Upload to copy style'}</div></div>
                            {styleReferenceImage && <button onClick={(e) => { e.stopPropagation(); setStyleReferenceImage(null); }} className="text-zinc-500 hover:text-red-400"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>}
                        </div>
                        <button onClick={() => onOpenPicker('style')} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white transition-colors" title="Select from Vault">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"></path></svg>
                        </button>
                    </div>
                    <input type="file" ref={styleInputRef} className="hidden" accept="image/*" onChange={onStyleUpload} />

                    <div className="flex gap-2">
                        <div onClick={() => sketchInputRef.current?.click()} className={`flex-1 border border-dashed rounded-lg p-2.5 flex items-center gap-3 cursor-pointer transition-all ${sketchReferenceImage ? 'bg-zinc-900 border-zinc-600' : 'bg-zinc-900/20 border-zinc-800 hover:border-zinc-700'}`}>
                            <div className="w-10 h-10 rounded bg-zinc-800/50 flex items-center justify-center overflow-hidden shrink-0">{sketchReferenceImage ? <img src={sketchReferenceImage} className="w-full h-full object-cover" /> : <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>}</div>
                            <div className="flex-1 overflow-hidden"><div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Sketch Reference</div><div className="text-[9px] text-zinc-600 truncate">{sketchReferenceImage ? 'Image Loaded' : 'Upload composition guide'}</div></div>
                            {sketchReferenceImage && <button onClick={(e) => { e.stopPropagation(); setSketchReferenceImage(null); }} className="text-zinc-500 hover:text-red-400"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>}
                        </div>
                        <button onClick={() => onOpenPicker('sketch')} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white transition-colors" title="Select from Vault">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"></path></svg>
                        </button>
                    </div>
                    <input type="file" ref={sketchInputRef} className="hidden" accept="image/*" onChange={onSketchUpload} />
                </div>
            </div>
        </>
    );
};
