
import React, { useState, useEffect, useRef } from 'react';
import { 
    BrandDNA, AppMode, VirtualModel, PosePreset, UserQuota, StudioTask, 
    GenerationConfig, StylePreset, OutputFormat, StagePreset, CarouselSlide, 
    GeneratedAsset, TonePreset, ExpressionPreset, AspectRatio, CarouselStyle, ContentLength, CarouselGenerationMode, Campaign,
    AppSettings
} from '../types';
import { useToast } from './ToastSystem';
import { useConfirm } from './ConfirmDialog';
import { StudioSidebarLeft } from './StudioSidebarLeft';
import { StudioSidebarRight } from './StudioSidebarRight';
import { StudioCanvasArea } from './StudioCanvasArea';
import { StudioCarouselMode } from './StudioCarouselMode';
import { StudioCarouselSidebar } from './StudioCarouselSidebar';
import { useCanvasLogic } from '../hooks/useCanvasLogic';
import { generateCreative, editCreative, generateCarouselPlan } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { constructFinalPrompt, constructEditPrompt } from '../utils/promptUtils';
import { CREATIVE_ELEMENTS, MATERIALS, ASPECT_RATIOS } from '../constants';
import { MediaPickerModal } from './MediaPickerModal';

export interface StudioProps {
    brand: BrandDNA;
    availableBrands?: BrandDNA[];
    onSelectBrand?: (id: string) => void;
    activeCampaignId: string | null;
    setActiveCampaignId: (id: string | null) => void;
    mode: AppMode;
    models: VirtualModel[];
    poses: PosePreset[];
    expressions?: ExpressionPreset[];
    settings: AppSettings;
    quota: UserQuota;
    onConsumeCredits: (amount: number) => void;
    tasks: StudioTask[];
    onAddTask: (label: string) => void;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    // New prop for dirty checking
    onInteraction?: () => void;
}

const TABS = [
    { id: 'generate', label: 'Generate' },
    { id: 'inpaint', label: 'Inpaint' },
    { id: 'angles', label: 'Angles' },
    { id: 'material', label: 'Material' },
    { id: 'relight', label: 'Relight' },
    { id: 'edit', label: 'Edit' },
    { id: 'upscale', label: 'Upscale' },
    { id: 'outpaint', label: 'Outpaint' },
    { id: 'live', label: 'Live' },
    { id: 'carousel', label: 'Carousel' }
];

