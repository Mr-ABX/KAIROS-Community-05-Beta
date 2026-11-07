
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { TextOverlay } from '../types';

export interface Layer {
    id: string;
    name: string;
    visible: boolean;
    opacity: number;
}

// Universal state snapshot
export interface CanvasStateSnapshot {
    layers: Layer[];
    textOverlays: TextOverlay[];
    pixelData: Map<string, ImageData>; // Data for each layer
    activeLayerId: string;
    activeTextId: string | null;
}

export const useCanvasLogic = (activeTab: string, initialIsAnnotateMode: boolean, initialBrushColor: string, initialBrushSize: number, configAspectRatio: string, gridSnapping: boolean) => {
    // Current Visual State
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const [layers, setLayers] = useState<Layer[]>([{ id: 'layer-1', name: 'Layer 1', visible: true, opacity: 1 }]);
    const [activeLayerId, setActiveLayerId] = useState<string>('layer-1');
    const [showLayerPanel, setShowLayerPanel] = useState(false);
    
    const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
    const [tempLayerName, setTempLayerName] = useState('');

    const [isDrawing, setIsDrawing] = useState(false);
    const [drawTool, setDrawTool] = useState<'cursor' | 'brush' | 'eraser'>('cursor');

    // New State for Brush & Annotate
    const [brushColor, setBrushColor] = useState(initialBrushColor);
    const [brushSize, setBrushSize] = useState(initialBrushSize);
    const [isAnnotateMode, setIsAnnotateMode] = useState(initialIsAnnotateMode);

    const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
    const [activeTextId, setActiveTextId] = useState<string | null>(null);

    const layerRefs = useRef<Map<string, HTMLCanvasElement>>(new Map());
    const containerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null); 
    const brushCursorRef = useRef<HTMLDivElement>(null); 
    const touchRef = useRef<{ dist: number; center: { x: number; y: number } } | null>(null); 

    // Drawing Refs for Smoothing
    const lastPoint = useRef<{x: number, y: number} | null>(null);

    // Text drag state
    const textDragRef = useRef<{ id: string; startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);

    // Unified Undo/Redo State
    const [historyStack, setHistoryStack] = useState<CanvasStateSnapshot[]>([]);
    const [redoStack, setRedoStack] = useState<CanvasStateSnapshot[]>([]);

    // --- SNAPSHOT ENGINE ---
    const captureStateSnapshot = useCallback((): CanvasStateSnapshot => {
        const pixelData = new Map<string, ImageData>();
        layers.forEach(layer => {
            const canvas = layerRefs.current.get(layer.id);
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    pixelData.set(layer.id, ctx.getImageData(0, 0, canvas.width, canvas.height));
                }
            }
        });

        return {
            layers: JSON.parse(JSON.stringify(layers)),
            textOverlays: JSON.parse(JSON.stringify(textOverlays)),
            pixelData,
            activeLayerId,
            activeTextId
        };
    }, [layers, textOverlays, activeLayerId, activeTextId]);

    const applyStateSnapshot = useCallback((snapshot: CanvasStateSnapshot) => {
        setLayers(snapshot.layers);
        setTextOverlays(snapshot.textOverlays);
        setActiveLayerId(snapshot.activeLayerId);
        setActiveTextId(snapshot.activeTextId);

        // We need to wait for state updates to reflect in DOM before painting pixels back
        setTimeout(() => {
            snapshot.pixelData.forEach((data, layerId) => {
                const canvas = layerRefs.current.get(layerId);
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        if (canvas.width !== data.width || canvas.height !== data.height) {
                            canvas.width = data.width;
                            canvas.height = data.height;
                        }
                        ctx.putImageData(data, 0, 0);
                    }
                }
            });
        }, 0);
    }, []);

    const recordAction = useCallback(() => {
        const snapshot = captureStateSnapshot();
        setHistoryStack(prev => {
            const newStack = [...prev, snapshot];
            // Limit history to 20 steps to save memory
            return newStack.slice(-20);
        });
        setRedoStack([]); // Clear redo on new action
    }, [captureStateSnapshot]);

    // --- Helper Methods ---
    const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

    const getCompositeCanvas = (): string | null => {
        const firstLayer = layerRefs.current.get(layers[layers.length - 1].id); // Get bottom layer for size
        if (!firstLayer) return null;

        const width = firstLayer.width;
        const height = firstLayer.height;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) return null;

        // Draw in reverse order (bottom to top)
        [...layers].reverse().forEach(layer => {
            if (layer.visible) {
                const layerCanvas = layerRefs.current.get(layer.id);
                if (layerCanvas) {
                    ctx.globalAlpha = layer.opacity;
                    ctx.drawImage(layerCanvas, 0, 0);
                    ctx.globalAlpha = 1.0;
                }
            }
        });
        return tempCanvas.toDataURL('image/png');
    };

    const getCroppedMask = (): string | null => {
        // Enforce a STRICT Black & White Binary Mask
        // Black (0,0,0) = Background (Keep)
        // White (255,255,255) = Mask (Edit)
        
        const firstLayer = layerRefs.current.get(layers[layers.length - 1].id);
        if (!firstLayer) return null;
        
        const width = firstLayer.width;
        const height = firstLayer.height;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) return null;

        // 1. Fill Background with Solid Black (Opaque)
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);

        // 2. Draw active layers (which contain visual purple brush strokes) on top
        [...layers].reverse().forEach(layer => {
            if (layer.visible) {
                const layerCanvas = layerRefs.current.get(layer.id);
                if (layerCanvas) {
                    ctx.drawImage(layerCanvas, 0, 0);
                }
            }
        });
        
        // 3. Binary Conversion: Any non-black pixel becomes Pure White
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            // Check for any color (visual brush)
            // Even with transparency, drawing on black will result in R/G/B > 0
            if (data[i] > 10 || data[i+1] > 10 || data[i+2] > 10) {
                // Set to White Opaque
                data[i] = 255;
                data[i + 1] = 255;
                data[i + 2] = 255;
                data[i + 3] = 255;
            } else {
                // Force Pure Black Opaque
                data[i] = 0;
                data[i + 1] = 0;
                data[i + 2] = 0;
                data[i + 3] = 255;
            }
        }
        ctx.putImageData(imageData, 0, 0);

        return tempCanvas.toDataURL('image/png');
    };

    // --- Text Logic ---
    const addTextOverlay = (text: string = "Double Click to Edit") => {
        recordAction(); 
        const newId = `text-${Date.now()}`;
        const newOverlay: TextOverlay = {
            id: newId,
            text,
            x: 50,
            y: 50,
            fontSize: 24, // Reduced from 40
            fontFamily: 'Inter',
            color: '#ffffff',
            fontWeight: '800',
            align: 'center',
            shadow: true
        };
        setTextOverlays(prev => [...prev, newOverlay]);
        setActiveTextId(newId);
    };

    const updateTextOverlay = (id: string, updates: Partial<TextOverlay>) => {
        // Record action only if dragging ended or text content/style changed explicitly
        // Optimization: Don't record on every drag frame
        setTextOverlays(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const deleteTextOverlay = (id: string) => {
        recordAction();
        setTextOverlays(prev => prev.filter(t => t.id !== id));
        if (activeTextId === id) setActiveTextId(null);
    };

    const startTextDrag = (e: React.MouseEvent, id: string) => {
        const overlay = textOverlays.find(o => o.id === id);
        if (overlay && drawTool === 'cursor') {
            const canvas = layerRefs.current.get(layers[0].id);
            if (canvas) {
                textDragRef.current = {
                    id,
                    startX: e.clientX,
                    startY: e.clientY,
                    startPosX: overlay.x,
                    startPosY: overlay.y
                };
                setActiveTextId(id);
            }
        }
    };

    // --- Layer Logic ---
    const addLayer = () => {
        recordAction();
        const newId = `layer-${Date.now()}`;
        const newLayer: Layer = { id: newId, name: `Layer ${layers.length + 1}`, visible: true, opacity: 1 };
        setLayers([newLayer, ...layers]); 
        setActiveLayerId(newId);
    };

    const deleteLayer = (id: string) => {
        if (layers.length <= 1) return;
        recordAction();
        const newLayers = layers.filter(l => l.id !== id);
        setLayers(newLayers);
        if (activeLayerId === id) {
            setActiveLayerId(newLayers[0].id);
        }
        layerRefs.current.delete(id);
    };

    const toggleLayerVisibility = (id: string) => {
        setLayers(layers.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
    };

    const updateLayerOpacity = (id: string, opacity: number) => {
        setLayers(layers.map(l => l.id === id ? { ...l, opacity } : l));
    };

    const startRenaming = (layer: Layer) => {
        setEditingLayerId(layer.id);
        setTempLayerName(layer.name);
    };

    const saveLayerName = () => {
        if (editingLayerId && tempLayerName.trim()) {
            setLayers(layers.map(l => l.id === editingLayerId ? { ...l, name: tempLayerName } : l));
        }
        setEditingLayerId(null);
    };

    // --- Drawing Logic (Improved Smoothing) ---
    const startDrawing = (e: React.MouseEvent) => {
        if (drawTool === 'cursor') return;
        const canvas = layerRefs.current.get(activeLayerId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            recordAction(); 
            setIsDrawing(true);

            // Important: Use offset relative to the canvas element itself
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * (canvas.width / rect.width);
            const y = (e.clientY - rect.top) * (canvas.height / rect.height);

            lastPoint.current = { x, y };

            ctx.globalCompositeOperation = drawTool === 'eraser' ? 'destination-out' : 'source-over';
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y); // Draw a dot for single click
            
            // --- INPAINT MASK STYLE ENFORCEMENT ---
            // If we are in 'inpaint' mode, force the brush to be semi-transparent purple.
            // This is PURELY visual for the user. The mask extractor handles the rest.
            if (activeTab === 'inpaint' && drawTool === 'brush') {
                ctx.strokeStyle = '#7c3aed'; // Purple
                ctx.globalAlpha = 0.5; // 50% opacity for see-through
            } else {
                ctx.strokeStyle = brushColor;
                ctx.globalAlpha = 1.0;
            }

            if (drawTool === 'eraser') ctx.strokeStyle = 'rgba(0,0,0,1)';
            
            ctx.lineWidth = brushSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
        }
    };

    const draw = (e: React.MouseEvent) => {
        if (drawTool === 'cursor') return;
        const canvas = layerRefs.current.get(activeLayerId);
        if (!isDrawing || !canvas || !lastPoint.current) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * (canvas.width / rect.width);
            const y = (e.clientY - rect.top) * (canvas.height / rect.height);
            
            // Quadratic Curve Smoothing
            const midPoint = {
                x: lastPoint.current.x + (x - lastPoint.current.x) / 2,
                y: lastPoint.current.y + (y - lastPoint.current.y) / 2
            };

            ctx.beginPath();
            ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
            ctx.quadraticCurveTo(lastPoint.current.x, lastPoint.current.y, midPoint.x, midPoint.y);
            ctx.lineTo(x, y);
            ctx.stroke();

            lastPoint.current = { x, y };
        }
    };

    const stopDrawing = () => {
        if (isDrawing) {
            setIsDrawing(false);
            lastPoint.current = null;
        }
    };

    // --- Undo/Redo ---
    const undo = () => {
        if (historyStack.length === 0) return;
        const currentSnapshot = captureStateSnapshot();
        setRedoStack(prev => [...prev, currentSnapshot]);
        const previousSnapshot = historyStack[historyStack.length - 1];
        setHistoryStack(prev => prev.slice(0, -1));
        applyStateSnapshot(previousSnapshot);
    };

    const redo = () => {
        if (redoStack.length === 0) return;
        const currentSnapshot = captureStateSnapshot();
        setHistoryStack(prev => [...prev, currentSnapshot]);
        const nextSnapshot = redoStack[redoStack.length - 1];
        setRedoStack(prev => prev.slice(0, -1));
        applyStateSnapshot(nextSnapshot);
    };

    const clearActiveLayer = () => {
        recordAction();
        const canvas = layerRefs.current.get(activeLayerId);
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const clearAllLayers = () => {
        recordAction();
        layers.forEach(layer => {
            const canvas = layerRefs.current.get(layer.id);
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        });
    };

    const requestClearCanvas = () => {
        recordAction();
        // Clear raster layers
        layers.forEach(layer => {
            const canvas = layerRefs.current.get(layer.id);
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        });
        // Clear text overlays
        setTextOverlays([]);
    };

    // --- Interaction Handlers ---
    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = -e.deltaY * 0.001;
            setZoom((z: number) => Math.min(Math.max(0.1, z + delta), 4));
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (drawTool !== 'cursor') {
            startDrawing(e);
        } else {
            // Check if clicking on text handled by Text Component events
            // Only start dragging view if not interacting with text/UI
            setIsDragging(true);
            setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (brushCursorRef.current) {
            if (drawTool !== 'cursor') {
                const rect = containerRef.current?.getBoundingClientRect();
                if (rect) {
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const displaySize = brushSize * zoom;
                    brushCursorRef.current.style.transform = `translate(${x}px, ${y}px)`;
                    brushCursorRef.current.style.width = `${displaySize}px`;
                    brushCursorRef.current.style.height = `${displaySize}px`;
                    
                    // --- BRUSH CURSOR COLOR ---
                    // Enforce visual feedback for inpaint tool
                    if (activeTab === 'inpaint' && drawTool !== 'eraser') {
                        brushCursorRef.current.style.backgroundColor = 'rgba(124, 58, 237, 0.5)'; // Purple-500 @ 50%
                    } else {
                        brushCursorRef.current.style.backgroundColor = drawTool === 'eraser' ? 'rgba(255,255,255,0.8)' : brushColor;
                    }
                    
                    brushCursorRef.current.style.opacity = '1';
                    brushCursorRef.current.style.marginLeft = `-${displaySize / 2}px`;
                    brushCursorRef.current.style.marginTop = `-${displaySize / 2}px`;
                }
            } else {
                brushCursorRef.current.style.opacity = '0';
            }
        }

        if (textDragRef.current) {
            const canvas = layerRefs.current.get(layers[0].id);
            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                const deltaX = ((e.clientX - textDragRef.current.startX) / rect.width) * 100;
                const deltaY = ((e.clientY - textDragRef.current.startY) / rect.height) * 100;
                
                let newX = textDragRef.current.startPosX + deltaX;
                let newY = textDragRef.current.startPosY + deltaY;

                // GRID SNAPPING LOGIC
                if (gridSnapping) {
                    const snapStep = 2.5; // Approx 5% steps
                    newX = Math.round(newX / snapStep) * snapStep;
                    newY = Math.round(newY / snapStep) * snapStep;
                }

                updateTextOverlay(textDragRef.current.id, { x: newX, y: newY });
            }
            return;
        }

        if (drawTool !== 'cursor') {
            draw(e);
        } else if (isDragging) {
            setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (textDragRef.current) {
            // Record action AFTER dragging text
            recordAction();
        }
        textDragRef.current = null;
        if (drawTool !== 'cursor') stopDrawing();
        else setIsDragging(false);
    };

    const handleMouseLeave = () => {
        if (brushCursorRef.current) brushCursorRef.current.style.opacity = '0';
        handleMouseUp({} as any);
    };

    const getTouchMetrics = (touches: React.TouchList) => {
        const t1 = touches[0];
        const t2 = touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const center = { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 };
        return { dist, center };
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            touchRef.current = getTouchMetrics(e.touches);
        } else if (e.touches.length === 1) {
            const touch = e.touches[0];
            if (drawTool !== 'cursor') {
                const mouseEvent = { clientX: touch.clientX, clientY: touch.clientY } as unknown as React.MouseEvent;
                startDrawing(mouseEvent);
            } else {
                setIsDragging(true);
                setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
            }
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.cancelable) e.preventDefault();
        if (e.touches.length === 2 && touchRef.current) {
            const { dist, center } = getTouchMetrics(e.touches);
            const prev = touchRef.current;
            const scale = dist / prev.dist;
            const newZoom = Math.min(Math.max(0.1, zoom * scale), 4);
            setZoom(newZoom);
            const dx = center.x - prev.center.x;
            const dy = center.y - prev.center.y;
            setPan(p => ({ x: p.x + dx, y: p.y + dy }));
            touchRef.current = { dist, center };
        } else if (e.touches.length === 1) {
            const touch = e.touches[0];
            if (drawTool !== 'cursor') {
                const mouseEvent = { clientX: touch.clientX, clientY: touch.clientY } as unknown as React.MouseEvent;
                draw(mouseEvent);
            } else if (isDragging) {
                setPan({ x: touch.clientX - dragStart.x, y: touch.clientY - dragStart.y });
            }
        }
    };

    const handleTouchEnd = () => {
        touchRef.current = null;
        setIsDragging(false);
        if (drawTool !== 'cursor') stopDrawing();
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) redo(); else undo();
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                redo();
            }
            // Delete text
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (activeTextId && drawTool === 'cursor') {
                    deleteTextOverlay(activeTextId);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo, activeTextId, drawTool]);

    useEffect(() => {
        // Force canvas resize to match parent container whenever size changes
        // CRITICAL: We DO NOT track 'zoom' here. Zoom only scales via CSS.
        // This ensures the drawing buffer (pixels) remains constant resolution relative to image.
        layers.forEach(layer => {
            const canvas = layerRefs.current.get(layer.id);
            if (canvas && canvas.parentElement) {
                // If the canvas is 0x0 or dimensions changed (e.g. aspect ratio change), update it
                const width = canvas.parentElement.offsetWidth;
                const height = canvas.parentElement.offsetHeight;
                
                if (canvas.width !== width || canvas.height !== height) {
                    // Save content before resize
                    const ctx = canvas.getContext('2d');
                    let savedData: ImageData | null = null;
                    if (ctx && canvas.width > 0 && canvas.height > 0) {
                        try {
                            savedData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        } catch (e) { /* ignore empty */ }
                    }

                    canvas.width = width;
                    canvas.height = height;

                    // Restore content if possible
                    if (ctx && savedData) {
                        ctx.putImageData(savedData, 0, 0);
                    }
                }
            }
        });
    }, [configAspectRatio, layers.length]); // REMOVED 'zoom' dependency to fix disappearing drawings

    return {
        zoom, setZoom,
        pan, setPan,
        isDragging, setIsDragging,
        layers,
        activeLayerId, setActiveLayerId,
        showLayerPanel, setShowLayerPanel,
        editingLayerId, setEditingLayerId,
        tempLayerName, setTempLayerName,
        isDrawing,
        drawTool, setDrawTool,
        brushColor, setBrushColor,
        brushSize, setBrushSize,
        isAnnotateMode, setIsAnnotateMode,
        textOverlays, setTextOverlays,
        activeTextId, setActiveTextId,
        addTextOverlay, updateTextOverlay, deleteTextOverlay,
        startTextDrag,
        layerRefs,
        containerRef,
        imageRef,
        brushCursorRef,
        historyStack,
        redoStack,
        historyStackLength: historyStack.length,
        redoStackLength: redoStack.length,
        resetView,
        getCompositeCanvas,
        getCroppedMask,
        addLayer,
        deleteLayer,
        toggleLayerVisibility,
        updateLayerOpacity,
        startRenaming,
        saveLayerName,
        clearActiveLayer,
        clearAllLayers,
        requestClearCanvas,
        undo,
        redo,
        onWheel: handleWheel,
        onMouseDown: handleMouseDown,
        onMouseMove: handleMouseMove,
        onMouseUp: handleMouseUp,
        onMouseLeave: handleMouseLeave,
        onTouchStart: handleTouchStart,
        onTouchMove: handleTouchMove,
        onTouchEnd: handleTouchEnd
    };
};
