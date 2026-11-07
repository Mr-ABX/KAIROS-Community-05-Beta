
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StorageService } from '../services/storageService';

export type ToolType = 'select' | 'pen' | 'marker' | 'highlighter' | 'eraser' | 'note' | 'text' | 'mindmap' | 'rect' | 'circle' | 'diamond' | 'arrow' | 'connector' | 'image';

export interface WhiteboardPath {
    id: string;
    points: { x: number; y: number }[];
    color: string;
    size: number;
    isEraser: boolean;
    opacity: number;
}

export interface WhiteboardElement {
    id: string;
    type: 'note' | 'text' | 'mindmap' | 'image' | 'rect' | 'circle' | 'diamond' | 'arrow' | 'connector';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    text?: string;
    color?: string;
    fontSize?: number; // Added for text sizing
    fontWeight?: 'normal' | 'bold';
    src?: string;
    isRoot?: boolean; // For Mind Map Root highlighting
    startBindingId?: string; // For dynamic arrows
    endBindingId?: string; // For dynamic arrows
}

export interface SelectionBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

const CANVAS_SIZE = 8000;

export const useWhiteboard = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  
  // --- STATE ---
  const [tool, setTool] = useState<ToolType>('select');
  const [brushColor, setBrushColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(4);
  
  const [paths, setPaths] = useState<WhiteboardPath[]>([]);
  const [elements, setElements] = useState<WhiteboardElement[]>([]);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  
  // History
  const [history, setHistory] = useState<{paths: WhiteboardPath[], elements: WhiteboardElement[]}[]>([]);
  const [historyStep, setHistoryStep] = useState(0);

  // Viewport
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);

  // --- INTERACTION REFS ---
  const interactionMode = useRef<'idle' | 'panning' | 'drawing' | 'creating_element' | 'resizing' | 'dragging_element' | 'multi_selecting'>('idle');
  
  // Data Refs for active interactions
  const currentPath = useRef<WhiteboardPath | null>(null);
  const dragStart = useRef({ x: 0, y: 0 }); // Screen coords for panning / World coords for elements
  const creationStart = useRef({ x: 0, y: 0 }); // World coords
  const selectionStart = useRef({ x: 0, y: 0 }); // World coords for multi-select
  const activeElementId = useRef<string | null>(null); // For dragging/resizing/creating (Primary)
  
  // Group Dragging Refs
  const initialElementPositions = useRef<Record<string, { x: number, y: number }>>({});
  
  const resizeHandle = useRef<string | null>(null);
  const initialElementDim = useRef({ x: 0, y: 0, w: 0, h: 0 });

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);

  // --- INITIALIZATION ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    
    if (containerRef.current) {
        const viewportW = containerRef.current.clientWidth;
        const viewportH = containerRef.current.clientHeight;
        setPan({
            x: (viewportW - CANVAS_SIZE) / 2,
            y: (viewportH - CANVAS_SIZE) / 2
        });
    }
    
    renderCanvas();
  }, []);

  // --- HISTORY ---
  const saveHistory = useCallback(() => {
      const snapshot = { paths: [...paths], elements: [...elements] };
      const newHistory = history.slice(0, historyStep + 1);
      newHistory.push(snapshot);
      setHistory(newHistory);
      setHistoryStep(newHistory.length - 1);
  }, [paths, elements, history, historyStep]);

  useEffect(() => {
      if (history.length === 0) saveHistory();
  }, []);

  const undo = () => {
      if (historyStep > 0) {
          const prev = history[historyStep - 1];
          setPaths(prev.paths);
          setElements(prev.elements);
          setHistoryStep(historyStep - 1);
      }
  };

  const redo = () => {
      if (historyStep < history.length - 1) {
          const next = history[historyStep + 1];
          setPaths(next.paths);
          setElements(next.elements);
          setHistoryStep(historyStep + 1);
      }
  };

  // --- COORDINATES ---
  const screenToWorld = useCallback((screenX: number, screenY: number) => {
      if (!containerRef.current) return { x: 0, y: 0 };
      const rect = containerRef.current.getBoundingClientRect();
      return {
          x: (screenX - rect.left - pan.x) / zoom,
          y: (screenY - rect.top - pan.y) / zoom
      };
  }, [pan, zoom]);

  // --- RENDERING ---
  const drawPath = (ctx: CanvasRenderingContext2D, path: WhiteboardPath) => {
      if (!path || !path.points || path.points.length < 1) return;
      
      ctx.beginPath();
      ctx.strokeStyle = path.isEraser ? 'rgba(0,0,0,1)' : path.color;
      ctx.lineWidth = path.size;
      ctx.globalCompositeOperation = path.isEraser ? 'destination-out' : 'source-over';
      ctx.globalAlpha = path.opacity || 1;
      
      if (path.points.length < 3) {
          const p = path.points[0];
          ctx.fillStyle = ctx.strokeStyle;
          ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
          ctx.fill();
      } else {
          ctx.moveTo(path.points[0].x, path.points[0].y);
          for (let i = 1; i < path.points.length - 2; i++) {
              const xc = (path.points[i].x + path.points[i + 1].x) / 2;
              const yc = (path.points[i].y + path.points[i + 1].y) / 2;
              ctx.quadraticCurveTo(path.points[i].x, path.points[i].y, xc, yc);
          }
          const len = path.points.length;
          ctx.quadraticCurveTo(
              path.points[len - 2].x, 
              path.points[len - 2].y, 
              path.points[len - 1].x, 
              path.points[len - 1].y
          );
          ctx.stroke();
      }
      ctx.globalAlpha = 1; // Reset
  };

  const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draw saved paths
      paths.forEach(path => drawPath(ctx, path));

      // Draw active path ON TOP to prevent flickering
      if (interactionMode.current === 'drawing' && currentPath.current) {
          drawPath(ctx, currentPath.current);
      }
  };

  // Re-render whenever paths change OR when we explicitly ask for it
  useEffect(() => { renderCanvas(); }, [paths]);

  // --- ZOOM LOGIC ---
  const zoomToPoint = useCallback((deltaY: number, clientX: number, clientY: number) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;

      const worldX = (mouseX - pan.x) / zoom;
      const worldY = (mouseY - pan.y) / zoom;

      const ZOOM_SPEED = 0.001;
      const newZoom = Math.min(Math.max(0.1, zoom - deltaY * ZOOM_SPEED), 5);

      const newPanX = mouseX - worldX * newZoom;
      const newPanY = mouseY - worldY * newZoom;

      setZoom(newZoom);
      setPan({ x: newPanX, y: newPanY });
  }, [zoom, pan]);

  const zoomCenter = useCallback((direction: 'in' | 'out') => {
      if (!containerRef.current) return;
      const viewportW = containerRef.current.clientWidth;
      const viewportH = containerRef.current.clientHeight;
      const centerScreenX = viewportW / 2;
      const centerScreenY = viewportH / 2;
      const worldX = (centerScreenX - pan.x) / zoom;
      const worldY = (centerScreenY - pan.y) / zoom;
      
      const factor = direction === 'in' ? 1.2 : 0.8;
      const newZoom = Math.min(Math.max(0.1, zoom * factor), 5);
      const newPanX = centerScreenX - worldX * newZoom;
      const newPanY = centerScreenY - worldY * newZoom;
      
      setZoom(newZoom);
      setPan({ x: newPanX, y: newPanY });
  }, [zoom, pan]);

  // --- MIND MAP LOGIC ---
  const createMindMapBranch = (parentId: string, direction: 'up' | 'down' | 'left' | 'right') => {
      const parent = elements.find(el => el.id === parentId);
      if (!parent) return;

      const gap = 160; // Increased gap
      const newId = Date.now().toString();
      const arrowId = `arrow-${newId}`;
      
      // Default node size for children
      const nodeW = 160; 
      const nodeH = 60;

      // Smart Offset Calculation to prevent overlap
      // Find all existing children connected to this parent
      const connectedArrows = elements.filter(el => el.type === 'arrow' && el.startBindingId === parentId);
      const childIds = connectedArrows.map(a => a.endBindingId);
      const siblings = elements.filter(el => childIds.includes(el.id));
      
      // Filter siblings that are roughly in the requested direction
      const relevantSiblings = siblings.filter(sib => {
          if (direction === 'right') return sib.x > parent.x;
          if (direction === 'left') return sib.x < parent.x;
          if (direction === 'down') return sib.y > parent.y;
          if (direction === 'up') return sib.y < parent.y;
          return false;
      });

      // Calculate new position based on how many siblings are already there
      let newX = parent.x;
      let newY = parent.y;
      const count = relevantSiblings.length;
      
      // Staggered offsets for better readability
      const verticalStackOffset = (count) * (nodeH + 40); 
      const horizontalStackOffset = (count) * (nodeW + 40);

      if (direction === 'right') {
          newX = parent.x + parent.width + gap;
          newY = parent.y + (count === 0 ? 0 : verticalStackOffset); 
      }
      if (direction === 'left') {
          newX = parent.x - gap - nodeW;
          newY = parent.y + (count === 0 ? 0 : verticalStackOffset);
      }
      if (direction === 'down') {
          newY = parent.y + parent.height + gap;
          newX = parent.x + (count === 0 ? 0 : horizontalStackOffset);
      }
      if (direction === 'up') {
          newY = parent.y - gap - nodeH;
          newX = parent.x + (count === 0 ? 0 : horizontalStackOffset);
      }
      
      // Create new node
      const newNode: WhiteboardElement = {
          id: newId,
          type: 'mindmap',
          x: newX,
          y: newY,
          width: nodeW,
          height: nodeH,
          rotation: 0,
          color: '#ffffff',
          fontWeight: 'bold',
          fontSize: 14, // Default font size for mindmap
          text: '',
          isRoot: false
      };

      // Create connecting arrow
      const startCenter = { x: parent.x + parent.width / 2, y: parent.y + parent.height / 2 };
      const endCenter = { x: newX + nodeW / 2, y: newY + nodeH / 2 };

      const dx = endCenter.x - startCenter.x;
      const dy = endCenter.y - startCenter.y;
      const length = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      const newArrow: WhiteboardElement = {
          id: arrowId,
          type: 'arrow',
          x: startCenter.x,
          y: startCenter.y,
          width: length,
          height: 4,
          rotation: angle,
          color: '#52525b', // Zinc-600
          startBindingId: parent.id,
          endBindingId: newNode.id
      };

      setElements(prev => [...prev, newNode, newArrow]);
      setSelectedElementIds([newId]);
      saveHistory();
  };

  // --- POINTER HANDLERS ---

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
      if (!hasInteracted) setHasInteracted(true);
      
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      const worldPos = screenToWorld(clientX, clientY);

      // 1. SELECT & MOVE LOGIC
      if (tool === 'select') {
          // Check if we hit an element
          let hitElementId: string | null = null;
          for (let i = elements.length - 1; i >= 0; i--) {
              const el = elements[i];
              if (worldPos.x >= el.x && worldPos.x <= el.x + el.width &&
                  worldPos.y >= el.y && worldPos.y <= el.y + el.height) {
                  hitElementId = el.id;
                  break;
              }
          }

          if (hitElementId) {
              // Clicked on an element
              let newSelection = [...selectedElementIds];
              
              if (selectedElementIds.includes(hitElementId)) {
                  // Keep existing selection if clicking part of a group
              } else {
                  // Select only the new item
                  newSelection = [hitElementId];
                  setSelectedElementIds(newSelection);
              }

              // Setup Dragging
              interactionMode.current = 'dragging_element';
              dragStart.current = worldPos; 
              
              const posMap: Record<string, {x:number, y:number}> = {};
              elements.forEach(el => {
                  if (newSelection.includes(el.id)) {
                      posMap[el.id] = { x: el.x, y: el.y };
                  }
              });
              initialElementPositions.current = posMap;
              
          } else {
              // Clicked on empty space -> Start Selection Box
              interactionMode.current = 'multi_selecting';
              selectionStart.current = worldPos;
              setSelectionBox({ x: worldPos.x, y: worldPos.y, width: 0, height: 0 });
              setSelectedElementIds([]); 
          }
          return;
      }

      // 2. TOOL: DRAWING
      if (['pen', 'marker', 'highlighter', 'eraser'].includes(tool)) {
          interactionMode.current = 'drawing';
          
          let size = brushSize;
          let opacity = 1;
          
          if (tool === 'marker') { size = brushSize * 3; opacity = 0.7; }
          if (tool === 'highlighter') { size = brushSize * 6; opacity = 0.3; }
          if (tool === 'eraser') { size = brushSize * 5; }

          currentPath.current = {
              id: Date.now().toString(),
              points: [worldPos],
              color: brushColor,
              size: size,
              isEraser: tool === 'eraser',
              opacity: opacity
          };
          renderCanvas(); 
          return;
      }

      // 3. TOOL: CLICK-TO-SPAWN (Mind Map, Text)
      if (tool === 'mindmap' || tool === 'text') {
          const newId = Date.now().toString();
          const newEl: WhiteboardElement = {
              id: newId,
              type: tool,
              x: worldPos.x,
              y: worldPos.y,
              width: tool === 'mindmap' ? 220 : 400, // Wider default text box
              height: tool === 'mindmap' ? 90 : 100,
              rotation: 0,
              color: tool === 'mindmap' ? '#ffffff' : brushColor, // Use brush color for text
              fontWeight: 'bold',
              fontSize: tool === 'text' ? 32 : 14, // Default Font Sizes
              text: '', 
              isRoot: tool === 'mindmap' ? elements.filter(e => e.type === 'mindmap').length === 0 : false
          };
          setElements(prev => [...prev, newEl]);
          setSelectedElementIds([newId]); // Auto select to allow typing immediately via ref in component
          saveHistory();
          // STICKY: We DO NOT reset tool to 'select'
          return;
      }

      // 4. TOOL: DRAG-TO-CREATE (Shapes, Arrows)
      if (['note', 'rect', 'circle', 'diamond', 'arrow', 'connector'].includes(tool)) {
          interactionMode.current = 'creating_element';
          creationStart.current = worldPos;
          
          const newId = Date.now().toString();
          activeElementId.current = newId;

          const newEl: WhiteboardElement = {
              id: newId,
              type: tool as any,
              x: worldPos.x,
              y: worldPos.y,
              width: 1, 
              height: 1,
              rotation: 0,
              color: tool === 'note' ? '#fcd34d' : brushColor,
              fontSize: tool === 'note' ? 24 : undefined,
              fontWeight: 'bold',
              text: tool === 'note' ? '' : undefined
          };

          setElements(prev => [...prev, newEl]);
          return;
      }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      const worldPos = screenToWorld(clientX, clientY);

      // 1. PANNING 
      if (interactionMode.current === 'panning') {
          const dx = clientX - dragStart.current.x;
          const dy = clientY - dragStart.current.y;
          setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
          dragStart.current = { x: clientX, y: clientY }; 
          return;
      }

      // 2. MULTI-SELECTING 
      if (interactionMode.current === 'multi_selecting') {
          const start = selectionStart.current;
          const current = worldPos;
          
          const x = Math.min(start.x, current.x);
          const y = Math.min(start.y, current.y);
          const width = Math.abs(current.x - start.x);
          const height = Math.abs(current.y - start.y);
          
          setSelectionBox({ x, y, width, height });

          const selected = elements.filter(el => {
              return (
                  el.x < x + width &&
                  el.x + el.width > x &&
                  el.y < y + height &&
                  el.y + el.height > y
              );
          }).map(el => el.id);
          
          setSelectedElementIds(selected);
          return;
      }

      // 3. DRAGGING ELEMENT(S)
      if (interactionMode.current === 'dragging_element') {
          const dx = worldPos.x - dragStart.current.x;
          const dy = worldPos.y - dragStart.current.y;

          setElements(prev => {
              const newElements = prev.map(el => {
                  if (selectedElementIds.includes(el.id) && initialElementPositions.current[el.id]) {
                      return {
                          ...el,
                          x: initialElementPositions.current[el.id].x + dx,
                          y: initialElementPositions.current[el.id].y + dy
                      };
                  }
                  return el;
              });

              // Update arrows
              return newElements.map(el => {
                  if (el.type !== 'arrow' || (!el.startBindingId && !el.endBindingId)) return el;
                  
                  const startNode = newElements.find(n => n.id === el.startBindingId);
                  const endNode = newElements.find(n => n.id === el.endBindingId);
                  
                  if (startNode && endNode) {
                      const startCenter = { x: startNode.x + startNode.width/2, y: startNode.y + startNode.height/2 };
                      const endCenter = { x: endNode.x + endNode.width/2, y: endNode.y + endNode.height/2 };
                      
                      const dxArrow = endCenter.x - startCenter.x;
                      const dyArrow = endCenter.y - startCenter.y;
                      const length = Math.hypot(dxArrow, dyArrow);
                      const angle = Math.atan2(dyArrow, dxArrow) * (180 / Math.PI);
                      
                      return {
                          ...el,
                          x: startCenter.x,
                          y: startCenter.y,
                          width: length,
                          rotation: angle
                      };
                  }
                  return el;
              });
          });
          return;
      }

      // 4. DRAWING
      if (interactionMode.current === 'drawing' && currentPath.current) {
          const lastPoint = currentPath.current.points[currentPath.current.points.length - 1];
          const dist = Math.hypot(worldPos.x - lastPoint.x, worldPos.y - lastPoint.y);
          
          if (dist > 2) { 
              currentPath.current.points.push(worldPos);
              renderCanvas(); 
          }
          return;
      }

      // 5. CREATING ELEMENT
      if (interactionMode.current === 'creating_element' && activeElementId.current) {
          const start = creationStart.current;
          
          setElements(prev => prev.map(el => {
              if (el.id !== activeElementId.current) return el;

              if (el.type === 'arrow' || el.type === 'connector') {
                  const dx = worldPos.x - start.x;
                  const dy = worldPos.y - start.y;
                  const length = Math.hypot(dx, dy);
                  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                  
                  return {
                      ...el,
                      x: start.x,
                      y: start.y, 
                      width: length,
                      height: el.type === 'arrow' ? 4 : 2, 
                      rotation: angle
                  };
              } else {
                  const width = worldPos.x - start.x;
                  const height = worldPos.y - start.y;
                  
                  return {
                      ...el,
                      x: width < 0 ? worldPos.x : start.x,
                      y: height < 0 ? worldPos.y : start.y,
                      width: Math.abs(width),
                      height: Math.abs(height)
                  };
              }
          }));
          return;
      }

      // 6. RESIZING
      if (interactionMode.current === 'resizing' && activeElementId.current && resizeHandle.current) {
          const dx = (clientX - dragStart.current.x) / zoom;
          const dy = (clientY - dragStart.current.y) / zoom;
          const handle = resizeHandle.current;
          const init = initialElementDim.current;

          setElements(prev => prev.map(el => {
              if (el.id !== activeElementId.current) return el;
              
              let newX = init.x, newY = init.y, newW = init.w, newH = init.h;

              if (handle.includes('e')) newW = Math.max(20, init.w + dx);
              if (handle.includes('s')) newH = Math.max(20, init.h + dy);
              if (handle.includes('w')) {
                  const delta = Math.min(init.w - 20, dx);
                  newW = init.w - delta;
                  newX = init.x + delta;
              }
              if (handle.includes('n')) {
                  const delta = Math.min(init.h - 20, dy);
                  newH = init.h - delta;
                  newY = init.y + delta;
              }
              return { ...el, x: newX, y: newY, width: newW, height: newH };
          }));
          return;
      }
  };

  const handlePointerUp = () => {
      // 1. FINISH DRAWING
      if (interactionMode.current === 'drawing' && currentPath.current) {
          const completedPath = currentPath.current;
          if (completedPath.points.length > 1) {
              setPaths(prev => [...prev, completedPath]);
          }
          currentPath.current = null;
          saveHistory();
      }

      // 2. FINISH CREATING
      if (interactionMode.current === 'creating_element' && activeElementId.current) {
          setElements(prev => prev.map(el => {
              if (el.id === activeElementId.current) {
                  // Min size check
                  if (el.width < 5 || el.height < 5) {
                      return { ...el, width: 100, height: el.type === 'note' ? 100 : (el.type === 'arrow' || el.type === 'connector') ? 100 : 100 };
                  }
              }
              return el;
          }));
          
          // STICKY: We DO NOT reset to select here.
          saveHistory();
      }

      // 3. FINISH SELECTION BOX
      if (interactionMode.current === 'multi_selecting') {
          setSelectionBox(null);
      }

      // 4. FINISH RESIZE/DRAG
      if (interactionMode.current === 'resizing' || interactionMode.current === 'dragging_element') {
          saveHistory();
      }

      // RESET
      interactionMode.current = 'idle';
      activeElementId.current = null;
      resizeHandle.current = null;
      initialElementPositions.current = {};
  };

  // --- ELEMENT ACTIONS ---

  const startResize = (e: React.MouseEvent, id: string, handle: string) => {
      e.stopPropagation();
      interactionMode.current = 'resizing';
      activeElementId.current = id;
      resizeHandle.current = handle;
      dragStart.current = { x: e.clientX, y: e.clientY };
      
      const el = elements.find(el => el.id === id);
      if (el) {
          initialElementDim.current = { x: el.x, y: el.y, w: el.width, h: el.height };
      }
  };

  const startDragElement = (e: React.MouseEvent, id: string) => {
      // Logic handled in global PointerDown now for unified selection
      if (tool !== 'select') return;
      e.stopPropagation();
      
      let newSelection = [...selectedElementIds];
      if (!selectedElementIds.includes(id)) {
          newSelection = [id];
          setSelectedElementIds([id]);
      }

      interactionMode.current = 'dragging_element';
      activeElementId.current = id;
      
      const worldPos = screenToWorld(e.clientX, e.clientY);
      dragStart.current = worldPos;

      const posMap: Record<string, {x:number, y:number}> = {};
      elements.forEach(el => {
          if (newSelection.includes(el.id)) {
              posMap[el.id] = { x: el.x, y: el.y };
          }
      });
      initialElementPositions.current = posMap;
  };

  const updateElement = (id: string, updates: Partial<WhiteboardElement>) => {
      setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const updateElementColor = (color: string) => {
      if (selectedElementIds.length > 0) {
          setElements(prev => prev.map(el => selectedElementIds.includes(el.id) ? { ...el, color } : el));
          saveHistory();
      }
      setBrushColor(color);
  };

  const deleteElement = (id: string) => {
      setElements(prev => prev.filter(el => el.id !== id));
      setSelectedElementIds(prev => prev.filter(pid => pid !== id));
      saveHistory();
  };

  const handleCanvasClick = () => {
      if (interactionMode.current === 'idle') {
          // Handled in PointerDown
      }
  };

  const addImage = (src: string, x: number, y: number) => {
      const img = new Image();
      img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > 600) {
              const ratio = 600 / w;
              w = 600;
              h = h * ratio;
          }
          const newEl: WhiteboardElement = {
              id: Date.now().toString(),
              type: 'image',
              x: x - w/2,
              y: y - h/2,
              width: w,
              height: h,
              rotation: 0,
              src: src
          };
          setElements(prev => [...prev, newEl]);
          saveHistory();
      };
      img.src = src;
  };

  const clearCanvas = () => {
      setPaths([]);
      setElements([]);
      saveHistory();
  };

  const exportWhiteboard = async () => {
      if (!canvasRef.current) return;
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = CANVAS_SIZE;
      tempCanvas.height = CANVAS_SIZE;
      const ctx = tempCanvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      ctx.drawImage(canvasRef.current, 0, 0);
      const dataUrl = tempCanvas.toDataURL('image/png');
      const asset = {
          id: Date.now().toString(),
          url: dataUrl,
          prompt: 'Whiteboard Session',
          timestamp: Date.now(),
          model: 'whiteboard',
          aspectRatio: '1:1' as any,
          isStarred: true
      };
      await StorageService.saveAsset(asset);
  };

  return {
    canvasRef, containerRef, worldRef,
    tool, setTool,
    brushColor, setBrushColor, brushSize, setBrushSize,
    elements, updateElement, deleteElement, startDragElement, startResize, addImage,
    handlePointerDown, handlePointerMove, handlePointerUp,
    undo, redo,
    clearCanvas, exportWhiteboard,
    pan, setPan, zoom, setZoom, zoomToPoint, zoomCenter,
    CANVAS_SIZE, screenToWorld,
    selectedElementIds, setSelectedElementIds,
    updateElementColor,
    hasInteracted, setHasInteracted,
    handleCanvasClick,
    createMindMapBranch,
    selectionBox // Exported for UI rendering
  };
};