export const Studio: React.FC<StudioProps> = ({ 
    brand, availableBrands, onSelectBrand, activeCampaignId, setActiveCampaignId, mode, models, poses, expressions = [], settings, quota, onConsumeCredits,
    tasks, onAddTask, onToggleTask, onDeleteTask, onInteraction
}) => {
    const { addToast } = useToast();
    const { confirm } = useConfirm();
    
    // --- MAIN STATE ---
    const [activeTab, setActiveTab] = useState('generate');
    
    // PROMPT PARTITIONING: Dictionary to store prompts for each tab independently
    const [tabPrompts, setTabPrompts] = useState<Record<string, string>>({});

    // Helper to access current tab's prompt safely
    const currentPrompt = tabPrompts[activeTab] || '';
    
    // Helper to update current tab's prompt
    const setCurrentPrompt = (val: string) => {
        setTabPrompts(prev => ({
            ...prev,
            [activeTab]: val
        }));
        // Flag workspace as dirty on prompt change
        onInteraction?.();
    };

    const [activeImage, setActiveImage] = useState<string | null>(null);
    const [history, setHistory] = useState<(GeneratedAsset & { displayUrl: string })[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);

    // --- CAROUSEL STATE ---
    const [isCarouselMode, setIsCarouselMode] = useState(false);
    const [carouselSlides, setCarouselSlides] = useState<CarouselSlide[]>([]);
    const [activeSlideId, setActiveSlideId] = useState<string | null>(null);
    const [carouselTopic, setCarouselTopic] = useState('');
    const [slideCount, setSlideCount] = useState(5);
    const [carouselStyle, setCarouselStyle] = useState<CarouselStyle>('standard');
    const [contentLength, setContentLength] = useState<ContentLength>('medium');
    const [carouselGenerationMode, setCarouselGenerationMode] = useState<CarouselGenerationMode>('visual-text');
    const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
    const [isRenderingSlides, setIsRenderingSlides] = useState(false);
    const [showCarouselTextOverlay, setShowCarouselTextOverlay] = useState(false);

    // --- CONFIGURATION STATE ---
    const [config, setConfig] = useState<GenerationConfig>({
        aspectRatio: '1:1',
        imageSize: '1K',
        subjectType: 'product',
        productCategory: 'general',
        backgroundMode: 'new',
        isUltraReal: false,
        model: 'gemini-2.5-flash-image',
        logoVariation: 'primary',
        logoApplicationMethod: 'overlay',
        applyLogo: true // Default to true
    });

    const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
    const [useBrandDNA, setUseBrandDNA] = useState(true);
    const [useStyle, setUseStyle] = useState(true);
    
    // NEW: Toggle for DNA Visuals vs Manual Style
    const [dnaLocked, setDnaLocked] = useState(true);

    // Assets
    const [selectedModel, setSelectedModel] = useState<VirtualModel | null>(null);
    const [productImage, setProductImage] = useState<string | null>(null);
    const [referenceMode, setReferenceMode] = useState<'content' | 'structure' | 'mannequin'>('content');

    // Style
    const [selectedOutputFormat, setSelectedOutputFormat] = useState<OutputFormat | null>(null);
    const [selectedStyle, setSelectedStyle] = useState<StylePreset | null>(null);
    const [styleReferenceImage, setStyleReferenceImage] = useState<string | null>(null);
    const [sketchReferenceImage, setSketchReferenceImage] = useState<string | null>(null);
    
    // Format Specific Configs
    const [infographicConfig, setInfographicConfig] = useState<{ layout: string; elements: string[]; contentStrategy?: string }>({ layout: '', elements: [], contentStrategy: 'text' });
    const [mannequinConfig, setMannequinConfig] = useState<{ style: string; build: string; framing: string }>({ style: 'ghost', build: 'female', framing: 'headless' });
    
    // NEW: Creator Mode & Identity Lab Configs & Ad Config
    const [creatorConfig, setCreatorConfig] = useState<{ platform: string; emotion: string; textSpace: boolean }>({ platform: 'youtube', emotion: 'hype', textSpace: true });
    const [identityConfig, setIdentityConfig] = useState<{ style: string; complexity: string; background: string }>({ style: 'minimalist', complexity: 'simple', background: 'transparent' });
    const [adConfig, setAdConfig] = useState<{ objective: string }>({ objective: 'conversion' });

    const [useFormatTools, setUseFormatTools] = useState(true);

    // Typography & Guides
    const [useCustomFont, setUseCustomFont] = useState(false);
    const [fontDescription, setFontDescription] = useState('');
    const [showSafeZone, setShowSafeZone] = useState(false);
    const [showFrameGuide, setShowFrameGuide] = useState(false);
    const [showDrawingGuides, setShowDrawingGuides] = useState(false);

    // Right Sidebar States
    const [camera, setCamera] = useState({ azimuth: 0, elevation: 0, roll: 0, zoom: 1 });
    const [selectedAngleId, setSelectedAngleId] = useState('eye-level');
    const [isAngleDropdownOpen, setIsAngleDropdownOpen] = useState(false);
    const [customAngleDescription, setCustomAngleDescription] = useState('');
    const [strictConsistency, setStrictConsistency] = useState(true);

    const [relightConfig, setRelightConfig] = useState({ azimuth: 0, elevation: 20, intensity: 80, lightSize: 50, rimLight: false });
    
    const [selectedMaterial, setSelectedMaterial] = useState(MATERIALS[0]);
    const [isMaterialDropdownOpen, setIsMaterialDropdownOpen] = useState(false);
    const [materialRoughness, setMaterialRoughness] = useState(50);
    const [materialDetail, setMaterialDetail] = useState(80);
    const [materialMode, setMaterialMode] = useState<'surface' | 'structure'>('structure');

    const [upscaleFactor, setUpscaleFactor] = useState<'2x' | '4x'>('2x');
    const [outpaintDirection, setOutpaintDirection] = useState<'all' | 'left' | 'right' | 'top' | 'bottom'>('all');
    
    const [liveMode, setLiveMode] = useState<'manual' | 'realtime'>('manual');

    const [selectedTone, setSelectedTone] = useState<TonePreset | null>(null);
    const [selectedStage, setSelectedStage] = useState<StagePreset | null>(null);
    
    const [selectedProps, setSelectedProps] = useState<string[]>([]);
    const [customProp, setCustomProp] = useState('');

    const [selectedPose, setSelectedPose] = useState<string | null>(null);
    const [selectedExpression, setSelectedExpression] = useState<string | null>(null);

    // Media Picker
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [mediaPickerTarget, setMediaPickerTarget] = useState<'product' | 'style' | 'sketch' | 'canvas' | null>(null);

    // Export State
    const [isExportOpen, setIsExportOpen] = useState(false);
    const exportDropdownRef = useRef<HTMLDivElement>(null);

    // HOOKS MUST BE TOP LEVEL - FIX FOR ERROR #300
    const uploadToCanvasRef = useRef<HTMLInputElement>(null);
    const exportRef = useRef<HTMLDivElement>(null); 

    // Load Data
    useEffect(() => {
        StorageService.getAllAssets().then(assets => {
            setHistory(assets.map(a => ({ ...a, displayUrl: a.url })));
        });
        StorageService.getCampaigns().then(c => setCampaigns(c));
    }, []);

    // Close export dropdown on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
                setIsExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const canvasLogic = useCanvasLogic(activeTab, false, '#ffffff', 4, config.aspectRatio, settings.gridSnapping);

    const handleProductUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onInteraction?.(); // Mark dirty
            const reader = new FileReader();
            reader.onload = (ev) => setProductImage(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleCanvasImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onInteraction?.(); // Mark dirty
            const reader = new FileReader();
            reader.onload = (ev) => {
                const result = ev.target?.result as string;
                setActiveImage(result);
                
                // AUTO-DETECT ASPECT RATIO
                const img = new Image();
                img.onload = () => {
                    const ratio = img.width / img.height;
                    let bestMatch: AspectRatio = '1:1';
                    let minDiff = Infinity;
                    
                    ASPECT_RATIOS.forEach(ar => {
                        const [w, h] = ar.split(':').map(Number);
                        const arVal = w / h;
                        const diff = Math.abs(ratio - arVal);
                        if (diff < minDiff) {
                            minDiff = diff;
                            bestMatch = ar as AspectRatio;
                        }
                    });
                    
                    setConfig(prev => ({ ...prev, aspectRatio: bestMatch }));
                    addToast(`Aspect Ratio matched to ${bestMatch}`, 'info');
                };
                img.src = result;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleStyleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onInteraction?.();
            const reader = new FileReader();
            reader.onload = (ev) => setStyleReferenceImage(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSketchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onInteraction?.();
            const reader = new FileReader();
            reader.onload = (ev) => setSketchReferenceImage(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    // --- CLEAR LOGIC ---
    const handleClearDrawings = async () => {
        const confirmed = await confirm({
            title: "Clear Annotations?",
            message: "This will remove all drawings and text from the canvas. The base image will remain.",
            confirmLabel: "Clear Annotations",
            variant: 'danger'
        });
        if (confirmed) {
            // requestClearCanvas in useCanvasLogic clears layers & text overlays
            canvasLogic.requestClearCanvas();
            addToast("Annotations cleared", 'info');
        }
    };

    const handleResetViewport = async () => {
        const confirmed = await confirm({
            title: "Reset Viewport?",
            message: "This will remove the image and all annotations from the viewport. The image will remain in your history.",
            confirmLabel: "Reset All",
            variant: 'danger'
        });
        if (confirmed) {
            canvasLogic.requestClearCanvas();
            setActiveImage(null);
            addToast("Viewport reset", 'info');
        }
    };

    // --- SAVE LIVE CANVAS ---
    const handleSaveLiveCanvas = async () => {
        try {
            const dataUrl = canvasLogic.getCompositeCanvas();
            if (!dataUrl) {
                addToast("Canvas is empty", 'error');
                return;
            }
            
            // For live canvas, we might want to save it as a new asset
            const newAsset: GeneratedAsset = {
                id: Date.now().toString(),
                url: dataUrl,
                prompt: "Live Canvas Session",
                timestamp: Date.now(),
                model: 'canvas-capture',
                aspectRatio: config.aspectRatio,
                brandId: brand.id,
                campaignId: activeCampaignId || undefined,
                isStarred: false // Default to history, can star later
            };
            
            await StorageService.saveAsset(newAsset);
            setHistory(prev => [ { ...newAsset, displayUrl: dataUrl }, ...prev ]);
            addToast("Canvas saved to History", 'success');
        } catch (e) {
            console.error(e);
            addToast("Failed to save canvas", 'error');
        }
    };

    // --- HISTORY ACTIONS ---
    const handleToggleHistoryStar = async (id: string) => {
        const asset = history.find(a => a.id === id);
        if (asset) {
            const updated = { ...asset, isStarred: !asset.isStarred };
            await StorageService.saveAsset(updated);
            setHistory(prev => prev.map(a => a.id === id ? { ...a, isStarred: !a.isStarred } : a));
            addToast(updated.isStarred ? "Asset Starred" : "Asset Unstarred", 'info');
        }
    };

    const handleToggleHistoryArchive = async (id: string) => {
        const asset = history.find(a => a.id === id);
        if (asset) {
            const updated = { ...asset, isHidden: !asset.isHidden };
            await StorageService.saveAsset(updated);
            setHistory(prev => prev.map(a => a.id === id ? { ...a, isHidden: !a.isHidden } : a));
            addToast(updated.isHidden ? "Asset Archived" : "Asset Restored", 'info');
        }
    };

    const handleDeleteHistory = async (id: string) => {
        const shouldDelete = await confirm({
            title: "Delete Asset?",
            message: "This cannot be undone.",
            confirmLabel: "Delete",
            variant: "danger"
        });
        if (shouldDelete) {
            await StorageService.deleteAsset(id);
            setHistory(h => h.filter(x => x.id !== id));
            if (activeImage === history.find(a => a.id === id)?.displayUrl) {
                setActiveImage(null);
            }
            addToast("Asset Deleted", 'success');
        }
    };

    // --- EXPORT LOGIC ---
    const mergeImages = (bgUrl: string, fgUrl: string): Promise<string> => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const imgBg = new Image();
            const imgFg = new Image();
            
            imgBg.crossOrigin = "Anonymous";
            imgFg.crossOrigin = "Anonymous";

            imgBg.onload = () => {
                canvas.width = imgBg.width;
                canvas.height = imgBg.height;
                ctx?.drawImage(imgBg, 0, 0);
                
                imgFg.onload = () => {
                    ctx?.drawImage(imgFg, 0, 0, canvas.width, canvas.height); 
                    resolve(canvas.toDataURL('image/png'));
                }
                // Handle case where overlay might fail loading or be empty
                imgFg.onerror = () => resolve(canvas.toDataURL('image/png'));
                imgFg.src = fgUrl;
            };
            imgBg.src = bgUrl;
        });
    };

    const performExport = async (type: 'combined' | 'overlay' | 'image') => {
        setIsExportOpen(false);
        
        if (!activeImage && type !== 'overlay') {
            addToast('No base image to export', 'error');
            return;
        }

        try {
            let finalUrl = activeImage;

            if (type === 'image') {
                // Already activeImage, just ensure it's not null
            } else if (type === 'overlay') {
                const overlayUrl = canvasLogic.getCompositeCanvas();
                if (!overlayUrl) {
                    addToast('No overlay content found', 'error');
                    return;
                }
                finalUrl = overlayUrl;
            } else if (type === 'combined') {
                const overlayUrl = canvasLogic.getCompositeCanvas();
                if (activeImage && overlayUrl) {
                    finalUrl = await mergeImages(activeImage, overlayUrl);
                }
            }

            if (finalUrl) {
                const link = document.createElement('a');
                link.href = finalUrl;
                link.download = `kairos_export_${type}_${Date.now()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                addToast('Export Successful', 'success');
            }
        } catch (e) {
            console.error(e);
            addToast('Export Failed', 'error');
        }
    };

    // --- OUTPAINT PADDING HELPER ---
    const padImage = async (dataUrl: string, direction: string): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) { reject("Canvas error"); return; }

                // Determine new dimensions and offset
                let newW = img.width;
                let newH = img.height;
                let dx = 0;
                let dy = 0;

                // Pad by 50% of the relevant dimension or a fixed amount (e.g., 512px)
                // For high-res images, 512px is reasonable. For small, maybe 50%.
                // Let's perform a proportional expansion to maintain aspect ratio logic for 'all',
                // or extend specific sides. 
                const padAmount = Math.max(512, Math.min(img.width, img.height) * 0.5);

                if (direction === 'all') {
                    newW = img.width + (padAmount * 2);
                    newH = img.height + (padAmount * 2);
                    dx = padAmount;
                    dy = padAmount;
                } else if (direction === 'top') {
                    newH = img.height + padAmount;
                    dy = padAmount; // Push image down
                } else if (direction === 'bottom') {
                    newH = img.height + padAmount;
                    dy = 0; // Image at top
                } else if (direction === 'left') {
                    newW = img.width + padAmount;
                    dx = padAmount; // Push image right
                } else if (direction === 'right') {
                    newW = img.width + padAmount;
                    dx = 0; // Image at left
                }

                canvas.width = newW;
                canvas.height = newH;

                // Fill with transparency (or specific mask color if needed, but transparent is standard for outpaint)
                ctx.clearRect(0, 0, newW, newH);
                
                // Draw original image
                ctx.drawImage(img, dx, dy);

                resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = reject;
            img.src = dataUrl;
        });
    };

    // --- GENERATION LOGIC ---
    const handleGenerate = async () => {
        onInteraction?.(); // Mark dirty on generate attempt
        if (quota.credits < 1) {
            addToast('Insufficient credits.', 'error');
            return;
        }

        setIsProcessing(true);
        try {
            // Campaign Context
            let campaignContext = "";
            if (activeCampaignId) {
                const campaign = campaigns.find(c => c.id === activeCampaignId);
                if (campaign) {
                    campaignContext = `\n[CAMPAIGN CONTEXT]: ${campaign.name} - ${campaign.brief}\nVisual Theme: ${campaign.theme}`;
                }
            }

            // USE ISOLATED TAB PROMPT
            const finalPrompt = constructFinalPrompt({
                activeTab, prompt: currentPrompt + campaignContext, selectedAngle: selectedAngleId, customAngleDescription, strictConsistency, camera,
                upscaleFactor, outpaintDirection, relightConfig, materialMode, selectedMaterial, materialRoughness, materialDetail,
                selectedTone, selectedOutputFormat, selectedProps, selectedPose, selectedExpression, selectedStage, infographicConfig, useFormatTools,
                isUltraReal: config.isUltraReal, availablePoses: poses, availableExpressions: expressions, activeTasks: tasks,
                config: config, 
                mannequinConfig: mannequinConfig,
                creatorConfig: creatorConfig, 
                identityConfig: identityConfig, 
                adConfig: adConfig,
                selectedStyle: selectedStyle, // Pass style for prompt gen
                dnaLocked: dnaLocked // Pass lock state
            });

            // --- CRITICAL FIX FOR BASE IMAGE SELECTION ---
            // 1. GENERATE TAB: Uses Sidebar Product Image (productImage).
            // 2. MODIFICATION TABS (Angles, Material, Relight, Outpaint): Use the ACTIVE CANVAS IMAGE (activeImage) as source.
            let sourceImageToUse = productImage;
            if (['angles', 'material', 'relight', 'outpaint'].includes(activeTab) && activeImage) {
                // If Outpaint, preprocess image by padding it
                if (activeTab === 'outpaint') {
                    try {
                        sourceImageToUse = await padImage(activeImage, outpaintDirection);
                    } catch (e) {
                        console.error("Padding failed", e);
                        addToast("Failed to prepare expansion canvas.", 'error');
                        return;
                    }
                } else {
                    sourceImageToUse = activeImage;
                }
            }

            // Determine Effective Logo based on Config
            let logoToUse = brand.logo; // Default
            if (config.logoVariation === 'icon' && brand.logoIcon) logoToUse = brand.logoIcon;
            if (config.logoVariation === 'wordmark' && brand.logoWordmark) logoToUse = brand.logoWordmark;
            if (config.logoVariation === 'alt' && brand.logoAlt) logoToUse = brand.logoAlt;

            const resultUrl = await generateCreative(
                finalPrompt, 
                sourceImageToUse, // Correct logic applied
                brand, 
                selectedStyle, 
                config, 
                mode, 
                useBrandDNA,
                useCustomFont ? fontDescription : undefined,
                selectedModel,
                selectedStage,
                styleReferenceImage,
                referenceMode,
                sketchReferenceImage,
                logoToUse // Pass selected logo
            );

            setActiveImage(resultUrl);
            
            // Save to history
            const newAsset: GeneratedAsset = {
                id: Date.now().toString(),
                url: resultUrl,
                prompt: finalPrompt,
                timestamp: Date.now(),
                model: config.model || 'gemini-2.5-flash-image',
                aspectRatio: config.aspectRatio,
                brandId: brand.id,
                campaignId: activeCampaignId || undefined,
                isStarred: false
            };
            await StorageService.saveAsset(newAsset);
            setHistory(prev => [ { ...newAsset, displayUrl: resultUrl }, ...prev ]);
            
            onConsumeCredits(config.model === 'gemini-3-pro-image-preview' ? 4 : 1);
            addToast('Asset Generated Successfully', 'success');

        } catch (error: any) {
            addToast(error.message || 'Generation failed', 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleEdit = async () => {
        onInteraction?.(); // Mark dirty
        if (!activeImage) return;
        if (quota.credits < 1) return;

        setIsProcessing(true);
        try {
            // USE ISOLATED TAB PROMPT (currentPrompt is editPrompt for Edit tab)
            const finalEditPrompt = constructEditPrompt(currentPrompt, selectedProps, selectedTone, activeTab);
            
            let mask = null;
            if (activeTab === 'inpaint') {
                mask = canvasLogic.getCroppedMask();
            }

            // --- CRITICAL FIX FOR INPAINT ASPECT RATIO ---
            // Pass the current config aspect ratio to force the output to match.
            const resultUrl = await editCreative(activeImage, finalEditPrompt, mask, brand, config.aspectRatio);
            setActiveImage(resultUrl);
             // Save to history
             const newAsset: GeneratedAsset = {
                id: Date.now().toString(),
                url: resultUrl,
                prompt: finalEditPrompt,
                timestamp: Date.now(),
                model: 'gemini-2.5-flash-image',
                aspectRatio: config.aspectRatio,
                brandId: brand.id,
                campaignId: activeCampaignId || undefined,
                isStarred: false
            };
            await StorageService.saveAsset(newAsset);
            setHistory(prev => [ { ...newAsset, displayUrl: resultUrl }, ...prev ]);
            
            onConsumeCredits(1);
            addToast('Edit Complete', 'success');
        } catch (error: any) {
            addToast(error.message || 'Edit failed', 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    // --- CAROUSEL LOGIC ---
    const handleGenerateCarouselPlan = async () => {
        if (!carouselTopic) return;
        onInteraction?.();
        setIsGeneratingPlan(true);
        try {
            const plan = await generateCarouselPlan(carouselTopic, slideCount, brand, 'Professional', carouselStyle, contentLength);
            setCarouselSlides(plan);
            if (plan.length > 0) setActiveSlideId(plan[0].id);
        } catch (e) {
            addToast('Failed to generate plan', 'error');
        } finally {
            setIsGeneratingPlan(false);
        }
    };

    const handleRenderSlide = async (slide: CarouselSlide) => {
        onInteraction?.();
        const index = carouselSlides.findIndex(s => s.id === slide.id);
        if (index === -1) return;

        const updatedSlides = [...carouselSlides];
        updatedSlides[index] = { ...slide, isGenerating: true };
        setCarouselSlides(updatedSlides);

        try {
            // Determine effective logo for slides as well
            let logoToUse = brand.logo; 
            if (config.logoVariation === 'icon' && brand.logoIcon) logoToUse = brand.logoIcon;
            if (config.logoVariation === 'wordmark' && brand.logoWordmark) logoToUse = brand.logoWordmark;
            if (config.logoVariation === 'alt' && brand.logoAlt) logoToUse = brand.logoAlt;

            const result = await generateCreative(
                slide.visualPrompt, 
                null, 
                brand, 
                selectedStyle, 
                config, // Use config aspect ratio
                mode, 
                useBrandDNA,
                undefined,
                undefined,
                undefined,
                undefined,
                'content',
                undefined,
                logoToUse
            );
            
            setCarouselSlides(prev => prev.map(s => s.id === slide.id ? { ...s, imageUrl: result, isGenerating: false } : s));
            onConsumeCredits(1);
        } catch (e) {
            addToast('Slide render failed', 'error');
            setCarouselSlides(prev => prev.map(s => s.id === slide.id ? { ...s, isGenerating: false } : s));
        }
    };

    const handleRenderAllSlides = async () => {
        onInteraction?.();
        setIsRenderingSlides(true);
        for (const slide of carouselSlides) {
            if (!slide.imageUrl) {
                await handleRenderSlide(slide);
            }
        }
        setIsRenderingSlides(false);
    };

    // --- PROPS & SUGGESTIONS ---
    const filteredElements = CREATIVE_ELEMENTS;
    const smartSuggestions = ['Studio Lighting', 'Minimalist', '4k', 'Trending'];

    const toggleProp = (p: string) => {
        setSelectedProps(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
    };

    const addCustomProp = () => {
        if (customProp && !selectedProps.includes(customProp)) {
            setSelectedProps([...selectedProps, customProp]);
            setCustomProp('');
        }
    };

    // --- MEDIA PICKER ---
    const handleMediaSelect = (asset: GeneratedAsset) => {
        onInteraction?.();
        if (mediaPickerTarget === 'product') setProductImage(asset.url);
        else if (mediaPickerTarget === 'style') setStyleReferenceImage(asset.url);
        else if (mediaPickerTarget === 'sketch') setSketchReferenceImage(asset.url);
        else if (mediaPickerTarget === 'canvas') {
            setActiveImage(asset.url);
            
            // AUTO DETECT FOR VAULT PICK
            const img = new Image();
            img.onload = () => {
                const ratio = img.width / img.height;
                let bestMatch: AspectRatio = '1:1';
                let minDiff = Infinity;
                ASPECT_RATIOS.forEach(ar => {
                    const [w, h] = ar.split(':').map(Number);
                    const diff = Math.abs(ratio - (w/h));
                    if (diff < minDiff) { minDiff = diff; bestMatch = ar as AspectRatio; }
                });
                setConfig(prev => ({ ...prev, aspectRatio: bestMatch }));
            };
            img.src = asset.url;
        }
        setIsMediaPickerOpen(false);
        setMediaPickerTarget(null);
    };

    const handleHistorySelect = (asset: GeneratedAsset) => {
        setActiveImage(asset.url);
        
        // Auto detect here too
        const img = new Image();
        img.onload = () => {
            const ratio = img.width / img.height;
            let bestMatch: AspectRatio = '1:1';
            let minDiff = Infinity;
            ASPECT_RATIOS.forEach(ar => {
                const [w, h] = ar.split(':').map(Number);
                const diff = Math.abs(ratio - (w/h));
                if (diff < minDiff) { minDiff = diff; bestMatch = ar as AspectRatio; }
            });
            setConfig(prev => ({ ...prev, aspectRatio: bestMatch }));
        };
        img.src = asset.url;
    };

    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        setIsCarouselMode(tabId === 'carousel');
    };

    // --- LIVE CANVAS INIT ---
    const handleInitializeLiveCanvas = () => {
        try {
            const canvas = document.createElement('canvas');
            // Parse aspect ratio to determine size
            const [wRatio, hRatio] = config.aspectRatio.split(':').map(Number);
            const baseSize = 1024;
            let width = baseSize;
            let height = baseSize;
            
            if (wRatio && hRatio) {
                if (wRatio > hRatio) {
                    height = Math.round(width * (hRatio / wRatio));
                } else {
                    width = Math.round(height * (wRatio / hRatio));
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, width, height);
                const url = canvas.toDataURL('image/png');
                setActiveImage(url);
                addToast('Blank Canvas Initialized', 'success');
            }
        } catch (e) {
            console.error("Failed to init canvas", e);
            addToast('Failed to initialize canvas', 'error');
        }
    };

    return (
        <div className="flex h-full bg-cockpit-bg overflow-hidden">
            <StudioSidebarLeft 
                brand={brand} availableBrands={availableBrands} onSelectBrand={onSelectBrand}
                activeCampaignId={activeCampaignId} setActiveCampaignId={setActiveCampaignId} campaigns={campaigns}
                mode={mode}
                isBrandDropdownOpen={isBrandDropdownOpen} setIsBrandDropdownOpen={setIsBrandDropdownOpen}
                useBrandDNA={useBrandDNA} setUseBrandDNA={setUseBrandDNA}
                useStyle={useStyle} setUseStyle={setUseStyle}
                dnaLocked={dnaLocked} setDnaLocked={setDnaLocked}
                
                config={config} setConfig={setConfig}
                selectedModel={selectedModel} setSelectedModel={setSelectedModel} models={models}
                productImage={productImage} onProductUpload={handleProductUpload} requestRemoveProduct={(e) => { e.stopPropagation(); setProductImage(null); }}
                referenceMode={referenceMode} setReferenceMode={setReferenceMode}
                
                selectedOutputFormat={selectedOutputFormat} setSelectedOutputFormat={setSelectedOutputFormat}
                selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle}
                styleReferenceImage={styleReferenceImage} setStyleReferenceImage={setStyleReferenceImage}
                sketchReferenceImage={sketchReferenceImage} setSketchReferenceImage={setSketchReferenceImage}
                onStyleUpload={handleStyleUpload} onSketchUpload={handleSketchUpload}
                
                infographicConfig={infographicConfig} setInfographicConfig={setInfographicConfig}
                mannequinConfig={mannequinConfig} setMannequinConfig={setMannequinConfig}
                creatorConfig={creatorConfig} setCreatorConfig={setCreatorConfig}
                identityConfig={identityConfig} setIdentityConfig={setIdentityConfig}
                adConfig={adConfig} setAdConfig={setAdConfig}
                useFormatTools={useFormatTools} setUseFormatTools={setUseFormatTools}
                
                useCustomFont={useCustomFont} setUseCustomFont={setUseCustomFont}
                fontDescription={fontDescription} setFontDescription={setFontDescription}
                showSafeZone={showSafeZone} setShowSafeZone={setShowSafeZone}
                showFrameGuide={showFrameGuide} setShowFrameGuide={setShowFrameGuide}
                showDrawingGuides={showDrawingGuides} setShowDrawingGuides={setShowDrawingGuides}
                aspectRatioDesc={{ '1:1': 'Square', '16:9': 'Landscape', '9:16': 'Portrait', '4:3': 'Standard', '3:4': 'Tall', '2:3': 'Classic', '3:2': 'Wide', '4:5': 'Social', '21:9': 'Cinema' }}
                onOpenPicker={(t) => { setMediaPickerTarget(t); setIsMediaPickerOpen(true); }}
            />

            <div className="flex-1 flex flex-col relative z-0 min-w-0">
                {/* TOP TAB BAR */}
                <div className="h-12 bg-[#0c0c0e] border-b border-cockpit-border flex items-center px-4 justify-between shrink-0 z-30">
                    <div className="flex gap-1 overflow-x-auto no-scrollbar">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                                    activeTab === tab.id ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* EXPORT BUTTON */}
                    <div className="relative" ref={exportDropdownRef}>
                        <button
                            onClick={() => setIsExportOpen(!isExportOpen)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4 4m4 4V4"></path></svg>
                            Export
                        </button>

                        {isExportOpen && (
                            <div className="absolute top-full right-0 mt-2 w-48 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 p-1 animate-in fade-in zoom-in-95">
                                <button onClick={() => performExport('combined')} className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2">
                                    <span className="text-lg">🖼️</span> Combined Image
                                </button>
                                <button onClick={() => performExport('overlay')} className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2">
                                    <span className="text-lg">🖌️</span> Overlay Only
                                </button>
                                <button onClick={() => performExport('image')} className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2">
                                    <span className="text-lg">📷</span> Image Only
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* WORKSPACE */}
                {isCarouselMode ? (
                    <div className="flex-1 flex overflow-hidden">
                        <StudioCarouselMode 
                            slides={carouselSlides} 
                            activeSlideId={activeSlideId} 
                            setActiveSlideId={setActiveSlideId}
                            onRegenerateSlide={handleRenderSlide}
                            aspectRatio={config.aspectRatio}
                            showTextOverlay={showCarouselTextOverlay}
                            setShowTextOverlay={setShowCarouselTextOverlay}
                        />
                        <StudioCarouselSidebar 
                            topic={carouselTopic} setTopic={setCarouselTopic}
                            slideCount={slideCount} setSlideCount={setSlideCount}
                            carouselStyle={carouselStyle} setCarouselStyle={setCarouselStyle}
                            contentLength={contentLength} setContentLength={setContentLength}
                            carouselGenerationMode={carouselGenerationMode} setCarouselGenerationMode={setCarouselGenerationMode}
                            isGeneratingPlan={isGeneratingPlan} onGeneratePlan={handleGenerateCarouselPlan}
                            slides={carouselSlides} isRendering={isRenderingSlides} onRenderSlides={handleRenderAllSlides}
                            onUpdateSlide={(id, updates) => setCarouselSlides(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))}
                            
                            // Use unified prompts for carousel global override
                            editPrompt={currentPrompt} setEditPrompt={setCurrentPrompt}
                            prompt={currentPrompt} setPrompt={setCurrentPrompt}
                            
                            selectedTone={selectedTone} setSelectedTone={setSelectedTone}
                            selectedStage={selectedStage} setSelectedStage={setSelectedStage}
                            smartSuggestions={smartSuggestions}
                            selectedProps={selectedProps} toggleProp={toggleProp}
                            customProp={customProp} setCustomProp={setCustomProp} addCustomProp={addCustomProp}
                            filteredElements={filteredElements}
                            config={config} setConfig={setConfig}
                        />
                    </div>
                ) : (
                    <div className="flex-1 flex overflow-hidden">
                        <StudioCanvasArea 
                            activeTab={activeTab} setActiveTab={setActiveTab}
                            activeImage={activeImage}
                            {...canvasLogic} 
                            // New Props for split clear
                            onClearAnnotations={handleClearDrawings}
                            onResetViewport={handleResetViewport}
                            
                            uploadToCanvasRef={uploadToCanvasRef} 
                            handleCanvasUpload={handleCanvasImageUpload} 
                            aspectRatio={config.aspectRatio}
                            showDrawingGuides={showDrawingGuides}
                            showFrameGuide={showFrameGuide}
                            showSafeZone={showSafeZone}
                            history={history}
                            setGeneratedImage={setActiveImage}
                            deleteHistoryItem={handleDeleteHistory}
                            toggleHistoryItemVisibility={handleToggleHistoryArchive}
                            toggleHistoryItemStar={handleToggleHistoryStar}
                            exportRef={exportRef}
                            isExportMenuOpen={false} setIsExportMenuOpen={() => {}}
                            handleExport={() => {}}
                            brand={brand}
                            onOpenPicker={() => { setMediaPickerTarget('canvas'); setIsMediaPickerOpen(true); }}
                            onSelectHistoryItem={handleHistorySelect}
                            
                            // Pass outpaint direction to canvas for visual feedback
                            outpaintDirection={outpaintDirection}
                        />
                        <StudioSidebarRight 
                            activeTab={activeTab}
                            camera={camera} setCamera={(k,v) => setCamera(p => ({...p, [k]: v}))}
                            selectedAngleId={selectedAngleId} onSelectAngleId={setSelectedAngleId}
                            isAngleDropdownOpen={isAngleDropdownOpen} setIsAngleDropdownOpen={setIsAngleDropdownOpen}
                            customAngleDescription={customAngleDescription} setCustomAngleDescription={setCustomAngleDescription}
                            strictConsistency={strictConsistency} setStrictConsistency={setStrictConsistency}
                            relightConfig={relightConfig} setRelightConfig={setRelightConfig}
                            selectedMaterial={selectedMaterial} setSelectedMaterial={setSelectedMaterial}
                            isMaterialDropdownOpen={isMaterialDropdownOpen} setIsMaterialDropdownOpen={setIsMaterialDropdownOpen}
                            materialRoughness={materialRoughness} setMaterialRoughness={setMaterialRoughness}
                            materialDetail={materialDetail} setMaterialDetail={setMaterialDetail}
                            materialMode={materialMode} setMaterialMode={setMaterialMode}
                            upscaleFactor={upscaleFactor} setUpscaleFactor={setUpscaleFactor}
                            outpaintDirection={outpaintDirection} setOutpaintDirection={setOutpaintDirection}
                            liveMode={liveMode} setLiveMode={setLiveMode} onInitializeLive={handleInitializeLiveCanvas}
                            
                            // Pass Save Handler for Live Mode
                            onSaveLiveCanvas={handleSaveLiveCanvas}

                            // PASS UNIFIED TAB-SPECIFIC PROMPT
                            editPrompt={currentPrompt} 
                            setEditPrompt={setCurrentPrompt}
                            prompt={currentPrompt} 
                            setPrompt={setCurrentPrompt}
                            
                            selectedTone={selectedTone} setSelectedTone={setSelectedTone}
                            selectedStage={selectedStage} setSelectedStage={setSelectedStage}
                            smartSuggestions={smartSuggestions}
                            selectedProps={selectedProps} toggleProp={toggleProp}
                            customProp={customProp} setCustomProp={setCustomProp} addCustomProp={addCustomProp}
                            filteredElements={filteredElements}
                            config={config} setConfig={setConfig}
                            handleEdit={handleEdit} handleGenerate={handleGenerate} isProcessing={isProcessing}
                            poses={poses} selectedPose={selectedPose} setSelectedPose={setSelectedPose}
                            expressions={expressions} selectedExpression={selectedExpression} setSelectedExpression={setSelectedExpression}
                            tasks={tasks} onAddTask={onAddTask} onToggleTask={onToggleTask} onDeleteTask={onDeleteTask}
                            history={history}
                            onHistorySelect={handleHistorySelect}
                            onHistoryToggleStar={handleToggleHistoryStar}
                            onHistoryToggleArchive={handleToggleHistoryArchive}
                            onHistoryDelete={handleDeleteHistory}
                            
                            // NEW: Pass visual state & brand for Onyx AI prompt enhancer
                            activeImage={activeImage}
                            productImage={productImage}
                            brand={brand}
                            selectedStyle={selectedStyle}
                        />
                    </div>
                )}
            </div>

            {isMediaPickerOpen && (
                <MediaPickerModal 
                    onClose={() => setIsMediaPickerOpen(false)}
                    onSelect={handleMediaSelect}
                />
            )}
        </div>
    );
};
