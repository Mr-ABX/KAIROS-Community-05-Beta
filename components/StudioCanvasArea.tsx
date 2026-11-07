
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { GeneratedAsset, AspectRatio, BrandDNA, TextOverlay } from '../types';
import { StudioCanvasToolbar } from './StudioCanvasToolbar';
import { StudioCanvasHistory } from './StudioCanvasHistory';

interface Layer {
    id: string;
    name: string;
    visible: boolean;
    opacity: number;
}

interface StudioCanvasAreaProps {
    activeTab: string;
    setActiveTab: (t: any) => void;
    activeImage: string | null;
    zoom: number;
    setZoom: (z: any) => void;
    pan: { x: number, y: number };
    setPan: (p: any) => void;
    resetView: () => void;
    
    drawTool: 'cursor' | 'brush' | 'eraser';
    setDrawTool: (t: 'cursor' | 'brush' | 'eraser') => void;
    brushSize: number;
    setBrushSize: (s: number) => void;
    brushColor: string;
    setBrushColor: (c: string) => void;
    isAnnotateMode: boolean;
    setIsAnnotateMode: (v: boolean) => void;
    
    showLayerPanel: boolean;
    setShowLayerPanel: (v: boolean) => void;
    layers: Layer[];
    activeLayerId: string;
    setActiveLayerId: (id: string) => void;
    addLayer: () => void;
    deleteLayer: (id: string) => void;
    toggleLayerVisibility: (id: string) => void;
    updateLayerOpacity: (id: string, opacity: number) => void;
    startRenaming: (l: Layer) => void;
    saveLayerName: () => void;
    editingLayerId: string | null;
    tempLayerName: string;
    setTempLayerName: (s: string) => void;
    setEditingLayerId: (id: string | null) => void;
    
    clearActiveLayer: () => void;
    undo: () => void;
    redo: () => void;
    historyStackLength: number;
    redoStackLength: number;
    
    // Updated Prop Interface
    onClearAnnotations: () => void;
    onResetViewport: () => void;
    
    uploadToCanvasRef: React.RefObject<HTMLInputElement | null>;
    handleCanvasUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    
    containerRef: React.RefObject<HTMLDivElement | null>;
    brushCursorRef: React.RefObject<HTMLDivElement | null>;
    imageRef: React.RefObject<HTMLImageElement | null>;
    layerRefs: React.MutableRefObject<Map<string, HTMLCanvasElement>>;
    
    onWheel: (e: React.WheelEvent) => void;
    onMouseDown: (e: React.MouseEvent) => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseUp: (e: React.MouseEvent) => void;
    onMouseLeave: (e: any) => void;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: any) => void;
    
    aspectRatio: AspectRatio;
    showDrawingGuides: boolean;
    showFrameGuide: boolean;
    showSafeZone: boolean;
    
    history: (GeneratedAsset & { displayUrl: string })[];
    setGeneratedImage?: (url: string) => void;
    deleteHistoryItem?: (id: string) => void;
    toggleHistoryItemVisibility?: (id: string) => void;
    toggleHistoryItemStar?: (id: string) => void;
    
    exportRef?: React.RefObject<HTMLDivElement | null>;
    isExportMenuOpen?: boolean;
    setIsExportMenuOpen?: (v: boolean) => void;
    handleExport?: (type: 'flat' | 'layer' | 'combined') => void;

    brand?: BrandDNA;
    textOverlays: TextOverlay[];
    activeTextId: string | null;
    setActiveTextId: (id: string | null) => void;
    addTextOverlay: (text?: string) => void;
    updateTextOverlay: (id: string, updates: Partial<TextOverlay>) => void;
    deleteTextOverlay: (id: string) => void;
    startTextDrag: (e: React.MouseEvent, id: string) => void;

    onOpenPicker: () => void;
    onSelectHistoryItem: (asset: GeneratedAsset) => void;
    
    // Outpaint Prop
    outpaintDirection?: 'all' | 'left' | 'right' | 'top' | 'bottom';
}

// Helper to calculate numerical aspect ratio for CSS style
const getAspectRatioValue = (ratio: AspectRatio) => {
    const [w, h] = ratio.split(':').map(Number);
    return `${w} / ${h}`;
};

