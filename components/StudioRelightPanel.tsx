
import React, { useRef, useState, useEffect } from 'react';
import { SectionHeader, RangeControl } from './StudioShared';

interface RelightConfig {
    azimuth: number;
    elevation: number;
    intensity: number;
    lightSize?: number; 
    rimLight?: boolean; 
    rimAzimuth?: number; // New: Independent position
    rimElevation?: number; // New: Independent height
    rimIntensity?: number; // New: Independent power
}

interface StudioRelightPanelProps {
    config: RelightConfig;
    onChange: (newConfig: RelightConfig) => void;
}

const LIGHTING_PRESETS = [
    { label: 'Studio Clean', az: 0, el: 20, int: 90, size: 80, rim: false, rimAz: 180, rimEl: 40, desc: 'Soft fill' },
    { label: 'Rembrandt', az: 45, el: 30, int: 85, size: 40, rim: false, rimAz: -135, rimEl: 20, desc: 'Classic triangle' },
    { label: 'Dramatic Side', az: 90, el: 0, int: 100, size: 10, rim: true, rimAz: -90, rimEl: 10, desc: 'High contrast' },
    { label: 'Silhouette', az: 180, el: 10, int: 100, size: 50, rim: true, rimAz: 0, rimEl: 10, desc: 'Rim focus' },
    { label: 'Overhead', az: 0, el: 80, int: 80, size: 60, rim: false, rimAz: 180, rimEl: 20, desc: 'Top down' },
    { label: 'Underlight', az: 0, el: -40, int: 90, size: 20, rim: false, rimAz: 180, rimEl: 60, desc: 'Mystery' },
];

// --- 3D Sphere Preview Widget with Cast Shadow ---
const LightingPreviewSphere = ({ azimuth, elevation, intensity, size, rimLight, rimAzimuth = 180, rimElevation = 20, color = '#fbbf24' }: any) => {
    // Main Light
    const x = 50 + (Math.sin(azimuth * (Math.PI / 180)) * 40);
    const y = 50 - (Math.sin(elevation * (Math.PI / 180)) * 40);
    const spread = 5 + (size / 2);
    const opacity = 0.4 + (intensity / 200); 

    // Rim Light Logic
    const rx = 50 + (Math.sin(rimAzimuth * (Math.PI / 180)) * 40);
    const ry = 50 - (Math.sin(rimElevation * (Math.PI / 180)) * 40);

    // Main Shadow Logic
    // Shadow length depends on elevation (lower light = longer shadow)
    // Shadow direction is opposite to azimuth
    const shadowLen = Math.max(5, (90 - elevation) / 2); 
    const shadowX = 50 - (Math.sin(azimuth * (Math.PI / 180)) * shadowLen);
    // Shadow moves "back" if light is "front" (elevation consideration for Y is tricky on 2D)
    // Simple projection:
    const shadowY = 75 + (Math.cos(elevation * (Math.PI / 180)) * 10) + (elevation < 0 ? -10 : 0);
    
    // We can simulate perspective depth for shadow Y slightly
    const shadowOpacity = Math.max(0.2, (intensity / 100) * 0.6);

    return (
        <div className="w-full aspect-square rounded-full bg-black relative overflow-hidden shadow-2xl border border-zinc-800 group perspective-[500px]">
            {/* Background / Floor with Perspective Grid */}
            <div className="absolute inset-0 bg-zinc-900 flex items-end justify-center">
                 <div className="w-[200%] h-[100%] absolute top-[40%] origin-top transform rotate-x-[60deg] bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)]" style={{ backgroundSize: '20px 20px' }}></div>
            </div>
            
            {/* Cast Shadow on Floor */}
            <div 
                className="absolute w-[60%] h-[15%] bg-black rounded-[100%] blur-md transition-all duration-300"
                style={{
                    left: '20%',
                    top: '75%', 
                    transform: `translate(${(shadowX - 50) / 3}%, 0) scale(${1 + (1-(elevation/90))}, ${1 - (Math.abs(azimuth)/180)*0.5})`,
                    opacity: shadowOpacity
                }}
            />

            {/* The Sphere Object */}
            <div className="absolute inset-2 rounded-full bg-[#18181b] shadow-inner overflow-hidden z-10">
                {/* Rim Light Highlight */}
                {rimLight && (
                    <div 
                        className="absolute inset-0 transition-all duration-300"
                        style={{
                            background: `radial-gradient(circle at ${rx}% ${ry}%, rgba(167, 139, 250, 0.8) 0%, rgba(0,0,0,0) 45%)`,
                            opacity: 0.9,
                            filter: 'blur(6px)',
                            zIndex: 1
                        }}
                    />
                )}

                {/* Main Light Source Highlight */}
                <div 
                    className="absolute inset-0 transition-all duration-300"
                    style={{
                        background: `radial-gradient(circle at ${x}% ${y}%, ${color} 0%, rgba(0,0,0,0) ${spread}%)`,
                        opacity: opacity,
                        filter: `blur(${size / 5}px)`,
                        zIndex: 2
                    }}
                />
                
                {/* 3D Shading Overlay (Ambient Occlusion) */}
                <div className="absolute inset-0 rounded-full shadow-[inset_0_-10px_40px_rgba(0,0,0,0.95)] pointer-events-none z-10"></div>
                
                {/* Glossy Specular Reflection */}
                <div className="absolute inset-0 rounded-full opacity-20 pointer-events-none z-20"
                     style={{ background: 'radial-gradient(circle at 50% 5%, rgba(255,255,255,0.8), transparent 40%)' }}>
                </div>
            </div>
        </div>
    );
};

