
import React, { useRef, useState } from 'react';
import { BrandDNA, GenerationConfig, VirtualModel, StylePreset, OutputFormat, AppMode, Campaign } from '../types';
import { SectionHeader } from './StudioShared';
import { ASPECT_RATIOS, IMAGE_SIZES, GOOGLE_IMAGE_MODELS, OPENROUTER_IMAGE_MODELS } from '../constants';
import { StudioAssetPanel } from './StudioAssetPanel';
import { StudioStylePanel } from './StudioStylePanel';
import { useToast } from './ToastSystem';



interface StudioSidebarLeftProps {
    brand: BrandDNA;
    availableBrands?: BrandDNA[];
    onSelectBrand?: (id: string) => void;
    
    // Campaign Props
    activeCampaignId: string | null;
    setActiveCampaignId: (id: string | null) => void;
    campaigns: Campaign[];

    mode: AppMode;
    isBrandDropdownOpen: boolean;
    setIsBrandDropdownOpen: (v: boolean) => void;
    useBrandDNA: boolean;
    setUseBrandDNA: (v: boolean) => void;
    useStyle: boolean;
    setUseStyle: (v: boolean) => void;
    dnaLocked: boolean;
    setDnaLocked: (v: boolean) => void;
    
    // Asset Panel Props
    config: GenerationConfig;
    setConfig: (updater: (prev: GenerationConfig) => GenerationConfig) => void;
    selectedModel: VirtualModel | null;
    setSelectedModel: (m: VirtualModel | null) => void;
    models: VirtualModel[];
    productImage: string | null;
    onProductUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    requestRemoveProduct: (e: React.MouseEvent) => void;
    referenceMode: 'content' | 'structure' | 'mannequin'; 
    setReferenceMode: (mode: 'content' | 'structure' | 'mannequin') => void; 

    // Style Panel Props
    selectedOutputFormat: OutputFormat | null;
    setSelectedOutputFormat: (f: OutputFormat | null) => void;
    selectedStyle: StylePreset | null;
    setSelectedStyle: (s: StylePreset | null) => void;
    styleReferenceImage: string | null;
    setStyleReferenceImage: (s: string | null) => void;
    sketchReferenceImage: string | null;
    setSketchReferenceImage: (s: string | null) => void;
    onStyleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSketchUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    
    // Format Configs
    infographicConfig: { layout: string; elements: string[]; contentStrategy?: string };
    setInfographicConfig: (v: any) => void;
    
    mannequinConfig: { style: string; build: string; framing: string };
    setMannequinConfig: (v: any) => void;

    creatorConfig: { platform: string; emotion: string; textSpace: boolean };
    setCreatorConfig: (v: any) => void;

    identityConfig: { style: string; complexity: string; background: string };
    setIdentityConfig: (v: any) => void;

    adConfig: { objective: string };
    setAdConfig: (v: any) => void;

    useFormatTools: boolean;
    setUseFormatTools: (v: boolean) => void;

    // Typography & Format
    useCustomFont: boolean;
    setUseCustomFont: (v: boolean) => void;
    fontDescription: string;
    setFontDescription: (v: string) => void;
    showSafeZone: boolean;
    setShowSafeZone: (v: boolean) => void;
    showFrameGuide: boolean;
    setShowFrameGuide: (v: boolean) => void;
    showDrawingGuides: boolean;
    setShowDrawingGuides: (v: boolean) => void;
    aspectRatioDesc: Record<string, string>;

    // NEW
    onOpenPicker: (target: 'product' | 'style' | 'sketch') => void;
}

