
import React, { useState, useRef, useEffect } from 'react';

interface StudioCanvasToolbarProps {
    drawTool: 'cursor' | 'brush' | 'eraser';
    setDrawTool: (t: 'cursor' | 'brush' | 'eraser') => void;
    setIsAnnotateMode: (v: boolean) => void;
    
    showLayerPanel: boolean;
    setShowLayerPanel: (v: boolean) => void;
    
    onAddText: () => void;
    onUploadClick: () => void;
    
    // Updated props for split clearing
    onClearAnnotations: () => void;
    onResetViewport: () => void;
    canClear: boolean;
    
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
}

export const StudioCanvasToolbar: React.FC<StudioCanvasToolbarProps> = ({
    drawTool, setDrawTool, setIsAnnotateMode,
    showLayerPanel, setShowLayerPanel,
    onAddText, onUploadClick, 
    onClearAnnotations, onResetViewport, canClear,
    canUndo, canRedo, onUndo, onRedo
}) => {
    const [isClearMenuOpen, setIsClearMenuOpen] = useState(false);
    const clearMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (clearMenuRef.current && !clearMenuRef.current.contains(e.target as Node)) {
                setIsClearMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 p-2 rounded-xl bg-zinc-900/90 backdrop-blur border border-zinc-700 shadow-2xl z-40 animate-in fade-in slide-in-from-left-4">
            <button 
                onClick={() => { setDrawTool('cursor'); setIsAnnotateMode(false); }} 
                className={`p-2.5 rounded-lg transition-all duration-200 group relative ${drawTool === 'cursor' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`} 
                title="Move / Pan"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
            </button>
            
            <button 
                onClick={() => { setDrawTool('brush'); setIsAnnotateMode(true); }} 
                className={`p-2.5 rounded-lg transition-all duration-200 ${drawTool === 'brush' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`} 
                title="Brush / Draw"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            </button>
            
            <button 
                onClick={() => { setDrawTool('eraser'); setIsAnnotateMode(true); }} 
                className={`p-2.5 rounded-lg transition-all duration-200 ${drawTool === 'eraser' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`} 
                title="Eraser"
            >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13.5L12 7.5L4.5 15C3.67157 15.8284 3.67157 17.1716 4.5 18L6 19.5C6.82843 20.3284 8.17157 20.3284 9 19.5L16.5 12" /><path d="M15 12L21 18H18" /></svg>
            </button>
            
            <div className="h-px bg-zinc-700/50 my-1 mx-2"></div>
            
            <button 
                onClick={onAddText} 
                className="p-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors" 
                title="Add Text"
            >
                <span className="text-sm font-bold font-serif">T</span>
            </button>
            
            <button 
                onClick={() => setShowLayerPanel(!showLayerPanel)} 
                className={`p-2.5 rounded-lg transition-all duration-200 ${showLayerPanel ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`} 
                title="Layers"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            </button>
            
            <button 
                onClick={onUploadClick} 
                className="p-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors" 
                title="Replace Base Image"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
            </button>
            
            <div className="relative" ref={clearMenuRef}>
                <button 
                    onClick={() => setIsClearMenuOpen(!isClearMenuOpen)} 
                    disabled={!canClear} 
                    className="p-2.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors w-full" 
                    title="Clear Options"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>

                {isClearMenuOpen && (
                    <div className="absolute left-full top-0 ml-2 w-48 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 p-1 animate-in fade-in slide-in-from-left-2">
                        <div className="px-2 py-1 text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Danger Zone</div>
                        <button 
                            onClick={() => { onClearAnnotations(); setIsClearMenuOpen(false); }} 
                            className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                            Clear Drawings & Text
                        </button>
                        <button 
                            onClick={() => { onResetViewport(); setIsClearMenuOpen(false); }} 
                            className="w-full text-left px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg flex items-center gap-2 mt-1"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            Clear Viewport & Image
                        </button>
                    </div>
                )}
            </div>
            
            <div className="h-px bg-zinc-700/50 my-1 mx-2"></div>
            
            <button 
                onClick={onUndo} 
                disabled={!canUndo} 
                className={`p-2.5 rounded-lg transition-colors ${canUndo ? 'text-zinc-200 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 opacity-50 cursor-not-allowed'}`}
                title="Undo (Ctrl+Z)"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path></svg>
            </button>
            
            <button 
                onClick={onRedo} 
                disabled={!canRedo} 
                className={`p-2.5 rounded-lg transition-colors ${canRedo ? 'text-zinc-200 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 opacity-50 cursor-not-allowed'}`}
                title="Redo (Ctrl+Y)"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"></path></svg>
            </button>
        </div>
    );
};
