
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';
import { useWhiteboard } from '../hooks/useWhiteboard';
import { useToast } from './ToastSystem';
import { useConfirm } from './ConfirmDialog';

export const Whiteboard: React.FC = () => {
  const { addToast } = useToast();
  const { confirm } = useConfirm();
  const {
    canvasRef, containerRef, worldRef,
    tool, setTool,
    brushColor, brushSize, setBrushSize,
    elements, updateElement, deleteElement, startDragElement, startResize, addImage,
    handlePointerDown, handlePointerMove, handlePointerUp,
    undo, redo,
    clearCanvas: baseClearCanvas, 
    exportWhiteboard: baseExportWhiteboard,
    pan, zoom, zoomToPoint, zoomCenter,
    CANVAS_SIZE, screenToWorld,
    selectedElementIds, updateElementColor,
    hasInteracted, setHasInteracted,
    handleCanvasClick,
    createMindMapBranch,
    selectionBox // Used for rendering
  } = useWhiteboard();

  // Color Palette Wheel
  const COLORS = ['#ffffff', '#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#fcd34d'];
  const [isColorWheelOpen, setIsColorWheelOpen] = useState(false);
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);

  // Focus ref map
  const elementRefs = useRef<Map<string, HTMLTextAreaElement | HTMLDivElement>>(new Map());

  const selectedElement = elements.find(el => selectedElementIds.includes(el.id));

  // Auto-focus logic for new text elements
  useEffect(() => {
      if (selectedElementIds.length === 1) {
          const id = selectedElementIds[0];
          const el = elements.find(e => e.id === id);
          if (el && (el.type === 'text' || el.type === 'mindmap' || el.type === 'note')) {
              // Focus if text is empty (newly created)
              if (!el.text) {
                  const domEl = elementRefs.current.get(id);
                  if (domEl) {
                      domEl.focus();
                  }
              }
          }
      }
  }, [selectedElementIds, elements]);

  const handleClearCanvas = async () => {
      if (await confirm({ 
          title: "Clear War Room?", 
          message: "This will wipe the entire strategy board. Irreversible.", 
          variant: 'danger', 
          confirmLabel: 'Wipe Clean' 
      })) {
          baseClearCanvas();
      }
  };

  const handleExportWhiteboard = async () => {
      await baseExportWhiteboard();
      addToast("Strategy Saved to Vault", 'success');
  };

  // Cursor-Centered Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoomToPoint(e.deltaY, e.clientX, e.clientY);
      }
  };

  // Handle Canvas Click to deselect if not hitting an item
  const onCanvasClick = (e: React.MouseEvent) => {
      if (e.target === containerRef.current) {
          handleCanvasClick();
          setIsColorWheelOpen(false); // Close wheel on bg click
      }
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (evt) => {
              const pos = screenToWorld(e.clientX, e.clientY);
              addImage(evt.target?.result as string, pos.x, pos.y);
          };
          reader.readAsDataURL(file);
      }
  };

  const toggleBold = () => {
      if (selectedElementIds.length > 0) {
          elements.forEach(el => {
              if (selectedElementIds.includes(el.id) && (el.type === 'text' || el.type === 'mindmap' || el.type === 'note')) {
                  updateElement(el.id, { fontWeight: el.fontWeight === 'bold' ? 'normal' : 'bold' });
              }
          });
      }
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value);
      setBrushSize(val);
      if (selectedElementIds.length > 0) {
          elements.forEach(el => {
              if (selectedElementIds.includes(el.id)) {
                  // If it's a text/note element, update font size immediately
                  if (el.type === 'text' || el.type === 'note' || el.type === 'mindmap') {
                      updateElement(el.id, { fontSize: val });
                  }
              }
          });
      }
  };

  const currentControlSize = (selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'note' || selectedElement.type === 'mindmap')) 
      ? selectedElement.fontSize || 16 
      : brushSize;

  return (
    <div className="h-full w-full bg-[#050507] relative overflow-hidden flex flex-col font-sans select-none">
      
      {/* --- WAR ROOM SPLASH OVERLAY --- */}
      <div 
        className={`absolute inset-0 z-[100] bg-[#050507] flex flex-col items-center justify-center transition-all duration-1000 ${hasInteracted ? 'opacity-0 pointer-events-none scale-110' : 'opacity-100'}`}
        onClick={() => setHasInteracted(true)}
      >
          {/* Grid Bg */}
          <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
          
          <div className="relative z-10 text-center space-y-6">
              <div className="text-6xl font-black text-zinc-800 uppercase tracking-[0.2em] opacity-50 select-none">DOODLE WAR ROOM</div>
              
              {/* SILLY NOTES ANIMATION (STATIC) */}
              <div className="flex items-center justify-center gap-12 opacity-80 h-32 relative">
                  <div className="w-24 h-24 bg-[#fcd34d] shadow-xl rotate-[-12deg] flex items-center justify-center transform hover:scale-110 transition-transform">
                      <span className="font-handwriting text-black font-bold text-lg rotate-[12deg]">Idea!</span>
                  </div>
                  <div className="w-28 h-28 bg-[#ec4899] shadow-xl rotate-[6deg] flex items-center justify-center z-10 transform hover:scale-110 transition-transform">
                      <span className="font-handwriting text-white font-bold text-xl rotate-[-6deg]">Plan</span>
                  </div>
                  <div className="w-24 h-24 bg-[#10b981] shadow-xl rotate-[-8deg] flex items-center justify-center transform hover:scale-110 transition-transform">
                      <span className="font-handwriting text-white font-bold text-lg rotate-[8deg]">Do</span>
                  </div>
              </div>

              <div className="w-16 h-1 bg-indigo-600 mx-auto rounded-full animate-pulse"></div>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Infinite Brainstorming Surface Ready</p>
              
              <div className="pt-8 animate-bounce opacity-30">
                  <span className="text-[10px] text-zinc-600">CLICK TO ENGAGE</span>
              </div>
          </div>
      </div>

      {/* VIEWPORT */}
      <div 
        ref={containerRef} 
        className={`absolute inset-0 z-0 overflow-hidden touch-none ${tool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'}`}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        onWheel={handleWheel}
        onClick={onCanvasClick}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {/* WORLD CONTAINER */}
        <div 
            ref={worldRef}
            style={{
                width: `${CANVAS_SIZE}px`,
                height: `${CANVAS_SIZE}px`,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0',
                position: 'absolute',
                top: 0,
                left: 0,
                willChange: 'transform'
            }}
        >
            {/* GRID */}
            <div 
                className="absolute inset-0 pointer-events-none opacity-[0.03]" 
                style={{ 
                    backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', 
                    backgroundSize: '100px 100px'
                }} 
            />

            {/* DRAWING LAYER (Raster) */}
            <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

            {/* SELECTION BOX (Rubber Band) */}
            {selectionBox && (
                <div 
                    className="absolute border-2 border-indigo-500 bg-indigo-500/10 pointer-events-none z-50"
                    style={{
                        left: selectionBox.x,
                        top: selectionBox.y,
                        width: selectionBox.width,
                        height: selectionBox.height
                    }}
                />
            )}

            {/* OBJECTS LAYER (Vector) */}
            {elements.map((el) => {
                const isActive = tool === 'select' && selectedElementIds.includes(el.id);
                
                // Special pivot for arrows/connectors to allow "point and shoot" creation
                const transformOrigin = (el.type === 'arrow' || el.type === 'connector') ? '0% 50%' : '50% 50%';
                
                const zIndex = (el.type === 'arrow' || el.type === 'connector') ? 5 : 10;

                return (
                    <div
                        key={el.id}
                        onMouseDown={(e) => startDragElement(e, el.id)}
                        className={`absolute flex flex-col group ${tool === 'select' ? 'pointer-events-auto cursor-move' : 'pointer-events-none'}`}
                        style={{
                            left: el.x,
                            top: el.y,
                            width: el.width,
                            height: el.height,
                            transform: `rotate(${el.rotation}deg)`,
                            transformOrigin: transformOrigin,
                            zIndex: zIndex
                        }}
                    >
                        {/* RENDERERS */}
                        {el.type === 'note' && (
                            <div className={`w-full h-full shadow-xl p-5 flex flex-col transition-all ${isActive ? 'ring-2 ring-indigo-500 scale-[1.02]' : ''}`} style={{ backgroundColor: el.color }}>
                                <textarea 
                                    ref={r => { if(r) elementRefs.current.set(el.id, r); else elementRefs.current.delete(el.id); }}
                                    defaultValue={el.text}
                                    onBlur={(e) => updateElement(el.id, { text: e.target.value })}
                                    onMouseDown={(e) => e.stopPropagation()} 
                                    className="w-full h-full bg-transparent resize-none outline-none font-bold text-black/80 placeholder:text-black/30 leading-snug"
                                    style={{ fontWeight: el.fontWeight || 'bold', fontSize: `${el.fontSize || 24}px` }}
                                    spellCheck={false}
                                    placeholder="Type note..."
                                />
                            </div>
                        )}

                        {el.type === 'text' && (
                            <div className={`w-full h-full p-2 flex flex-col transition-all ${isActive ? 'ring-2 ring-indigo-500 rounded' : ''}`}>
                                <div 
                                    contentEditable
                                    suppressContentEditableWarning
                                    ref={r => { if(r) elementRefs.current.set(el.id, r); else elementRefs.current.delete(el.id); }}
                                    onBlur={(e) => updateElement(el.id, { text: e.currentTarget.innerText })}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    className="w-full h-full bg-transparent outline-none leading-snug break-words"
                                    style={{ color: el.color, fontWeight: el.fontWeight || 'bold', fontSize: `${el.fontSize || 32}px` }}
                                    data-placeholder="Type text..."
                                >
                                    {el.text}
                                </div>
                            </div>
                        )}

                        {el.type === 'mindmap' && (
                            <div className={`w-full h-full shadow-lg flex items-center justify-center p-4 transition-all relative group ${
                                el.isRoot ? 'rounded-2xl border-4' : 'rounded-full border-2'
                            } ${isActive ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-transparent'} ${el.isRoot ? 'ring-4 ring-indigo-500/20' : ''}`} style={{ backgroundColor: el.isRoot ? '#e0e7ff' : '#ffffff' }}>
                                {/* Perfect Center ContentEditable */}
                                <div 
                                    contentEditable
                                    suppressContentEditableWarning
                                    ref={r => { if(r) elementRefs.current.set(el.id, r); else elementRefs.current.delete(el.id); }}
                                    onBlur={(e) => updateElement(el.id, { text: e.currentTarget.innerText })}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    className="w-full h-full bg-transparent outline-none flex items-center justify-center text-center text-black/80 placeholder:text-black/30 leading-tight break-words"
                                    style={{ fontWeight: el.fontWeight || 'bold', fontSize: `${el.fontSize || 14}px` }}
                                    data-placeholder={el.isRoot ? "MAIN IDEA" : "Sub Topic"}
                                >
                                    {el.text}
                                </div>
                                
                                {/* Branching Dots (Visible on Hover/Active) */}
                                <div className={`absolute inset-0 pointer-events-none ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                                    {/* Right */}
                                    <button 
                                        onMouseDown={(e) => { e.stopPropagation(); createMindMapBranch(el.id, 'right'); }} 
                                        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-indigo-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
                                    ><span className="text-white text-[10px] font-bold">+</span></button>
                                    {/* Left */}
                                    <button 
                                        onMouseDown={(e) => { e.stopPropagation(); createMindMapBranch(el.id, 'left'); }} 
                                        className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-indigo-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
                                    ><span className="text-white text-[10px] font-bold">+</span></button>
                                    {/* Top */}
                                    <button 
                                        onMouseDown={(e) => { e.stopPropagation(); createMindMapBranch(el.id, 'up'); }} 
                                        className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-indigo-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
                                    ><span className="text-white text-[10px] font-bold">+</span></button>
                                    {/* Bottom */}
                                    <button 
                                        onMouseDown={(e) => { e.stopPropagation(); createMindMapBranch(el.id, 'down'); }} 
                                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-indigo-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
                                    ><span className="text-white text-[10px] font-bold">+</span></button>
                                </div>
                            </div>
                        )}

                        {el.type === 'image' && (
                            <div className={`w-full h-full shadow-xl rounded-lg overflow-hidden border-2 transition-all ${isActive ? 'border-indigo-500' : 'border-transparent'}`}>
                                <img src={el.src} className="w-full h-full object-cover pointer-events-none" alt="" />
                            </div>
                        )}

                        {el.type === 'rect' && (
                            <div className={`w-full h-full shadow-lg border-2 transition-all ${isActive ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-white/20'}`} style={{ backgroundColor: el.color }}></div>
                        )}

                        {el.type === 'circle' && (
                            <div className={`w-full h-full rounded-full shadow-lg border-2 transition-all ${isActive ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-white/20'}`} style={{ backgroundColor: el.color }}></div>
                        )}

                        {el.type === 'diamond' && (
                            <div className={`w-full h-full shadow-lg border-2 transition-all origin-center rotate-45 scale-75 ${isActive ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-white/20'}`} style={{ backgroundColor: el.color }}></div>
                        )}

                        {el.type === 'arrow' && (
                            <div className={`w-full h-full relative flex items-center shadow-sm transition-all ${isActive ? 'ring-1 ring-indigo-500' : ''}`}>
                                {/* The Line */}
                                <div className="h-[2px] w-full" style={{ backgroundColor: el.color }}></div>
                                {/* The Head - Corrected Rotation: 0 deg = right-facing */}
                                <svg width="24" height="24" viewBox="0 0 24 24" fill={el.color} className="absolute right-0" style={{ transform: 'translateX(50%) rotate(90deg)' }}>
                                    <path d="M12 2L22 22H2L12 2Z" />
                                </svg>
                            </div>
                        )}

                        {el.type === 'connector' && (
                            <div className={`w-full relative shadow-sm transition-all ${isActive ? 'ring-1 ring-indigo-500' : ''}`} style={{ height: 2, backgroundColor: el.color }}>
                                {/* Connectors have dots at ends */}
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full" style={{ backgroundColor: el.color }}></div>
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rounded-full" style={{ backgroundColor: el.color }}></div>
                            </div>
                        )}

                        {/* CONTROLS (Only visible if selected) */}
                        {isActive && (
                            <>
                                {/* Resize Handles - Hide for arrows as they are vector defined mostly or special */}
                                {el.type !== 'arrow' && el.type !== 'connector' && (
                                    <>
                                        <div className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full cursor-nwse-resize z-20 shadow-sm" onMouseDown={(e) => startResize(e, el.id, 'nw')}></div>
                                        <div className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full cursor-nesw-resize z-20 shadow-sm" onMouseDown={(e) => startResize(e, el.id, 'ne')}></div>
                                        <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full cursor-nesw-resize z-20 shadow-sm" onMouseDown={(e) => startResize(e, el.id, 'sw')}></div>
                                        <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-indigo-500 rounded-full cursor-nwse-resize z-20 shadow-sm" onMouseDown={(e) => startResize(e, el.id, 'se')}></div>
                                    </>
                                )}
                                
                                {/* Rotate Handle - Visible for all including arrows */}
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border-2 border-indigo-500 rounded-full cursor-grab z-20 shadow-sm flex items-center justify-center">
                                    <svg className="w-3 h-3 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                </div>

                                {/* Delete */}
                                <button 
                                    onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}
                                    className="absolute -top-8 -right-8 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors z-30"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
      </div>

      {/* --- PRO FLOATING DOCK (Moved HIGHER to bottom-36 to clear toolbar) --- */}
      <div className="absolute bottom-36 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-4 pointer-events-none">
          
          {/* DYNAMIC ISLAND: Properties */}
          <div className={`transition-all duration-300 ease-out origin-bottom pointer-events-auto ${
              (tool !== 'select' || selectedElementIds.length > 0) ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-4 opacity-0 scale-90 pointer-events-none'
          }`}>
              <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/50 rounded-full px-5 py-3 flex items-center gap-4 shadow-2xl relative">
                  
                  {/* COLOR REACTOR (Circular Wheel) - Z-Index Boost */}
                  <div className="relative group z-[100]">
                      <button 
                        onClick={() => setIsColorWheelOpen(!isColorWheelOpen)}
                        className="w-8 h-8 rounded-full ring-2 ring-white/20 shadow-inner hover:scale-110 transition-transform relative z-20" 
                        style={{ backgroundColor: brushColor }}
                      ></button>
                      
                      {/* Orbital Colors - FULL CIRCLE */}
                      <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 pointer-events-none transition-all duration-300 ease-out z-10 ${isColorWheelOpen ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 rotate-90'}`}>
                          {COLORS.map((c, i) => {
                              // Distribute evenly in a full circle (2 * PI)
                              const angle = (i / COLORS.length) * 2 * Math.PI - (Math.PI / 2); // Start from top
                              const radius = 70; 
                              const x = Math.cos(angle) * radius;
                              const y = Math.sin(angle) * radius;
                              
                              return (
                                  <button 
                                    key={c} 
                                    onClick={() => { updateElementColor(c); setIsColorWheelOpen(false); }}
                                    className={`absolute w-10 h-10 rounded-full border-2 border-white/30 shadow-[0_0_10px_rgba(0,0,0,0.5)] hover:scale-125 transition-transform pointer-events-auto ${isColorWheelOpen ? '' : 'pointer-events-none'}`}
                                    style={{ 
                                        backgroundColor: c, 
                                        left: `calc(50% + ${x}px)`, 
                                        top: `calc(50% + ${y}px)`, 
                                        transform: 'translate(-50%, -50%)'
                                    }} 
                                  />
                              );
                          })}
                      </div>
                  </div>

                  <div className="w-px h-4 bg-zinc-700"></div>

                  {/* Size Slider - Wired to update selected text size */}
                  <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-zinc-500 uppercase">Size</span>
                      <input 
                        type="range" min="8" max="120" 
                        value={currentControlSize} 
                        onChange={handleSizeChange} 
                        className="w-20 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white" 
                      />
                      <span className="text-[9px] font-mono text-zinc-400 w-6">{currentControlSize}</span>
                  </div>

                  {/* BOLD TOGGLE (Only for text items) */}
                  {selectedElement && (selectedElement.type === 'text' || selectedElement.type === 'mindmap' || selectedElement.type === 'note') && (
                      <>
                        <div className="w-px h-4 bg-zinc-700"></div>
                        <button 
                            onClick={toggleBold}
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-serif font-black transition-all ${selectedElement.fontWeight === 'normal' ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-white text-black'}`}
                            title="Toggle Bold"
                        >
                            B
                        </button>
                      </>
                  )}
              </div>
          </div>
      </div>

      {/* --- MAIN TOOLBAR (FIXED BOTTOM) --- */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-zinc-950/90 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] flex items-center gap-2 ring-1 ring-white/5 relative z-20">
                
                {/* Select */}
                <button onClick={() => setTool('select')} className={`p-3.5 rounded-2xl transition-all ${tool === 'select' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Select (V)">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
                </button>

                <div className="w-px h-8 bg-zinc-800 mx-1"></div>

                {/* Brushes */}
                <button onClick={() => setTool('pen')} className={`p-3.5 rounded-2xl transition-all ${tool === 'pen' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Ink Pen">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                </button>
                <button onClick={() => setTool('marker')} className={`p-3.5 rounded-2xl transition-all ${tool === 'marker' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Marker">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                </button>
                <button onClick={() => setTool('highlighter')} className={`p-3.5 rounded-2xl transition-all ${tool === 'highlighter' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Highlighter">
                    <div className="w-4 h-4 bg-current/50 rounded-sm skew-x-12 border border-current"></div>
                </button>
                <button onClick={() => setTool('eraser')} className={`p-3.5 rounded-2xl transition-all ${tool === 'eraser' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Eraser">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
                
                <div className="w-px h-8 bg-zinc-800 mx-1"></div>

                {/* Mind Map & Shapes */}
                <button 
                    onClick={() => setTool('mindmap')} 
                    onMouseEnter={() => setHoveredTool('mindmap')}
                    onMouseLeave={() => setHoveredTool(null)}
                    className={`relative p-3.5 rounded-2xl transition-all ${tool === 'mindmap' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                    {hoveredTool === 'mindmap' && (
                        <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap animate-in fade-in zoom-in-95">
                            Mind Map <span className="bg-black/20 px-1 rounded ml-1 text-indigo-200">BETA</span>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-indigo-600"></div>
                        </div>
                    )}
                </button>
                
                <button onClick={() => setTool('text')} className={`p-3.5 rounded-2xl transition-all ${tool === 'text' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Text">
                    <span className="font-serif font-black text-lg">T</span>
                </button>
                <button onClick={() => setTool('arrow')} className={`p-3.5 rounded-2xl transition-all ${tool === 'arrow' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Arrow">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </button>
                
                <div className="w-px h-8 bg-zinc-800 mx-1"></div>

                {/* Standard Shapes */}
                <button onClick={() => setTool('rect')} className={`p-3.5 rounded-2xl transition-all ${tool === 'rect' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Rectangle">
                    <div className="w-4 h-4 border-2 border-current rounded-sm"></div>
                </button>
                <button onClick={() => setTool('circle')} className={`p-3.5 rounded-2xl transition-all ${tool === 'circle' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Circle">
                    <div className="w-4 h-4 border-2 border-current rounded-full"></div>
                </button>
                <button onClick={() => setTool('note')} className={`p-3.5 rounded-2xl transition-all ${tool === 'note' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`} title="Note">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                </button>

                <div className="w-px h-8 bg-zinc-800 mx-1"></div>

                {/* History */}
                <button onClick={undo} className="p-3.5 rounded-2xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path></svg></button>
                <button onClick={redo} className="p-3.5 rounded-2xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"></path></svg></button>
          </div>
      </div>

      {/* Floating Action Menu (Top Right) */}
      <div className="absolute top-6 right-6 z-20 flex gap-3">
        <Button onClick={handleClearCanvas} variant="ghost" className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 hover:text-red-400 bg-zinc-950/50 backdrop-blur border border-zinc-800 h-9">
            <svg className="w-3.5 h-3.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            Clear
        </Button>
        <Button onClick={handleExportWhiteboard} className="px-6 h-9 shadow-lg shadow-indigo-900/20 text-[10px] uppercase font-bold tracking-widest border border-indigo-500/30 bg-indigo-600/90 backdrop-blur hover:bg-indigo-500">
            Save Strategy
        </Button>
      </div>

      {/* Bottom Left Status */}
      <div className="absolute bottom-6 left-6 flex gap-4 opacity-60 pointer-events-auto hover:opacity-100 transition-opacity">
        <div className="bg-zinc-950/80 backdrop-blur-md p-1.5 rounded-lg border border-white/5 flex items-center gap-1 shadow-lg">
            <button onClick={() => zoomCenter('out')} className="w-7 h-7 flex items-center justify-center bg-zinc-800 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path></svg>
            </button>
            <span className="w-12 text-center font-mono text-[10px] text-white font-bold">{Math.round(zoom * 100)}%</span>
            <button onClick={() => zoomCenter('in')} className="w-7 h-7 flex items-center justify-center bg-zinc-800 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            </button>
        </div>
      </div>
    </div>
  );
};