export const StudioSidebarLeft: React.FC<StudioSidebarLeftProps> = (props) => {
    const brandDropdownRef = useRef<HTMLDivElement>(null);
    const campaignDropdownRef = useRef<HTMLDivElement>(null);
    const [isCampaignDropdownOpen, setIsCampaignDropdownOpen] = React.useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const { addToast } = useToast();

    // Check if initial model is custom
    const [showCustomModelInput, setShowCustomModelInput] = useState(() => {
        const activeModel = props.config.model;
        if (!activeModel) return false;
        const isGoogle = GOOGLE_IMAGE_MODELS.some(m => m.id === activeModel);
        const isOR = OPENROUTER_IMAGE_MODELS.some(m => m.id === activeModel);
        return !isGoogle && !isOR;
    });
    const [customModelVal, setCustomModelVal] = useState(() => props.config.model || '');


    // Handle click outside for brand dropdown
    React.useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (brandDropdownRef.current && !brandDropdownRef.current.contains(e.target as Node)) {
                props.setIsBrandDropdownOpen(false);
            }
            if (campaignDropdownRef.current && !campaignDropdownRef.current.contains(e.target as Node)) {
                setIsCampaignDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [props]);

    const activeCampaign = props.campaigns.find(c => c.id === props.activeCampaignId);

    // Default to Flash if undefined
    const currentModel = props.config.model || 'gemini-2.5-flash-image';

    // Check for logo assets
    const hasAnyLogo = props.brand.logo || props.brand.logoIcon || props.brand.logoWordmark || props.brand.logoAlt;

    // Use preferred avatar for UI display (Icon -> Primary -> Wordmark -> Alt)
    const displayAvatar = props.brand.logoIcon || props.brand.logo || props.brand.logoWordmark || props.brand.logoAlt;
    const isExampleBrand = props.brand.id === 'default-cockpit' || props.brand.id === 'guest';

    const handleRefreshAssets = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
            addToast("Brand Assets Synced", 'success');
        }, 800);
    };

    const isLogoEnabled = props.config.applyLogo !== false;

    return (
        <div className="w-[360px] bg-[#0c0c0e] border-r border-cockpit-border flex flex-col z-20 shrink-0 shadow-xl">
            {/* CONTEXT HEADER */}
            <div className="p-4 border-b border-cockpit-border bg-zinc-950/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${props.mode === 'studio' ? 'bg-cockpit-accent' : 'bg-orange-500'}`}></span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                            {props.mode === 'studio' ? 'Project Context' : 'Sandbox Mode'}
                        </span>
                    </div>

                    {props.mode === 'sandbox' && (
                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 cursor-pointer group" title="Toggle Brand DNA">
                                <span className="text-[9px] font-bold text-zinc-600 group-hover:text-zinc-400">DNA</span>
                                <div className={`w-6 h-3 rounded-full p-0.5 transition-colors duration-200 ${props.useBrandDNA ? 'bg-cockpit-accent' : 'bg-zinc-800'}`}>
                                    <div className={`w-2 h-2 bg-white rounded-full shadow-sm transition-transform duration-200 ${props.useBrandDNA ? 'translate-x-3' : 'translate-x-0'}`} />
                                </div>
                                <input type="checkbox" checked={props.useBrandDNA} onChange={(e) => props.setUseBrandDNA(e.target.checked)} className="hidden" aria-label="Toggle Brand DNA" />
                            </label>
                            <div className="w-px h-3 bg-zinc-800"></div>
                            <label className="flex items-center gap-2 cursor-pointer group" title="Toggle Styles">
                                <span className="text-[9px] font-bold text-zinc-600 group-hover:text-zinc-400">STYLE</span>
                                <div className={`w-6 h-3 rounded-full p-0.5 transition-colors duration-200 ${props.useStyle ? 'bg-cockpit-accent' : 'bg-zinc-800'}`}>
                                    <div className={`w-2 h-2 bg-white rounded-full shadow-sm transition-transform duration-200 ${props.useStyle ? 'translate-x-3' : 'translate-x-0'}`} />
                                </div>
                                <input type="checkbox" checked={props.useStyle} onChange={(e) => props.setUseStyle(e.target.checked)} className="hidden" aria-label="Toggle Style Presets" />
                            </label>
                        </div>
                    )}
                </div>

                {/* Brand Selector Logic */}
                {(props.mode === 'studio' || props.useBrandDNA) && props.availableBrands ? (
                    <div className="space-y-4">
                        {/* Brand DNA Selector */}
                        <div className="relative" ref={brandDropdownRef}>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 ml-1">Brand Identity</label>
                            <button
                                onClick={() => props.setIsBrandDropdownOpen(!props.isBrandDropdownOpen)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-gray-200 py-2.5 pl-3 pr-8 outline-none focus:border-cockpit-accent focus:ring-1 focus:ring-cockpit-accent/20 cursor-pointer hover:border-zinc-700 transition-all font-medium flex items-center gap-3"
                            >
                                <div className="w-5 h-5 rounded bg-zinc-800 overflow-hidden shrink-0 flex items-center justify-center border border-zinc-700">
                                    {displayAvatar ? (
                                        <img src={displayAvatar} alt="" className="w-full h-full object-contain p-0.5" />
                                    ) : (
                                        <span className="text-[10px] font-bold text-zinc-400">{props.brand.name.charAt(0)}</span>
                                    )}
                                </div>
                                <span className="truncate">{props.brand.name}</span>
                                {isExampleBrand && <span className="text-[8px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded border border-zinc-700 uppercase tracking-tight ml-auto mr-2">Example</span>}
                                <div className="absolute right-3 top-9 pointer-events-none text-zinc-500">
                                    <svg className={`w-4 h-4 transition-transform ${props.isBrandDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </button>

                            {props.isBrandDropdownOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 p-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto custom-scrollbar">
                                    {props.availableBrands.map(b => {
                                        const bAvatar = b.logoIcon || b.logo || b.logoWordmark || b.logoAlt;
                                        return (
                                            <button
                                                key={b.id}
                                                onClick={() => { props.onSelectBrand?.(b.id); props.setIsBrandDropdownOpen(false); }}
                                                className={`w-full flex items-center gap-3 p-2 rounded-lg text-sm transition-colors text-left ${props.brand.id === b.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                                                    }`}
                                            >
                                                <div className="w-6 h-6 rounded bg-zinc-800 overflow-hidden shrink-0 flex items-center justify-center border border-zinc-700">
                                                    {bAvatar ? (
                                                        <img src={bAvatar} alt="" className="w-full h-full object-contain p-0.5" />
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-zinc-400">{b.name.charAt(0)}</span>
                                                    )}
                                                </div>
                                                <span className="truncate flex-1">{b.name}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* CAMPAIGN SELECTOR */}
                        {props.brand.id !== 'guest' && (
                            <div className="relative" ref={campaignDropdownRef}>
                                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 ml-1">Active Campaign</label>
                                <button
                                    onClick={() => setIsCampaignDropdownOpen(!isCampaignDropdownOpen)}
                                    className={`w-full text-left py-2 px-3 rounded-lg border text-xs flex items-center justify-between transition-all ${
                                        activeCampaign 
                                        ? 'bg-zinc-800 border-indigo-500/30 text-white shadow-sm' 
                                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                                    }`}
                                >
                                    <div className="flex items-center gap-2 truncate">
                                        <div className={`w-1.5 h-1.5 rounded-full ${activeCampaign ? 'bg-indigo-500' : 'bg-zinc-600'}`}></div>
                                        <span className="truncate">{activeCampaign ? activeCampaign.name : 'General Strategy'}</span>
                                    </div>
                                    <svg className="w-3.5 h-3.5 text-zinc-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </button>

                                {isCampaignDropdownOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-xl z-40 p-1">
                                        <button
                                            onClick={() => { props.setActiveCampaignId(null); setIsCampaignDropdownOpen(false); }}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-xs mb-1 flex items-center gap-2 ${!activeCampaign ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
                                        >
                                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-500"></div>
                                            General Strategy
                                        </button>
                                        <div className="h-px bg-zinc-800 my-1"></div>
                                        {props.campaigns.length > 0 ? (
                                            props.campaigns.map(camp => (
                                                <button
                                                    key={camp.id}
                                                    onClick={() => { props.setActiveCampaignId(camp.id); setIsCampaignDropdownOpen(false); }}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2 ${props.activeCampaignId === camp.id ? 'bg-indigo-600/20 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
                                                >
                                                    <div className={`w-1.5 h-1.5 rounded-full ${props.activeCampaignId === camp.id ? 'bg-indigo-500' : 'bg-zinc-600'}`}></div>
                                                    <span className="truncate">{camp.name}</span>
                                                </button>
                                            ))
                                        ) : (
                                            <div className="px-3 py-2 text-[10px] text-zinc-600 italic">No active campaigns found.</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="p-2.5 bg-zinc-900/30 border border-dashed border-zinc-800 rounded-lg text-xs text-zinc-500 text-center font-medium">
                        Free Mode Active
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar p-5 space-y-8">
                <StudioAssetPanel
                    config={props.config} setConfig={props.setConfig}
                    selectedModel={props.selectedModel} setSelectedModel={props.setSelectedModel}
                    models={props.models}
                    productImage={props.productImage} onProductUpload={props.onProductUpload}
                    requestRemoveProduct={props.requestRemoveProduct}
                    referenceMode={props.referenceMode} setReferenceMode={props.setReferenceMode}
                    onOpenPicker={() => props.onOpenPicker('product')}
                />

                {/* BRANDING INJECTION WIDGET */}
                {props.useBrandDNA && props.brand.id !== 'guest' && (
                    <div className="animate-in slide-in-from-left-2">
                        <SectionHeader 
                            title="Branding Injection" 
                            action={
                                <div className="flex items-center gap-3">
                                    {/* Toggle */}
                                    <div 
                                        className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${isLogoEnabled ? 'bg-indigo-600' : 'bg-zinc-700'}`} 
                                        onClick={() => props.setConfig(prev => ({ ...prev, applyLogo: !prev.applyLogo }))}
                                        title={isLogoEnabled ? "Logo Applied" : "Logo Disabled"}
                                    >
                                        <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ${isLogoEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                                    </div>
                                    {/* Refresh */}
                                    <button 
                                        onClick={handleRefreshAssets}
                                        className={`text-zinc-500 hover:text-white transition-colors ${isRefreshing ? 'animate-spin text-white' : ''}`}
                                        title="Refresh Assets"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                    </button>
                                </div>
                            }
                        />
                        
                        <div className={`bg-[#09090b] border border-zinc-800 rounded-xl p-4 space-y-4 transition-all ${!isLogoEnabled ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
                            {!hasAnyLogo ? (
                                <div className="text-center py-4 flex flex-col items-center">
                                    <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 mb-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                    </div>
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">No Brand Assets</span>
                                    <p className="text-[9px] text-zinc-600 mt-1 max-w-[200px]">Upload logos in the DNA Vault to unlock branding injection tools.</p>
                                </div>
                            ) : (
                                <>
                                    {/* Logo Variation Selector - VISUAL THUMBNAILS */}
                                    <div>
                                        <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Logo Variation</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {[
                                                { id: 'primary', label: 'Main', src: props.brand.logo },
                                                { id: 'icon', label: 'Icon', src: props.brand.logoIcon },
                                                { id: 'wordmark', label: 'Text', src: props.brand.logoWordmark },
                                                { id: 'alt', label: 'Alt', src: props.brand.logoAlt }
                                            ].map((opt) => (
                                                <button
                                                    key={opt.id}
                                                    disabled={!opt.src}
                                                    onClick={() => props.setConfig(prev => ({ ...prev, logoVariation: opt.id as any }))}
                                                    className={`aspect-square rounded-lg border flex flex-col items-center justify-center p-1 gap-1 transition-all ${
                                                        props.config.logoVariation === opt.id 
                                                        ? 'bg-zinc-800 border-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                                                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                                                    } ${!opt.src ? 'opacity-30 cursor-not-allowed grayscale' : 'cursor-pointer group'}`}
                                                >
                                                    {opt.src ? (
                                                        <div className="relative w-6 h-6">
                                                            <img 
                                                                src={opt.src} 
                                                                className={`w-full h-full object-contain transition-all ${props.config.logoVariation === opt.id ? 'opacity-100 scale-110' : 'opacity-60 group-hover:opacity-100'}`} 
                                                                alt={opt.label} 
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="w-6 h-6 rounded bg-zinc-900 flex items-center justify-center text-[8px] text-zinc-700 font-mono">N/A</div>
                                                    )}
                                                    <span className={`text-[7px] font-bold uppercase ${props.config.logoVariation === opt.id ? 'text-white' : 'text-zinc-600'}`}>{opt.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Application Method */}
                                    <div className="relative group">
                                        <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Application Method</label>
                                        <select 
                                            value={props.config.logoApplicationMethod || 'overlay'}
                                            onChange={(e) => props.setConfig(prev => ({ ...prev, logoApplicationMethod: e.target.value as any }))}
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none focus:border-zinc-700 transition-all cursor-pointer appearance-none hover:bg-zinc-800"
                                        >
                                            <option value="overlay">Standard Overlay</option>
                                            <option value="integrated">Physical Integration (Emboss/Print)</option>
                                            <option value="pattern">Background Pattern</option>
                                            <option value="neon">Neon Light Source</option>
                                        </select>
                                        <div className="absolute right-3 bottom-3 pointer-events-none text-zinc-500">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                        </div>
                                    </div>

                                    {/* Logo Placement Dropdown */}
                                    <div className="relative group">
                                        <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Logo Placement</label>
                                        <select 
                                            value={props.config.logoPosition || 'auto'}
                                            onChange={(e) => props.setConfig(prev => ({ ...prev, logoPosition: e.target.value as any }))}
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none focus:border-zinc-700 transition-all cursor-pointer appearance-none hover:bg-zinc-800 uppercase tracking-wide"
                                        >
                                            <option value="auto">Auto / Smart Layout</option>
                                            <option value="top-left">Top Left</option>
                                            <option value="top-center">Top Center</option>
                                            <option value="top-right">Top Right</option>
                                            <option value="center-left">Middle Left</option>
                                            <option value="center">Dead Center</option>
                                            <option value="center-right">Middle Right</option>
                                            <option value="bottom-left">Bottom Left</option>
                                            <option value="bottom-center">Bottom Center</option>
                                            <option value="bottom-right">Bottom Right</option>
                                        </select>
                                        <div className="absolute right-3 bottom-3 pointer-events-none text-zinc-500">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                        </div>
                                    </div>

                                    {/* Extra Instructions Input */}
                                    <div>
                                        <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">Additional Context (Optional)</label>
                                        <textarea
                                            value={props.config.logoOverridePrompt || ''}
                                            onChange={(e) => props.setConfig(prev => ({ ...prev, logoOverridePrompt: e.target.value }))}
                                            placeholder="e.g. Embossed on leather surface, metallic finish..."
                                            className="w-full h-16 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-200 outline-none focus:border-indigo-500/50 resize-none placeholder:text-zinc-600 transition-all"
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <StudioStylePanel
                    selectedOutputFormat={props.selectedOutputFormat} setSelectedOutputFormat={props.setSelectedOutputFormat}
                    selectedStyle={props.selectedStyle} setSelectedStyle={props.setSelectedStyle}
                    styleReferenceImage={props.styleReferenceImage} setStyleReferenceImage={props.setStyleReferenceImage}
                    sketchReferenceImage={props.sketchReferenceImage} setSketchReferenceImage={props.setSketchReferenceImage}
                    onStyleUpload={props.onStyleUpload} onSketchUpload={props.onSketchUpload}
                    mode={props.mode} useStyle={props.useStyle}
                    infographicConfig={props.infographicConfig}
                    setInfographicConfig={props.setInfographicConfig}
                    mannequinConfig={props.mannequinConfig}
                    setMannequinConfig={props.setMannequinConfig}
                    creatorConfig={props.creatorConfig}
                    setCreatorConfig={props.setCreatorConfig}
                    identityConfig={props.identityConfig}
                    setIdentityConfig={props.setIdentityConfig}
                    adConfig={props.adConfig}
                    setAdConfig={props.setAdConfig}
                    useFormatTools={props.useFormatTools}
                    setUseFormatTools={props.setUseFormatTools}
                    onOpenPicker={props.onOpenPicker}
                    dnaLocked={props.dnaLocked}
                    setDnaLocked={props.setDnaLocked}
                />

                {/* TYPOGRAPHY */}
                <div>
                    <SectionHeader
                        title="Typography Injection"
                        action={
                            <div
                                className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${props.useCustomFont ? 'bg-cockpit-accent' : 'bg-zinc-800'}`}
                                onClick={() => props.setUseCustomFont(!props.useCustomFont)}
                            >
                                <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${props.useCustomFont ? 'translate-x-4' : 'translate-x-0'}`} />
                            </div>
                        }
                    />
                    {props.useCustomFont && (
                        <div className="animate-in slide-in-from-top-2 duration-200">
                            <input
                                type="text"
                                value={props.fontDescription}
                                onChange={(e) => props.setFontDescription(e.target.value)}
                                placeholder="e.g. Bold Sans-Serif, Handwriting..."
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 transition-all hover:border-zinc-700 focus:ring-1 focus:ring-cockpit-accent/20"
                            />
                        </div>
                    )}
                </div>

                {/* RENDER ENGINE SELECTOR */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <SectionHeader title="Render Engine" />
                        <span className="text-[8px] font-mono text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">
                            {localStorage.getItem('kairos_active_image_provider') === 'openrouter' ? 'OpenRouter' : 'Google AI'}
                        </span>
                    </div>

                    {/* Quick Model Selection Grid */}
                    <div className="grid grid-cols-2 gap-1.5 bg-zinc-900/50 p-1 rounded-xl border border-zinc-800 mb-2">
                        <button
                            onClick={() => {
                                setShowCustomModelInput(false);
                                localStorage.setItem('kairos_active_image_provider', 'google');
                                props.setConfig(prev => ({ ...prev, model: 'gemini-3.1-flash-image', imageSize: '1K' }));
                                addToast('Nano Banana 2 (Gemini 3.1 Flash Image) Selected', 'info');
                            }}
                            className={`relative p-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all group ${
                                currentModel === 'gemini-3.1-flash-image' && localStorage.getItem('kairos_active_image_provider') !== 'openrouter' && !showCustomModelInput
                                ? 'bg-zinc-800 border-amber-500/60 text-white shadow-sm ring-1 ring-amber-500/30'
                                : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                            }`}
                        >
                            <div className="flex items-center gap-1">
                                <span className="text-xs">🍌</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider">NB 2 Flash</span>
                            </div>
                            <span className="text-[7px] text-amber-400 font-mono">Gemini 3.1</span>
                        </button>

                        <button
                            onClick={() => {
                                setShowCustomModelInput(false);
                                localStorage.setItem('kairos_active_image_provider', 'google');
                                props.setConfig(prev => ({ ...prev, model: 'gemini-3.1-flash-lite-image', imageSize: '1K' }));
                                addToast('Nano Banana 2 Light (Gemini 3.1 Flash Lite) Selected', 'info');
                            }}
                            className={`relative p-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all group ${
                                currentModel === 'gemini-3.1-flash-lite-image' && localStorage.getItem('kairos_active_image_provider') !== 'openrouter' && !showCustomModelInput
                                ? 'bg-zinc-800 border-emerald-500/60 text-white shadow-sm ring-1 ring-emerald-500/30'
                                : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                            }`}
                        >
                            <div className="flex items-center gap-1">
                                <span className="text-xs">⚡</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider">NB 2 Lite</span>
                            </div>
                            <span className="text-[7px] text-emerald-400 font-mono">Ultra-Fast</span>
                        </button>

                        <button
                            onClick={() => {
                                setShowCustomModelInput(false);
                                localStorage.setItem('kairos_active_image_provider', 'google');
                                props.setConfig(prev => ({ ...prev, model: 'gemini-3-pro-image-preview' }));
                                addToast('Nano Banana Pro (Gemini 3 Pro Image) Selected', 'info');
                            }}
                            className={`relative p-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all group ${
                                currentModel === 'gemini-3-pro-image-preview' && localStorage.getItem('kairos_active_image_provider') !== 'openrouter' && !showCustomModelInput
                                ? 'bg-zinc-800 border-indigo-500/60 text-white shadow-sm ring-1 ring-indigo-500/30'
                                : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                            }`}
                        >
                            <div className="flex items-center gap-1">
                                <span className="text-xs">💎</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider">NB Pro</span>
                            </div>
                            <span className="text-[7px] text-indigo-400 font-mono">2K/4K Studio</span>
                        </button>

                        <button
                            onClick={() => {
                                setShowCustomModelInput(false);
                                localStorage.setItem('kairos_active_image_provider', 'google');
                                props.setConfig(prev => ({ ...prev, model: 'gemini-2.5-flash-image', imageSize: '1K' }));
                                addToast('Nano Banana (Gemini 2.5 Flash Image) Selected', 'info');
                            }}
                            className={`relative p-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all group ${
                                currentModel === 'gemini-2.5-flash-image' && localStorage.getItem('kairos_active_image_provider') !== 'openrouter' && !showCustomModelInput
                                ? 'bg-zinc-800 border-yellow-500/60 text-white shadow-sm ring-1 ring-yellow-500/30'
                                : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                            }`}
                        >
                            <div className="flex items-center gap-1">
                                <span className="text-xs">🚀</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider">Flash 2.5</span>
                            </div>
                            <span className="text-[7px] text-yellow-400 font-mono">1 Credit</span>
                        </button>
                    </div>

                    {/* Full Model Selector Dropdown (Google + OpenRouter + Custom) */}
                    <div className="bg-zinc-900/40 p-2 rounded-xl border border-zinc-800 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 text-[9px] text-zinc-400 font-bold uppercase shrink-0">
                                <span>⚙️</span>
                                <span>Engine</span>
                            </div>
                            <select
                                value={
                                    showCustomModelInput 
                                        ? 'custom' 
                                        : (props.config.model || (localStorage.getItem('kairos_active_image_provider') === 'openrouter' ? (localStorage.getItem('kairos_openrouter_image_model') || 'black-forest-labs/flux-1.1-pro') : 'gemini-3.1-flash-image'))
                                }
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === 'custom') {
                                        setShowCustomModelInput(true);
                                        return;
                                    }
                                    setShowCustomModelInput(false);
                                    if (val.includes('/')) {
                                        localStorage.setItem('kairos_active_image_provider', 'openrouter');
                                        localStorage.setItem('kairos_openrouter_image_model', val);
                                        props.setConfig(prev => ({ ...prev, model: val }));
                                        addToast(`OpenRouter: ${val.split('/')[1] || val}`, 'success');
                                    } else {
                                        localStorage.setItem('kairos_active_image_provider', 'google');
                                        localStorage.setItem('kairos_google_image_model', val);
                                        props.setConfig(prev => ({ ...prev, model: val }));
                                        addToast(`Google AI: ${val}`, 'info');
                                    }
                                }}
                                className="w-full bg-zinc-950 border border-zinc-800 text-[9px] font-bold text-white rounded-lg px-2 py-1 outline-none cursor-pointer truncate"
                            >
                                <optgroup label="Google AI Models (Nano Banana)" className="bg-zinc-950 text-indigo-400">
                                    {GOOGLE_IMAGE_MODELS.map(m => (
                                        <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="OpenRouter Models (FLUX / Recraft / DALL-E)" className="bg-zinc-950 text-purple-400">
                                    {OPENROUTER_IMAGE_MODELS.map(m => (
                                        <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="Custom / Community Models" className="bg-zinc-950 text-amber-400">
                                    <option value="custom" className="bg-zinc-950 text-amber-400 font-bold">✏️ Enter Custom Model Slug...</option>
                                </optgroup>
                            </select>
                        </div>

                        {/* Custom Model Input Box */}
                        {showCustomModelInput && (
                            <div className="pt-2 border-t border-zinc-800/80 space-y-2 animate-in fade-in duration-200">
                                <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                                        <span>✏️</span> Custom Model Slug
                                    </span>
                                    <div className="flex items-center gap-1 bg-zinc-950 p-0.5 rounded border border-zinc-800">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                localStorage.setItem('kairos_active_image_provider', 'google');
                                                if (customModelVal) {
                                                    localStorage.setItem('kairos_google_image_model', customModelVal);
                                                    props.setConfig(prev => ({ ...prev, model: customModelVal }));
                                                }
                                                addToast('Router: Google AI Studio', 'info');
                                            }}
                                            className={`px-1.5 py-0.5 rounded text-[7px] font-bold transition-all ${
                                                localStorage.getItem('kairos_active_image_provider') !== 'openrouter' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-white'
                                            }`}
                                        >
                                            Google
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                localStorage.setItem('kairos_active_image_provider', 'openrouter');
                                                if (customModelVal) {
                                                    localStorage.setItem('kairos_openrouter_image_model', customModelVal);
                                                    props.setConfig(prev => ({ ...prev, model: customModelVal }));
                                                }
                                                addToast('Router: OpenRouter', 'info');
                                            }}
                                            className={`px-1.5 py-0.5 rounded text-[7px] font-bold transition-all ${
                                                localStorage.getItem('kairos_active_image_provider') === 'openrouter' ? 'bg-purple-600 text-white' : 'text-zinc-500 hover:text-white'
                                            }`}
                                        >
                                            OpenRouter
                                        </button>
                                    </div>
                                </div>
                                <input
                                    type="text"
                                    value={customModelVal}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setCustomModelVal(val);
                                        const trimmed = val.trim();
                                        if (trimmed) {
                                            if (trimmed.includes('/')) {
                                                localStorage.setItem('kairos_active_image_provider', 'openrouter');
                                                localStorage.setItem('kairos_openrouter_image_model', trimmed);
                                            } else if (localStorage.getItem('kairos_active_image_provider') === 'openrouter') {
                                                localStorage.setItem('kairos_openrouter_image_model', trimmed);
                                            } else {
                                                localStorage.setItem('kairos_google_image_model', trimmed);
                                            }
                                            props.setConfig(prev => ({ ...prev, model: trimmed }));
                                        }
                                    }}
                                    placeholder="e.g. image-2.5-chiq, nanobana-2.1, openai/dall-e-3"
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-[9px] text-white font-mono outline-none focus:border-amber-500 placeholder:text-zinc-600"
                                />
                                <div className="flex items-center justify-between text-[7px] text-zinc-500">
                                    <span>Direct Passthrough: Plug any model</span>
                                    {customModelVal && <span className="text-emerald-400 font-mono">Active</span>}
                                </div>
                            </div>
                        )}
                    </div>

                </div>


                {/* FORMAT CONFIG */}
                <div>
                    <SectionHeader title="Output Resolution" />
                    <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-2.5">
                                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wide">Aspect Ratio</span>
                                <span className="text-[9px] text-cockpit-accent bg-cockpit-accent/10 px-1.5 py-0.5 rounded font-mono border border-cockpit-accent/20">{props.config.aspectRatio}</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5" role="group">
                                {ASPECT_RATIOS.map(r => (
                                    <button
                                        key={r}
                                        onClick={() => props.setConfig(prev => ({ ...prev, aspectRatio: r as any }))}
                                        className={`py-1.5 text-[9px] font-bold rounded-[4px] transition-all relative group ${props.config.aspectRatio === r
                                                ? 'bg-zinc-700 text-white shadow-sm ring-1 ring-white/10'
                                                : 'bg-zinc-950 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 border border-transparent hover:border-zinc-700'
                                            }`}
                                    >
                                        {r}
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-900 border border-zinc-700 rounded shadow-lg text-[9px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                            {props.aspectRatioDesc[r]}
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-zinc-700"></div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Resolution Selector */}
                        <div className="pt-3 border-t border-zinc-800/50">
                            <div className="flex justify-between items-center mb-2.5">
                                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wide">Resolution</span>
                                <span className="text-[9px] text-cockpit-accent bg-cockpit-accent/10 px-1.5 py-0.5 rounded font-mono border border-cockpit-accent/20">{props.config.imageSize}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                                {IMAGE_SIZES.map(s => (
                                    <button
                                        key={s}
                                        onClick={() => {
                                            const updates: Partial<GenerationConfig> = { imageSize: s as any };
                                            // Force Pro model for High Res
                                            if (s !== '1K') updates.model = 'gemini-3-pro-image-preview';
                                            props.setConfig(prev => ({ ...prev, ...updates }));
                                        }}
                                        className={`py-1.5 text-[9px] font-bold rounded-[4px] transition-all ${props.config.imageSize === s
                                                ? 'bg-zinc-700 text-white shadow-sm ring-1 ring-white/10'
                                                : 'bg-zinc-950 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 border border-transparent hover:border-zinc-700'
                                            }`}
                                    >
                                        {s}
                                        {s !== '1K' && <span className="absolute -top-1 -right-1 flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span></span>}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide">UI Safe Zones</span>
                            <button
                                onClick={() => props.setShowSafeZone(!props.showSafeZone)}
                                className={`w-7 h-4 rounded-full relative transition-all duration-300 focus:outline-none ${props.showSafeZone ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                            >
                                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${props.showSafeZone ? 'translate-x-3.5 left-0' : 'left-0.5'}`} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide">Frame Guide</span>
                            <button
                                onClick={() => props.setShowFrameGuide(!props.showFrameGuide)}
                                className={`w-7 h-4 rounded-full relative transition-all duration-300 focus:outline-none ${props.showFrameGuide ? 'bg-cockpit-accent' : 'bg-zinc-800'}`}
                            >
                                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${props.showFrameGuide ? 'translate-x-3.5 left-0' : 'left-0.5'}`} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide">Drawing Bounds</span>
                            <button
                                onClick={() => props.setShowDrawingGuides(!props.showDrawingGuides)}
                                className={`w-7 h-4 rounded-full relative transition-all duration-300 focus:outline-none ${props.showDrawingGuides ? 'bg-indigo-500' : 'bg-zinc-800'}`}
                            >
                                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${props.showDrawingGuides ? 'translate-x-3.5 left-0' : 'left-0.5'}`} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
