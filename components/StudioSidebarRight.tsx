
import React from 'react';
import { Button } from './Button';
import { SectionHeader } from './StudioShared';
import { TONE_PRESETS, MATERIALS } from '../constants';
import { StudioRelightPanel } from './StudioRelightPanel';
import { StudioAnglesPanel } from './StudioAnglesPanel';
import { StudioMaterialPanel } from './StudioMaterialPanel';
import { StudioEditPanel } from './StudioEditPanel';
import { StudioUpscalePanel, StudioOutpaintPanel } from './StudioUtilityPanels';
import { StudioLivePanel } from './StudioLivePanel';
import { StudioPromptPanel } from './StudioPromptPanel';
import { WorkflowStack } from './WorkflowStack'; 
import { StagePreset, GenerationConfig, TonePreset, PosePreset, ExpressionPreset, StudioTask, GeneratedAsset, BrandDNA, StylePreset } from '../types';
import { enhancePromptWithAI } from '../services/geminiService';


interface StudioSidebarRightProps {
    activeTab: string;
    camera: { azimuth: number; elevation: number; roll: number; zoom: number };
    setCamera: (key: string, val: number) => void;
    selectedAngleId: string;
    onSelectAngleId: (id: string) => void;
    isAngleDropdownOpen: boolean;
    setIsAngleDropdownOpen: (v: boolean) => void;
    customAngleDescription: string;
    setCustomAngleDescription: (v: string) => void;
    strictConsistency: boolean;
    setStrictConsistency: (v: boolean) => void;
    relightConfig: { azimuth: number; elevation: number; intensity: number };
    setRelightConfig: (v: any) => void;
    selectedMaterial: typeof MATERIALS[0];
    setSelectedMaterial: (v: typeof MATERIALS[0]) => void;
    isMaterialDropdownOpen: boolean;
    setIsMaterialDropdownOpen: (v: boolean) => void;
    materialRoughness: number;
    setMaterialRoughness: (v: number) => void;
    materialDetail: number;
    setMaterialDetail: (v: number) => void;
    materialMode: 'surface' | 'structure';
    setMaterialMode: (v: 'surface' | 'structure') => void;
    upscaleFactor: '2x' | '4x';
    setUpscaleFactor: (v: '2x' | '4x') => void;
    outpaintDirection: 'all' | 'left' | 'right' | 'top' | 'bottom';
    setOutpaintDirection: (v: any) => void;
    liveMode: 'manual' | 'realtime';
    setLiveMode: (v: 'manual' | 'realtime') => void;
    onInitializeLive: () => void;
    onSaveLiveCanvas?: () => void; // New prop for saving canvas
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
    handleEdit: () => void;
    handleGenerate: () => void;
    isProcessing: boolean;
    poses: PosePreset[];
    selectedPose: string | null;
    setSelectedPose: (v: string | null) => void;
    expressions: ExpressionPreset[];
    selectedExpression: string | null;
    setSelectedExpression: (v: string | null) => void;
    // Task Props
    tasks: StudioTask[];
    onAddTask: (label: string) => void;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    
    // History Props
    history: (GeneratedAsset & { displayUrl: string })[];
    onHistorySelect: (asset: GeneratedAsset) => void;
    onHistoryToggleStar: (id: string) => void;
    onHistoryToggleArchive: (id: string) => void;
    onHistoryDelete: (id: string) => void;

    // Visual State Props for Source Transparency
    activeImage: string | null;
    productImage: string | null;
    brand?: BrandDNA;
    selectedStyle?: StylePreset | null;
}