// --- Interactive Studio Floor Plan Widget ---
const StudioFloorPlan = ({ 
    azimuth, 
    elevation, 
    intensity,
    rimLight,
    rimAzimuth = 180,
    rimElevation = 20,
    onUpdate 
}: { 
    azimuth: number; 
    elevation: number; 
    intensity: number;
    rimLight: boolean;
    rimAzimuth?: number;
    rimElevation?: number;
    onUpdate: (main: {a:number, e:number, i:number}, rim?: {a:number, e:number}) => void 
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const sliderRef = useRef<HTMLDivElement>(null);
    
    // View Mode State
    const [viewMode, setViewMode] = useState<'top' | 'front'>('top');

    // Positions (0-100%)
    const [subjectPos, setSubjectPos] = useState({ x: 50, y: 50 });
    const [mainLightPos, setMainLightPos] = useState({ x: 50, y: 80 }); 
    const [rimLightPos, setRimLightPos] = useState({ x: 50, y: 20 });

    // Sync Props to Visual State when View changes
    useEffect(() => {
        if (viewMode === 'top') {
            // TOP VIEW
            const mainRad = (azimuth + 90) * (Math.PI / 180);
            const mainDist = (120 - intensity) * 0.4;
            setMainLightPos({
                x: 50 + Math.cos(mainRad) * mainDist,
                y: 50 + Math.sin(mainRad) * mainDist
            });

            const rimRad = (rimAzimuth + 90) * (Math.PI / 180);
            const rimDist = 35;
            setRimLightPos({
                x: 50 + Math.cos(rimRad) * rimDist,
                y: 50 + Math.sin(rimRad) * rimDist
            });

        } else {
            // FRONT VIEW
            setMainLightPos({
                x: ((azimuth + 180) / 360) * 100,
                y: ((90 - elevation) / 180) * 100
            });

            setRimLightPos({
                x: ((rimAzimuth + 180) / 360) * 100,
                y: ((90 - rimElevation) / 180) * 100
            });
        }
    }, [viewMode, azimuth, elevation, intensity, rimAzimuth, rimElevation]);

    const handleDrag = (e: React.PointerEvent, target: 'subject' | 'main' | 'rim') => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();

        const onMove = (moveEvent: PointerEvent) => {
            const x = Math.max(0, Math.min(100, ((moveEvent.clientX - rect.left) / rect.width) * 100));
            const y = Math.max(0, Math.min(100, ((moveEvent.clientY - rect.top) / rect.height) * 100));
            
            let newMain = { ...mainLightPos };
            let newRim = { ...rimLightPos };
            let newSub = { ...subjectPos };

            if (target === 'subject') {
                newSub = { x, y };
                setSubjectPos(newSub);
            } else if (target === 'main') {
                newMain = { x, y };
                setMainLightPos(newMain);
            } else if (target === 'rim') {
                newRim = { x, y };
                setRimLightPos(newRim);
            }

            // Calculate new params based on positions
            if (viewMode === 'top') {
                const dx = newMain.x - newSub.x;
                const dy = newMain.y - newSub.y; 
                
                let angleDeg = Math.atan2(dy, dx) * (180 / Math.PI);
                let newAz = Math.round(angleDeg - 90);
                if (newAz < -180) newAz += 360;

                const dist = Math.hypot(dx, dy);
                const maxDist = 70; const minDist = 10;
                const normDist = Math.max(0, Math.min(1, (dist - minDist) / (maxDist - minDist)));
                const newInt = Math.round(120 - (normDist * 100));

                const rdx = newRim.x - newSub.x;
                const rdy = newRim.y - newSub.y;
                let rAngle = Math.atan2(rdy, rdx) * (180 / Math.PI);
                let newRAz = Math.round(rAngle - 90);
                if (newRAz < -180) newRAz += 360;

                onUpdate({ a: newAz, e: elevation, i: Math.min(100, Math.max(10, newInt)) }, { a: newRAz, e: rimElevation });

            } else {
                const newAz = Math.round((newMain.x / 100) * 360 - 180);
                const newEl = Math.round(90 - (newMain.y / 100) * 180);

                const newRAz = Math.round((newRim.x / 100) * 360 - 180);
                const newREl = Math.round(90 - (newRim.y / 100) * 180);

                onUpdate({ a: newAz, e: newEl, i: intensity }, { a: newRAz, e: newREl });
            }
        };

        const onUp = (upEvent: PointerEvent) => {
            upEvent.currentTarget?.removeEventListener('pointermove', onMove as any);
            upEvent.currentTarget?.removeEventListener('pointerup', onUp as any);
            (upEvent.target as Element)?.releasePointerCapture(upEvent.pointerId);
        };

        e.currentTarget.addEventListener('pointermove', onMove as any);
        e.currentTarget.addEventListener('pointerup', onUp as any);
    };

    const handleSliderInteraction = (e: React.MouseEvent | React.TouchEvent) => {
        if (!sliderRef.current) return;
        const rect = sliderRef.current.getBoundingClientRect();
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        const normalizedY = 1 - Math.min(Math.max(0, (clientY - rect.top) / rect.height), 1);

        if (viewMode === 'top') {
            const newElevation = Math.round((normalizedY * 180) - 90); 
            onUpdate({ a: azimuth, e: newElevation, i: intensity });
        } else {
            const newIntensity = Math.round(normalizedY * 100);
            onUpdate({ a: azimuth, e: elevation, i: newIntensity });
        }
    };

    // --- Visual Beam Calculations ---
    const beamDx = subjectPos.x - mainLightPos.x;
    const beamDy = subjectPos.y - mainLightPos.y;
    const beamAngle = Math.atan2(beamDy, beamDx);
    const beamDist = Math.hypot(beamDx, beamDy);

    const rimDx = subjectPos.x - rimLightPos.x;
    const rimDy = subjectPos.y - rimLightPos.y;
    const rimAngle = Math.atan2(rimDy, rimDx);
    const rimDist = Math.hypot(rimDx, rimDy);

    return (
        <div className="flex gap-4 h-64 select-none relative pt-4 pb-4">
            
            {/* WRAPPER FOR GRID + LABELS */}
            <div className="flex-1 relative">
                {/* External Labels - Top/Bottom */}
                <div className="absolute -top-3.5 inset-x-0 flex justify-center pointer-events-none">
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">{viewMode === 'top' ? 'Back (180°)' : 'Top (+90°)'}</span>
                </div>
                <div className="absolute -bottom-3.5 inset-x-0 flex justify-center pointer-events-none">
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">{viewMode === 'top' ? 'Camera / Front (0°)' : 'Bottom (-90°)'}</span>
                </div>

                {/* External Labels - Left/Right (Only visible in relevant modes, mostly Front) */}
                <div className="absolute top-1/2 -left-4 -translate-y-1/2 pointer-events-none">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">L</span>
                </div>
                <div className="absolute top-1/2 -right-4 -translate-y-1/2 pointer-events-none">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">R</span>
                </div>

                {/* THE VIEWPORT */}
                <div 
                    ref={containerRef}
                    className="w-full h-full bg-[#121214] rounded-xl border border-zinc-800 relative overflow-hidden shadow-inner group"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}
                >
                    {/* View Toggle - Bottom Right (Inside) */}
                    <div className="absolute bottom-2 right-2 z-30 flex bg-zinc-900/90 backdrop-blur rounded-lg border border-zinc-700 p-0.5 shadow-lg">
                        <button onClick={() => setViewMode('top')} className={`px-2 py-1 text-[8px] font-bold uppercase rounded transition-all ${viewMode === 'top' ? 'bg-zinc-600 text-white' : 'text-zinc-400 hover:text-white'}`}>Top</button>
                        <button onClick={() => setViewMode('front')} className={`px-2 py-1 text-[8px] font-bold uppercase rounded transition-all ${viewMode === 'front' ? 'bg-zinc-600 text-white' : 'text-zinc-400 hover:text-white'}`}>Front</button>
                    </div>

                    {/* --- TOP VIEW RENDER --- */}
                    {viewMode === 'top' && (
                        <>
                            {/* Main Beam */}
                            <div className="absolute pointer-events-none origin-left transition-all duration-75"
                                style={{
                                    top: `${mainLightPos.y}%`, left: `${mainLightPos.x}%`, width: `${beamDist}%`,
                                    height: '120px', marginTop: '-60px', transform: `rotate(${beamAngle}rad)`,
                                    background: 'radial-gradient(ellipse at left, rgba(251, 191, 36, 0.3) 0%, rgba(251, 191, 36, 0) 70%)',
                                    clipPath: 'polygon(0% 50%, 100% 0%, 100% 100%)', filter: 'blur(8px)', zIndex: 5
                                }}
                            />
                            {/* Rim Beam */}
                            {rimLight && (
                                <div className="absolute pointer-events-none origin-left transition-all duration-75"
                                    style={{
                                        top: `${rimLightPos.y}%`, left: `${rimLightPos.x}%`, width: `${rimDist}%`,
                                        height: '80px', marginTop: '-40px', transform: `rotate(${rimAngle}rad)`,
                                        background: 'radial-gradient(ellipse at left, rgba(167, 139, 250, 0.2) 0%, rgba(167, 139, 250, 0) 70%)',
                                        clipPath: 'polygon(0% 50%, 100% 0%, 100% 100%)', filter: 'blur(8px)', zIndex: 4
                                    }}
                                />
                            )}
                        </>
                    )}

                    {/* --- SHARED INTERACTIVE ELEMENTS --- */}
                    
                    {/* Subject */}
                    <div
                        onPointerDown={(e) => handleDrag(e, 'subject')}
                        className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-indigo-600 border-2 border-white shadow-[0_0_15px_rgba(79,70,229,0.5)] flex items-center justify-center cursor-move z-10 hover:scale-110 transition-transform"
                        style={{ top: `${subjectPos.y}%`, left: `${subjectPos.x}%` }}
                        title="Drag Subject"
                    >
                        <span className="text-[8px] font-bold text-white">SUB</span>
                    </div>

                    {/* Main Light */}
                    <div
                        onPointerDown={(e) => handleDrag(e, 'main')}
                        className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-amber-400 border-2 border-white shadow-[0_0_20px_2px_rgba(251,191,36,0.6)] flex items-center justify-center cursor-move z-20 hover:scale-110 hover:shadow-[0_0_30px_4px_rgba(251,191,36,0.8)] transition-all"
                        style={{ top: `${mainLightPos.y}%`, left: `${mainLightPos.x}%` }}
                        title="Key Light"
                    >
                        <div className="w-full h-full rounded-full bg-white opacity-50 animate-pulse" />
                    </div>

                    {/* Rim Light */}
                    {rimLight && (
                        <div
                            onPointerDown={(e) => handleDrag(e, 'rim')}
                            className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full bg-purple-500 border-2 border-white shadow-[0_0_15px_rgba(168,85,247,0.6)] flex items-center justify-center cursor-move z-20 hover:scale-110 hover:shadow-[0_0_20px_rgba(168,85,247,0.8)] transition-all"
                            style={{ top: `${rimLightPos.y}%`, left: `${rimLightPos.x}%` }}
                            title="Rim Light"
                        >
                            <div className="w-1.5 h-1.5 bg-white rounded-full" />
                        </div>
                    )}
                </div>
            </div>

            {/* DYNAMIC SLIDER */}
            <div className="w-10 bg-zinc-900/50 rounded-xl border border-zinc-800 relative flex flex-col items-center justify-between py-2 transition-all shrink-0">
                 <div className="absolute -top-3.5 text-[8px] font-bold text-zinc-500 uppercase">{viewMode === 'top' ? 'Top' : 'High'}</div>
                 <div className="absolute -bottom-3.5 text-[8px] font-bold text-zinc-500 uppercase">{viewMode === 'top' ? 'Btm' : 'Low'}</div>
                 <div className="absolute inset-y-6 left-1/2 -translate-x-1/2 w-px bg-zinc-800"></div>

                 <div 
                    ref={sliderRef}
                    className="absolute inset-y-6 left-0 right-0 cursor-ns-resize group"
                    onMouseDown={(e) => { e.currentTarget.setPointerCapture(1); handleSliderInteraction(e); }}
                    onMouseMove={(e) => { if (e.buttons === 1) handleSliderInteraction(e); }}
                    onTouchMove={handleSliderInteraction}
                 >
                     {/* Handle */}
                     <div 
                        className="absolute w-full px-1 h-4 left-0 flex items-center justify-center z-10 group-hover:scale-110 transition-transform"
                        style={{ 
                            top: `${100 - (viewMode === 'top' ? ((elevation + 90) / 180) : (intensity / 100)) * 100}%`, 
                            transform: 'translateY(-50%)' 
                        }}
                     >
                         <div className={`w-full h-full rounded-[4px] shadow-lg border border-zinc-900 flex flex-col items-center justify-center gap-0.5 ${viewMode === 'top' ? 'bg-zinc-200' : 'bg-amber-400'}`}>
                             <div className="w-4 h-px bg-black/20" />
                         </div>
                     </div>
                     {/* Fill */}
                     <div 
                        className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 rounded-full ${viewMode === 'top' ? 'bg-amber-500/50' : 'bg-amber-400'}`}
                        style={{ height: `${(viewMode === 'top' ? ((elevation + 90) / 180) : (intensity / 100)) * 100}%` }}
                     />
                 </div>
                 
                 <div className="absolute top-1/2 -translate-y-1/2 -right-8 rotate-90 text-[8px] font-bold text-zinc-600 uppercase tracking-widest whitespace-nowrap origin-center">
                     {viewMode === 'top' ? 'Height' : 'Intensity'}
                 </div>
            </div>
        </div>
    );
};

export const StudioRelightPanel: React.FC<StudioRelightPanelProps> = ({ config, onChange }) => {
    
    const lightSize = config.lightSize ?? 50;
    const rimLight = config.rimLight ?? false;
    const [isPresetsOpen, setIsPresetsOpen] = useState(false);

    // Initialize defaults if missing
    useEffect(() => {
        if (rimLight && (config.rimAzimuth === undefined || config.rimElevation === undefined)) {
            onChange({
                ...config,
                rimAzimuth: (config.azimuth + 180) % 360, // Default opposite
                rimElevation: 20
            });
        }
    }, [rimLight]);

    const getLightingDescription = () => {
        const { azimuth, elevation } = config;
        let desc = "Frontal / Butterfly";
        if (elevation > 60) desc = "Top-Down / Overhead";
        else if (elevation < -20) desc = "Up-Lighting (Mystery)";
        else if (Math.abs(azimuth) > 135) desc = "Backlight / Silhouette";
        else if (Math.abs(azimuth) > 45) desc = "Side / Split Light";
        else if (Math.abs(azimuth) > 15) desc = "Rembrandt Loop";
        return desc;
    };

    const handlePreset = (preset: typeof LIGHTING_PRESETS[0]) => {
        onChange({
            azimuth: preset.az,
            elevation: preset.el,
            intensity: preset.int,
            lightSize: preset.size,
            rimLight: preset.rim,
            rimAzimuth: preset.rimAz,
            rimElevation: preset.rimEl
        });
        setIsPresetsOpen(false);
    };

    const handleReverse = () => {
        let newAz = config.azimuth + 180;
        if (newAz > 180) newAz -= 360;
        onChange({ ...config, azimuth: newAz });
    };

    return (
        <div className="mb-6 animate-in slide-in-from-top-4 space-y-6">
            
            {/* VISUAL FEEDBACK */}
            <div className="flex gap-4 p-4 bg-zinc-900/30 border border-zinc-800 rounded-xl">
                <div className="w-20 shrink-0">
                    <LightingPreviewSphere 
                        azimuth={config.azimuth} 
                        elevation={config.elevation} 
                        intensity={config.intensity} 
                        size={lightSize}
                        rimLight={rimLight}
                        rimAzimuth={config.rimAzimuth}
                        rimElevation={config.rimElevation}
                    />
                    <div className="text-center mt-2">
                        <div className="text-[9px] font-bold text-white uppercase tracking-wider">{Math.round(config.azimuth)}° / {Math.round(config.elevation)}°</div>
                    </div>
                </div>
                <div className="flex-1 flex flex-col justify-center space-y-3">
                    <div>
                        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Visual Feedback</div>
                        <div className="text-xs font-bold text-amber-500 uppercase tracking-wide">
                            {getLightingDescription()}
                        </div>
                        <p className="text-[9px] text-zinc-500 leading-tight mt-1">
                            Drag the <strong>Yellow Dot</strong> (Main) and <strong>Purple Dot</strong> (Rim) to position lights in 3D space.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={handleReverse}
                            className="flex-1 px-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-[9px] font-bold uppercase tracking-wider text-zinc-300 transition-colors flex items-center justify-center gap-1"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                            Reverse
                        </button>
                        <button 
                            onClick={() => onChange({...config, rimLight: !rimLight})}
                            className={`flex-1 px-2 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-colors border ${rimLight ? 'bg-indigo-900/50 border-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)]' : 'bg-zinc-800 border-transparent text-zinc-500 hover:text-zinc-300'}`}
                        >
                            {rimLight ? 'Rim: ON' : 'Rim: OFF'}
                        </button>
                    </div>
                </div>
            </div>

            {/* MAIN FLOOR PLAN */}
            <StudioFloorPlan 
                azimuth={config.azimuth} 
                elevation={config.elevation}
                intensity={config.intensity}
                rimLight={rimLight}
                rimAzimuth={config.rimAzimuth}
                rimElevation={config.rimElevation}
                onUpdate={(main, rim) => {
                    const updates: any = { 
                        azimuth: main.a, 
                        elevation: main.e, 
                        intensity: main.i 
                    };
                    if (rim) {
                        updates.rimAzimuth = rim.a;
                        updates.rimElevation = rim.e;
                    }
                    onChange({ ...config, ...updates });
                }} 
            />

            {/* PRESETS DROPDOWN */}
            <div>
                <button 
                    onClick={() => setIsPresetsOpen(!isPresetsOpen)}
                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-600 hover:bg-zinc-800 transition-all group"
                >
                    <span className="text-[10px] font-bold text-zinc-400 group-hover:text-white uppercase tracking-widest">Studio Presets</span>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isPresetsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isPresetsOpen && (
                    <div className="mt-2 grid grid-cols-2 gap-2 animate-in slide-in-from-top-2">
                        {LIGHTING_PRESETS.map((preset) => (
                            <button
                                key={preset.label}
                                onClick={() => handlePreset(preset)}
                                className="p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-zinc-600 hover:bg-zinc-800 transition-all text-left group relative overflow-hidden"
                            >
                                <div className="relative z-10">
                                    <div className="text-[10px] font-bold text-zinc-300 group-hover:text-white uppercase truncate mb-0.5">{preset.label}</div>
                                    <div className="flex justify-between items-center">
                                        <div className="text-[8px] text-zinc-600 group-hover:text-zinc-500">{preset.desc}</div>
                                        {preset.rim && <span className="text-[8px] font-bold text-indigo-400 bg-indigo-900/20 px-1 rounded">+Rim</span>}
                                    </div>
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* SOURCE PROPERTIES */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-5">
                <SectionHeader title="Source Properties" />
                
                <RangeControl 
                    label="Source Size (Softness)" 
                    value={lightSize} 
                    min={0} max={100} 
                    unit="%" 
                    onChange={(v) => onChange({ ...config, lightSize: v })} 
                    resetValue={50}
                />
                
                <RangeControl 
                    label="Intensity / Exposure" 
                    value={config.intensity} 
                    min={0} max={100} 
                    unit="%" 
                    onChange={(v) => onChange({ ...config, intensity: v })} 
                    resetValue={80}
                />
            </div>
        </div>
    );
};
