
import React, { useRef, useState, useEffect } from 'react';
import { StagePreset, GenerationConfig } from '../types';
import { STAGING_PRESETS, BACKGROUND_MODES, CREATIVE_ELEMENTS } from '../constants';
import { SectionHeader } from './StudioShared';

interface StudioPromptPanelProps {
    activeTab: string;
    prompt: string;
    setPrompt: (p: string | ((prev: string) => string)) => void;
    editPrompt: string;
    setEditPrompt: (p: string) => void;
    selectedStage: StagePreset | null;
    setSelectedStage: (s: StagePreset | null) => void;
    smartSuggestions: string[];
    selectedProps: string[];
    toggleProp: (p: string) => void;
    customProp: string;
    setCustomProp: (s: string) => void;
    addCustomProp: () => void;
    filteredElements: Record<string, string[]>;
    config: GenerationConfig;
    setConfig: (updater: (prev: GenerationConfig) => GenerationConfig) => void;
}

export const StudioPromptPanel: React.FC<StudioPromptPanelProps> = ({
    activeTab, prompt, setPrompt, editPrompt, setEditPrompt,
    selectedStage, setSelectedStage, smartSuggestions,
    selectedProps, toggleProp, customProp, setCustomProp, addCustomProp, filteredElements,
    config, setConfig
}) => {
    const [isStageDropdownOpen, setIsStageDropdownOpen] = useState(false);
    const [showPropsMenu, setShowPropsMenu] = useState(false);
    
    const stageDropdownRef = useRef<HTMLDivElement>(null);
    const propsMenuRef = useRef<HTMLDivElement>(null);
    const propsInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (stageDropdownRef.current && !stageDropdownRef.current.contains(e.target as Node)) setIsStageDropdownOpen(false);
            if (propsMenuRef.current && !propsMenuRef.current.contains(e.target as Node)) setShowPropsMenu(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Focus props input when menu opens
    useEffect(() => {
        if (showPropsMenu && propsInputRef.current) {
            setTimeout(() => propsInputRef.current?.focus(), 50);
        }
    }, [showPropsMenu]);

    return (
        <>
            {/* STAGING & COMPOSITION - COMPACT DROPDOWN */}
            {(activeTab === 'generate' || activeTab === 'angles') && (
                <div className="mb-6 animate-in slide-in-from-top-2 relative" ref={stageDropdownRef}>
                    <div className="flex justify-between items-center mb-2">
                        <SectionHeader title="Staging & Composition" />
                        {selectedStage && <button onClick={() => setSelectedStage(null)} className="text-[9px] text-zinc-600 hover:text-red-400">Clear</button>}
                    </div>

                    <button
                        onClick={() => setIsStageDropdownOpen(!isStageDropdownOpen)}
                        className="w-full flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-all text-left group"
                    >
                        {selectedStage ? (
                            <div className="flex items-center gap-3 overflow-hidden">
                                <span className="text-xl shrink-0">{selectedStage.icon}</span>
                                <div className="flex flex-col truncate">
                                    <span className="text-[10px] font-bold text-zinc-200">{selectedStage.name}</span>
                                    <span className="text-[8px] text-zinc-500 truncate">Category: {selectedStage.category}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-medium">
                                <span className="text-lg grayscale opacity-50">🏛️</span>
                                <span>Select Stage / Podium...</span>
                            </div>
                        )}
                        <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isStageDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>

                    {isStageDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 p-2 grid grid-cols-4 gap-2">
                            {STAGING_PRESETS.map(stage => (
                                <button
                                    key={stage.id}
                                    onClick={() => { setSelectedStage(stage.id === 'none' ? null : stage); setIsStageDropdownOpen(false); }}
                                    className={`aspect-square rounded-lg border flex flex-col items-center justify-center gap-1 transition-all group/item relative ${
                                        (selectedStage?.id === stage.id) || (stage.id === 'none' && !selectedStage)
                                        ? 'bg-zinc-800 border-cockpit-accent shadow-sm'
                                        : 'bg-zinc-900/30 border-zinc-800 hover:bg-zinc-800'
                                    }`}
                                    title={stage.name}
                                >
                                    <span className="text-lg transform group-hover/item:scale-110 transition-transform">{stage.icon}</span>
                                </button>
                            ))}
                            <div className="col-span-4 mt-2 pt-2 border-t border-zinc-800">
                                <p className="text-[9px] text-zinc-500 text-center">Select a composition base</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* SMART SUGGESTIONS - Available in Create modes */}
            {activeTab === 'generate' && (
                <div className="mb-6 animate-in slide-in-from-top-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
                            <svg className="w-3 h-3 text-cockpit-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            Context Suggestions
                        </span>
                        {prompt && <button onClick={() => setPrompt('')} className="text-[9px] text-zinc-600 hover:text-red-400 transition-colors">Clear</button>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {smartSuggestions.map(tag => (
                            <button
                                key={tag}
                                onClick={() => setPrompt(prev => {
                                    if (prev.includes(tag)) return prev;
                                    return prev ? `${prev}, ${tag}` : tag;
                                })}
                                className="px-2.5 py-1.5 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-600 rounded-[6px] text-[10px] text-zinc-400 hover:text-white transition-all flex items-center gap-1 group"
                            >
                                <span className="w-1 h-1 rounded-full bg-cockpit-accent/50 group-hover:bg-cockpit-accent transition-colors"></span>
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* CREATIVE ELEMENTS / PROPS */}
            <div className="mb-6 relative" ref={propsMenuRef}>
                <SectionHeader title="Creative Elements" />

                {/* Selected Chips */}
                {selectedProps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3 animate-in fade-in zoom-in-95 duration-200">
                        {selectedProps.map(prop => (
                            <div key={prop} className="flex items-center gap-1.5 bg-cockpit-accent/10 border border-cockpit-accent/30 rounded-md px-2 py-1">
                                <span className="text-[10px] font-bold text-cockpit-accent uppercase tracking-wide">{prop}</span>
                                <button onClick={() => toggleProp(prop)} className="text-cockpit-accent/50 hover:text-white transition-colors">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    onClick={() => setShowPropsMenu(!showPropsMenu)}
                    className="w-full flex items-center justify-between p-2.5 bg-zinc-900/50 border border-zinc-800 border-dashed rounded-lg hover:border-zinc-600 hover:bg-zinc-900 transition-all text-xs text-zinc-400 hover:text-white group"
                >
                    <span className="font-medium">+ Add Element</span>
                    <svg className={`w-4 h-4 transition-transform ${showPropsMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {/* Search & Filter Dropdown */}
                {showPropsMenu && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 p-3 max-h-[350px] overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2">

                        {/* SEARCH INPUT AT TOP */}
                        <div className="mb-3 sticky top-0 z-10">
                            <input
                                ref={propsInputRef}
                                type="text"
                                value={customProp}
                                onChange={(e) => setCustomProp(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addCustomProp()}
                                placeholder="Search or type new..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 shadow-sm"
                            />
                        </div>

                        {/* ALWAYS SHOW ADD CUSTOM IF TYPING */}
                        {customProp && (
                            <button
                                onClick={addCustomProp}
                                className="w-full flex items-center justify-between px-3 py-2 mb-2 rounded-lg bg-indigo-900/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-900/40 hover:text-white transition-all text-xs font-bold"
                            >
                                <span>Add Custom: "{customProp}"</span>
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                            </button>
                        )}

                        {/* FILTERED LIST */}
                        {Object.entries(filteredElements).map(([category, items]) => (
                            <div key={category} className="mb-4 last:mb-2">
                                <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 px-1">{category}</div>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {(items as string[]).map(item => (
                                        <button
                                            key={item}
                                            onClick={() => toggleProp(item)}
                                            className={`text-left px-2 py-1.5 rounded-md text-[10px] font-medium transition-all truncate border ${selectedProps.includes(item)
                                                    ? 'bg-cockpit-accent text-white border-cockpit-accent shadow-sm'
                                                    : 'bg-zinc-900/50 text-zinc-400 border-zinc-800/50 hover:bg-zinc-800 hover:text-zinc-200'
                                                }`}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {Object.keys(filteredElements).length === 0 && !customProp && (
                            <div className="text-center py-4 text-[10px] text-zinc-500">
                                No elements found.
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* BACKGROUND MODE */}
            {activeTab === 'generate' && (
                <div className="mb-6 animate-in slide-in-from-top-2">
                    <SectionHeader title="Background Strategy" />
                    <div className="grid grid-cols-3 gap-1 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800" role="group">
                        {BACKGROUND_MODES.map((mode) => (
                            <button
                                key={mode.id}
                                onClick={() => setConfig(prev => ({ ...prev, backgroundMode: mode.id as any }))}
                                className={`py-1.5 px-1 text-[8px] font-bold uppercase tracking-wider rounded-[6px] transition-all truncate ${config.backgroundMode === mode.id
                                        ? 'bg-zinc-700 text-white shadow-sm ring-1 ring-white/10'
                                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                                    }`}
                                aria-pressed={config.backgroundMode === mode.id}
                            >
                                {mode.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Negative Prompt - Show in Generate/Angles */}
            {(activeTab === 'generate' || activeTab === 'angles') && (
                <div className="mb-6 animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Negative Prompt</span>
                    </div>
                    <textarea
                        value={config.negativePrompt || ''}
                        onChange={(e) => setConfig(prev => ({ ...prev, negativePrompt: e.target.value }))}
                        placeholder="Elements to exclude (e.g. blur, low quality, distortion)..."
                        className="w-full h-20 bg-zinc-900/30 border border-zinc-800 rounded-xl p-3 text-xs text-gray-300 outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-900/20 transition-all resize-none placeholder:text-zinc-700 hover:border-zinc-700"
                        spellCheck={false}
                    />
                </div>
            )}

            {/* Edit Mode Instructions */}
            {activeTab === 'inpaint' && (
                <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-4">
                    <h4 className="text-[9px] font-bold text-indigo-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Visual Editing Active
                    </h4>
                    <p className="text-[10px] text-indigo-300 leading-relaxed">
                        Draw on the image to create a mask. The AI will focus changes ONLY to colored areas while matching lighting and shadows.
                    </p>
                </div>
            )}
        </>
    );
};
