
import React, { useState, useRef, useEffect } from 'react';
import { BrandDNA } from '../types';
import { useToast } from './ToastSystem';
import { SectionHeader, RangeControl } from './StudioShared';
import { MediaPickerModal } from './MediaPickerModal';
import { SEditorDevOverlay } from './SEditorDevOverlay';

interface EditorElement {
  id: string;
  type: 'text' | 'image' | 'rect' | 'circle';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  content?: string;
  style: {
    backgroundColor?: string;
    color?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    opacity?: number;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    textAlign?: 'left' | 'center' | 'right';
    shadow?: boolean;
  };
}

interface CanvasEditorProps {
  brand: BrandDNA;
}

const PRESET_COLORS = [
  '#ffffff', '#000000', '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#7c3aed'
];

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ brand }) => {
  // --- DEV OVERLAY STATE ---
  const [showOverlay, setShowOverlay] = useState(true);

  const [elements, setElements] = useState<EditorElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.6); // Start a bit zoomed out to see whole canvas
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const { addToast } = useToast();

  const canvasRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const elementStart = useRef({ x: 0, y: 0 });

  const selectedElement = elements.find(el => el.id === selectedId);

  // --- KEYBOARD SHORTCUTS ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (!selectedId) return;
        
        // Delete
        if (e.key === 'Delete' || e.key === 'Backspace') {
            // Check if not editing text (simple check: active element is body)
            if (document.activeElement === document.body) {
                deleteElement(selectedId);
            }
        }

        // Nudge
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            const shift = e.shiftKey ? 10 : 1;
            updateElement(selectedId, (prev) => {
                const newPos = { x: prev.x, y: prev.y };
                if (e.key === 'ArrowUp') newPos.y -= shift;
                if (e.key === 'ArrowDown') newPos.y += shift;
                if (e.key === 'ArrowLeft') newPos.x -= shift;
                if (e.key === 'ArrowRight') newPos.x += shift;
                return newPos;
            });
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId]);

  // --- ACTIONS ---

  const addElement = (type: EditorElement['type'], content?: string) => {
    const id = Date.now().toString();
    const newEl: EditorElement = {
      id,
      type,
      x: 300,
      y: 300,
      width: type === 'text' ? 400 : 200,
      height: type === 'text' ? 120 : 200,
      rotation: 0,
      zIndex: elements.length + 1,
      content: content || (type === 'text' ? 'Double click to edit' : ''),
      style: {
        backgroundColor: type === 'rect' || type === 'circle' ? brand.primaryColor : undefined,
        color: type === 'text' ? '#ffffff' : undefined,
        fontSize: 48,
        fontWeight: 'bold',
        fontFamily: brand.fontHeader || 'Inter',
        textAlign: 'center',
        opacity: 1,
        borderRadius: type === 'circle' ? 9999 : 0,
        shadow: false
      }
    };
    setElements(prev => [...prev, newEl]);
    setSelectedId(id);
  };

  const updateElement = (id: string, updates: Partial<EditorElement> | ((prev: EditorElement) => Partial<EditorElement>) | { style: Partial<EditorElement['style']> }) => {
    setElements(prev => prev.map(el => {
      if (el.id !== id) return el;
      
      let newValues = {};
      if (typeof updates === 'function') {
          newValues = updates(el);
      } else {
          newValues = updates;
      }

      if ('style' in newValues) {
        return { ...el, style: { ...el.style, ...(newValues as any).style } };
      }
      return { ...el, ...newValues };
    }));
  };

  const deleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    setSelectedId(null);
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedId(id);
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    const el = elements.find(e => e.id === id);
    if (el) elementStart.current = { x: el.x, y: el.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !selectedId) return;
    
    const dx = (e.clientX - dragStart.current.x) / zoom;
    const dy = (e.clientY - dragStart.current.y) / zoom;

    updateElement(selectedId, {
      x: elementStart.current.x + dx,
      y: elementStart.current.y + dy
    });
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const bringToFront = () => {
    if (!selectedId) return;
    const maxZ = Math.max(...elements.map(e => e.zIndex), 0);
    updateElement(selectedId, { zIndex: maxZ + 1 });
  };

  const sendToBack = () => {
    if (!selectedId) return;
    const minZ = Math.min(...elements.map(e => e.zIndex), 0);
    updateElement(selectedId, { zIndex: minZ - 1 });
  };

  const exportCanvas = () => {
      addToast("Exporting Canvas... (Simulation)", 'success');
  };

  return (
    <div className="flex h-full bg-[#0c0c0e] text-white overflow-hidden relative" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      
      {/* --- DEV OVERLAY --- */}
      {showOverlay && <SEditorDevOverlay onUnlock={() => setShowOverlay(false)} />}

      {/* TOOLBAR */}
      <div className="w-16 flex flex-col items-center py-6 gap-4 border-r border-zinc-800 bg-zinc-950 z-20 shadow-xl">
        <button onClick={() => addElement('text')} className="w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center transition-colors group" title="Add Text">
          <span className="font-serif font-black text-xl text-zinc-400 group-hover:text-white">T</span>
        </button>
        <button onClick={() => addElement('rect')} className="w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center transition-colors group" title="Add Rectangle">
          <div className="w-4 h-4 border-2 border-zinc-400 group-hover:border-white"></div>
        </button>
        <button onClick={() => addElement('circle')} className="w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center transition-colors group" title="Add Circle">
          <div className="w-4 h-4 border-2 border-zinc-400 group-hover:border-white rounded-full"></div>
        </button>
        <div className="h-px w-8 bg-zinc-800"></div>
        <button onClick={() => setIsMediaPickerOpen(true)} className="w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center transition-colors group" title="Add Image from Vault">
          <svg className="w-5 h-5 text-zinc-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        </button>
        
        {/* RELOCK BUTTON FOR DEV */}
        {!showOverlay && (
            <div className="mt-auto">
                <button onClick={() => setShowOverlay(true)} className="text-[9px] text-zinc-600 hover:text-white font-mono uppercase">Lock</button>
            </div>
        )}
      </div>

      {/* CANVAS AREA */}
      <div className="flex-1 bg-[#121214] relative overflow-hidden flex flex-col items-center justify-center">
        
        {/* Top Controls */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-zinc-900/90 backdrop-blur border border-zinc-800 rounded-full px-4 py-2 flex items-center gap-4 shadow-xl z-30">
            <div className="flex items-center gap-2">
                <button onClick={() => setZoom(Math.max(0.1, zoom - 0.1))} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white">-</button>
                <span className="text-xs font-mono w-8 text-center text-zinc-300">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(Math.min(2, zoom + 0.1))} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white">+</button>
            </div>
            <div className="w-px h-4 bg-zinc-800"></div>
            <button onClick={exportCanvas} className="text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-indigo-400 transition-colors flex items-center gap-2">
                Export <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            </button>
        </div>

        {/* The Artboard Container (for panning) */}
        <div className="absolute inset-0 overflow-hidden" onMouseDown={() => setSelectedId(null)}>
             <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
             
             <div className="w-full h-full flex items-center justify-center">
                <div 
                    ref={canvasRef}
                    className="bg-white shadow-2xl relative transition-transform duration-75 origin-center"
                    style={{
                        width: 1080,
                        height: 1080,
                        transform: `scale(${zoom})`,
                        // Checkered background for transparency
                        backgroundImage: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                        backgroundSize: '20px 20px',
                        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                    }}
                >
                    {elements.sort((a, b) => a.zIndex - b.zIndex).map(el => (
                        <div
                            key={el.id}
                            onMouseDown={(e) => handleMouseDown(e, el.id)}
                            className={`absolute group cursor-move ${selectedId === el.id ? 'z-50' : ''}`}
                            style={{
                                left: el.x,
                                top: el.y,
                                width: el.width,
                                height: el.height,
                                transform: `rotate(${el.rotation}deg)`,
                                zIndex: el.zIndex
                            }}
                        >
                            <div className="w-full h-full overflow-hidden" 
                                style={{
                                    backgroundColor: el.style.backgroundColor,
                                    borderRadius: el.style.borderRadius,
                                    border: el.style.borderWidth ? `${el.style.borderWidth}px solid ${el.style.borderColor}` : 'none',
                                    opacity: el.style.opacity,
                                    boxShadow: el.style.shadow ? '0 10px 25px -5px rgba(0, 0, 0, 0.4)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: el.style.textAlign === 'center' ? 'center' : el.style.textAlign === 'right' ? 'flex-end' : 'flex-start',
                                    color: el.style.color,
                                    fontFamily: el.style.fontFamily,
                                    fontSize: el.style.fontSize,
                                    fontWeight: el.style.fontWeight,
                                    padding: el.type === 'text' ? '10px' : '0'
                                }}
                            >
                                {el.type === 'image' && <img src={el.content} className="w-full h-full object-cover pointer-events-none" alt="" />}
                                {el.type === 'text' && <div className="pointer-events-none select-none whitespace-pre-wrap leading-tight">{el.content}</div>}
                            </div>

                            {/* Selection UI */}
                            {selectedId === el.id && (
                                <div className="absolute -inset-0.5 border-2 border-indigo-500 pointer-events-none">
                                    <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border border-indigo-500 rounded-full"></div>
                                    <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border border-indigo-500 rounded-full"></div>
                                    <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border border-indigo-500 rounded-full"></div>
                                    <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border border-indigo-500 rounded-full"></div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
             </div>
        </div>
      </div>

      {/* PROPERTIES PANEL */}
      <div className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col z-20 shrink-0 shadow-xl">
        {selectedElement ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{selectedElement.type} Settings</span>
                    <div className="flex gap-1">
                        <button onClick={bringToFront} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-white transition-colors" title="Bring to Front">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                        </button>
                        <button onClick={sendToBack} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-white transition-colors" title="Send to Back">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        <button onClick={() => deleteElement(selectedElement.id)} className="p-1.5 hover:bg-red-900/30 rounded text-zinc-500 hover:text-red-400 ml-2 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </div>
                </div>

                <div className="space-y-5">
                    <SectionHeader title="Geometry" />
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 flex flex-col">
                            <label className="text-[8px] font-bold text-zinc-500 uppercase">X Position</label>
                            <input type="number" value={Math.round(selectedElement.x)} onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })} className="bg-transparent text-xs text-white outline-none font-mono" />
                        </div>
                        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 flex flex-col">
                            <label className="text-[8px] font-bold text-zinc-500 uppercase">Y Position</label>
                            <input type="number" value={Math.round(selectedElement.y)} onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })} className="bg-transparent text-xs text-white outline-none font-mono" />
                        </div>
                        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 flex flex-col">
                            <label className="text-[8px] font-bold text-zinc-500 uppercase">Width</label>
                            <input type="number" value={Math.round(selectedElement.width)} onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })} className="bg-transparent text-xs text-white outline-none font-mono" />
                        </div>
                        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 flex flex-col">
                            <label className="text-[8px] font-bold text-zinc-500 uppercase">Height</label>
                            <input type="number" value={Math.round(selectedElement.height)} onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })} className="bg-transparent text-xs text-white outline-none font-mono" />
                        </div>
                    </div>
                    <RangeControl label="Rotation" value={selectedElement.rotation} min={-180} max={180} onChange={(v) => updateElement(selectedElement.id, { rotation: v })} unit="°" />
                </div>

                {selectedElement.type === 'text' && (
                    <div className="space-y-5">
                        <SectionHeader title="Typography" />
                        <textarea 
                            value={selectedElement.content} 
                            onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })} 
                            className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-white resize-none focus:border-indigo-500 outline-none transition-colors"
                        />
                        <RangeControl label="Font Size" value={selectedElement.style.fontSize || 40} min={8} max={200} onChange={(v) => updateElement(selectedElement.id, { style: { fontSize: v } })} unit="px" />
                        
                        <div>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase mb-2">Alignment</label>
                            <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                                {['left', 'center', 'right'].map(align => (
                                    <button 
                                        key={align} 
                                        onClick={() => updateElement(selectedElement.id, { style: { textAlign: align as any } })} 
                                        className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${selectedElement.style.textAlign === align ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                                    >
                                        {align}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {(selectedElement.type === 'rect' || selectedElement.type === 'circle' || selectedElement.type === 'text') && (
                    <div className="space-y-5">
                        <SectionHeader title="Styling" />
                        <div>
                            <label className="block text-[9px] font-bold text-zinc-500 uppercase mb-3">{selectedElement.type === 'text' ? 'Text Color' : 'Fill Color'}</label>
                            <div className="grid grid-cols-6 gap-2 mb-3">
                                {PRESET_COLORS.map(c => (
                                    <button 
                                        key={c} 
                                        onClick={() => updateElement(selectedElement.id, { style: selectedElement.type === 'text' ? { color: c } : { backgroundColor: c } })}
                                        className={`w-8 h-8 rounded-full border border-zinc-700 shadow-sm hover:scale-110 transition-transform ${selectedElement.style.color === c || selectedElement.style.backgroundColor === c ? 'ring-2 ring-white border-transparent' : ''}`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-px bg-zinc-800 flex-1"></div>
                                <span className="text-[8px] text-zinc-600 uppercase">Custom</span>
                                <div className="h-px bg-zinc-800 flex-1"></div>
                            </div>
                            <div className="mt-2 flex items-center gap-3 bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                                <input 
                                    type="color" 
                                    value={selectedElement.type === 'text' ? selectedElement.style.color : selectedElement.style.backgroundColor} 
                                    onChange={(e) => updateElement(selectedElement.id, { style: selectedElement.type === 'text' ? { color: e.target.value } : { backgroundColor: e.target.value } })}
                                    className="w-8 h-8 p-0 border-0 rounded overflow-hidden cursor-pointer"
                                />
                                <span className="text-xs font-mono text-zinc-400 uppercase">{selectedElement.type === 'text' ? selectedElement.style.color : selectedElement.style.backgroundColor}</span>
                            </div>
                        </div>
                        
                        <RangeControl label="Opacity" value={(selectedElement.style.opacity || 1) * 100} min={0} max={100} onChange={(v) => updateElement(selectedElement.id, { style: { opacity: v / 100 } })} unit="%" />
                        
                        {selectedElement.type !== 'text' && (
                            <RangeControl label="Border Radius" value={selectedElement.style.borderRadius || 0} min={0} max={100} onChange={(v) => updateElement(selectedElement.id, { style: { borderRadius: v } })} unit="px" />
                        )}
                        
                        <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl border border-zinc-800 cursor-pointer" onClick={() => updateElement(selectedElement.id, { style: { shadow: !selectedElement.style.shadow } })}>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Drop Shadow</span>
                            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${selectedElement.style.shadow ? 'bg-indigo-500' : 'bg-zinc-700'}`}>
                                <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${selectedElement.style.shadow ? 'translate-x-4' : 'translate-x-0'}`}></div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-40 select-none">
                <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6">
                    <span className="text-4xl grayscale">🎨</span>
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">No Selection</div>
                <p className="text-[10px] text-zinc-600 max-w-[150px]">Click an element on the canvas to inspect properties</p>
            </div>
        )}
      </div>

      {isMediaPickerOpen && (
          <MediaPickerModal 
            onClose={() => setIsMediaPickerOpen(false)}
            onSelect={(asset) => {
                addElement('image', asset.url);
                setIsMediaPickerOpen(false);
            }}
          />
      )}
    </div>
  );
};