export const StudioSidebarRight: React.FC<StudioSidebarRightProps> = (props) => {
    const [isEnhancing, setIsEnhancing] = React.useState(false);

    const handleEnhancePrompt = async () => {
        const isEditMode = props.activeTab === 'edit' || props.activeTab === 'inpaint';
        const currentText = isEditMode ? props.editPrompt : props.prompt;
        if (!currentText.trim()) return;
        
        setIsEnhancing(true);
        try {
            const enhanced = await enhancePromptWithAI(currentText, props.brand, props.selectedStyle);
            if (isEditMode) {
                props.setEditPrompt(enhanced);
            } else {
                props.setPrompt(enhanced);
            }
        } catch (e) {
            console.error("Enhancement error", e);
        } finally {
            setIsEnhancing(false);
        }
    };

    
    // Calculate Dynamic Cost based on Action & Model
    const getActionCost = () => {
        // 1. Edit & Inpaint (Optimized for speed, usually Flash)
        if (props.activeTab === 'edit' || props.activeTab === 'inpaint') return 1;
        
        // 2. Live Mode (Fast/Flash)
        if (props.activeTab === 'live') return 1;

        // 3. Upscale (Often uses Pro logic internally for detail)
        if (props.activeTab === 'upscale') return 4;

        // 4. Standard Generation & Other Tabs (Angles, Material, Outpaint, Relight)
        // These depend on the selected Render Engine (Flash vs Pro)
        const isPro = props.config.model === 'gemini-3-pro-image-preview';
        return isPro ? 4 : 1;
    };

    const cost = getActionCost();
    const isProCost = cost > 1;

    // --- SOURCE TRANSPARENCY LOGIC ---
    const getSourceState = () => {
        // Modifiers that primarily act on the Canvas
        if (['angles', 'relight', 'material', 'outpaint', 'edit', 'inpaint', 'upscale'].includes(props.activeTab)) {
            // If active canvas image exists, it IS the source
            if (props.activeImage) return { label: 'Active Canvas', type: 'canvas', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' };
            
            // Fallback for some modes if they support reference directly (Angles/Material often do)
            if (['angles', 'material'].includes(props.activeTab) && props.productImage) return { label: 'Reference Upload', type: 'reference', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
            
            return { label: 'No Source', type: 'empty', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
        }
        
        // Generate Tab logic
        if (props.activeTab === 'generate') {
            if (props.productImage) return { label: 'Reference Upload', type: 'reference', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
            return { label: 'Text Prompt', type: 'text', color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20' };
        }
        
        return { label: 'System', type: 'unknown', color: 'text-zinc-500' };
    };

    const sourceState = getSourceState();

    const getButtonLabel = () => {
        if (props.isProcessing) return 'Processing...';
        
        switch(props.activeTab) {
            case 'generate': return sourceState.type === 'reference' ? 'Generate from Ref' : 'Generate Asset';
            case 'angles': return `Reshoot ${sourceState.type === 'canvas' ? 'Canvas' : 'Reference'}`;
            case 'relight': return `Relight ${sourceState.type === 'canvas' ? 'Canvas' : 'Scene'}`;
            case 'material': return 'Transform Material';
            case 'edit': return 'Apply Edit';
            case 'inpaint': return 'Generate Fill';
            case 'upscale': return 'Upscale Canvas';
            case 'outpaint': return 'Expand Canvas';
            case 'live': return 'Live Session';
            default: return 'Generate';
        }
    }

    return (
        <div className="w-[340px] bg-cockpit-bg border-l border-cockpit-border flex flex-col z-20 shrink-0 shadow-xl">
            <div className="flex-1 p-5 overflow-y-auto overflow-x-hidden custom-scrollbar">
                
                {props.activeTab === 'angles' && <StudioAnglesPanel camera={props.camera} setCamera={props.setCamera} selectedAngleId={props.selectedAngleId} onSelectAngleId={props.onSelectAngleId} isDropdownOpen={props.isAngleDropdownOpen} setIsDropdownOpen={props.setIsAngleDropdownOpen} customDescription={props.customAngleDescription} setCustomDescription={props.setCustomAngleDescription} strictConsistency={props.strictConsistency} setStrictConsistency={props.setStrictConsistency} />}
                {props.activeTab === 'relight' && <StudioRelightPanel config={props.relightConfig} onChange={props.setRelightConfig} />}
                {props.activeTab === 'material' && <StudioMaterialPanel selectedMaterial={props.selectedMaterial} onSelectMaterial={props.setSelectedMaterial} isDropdownOpen={props.isMaterialDropdownOpen} setIsDropdownOpen={props.setIsMaterialDropdownOpen} roughness={props.materialRoughness} setRoughness={props.setMaterialRoughness} detail={props.materialDetail} setDetail={props.setMaterialDetail} mode={props.materialMode} setMode={props.setMaterialMode} />}
                {props.activeTab === 'upscale' && <StudioUpscalePanel factor={props.upscaleFactor} setFactor={props.setUpscaleFactor} />}
                {props.activeTab === 'outpaint' && <StudioOutpaintPanel direction={props.outpaintDirection} setDirection={props.setOutpaintDirection} />}
                
                {/* Live Panel with Save Canvas Prop */}
                {props.activeTab === 'live' && <StudioLivePanel liveMode={props.liveMode} setLiveMode={props.setLiveMode} onInitialize={props.onInitializeLive} onSaveCanvas={props.onSaveLiveCanvas} />}
                
                {props.activeTab === 'edit' && <StudioEditPanel onSelectTool={props.setEditPrompt} />}

                {props.activeTab === 'generate' && props.config.subjectType === 'model' && (
                    <div className="mb-6 space-y-6 animate-in slide-in-from-top-4">
                        {/* POSE SELECTOR */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <SectionHeader title="Active Pose" />
                                {props.selectedPose && <button onClick={() => props.setSelectedPose(null)} className="text-[9px] text-zinc-600 hover:text-red-400">Clear</button>}
                            </div>
                            <div className="max-h-52 overflow-y-auto custom-scrollbar pr-1 bg-zinc-900/20 rounded-xl p-2 border border-zinc-800">
                                <div className="grid grid-cols-2 gap-2">
                                    {props.poses.map(pose => (
                                        <button 
                                            key={pose.id} 
                                            onClick={() => props.setSelectedPose(pose.id)} 
                                            className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1.5 ${props.selectedPose === pose.id ? 'bg-zinc-800 border-cockpit-accent text-white shadow-sm' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`} 
                                            title={pose.desc}
                                        >
                                            <div className="flex items-center justify-between w-full">
                                                <span className="text-xl">{pose.icon}</span>
                                                {pose.textDescription && <span className="text-[8px] bg-indigo-900/30 text-indigo-400 px-1 rounded">Text</span>}
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-bold uppercase truncate">{pose.label}</div>
                                                <div className="text-[8px] opacity-60 truncate">{pose.desc}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* EXPRESSION SELECTOR */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <SectionHeader title="Facial Expression" />
                                {props.selectedExpression && <button onClick={() => props.setSelectedExpression(null)} className="text-[9px] text-zinc-600 hover:text-red-400">Clear</button>}
                            </div>
                            <div className="max-h-44 overflow-y-auto custom-scrollbar pr-1 bg-zinc-900/20 rounded-xl p-2 border border-zinc-800">
                                {props.expressions && props.expressions.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        {props.expressions.map(exp => (
                                            <button 
                                                key={exp.id} 
                                                onClick={() => props.setSelectedExpression(exp.id)} 
                                                className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1.5 ${props.selectedExpression === exp.id ? 'bg-zinc-800 border-pink-500 text-white shadow-sm' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`} 
                                                title={exp.desc}
                                            >
                                                <div className="flex items-center justify-between w-full">
                                                    <span className="text-xl">{exp.icon}</span>
                                                    {exp.textDescription && <span className="text-[8px] bg-pink-900/30 text-pink-400 px-1 rounded">Text</span>}
                                                </div>
                                                <div>
                                                    <div className="text-[10px] font-bold uppercase truncate">{exp.label}</div>
                                                    <div className="text-[8px] opacity-60 truncate">{exp.desc}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-20 text-center opacity-50">
                                        <span className="text-xl mb-1">😶</span>
                                        <span className="text-[9px] text-zinc-500 uppercase font-bold">No Expressions Loaded</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RENDER ENGINE */}
                        <div>
                            <SectionHeader title="Render Engine" />
                            <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800 mb-3">
                                <button
                                    onClick={() => props.setConfig(prev => ({ ...prev, isUltraReal: false }))}
                                    className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                                        !props.config.isUltraReal 
                                        ? 'bg-zinc-700 text-white shadow-sm' 
                                        : 'text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    Standard
                                </button>
                                <button
                                    onClick={() => props.setConfig(prev => ({ ...prev, isUltraReal: true }))}
                                    className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                                        props.config.isUltraReal 
                                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/20' 
                                        : 'text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    Ultra-Real
                                </button>
                            </div>
                            <div className="p-3 bg-zinc-900/30 border border-zinc-800 rounded-lg transition-all">
                                <p className="text-[9px] text-zinc-500 leading-relaxed">
                                    {props.config.isUltraReal 
                                        ? "Activates advanced skin texturing, subsurface scattering, and analog film grain. Maximum fidelity."
                                        : "Optimized for concept iteration and clean commercial looks. Faster generation."
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mb-6"><div className="flex justify-between items-center mb-2"><SectionHeader title="Tone / Vibe" />{props.selectedTone && <button onClick={() => props.setSelectedTone(null)} className="text-[9px] text-zinc-600 hover:text-red-400">Clear</button>}</div><div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">{TONE_PRESETS.map(tone => <button key={tone.id} onClick={() => props.setSelectedTone(props.selectedTone?.id === tone.id ? null : tone)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${props.selectedTone?.id === tone.id ? 'bg-zinc-800 border-cockpit-accent text-white shadow-sm' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}`} title={tone.desc}><span>{tone.icon}</span><span>{tone.label}</span></button>)}</div></div>

                {(props.activeTab === 'generate' || props.activeTab === 'edit' || props.activeTab === 'inpaint' || props.activeTab === 'material') && (
                    <div className="relative mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <SectionHeader title={(props.activeTab === 'edit' || props.activeTab === 'inpaint' || props.activeTab === 'material') ? "Refinement Prompt" : "Creative Prompt"} />
                            <button
                                onClick={handleEnhancePrompt}
                                disabled={isEnhancing || !((props.activeTab === 'edit' || props.activeTab === 'inpaint') ? props.editPrompt : props.prompt).trim()}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-indigo-500/20 text-amber-300 border border-amber-500/40 hover:border-amber-400 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                                title="Onyx AI Prompt Enhancer — Enhances lighting, lens, textures & scene composition"
                            >
                                <span>{isEnhancing ? '⏳' : '✨'}</span>
                                <span>{isEnhancing ? 'Enhancing...' : 'Onyx AI Enhance'}</span>
                            </button>
                        </div>
                        <textarea value={(props.activeTab === 'edit' || props.activeTab === 'inpaint') ? props.editPrompt : props.prompt} onChange={(e) => (props.activeTab === 'edit' || props.activeTab === 'inpaint') ? props.setEditPrompt(e.target.value) : props.setPrompt(e.target.value)} placeholder="Describe your vision..." className="w-full h-48 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-sm text-gray-200 outline-none focus:border-cockpit-accent transition-all resize-none font-sans" spellCheck={false} />
                        <div className="absolute bottom-3 right-3 text-[9px] font-mono text-zinc-600 bg-zinc-900/80 px-1.5 py-0.5 rounded border border-zinc-800">{(props.activeTab === 'edit' || props.activeTab === 'inpaint') ? props.editPrompt.length : props.prompt.length} chars</div>
                    </div>
                )}

                <StudioPromptPanel activeTab={props.activeTab} prompt={props.prompt} setPrompt={props.setPrompt} editPrompt={props.editPrompt} setEditPrompt={props.setEditPrompt} selectedStage={props.selectedStage} setSelectedStage={props.setSelectedStage} smartSuggestions={props.smartSuggestions} selectedProps={props.selectedProps} toggleProp={props.toggleProp} customProp={props.customProp} setCustomProp={props.setCustomProp} addCustomProp={props.addCustomProp} filteredElements={props.filteredElements} config={props.config} setConfig={props.setConfig} />
                
                <div className="mt-12 pt-8 border-t border-zinc-800">
                  <WorkflowStack 
                    tasks={props.tasks} 
                    onAddTask={props.onAddTask} 
                    onToggleTask={props.onToggleTask} 
                    onDeleteTask={props.onDeleteTask} 
                  />
                </div>
            </div>

            <div className="p-5 border-t border-cockpit-border bg-cockpit-bg z-10 flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Required Energy</span>
                    
                    {/* CHIP DESIGN FOR COST */}
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${isProCost ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        <span className="text-[10px] font-bold uppercase tracking-wide">{cost} {cost === 1 ? 'Credit' : 'Credits'}</span>
                    </div>
                </div>
                
                {/* SOURCE INDICATOR - TRANSPARENCY STEP */}
                {props.activeTab !== 'live' && (
                    <div className="flex justify-center -mt-1 mb-1">
                        <div className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded border text-[8px] font-bold uppercase tracking-widest ${sourceState.color}`}>
                            <span>Input Source:</span>
                            <span>{sourceState.label}</span>
                        </div>
                    </div>
                )}

                <Button onClick={(props.activeTab === 'edit' || props.activeTab === 'inpaint') ? props.handleEdit : props.handleGenerate} isLoading={props.isProcessing} size="lg" className="w-full py-4 text-xs font-bold tracking-[0.2em] uppercase shadow-lg transition-all bg-cockpit-accent hover:bg-cockpit-accentHover">
                    {getButtonLabel()}
                </Button>
            </div>
        </div>
    );
};