export const StudioCanvasArea: React.FC<StudioCanvasAreaProps> = (props) => {
    const [editingTextId, setEditingTextId] = useState<string | null>(null);
    const textResizeRef = useRef<{ id: string, startY: number, startSize: number } | null>(null);
    const [isMaskVisible, setIsMaskVisible] = useState(true); // Toggle for mask visibility

    const showFloatingBrushTools = (props.isAnnotateMode || props.activeTab === 'inpaint');
    const isInpaintMode = props.activeTab === 'inpaint';
    const isOutpaintMode = props.activeTab === 'outpaint';

    // Handle Text Resize Logic
    useEffect(() => {
        const handleResizeMove = (e: MouseEvent) => {
            if (textResizeRef.current) {
                const { id, startY, startSize } = textResizeRef.current;
                const delta = (e.clientY - startY);
                // Drag down to increase size, up to decrease
                const newSize = Math.max(10, startSize + delta);
                props.updateTextOverlay(id, { fontSize: newSize });
            }
        };

        const handleResizeUp = () => {
            if (textResizeRef.current) {
                textResizeRef.current = null;
            }
        };

        if (textResizeRef.current) {
            window.addEventListener('mousemove', handleResizeMove);
            window.addEventListener('mouseup', handleResizeUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleResizeMove);
            window.removeEventListener('mouseup', handleResizeUp);
        };
    }, [textResizeRef.current, props.updateTextOverlay]); 

    const startTextResize = (e: React.MouseEvent, id: string, currentSize: number) => {
        e.stopPropagation();
        textResizeRef.current = { id, startY: e.clientY, startSize: currentSize };
    };

    // --- PHANTOM ZONE LOGIC ---
    // Calculates the styles for the inner content wrapper based on outpaint direction
    const contentStyle = useMemo(() => {
        if (!isOutpaintMode || !props.activeImage) return { inset: '0px' };

        // We simulate "padding" by shrinking the content area within the locked container
        // The container represents the "New Extended Canvas". 
        // The inner content is the "Original Image".
        switch(props.outpaintDirection) {
            case 'all': 
                return { top: '20%', bottom: '20%', left: '20%', right: '20%' }; // Center, 60% size
            case 'top': 
                return { top: '30%', bottom: '0%', left: '0%', right: '0%' }; // Bottom aligned, top empty
            case 'bottom': 
                return { top: '0%', bottom: '30%', left: '0%', right: '0%' }; // Top aligned, bottom empty
            case 'left': 
                return { top: '0%', bottom: '0%', left: '30%', right: '0%' }; // Right aligned, left empty
            case 'right': 
                return { top: '0%', bottom: '0%', left: '0%', right: '30%' }; // Left aligned, right empty
            default:
                return { inset: '0px' };
        }
    }, [isOutpaintMode, props.outpaintDirection, props.activeImage]);

    // Helper to get dynamic label for upload box
    const getUploadLabel = () => {
        switch(props.activeTab) {
            case 'inpaint': return 'Upload Inpaint Base Image';
            case 'edit': return 'Upload Edit Base Image';
            case 'material': return 'Upload Material Base Image';
            case 'relight': return 'Upload Lighting Base Image';
            case 'upscale': return 'Upload Upscale Base Image';
            case 'outpaint': return 'Upload Outpaint Base Image';
            case 'generate': return 'Upload Base Image'; // Generic for Gen tab
            default: return 'Upload Base Image';
        }
    };

    // Calculate Container Dimensions based on Aspect Ratio
    const containerDimensions = useMemo(() => {
        const [w, h] = props.aspectRatio.split(':').map(Number);
        const ratio = w / h;
        const isLandscape = ratio > 1;
        
        return {
            aspectRatio: `${w} / ${h}`,
            // If landscape, limit by width relative to viewport
            // If portrait, limit by height relative to viewport
            // This ensures it doesn't blow up the screen while respecting ratio
            ...(isLandscape ? { width: '60vw', maxWidth: '1000px' } : { height: '60vh', maxHeight: '800px' }),
            
            // Hard constraints to keep it inside the workspace
            maxWidth: '80vw',
            maxHeight: '75vh',
            minWidth: '320px', 
            minHeight: '320px'
        };
    }, [props.aspectRatio]);

    return (
        <div className="flex-1 bg-black relative flex flex-col min-w-0 z-10">
            <div
                className="flex-1 relative overflow-hidden bg-[#0c0c0e] select-none touch-none"
                onWheel={props.onWheel}
                onMouseDown={props.onMouseDown}
                onMouseMove={props.onMouseMove}
                onMouseUp={props.onMouseUp}
                onMouseLeave={props.onMouseLeave}
                onTouchStart={props.onTouchStart}
                onTouchMove={props.onTouchMove}
                onTouchEnd={props.onTouchEnd}
                ref={props.containerRef as React.RefObject<HTMLDivElement>}
                style={{ cursor: (props.drawTool !== 'cursor') ? 'none' : 'default' }}
            >
                <div ref={props.brushCursorRef as React.RefObject<HTMLDivElement>} className="pointer-events-none fixed rounded-full z-50 transition-opacity duration-75 opacity-0 border border-black/20 shadow-sm" />

                <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                    style={{
                        backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                        backgroundPosition: `${props.pan.x}px ${props.pan.y}px`
                    }}
                />

                <div
                    className="w-full h-full flex items-center justify-center transition-transform duration-75 ease-out origin-center p-12"
                    style={{ transform: `translate(${props.pan.x}px, ${props.pan.y}px) scale(${props.zoom})` }}
                >
                    {/* 
                        LOCKED CONTAINER - Acts as the FINAL CANVAS (Extended Size)
                    */}
                    <div
                        className={`relative flex items-center justify-center pointer-events-auto transition-all duration-300 ease-out rounded-lg overflow-hidden ${
                            props.activeImage 
                            ? 'shadow-2xl bg-[#121214] ring-1 ring-white/5' 
                            : 'shadow-none bg-transparent' // Make transparent when empty
                        }`}
                        style={containerDimensions}
                    >
                        {/* PHANTOM ZONE BACKGROUND (Grid Pattern) - Visible only in Empty Areas */}
                        {isOutpaintMode && props.activeImage && (
                            <div className="absolute inset-0 opacity-20 animate-in fade-in duration-500" 
                                style={{ 
                                    backgroundImage: 'linear-gradient(45deg, #27272a 25%, transparent 25%, transparent 75%, #27272a 75%, #27272a), linear-gradient(45deg, #27272a 25%, transparent 25%, transparent 75%, #27272a 75%, #27272a)',
                                    backgroundPosition: '0 0, 10px 10px',
                                    backgroundSize: '20px 20px'
                                }}>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 text-[8px] font-bold text-zinc-400 uppercase tracking-widest shadow-xl">
                                        Generative Expansion Zone
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Drawing Guides - Renders ON TOP of image but INSIDE rounded container */}
                        {props.showDrawingGuides && (
                            <div className="absolute inset-0 border-2 border-dashed border-indigo-500/50 pointer-events-none z-50">
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[8px] font-bold text-indigo-300 uppercase tracking-wider bg-black/80 px-1.5 rounded">Drawing Bounds</div>
                            </div>
                        )}

                        {props.activeImage ? (
                            <>
                                {/* CONTENT WRAPPER - Shifts/Shrinks based on Outpaint Mode */}
                                <div 
                                    className="absolute transition-all duration-500 ease-in-out shadow-2xl"
                                    style={contentStyle}
                                >
                                    {/* BASE IMAGE - Locked to full size of content wrapper */}
                                    <img 
                                        ref={props.imageRef as React.RefObject<HTMLImageElement>} 
                                        src={props.activeImage} 
                                        alt="Creative Asset" 
                                        className="absolute inset-0 w-full h-full object-cover z-10" 
                                        draggable={false}
                                    />

                                    {/* DRAWING LAYERS - Attached to content wrapper */}
                                    {props.layers.map((layer, index) => (
                                        <canvas
                                            key={layer.id}
                                            ref={(el) => { if (el) props.layerRefs.current.set(layer.id, el); else props.layerRefs.current.delete(layer.id); }}
                                            className={`absolute inset-0 w-full h-full touch-none ${!layer.visible ? 'hidden' : ''} ${(!props.isAnnotateMode && props.activeTab !== 'inpaint') || props.activeLayerId !== layer.id ? 'pointer-events-none' : ''}`}
                                            // Apply opacity 0 to hide mask visually if requested, but keep data
                                            style={{ 
                                                zIndex: 20 + index, 
                                                opacity: isInpaintMode ? (isMaskVisible ? layer.opacity : 0) : layer.opacity 
                                            }}
                                        />
                                    ))}

                                    {/* TEXT OVERLAYS - Attached to content wrapper */}
                                    <div className="absolute inset-0 z-30 pointer-events-none">
                                        {props.textOverlays.map(overlay => (
                                            <div
                                                key={overlay.id}
                                                onMouseDown={(e) => {
                                                    e.stopPropagation(); 
                                                    props.setActiveTextId(overlay.id);
                                                    props.startTextDrag(e, overlay.id);
                                                }}
                                                onDoubleClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingTextId(overlay.id);
                                                }}
                                                style={{
                                                    position: 'absolute',
                                                    left: `${overlay.x}%`,
                                                    top: `${overlay.y}%`,
                                                    transform: 'translate(-50%, -50%)',
                                                    color: overlay.color,
                                                    fontSize: `${overlay.fontSize}px`, 
                                                    fontFamily: overlay.fontFamily,
                                                    fontWeight: overlay.fontWeight,
                                                    textShadow: overlay.shadow ? '0 2px 4px rgba(0,0,0,0.5)' : 'none',
                                                    zIndex: 100,
                                                    cursor: editingTextId === overlay.id ? 'text' : 'move',
                                                    border: props.activeTextId === overlay.id ? '1px dashed #7c3aed' : '1px solid transparent',
                                                    whiteSpace: 'nowrap',
                                                    pointerEvents: 'auto',
                                                    userSelect: editingTextId === overlay.id ? 'text' : 'none'
                                                }}
                                            >
                                                {editingTextId === overlay.id ? (
                                                    <input
                                                        autoFocus
                                                        value={overlay.text}
                                                        onChange={(e) => props.updateTextOverlay(overlay.id, { text: e.target.value })}
                                                        onBlur={() => setEditingTextId(null)}
                                                        onKeyDown={(e) => { if (e.key === 'Enter') setEditingTextId(null); }}
                                                        style={{
                                                            background: 'transparent',
                                                            border: 'none',
                                                            outline: 'none',
                                                            color: 'inherit',
                                                            font: 'inherit',
                                                            textAlign: 'center',
                                                            width: '100%',
                                                            minWidth: '50px'
                                                        }}
                                                    />
                                                ) : (
                                                    overlay.text
                                                )}
                                                
                                                {props.activeTextId === overlay.id && !editingTextId && (
                                                    <div 
                                                        onMouseDown={(e) => startTextResize(e, overlay.id, overlay.fontSize)}
                                                        className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border border-indigo-500 rounded-full cursor-ns-resize z-50 shadow-sm hover:scale-110 transition-transform pointer-events-auto"
                                                        title="Drag up/down to resize"
                                                    ></div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {/* Outpaint Guides - Borders to show original edge */}
                                    {isOutpaintMode && (
                                        <div className="absolute inset-0 border border-white/20 z-40 pointer-events-none"></div>
                                    )}
                                </div>

                                {props.showFrameGuide && (
                                    <div className="absolute inset-0 border border-dashed border-white/40 pointer-events-none z-40 rounded-lg"></div>
                                )}

                                {props.showSafeZone && (
                                    <div
                                        className="absolute border border-emerald-500/50 bg-emerald-500/5 pointer-events-none z-40 box-border shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                                        style={{ top: '15%', left: '10%', right: '10%', bottom: '15%' }}
                                    >
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-emerald-500 text-[8px] font-bold tracking-widest bg-black px-1.5 rounded border border-emerald-500/30">SAFE ZONE</div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div 
                                onClick={() => props.uploadToCanvasRef.current?.click()}
                                className="w-full h-full border-2 border-dashed border-zinc-800 rounded-[32px] flex flex-col items-center justify-center relative cursor-pointer group hover:border-zinc-600 transition-colors bg-transparent"
                            >
                                {/* Inner Content Wrapper */}
                                <div className="flex flex-col items-center text-center space-y-6 max-w-sm px-8">
                                    
                                    {/* Icon - Rounded Square style */}
                                    <div className="w-16 h-16 rounded-2xl bg-[#18181b] border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-zinc-300 group-hover:border-zinc-700 transition-all duration-300 shadow-xl">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                    </div>

                                    {/* Text */}
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-bold text-white uppercase tracking-[0.15em] drop-shadow-sm">
                                            {getUploadLabel()}
                                        </h3>
                                        <p className="text-[11px] text-zinc-500 font-medium leading-relaxed max-w-[240px] mx-auto">
                                            Drag and drop or click to start sculpting your creative vision.
                                        </p>
                                    </div>

                                    {/* Vault Button - Styled to match "SELECT FROM VAULT" */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); props.onOpenPicker(); }}
                                        className="flex items-center gap-2 px-6 py-3 bg-[#18181b] hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-all shadow-lg group-hover:translate-y-[-2px]"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"></path></svg>
                                        <span>Select from Vault</span>
                                    </button>
                                </div>

                                {/* Footer Status - "READY FOR COMMAND" */}
                                <div className="absolute bottom-8 flex items-center gap-2 opacity-40 group-hover:opacity-80 transition-opacity">
                                    <span className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em]">Ready for Command</span>
                                    <span className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* LEFT VERTICAL TOOLBAR */}
                <StudioCanvasToolbar 
                    drawTool={props.drawTool}
                    setDrawTool={props.setDrawTool}
                    setIsAnnotateMode={props.setIsAnnotateMode}
                    showLayerPanel={props.showLayerPanel}
                    setShowLayerPanel={props.setShowLayerPanel}
                    onAddText={() => props.addTextOverlay("Double Click to Edit")}
                    onUploadClick={() => props.uploadToCanvasRef.current?.click()}
                    
                    // PASSED HANDLERS FOR CLEARING
                    onClearAnnotations={props.onClearAnnotations}
                    onResetViewport={props.onResetViewport}
                    canClear={!!props.activeImage}
                    
                    canUndo={props.historyStackLength > 0}
                    canRedo={props.redoStackLength > 0}
                    onUndo={props.undo}
                    onRedo={props.redo}
                />

                {/* BOTTOM HISTORY BAR */}
                <StudioCanvasHistory 
                    history={props.history} // Pass full history, let component filter/sort
                    activeImage={props.activeImage}
                    onSelect={props.onSelectHistoryItem}
                    onDelete={props.deleteHistoryItem}
                    onToggleStar={props.toggleHistoryItemStar}
                    onToggleArchive={props.toggleHistoryItemVisibility}
                />

                {/* FLOATING BRUSH TOOLS */}
                {showFloatingBrushTools && (
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-full py-2.5 px-6 flex items-center gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-40 animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                            <div className={`w-2 h-2 rounded-full animate-pulse ${isInpaintMode ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} />
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isInpaintMode ? 'text-indigo-400' : 'text-emerald-400'}`}>{isInpaintMode ? 'In-Paint Mask' : 'Annotation'}</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                             {/* UPDATED: Inpaint Mask UI */}
                             {!isInpaintMode ? (
                                <>
                                    <div className="relative w-6 h-6 rounded-full border border-white/20 overflow-hidden cursor-pointer hover:scale-110 transition-transform shadow-inner group">
                                        <div className="absolute inset-0" style={{ backgroundColor: props.brushColor }} />
                                        <input 
                                            type="color" 
                                            value={props.brushColor} 
                                            onChange={(e) => props.setBrushColor(e.target.value)} 
                                            className="absolute inset-0 w-[200%] h-[200%] -left-[50%] -top-[50%] cursor-pointer opacity-0"
                                            title="Choose Brush Color"
                                        />
                                    </div>
                                    <span className="text-[9px] font-mono text-zinc-500 uppercase">{props.brushColor}</span>
                                </>
                             ) : (
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
                                        <div className="w-3 h-3 rounded-full bg-[#7c3aed] shadow-[0_0_8px_#7c3aed]"></div>
                                        <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-wider">Mask Brush</span>
                                    </div>
                                    
                                    {/* HIDE/UNHIDE MASK BUTTON */}
                                    <button
                                        onClick={() => setIsMaskVisible(!isMaskVisible)}
                                        className={`p-2 rounded-full transition-colors ${isMaskVisible ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-indigo-400 bg-indigo-500/10'}`}
                                        title={isMaskVisible ? "Hide Mask Overlay" : "Show Mask Overlay"}
                                    >
                                        {isMaskVisible ? (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        ) : (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                        )}
                                    </button>

                                    {/* CLEAR MASK BUTTON (ICON) */}
                                    <button 
                                        onClick={props.clearActiveLayer}
                                        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
                                        title="Clear Mask"
                                    >
                                        {/* Broom / Sparkle Icon */}
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                                    </button>
                                </div>
                             )}
                        </div>

                        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Size</span>
                            <div className="flex items-center gap-2">
                                <input type="range" min="2" max="60" value={props.brushSize} onChange={(e) => props.setBrushSize(Number(e.target.value))} className="w-24 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white hover:accent-cockpit-accent transition-all" />
                                <span className="w-6 text-right text-[10px] font-mono text-zinc-400">{props.brushSize}</span>
                            </div>
                        </div>
                        
                        {/* Only show generic delete button in Annotate mode, since Inpaint has a specific Clear Mask icon now */}
                        {!isInpaintMode && (
                            <div className="flex items-center gap-2 pl-6 border-l border-white/10">
                                <button onClick={props.clearActiveLayer} className="p-2 hover:bg-red-500/20 rounded-full text-zinc-500 hover:text-red-400 transition-colors" title="Purge Current Layer"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                            </div>
                        )}
                    </div>
                )}

                {/* LAYER PANEL */}
                {props.showLayerPanel && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 w-56 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-right-2 duration-300 max-h-[400px]">
                        <div className="p-3 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                            <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider">Layers</span>
                            <button onClick={props.addLayer} className="text-zinc-500 hover:text-white"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {props.layers.map(layer => (
                                <div key={layer.id} className={`flex items-center gap-2 p-2 rounded-lg group ${props.activeLayerId === layer.id ? 'bg-zinc-800' : 'hover:bg-zinc-900'}`} onClick={() => props.setActiveLayerId(layer.id)}>
                                    <button onClick={(e) => { e.stopPropagation(); props.toggleLayerVisibility(layer.id); }} className={`text-zinc-500 hover:text-white ${!layer.visible && 'opacity-50'}`}>
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    </button>
                                    {props.editingLayerId === layer.id ? (
                                        <input 
                                            autoFocus
                                            type="text" 
                                            value={props.tempLayerName} 
                                            onChange={(e) => props.setTempLayerName(e.target.value)} 
                                            onBlur={props.saveLayerName}
                                            onKeyDown={(e) => e.key === 'Enter' && props.saveLayerName()}
                                            className="flex-1 bg-black text-xs text-white px-1 rounded border border-indigo-500 outline-none"
                                        />
                                    ) : (
                                        <span onDoubleClick={() => props.startRenaming(layer)} className="flex-1 text-xs text-zinc-300 truncate cursor-text select-none">{layer.name}</span>
                                    )}
                                    <button onClick={(e) => { e.stopPropagation(); props.deleteLayer(layer.id); }} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-30">
                    <div className="bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-lg flex flex-col shadow-2xl overflow-hidden" role="group">
                        <button onClick={() => props.setZoom((z: number) => Math.min(z + 0.25, 4))} className="p-3 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border-b border-zinc-800"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
                        <button onClick={props.resetView} className="p-2 hover:bg-zinc-800 text-[9px] font-mono font-bold text-zinc-500 hover:text-white transition-colors border-b border-zinc-800">{Math.round(props.zoom * 100)}%</button>
                        <button onClick={() => props.setZoom((z: number) => Math.max(z - 0.25, 0.1))} className="p-3 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path></svg></button>
                    </div>
                </div>
            </div>
            
            {/* HIDDEN INPUT FOR CANVAS UPLOAD */}
            <input 
                type="file" 
                ref={props.uploadToCanvasRef as React.RefObject<HTMLInputElement>} 
                className="hidden" 
                accept="image/*" 
                onChange={props.handleCanvasUpload} 
            />
        </div>
    );
};
