
import React, { useRef, useState } from 'react';
import { SectionHeader, RangeControl } from './StudioShared';
import { MATERIALS } from '../constants';

interface StudioMaterialPanelProps {
    selectedMaterial: typeof MATERIALS[0];
    onSelectMaterial: (m: typeof MATERIALS[0]) => void;
    isDropdownOpen: boolean;
    setIsDropdownOpen: (v: boolean) => void;
    roughness: number;
    setRoughness: (v: number) => void;
    detail: number;
    setDetail: (v: number) => void;
    mode: 'surface' | 'structure';
    setMode: (m: 'surface' | 'structure') => void;
}

export const StudioMaterialPanel: React.FC<StudioMaterialPanelProps> = ({
    selectedMaterial, onSelectMaterial, isDropdownOpen, setIsDropdownOpen, roughness, setRoughness, detail, setDetail,
    mode, setMode
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [showPhysX, setShowPhysX] = useState(true);

    // Helper to generate dynamic shader ball styles
    const getBallStyle = () => {
        const opacity = Math.max(0.6, 1 - (roughness / 200)); // Rougher = less glossy
        const contrast = 100 + (detail - 50);
        
        let background = selectedMaterial.color;
        let overlay = '';

        if (selectedMaterial.id === 'liquid-gold') {
            background = `radial-gradient(circle at 30% 30%, #fff7ed 0%, ${selectedMaterial.color} 40%, #78350f 100%)`;
        } else if (selectedMaterial.id === 'citrus-pulp') {
            // Subsurface scattering simulation
            background = `radial-gradient(circle at 40% 40%, #fdba74 0%, ${selectedMaterial.color} 60%, #c2410c 100%)`;
            overlay = 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.4\'/%3E%3C/svg%3E")';
        } else if (selectedMaterial.id === 'bubble-wrap') {
             background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.2) 50%, rgba(0,0,0,0.1) 100%)`;
        } else if (selectedMaterial.id === 'neon-slime') {
             background = `radial-gradient(circle at 50% 30%, #ecfccb 0%, ${selectedMaterial.color} 50%, #3f6212 100%)`;
        }

        return { background, overlay, opacity, contrast };
    };

    const ballStyle = getBallStyle();

    return (
        <div className="mb-6 animate-in slide-in-from-top-4 space-y-6">
            
            {/* --- ADVANCED SHADER BALL PREVIEW --- */}
            <div className="relative w-full aspect-square bg-[#0c0c0e] rounded-xl border border-zinc-800 overflow-hidden flex items-center justify-center shadow-inner group perspective-[800px]">
                {/* Background Environment */}
                <div className="absolute inset-0 opacity-20 bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-zinc-800 via-black to-zinc-900"></div>
                <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-black to-transparent opacity-50"></div>

                {/* Cast Shadow (Ground) */}
                <div className="absolute bottom-[15%] w-[60%] h-[10%] bg-black rounded-[100%] blur-xl opacity-60 transform scale-y-50"></div>

                {/* The Ball */}
                <div 
                    className="w-[55%] h-[55%] rounded-full relative z-10 transition-all duration-500 shadow-[0_0_0_1px_rgba(255,255,255,0.05)]"
                    style={{ 
                        background: ballStyle.background,
                        filter: `contrast(${ballStyle.contrast}%)`
                    }}
                >
                    {/* Ambient Occlusion (Indirect Self-Shadowing) - Adds Depth */}
                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_120%,rgba(0,0,0,0.8),transparent_70%)] mix-blend-multiply z-[5]"></div>
                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_-20%,rgba(255,255,255,0.1),transparent_60%)] mix-blend-overlay z-[5]"></div>

                    {/* Texture Overlay (Noise/Pattern) */}
                    {ballStyle.overlay && (
                        <div className="absolute inset-0 rounded-full opacity-50 mix-blend-overlay z-[4]" style={{ backgroundImage: ballStyle.overlay }}></div>
                    )}

                    {/* Specular Highlight (Gloss) */}
                    <div 
                        className="absolute top-[15%] left-[20%] w-[25%] h-[15%] rounded-[100%] bg-white blur-[2px] transform -rotate-12 transition-opacity duration-300 z-[6]"
                        style={{ opacity: ballStyle.opacity }}
                    ></div>
                    
                    {/* Rim Light (Fresnel) */}
                    <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_rgba(255,255,255,0.15)] pointer-events-none z-[7]"></div>
                </div>

                {/* Labels */}
                <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest bg-black/50 px-1.5 py-0.5 rounded border border-zinc-800">Preview</span>
                </div>
                <div className="absolute bottom-4 text-center w-full">
                    <div className="text-xs font-bold text-white uppercase tracking-widest drop-shadow-md">{selectedMaterial.label}</div>
                    <div className="text-[8px] text-zinc-500 font-mono mt-0.5">{selectedMaterial.texture.split(',')[0]}</div>
                </div>
            </div>

            {/* --- MATERIAL LIBRARY --- */}
            <div className="relative" ref={dropdownRef}>
                <SectionHeader title="Material Library" />
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border border-white/10 shadow-inner" style={{ backgroundColor: selectedMaterial.color }}></div>
                        <div className="text-left overflow-hidden">
                            <div className="text-xs font-bold text-gray-200 truncate">{selectedMaterial.label}</div>
                            <div className="text-[9px] text-zinc-500 truncate max-w-[150px]">{selectedMaterial.texture}</div>
                        </div>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-2 gap-2">
                            {MATERIALS.map(mat => (
                                <button
                                    key={mat.id}
                                    onClick={() => { onSelectMaterial(mat); setIsDropdownOpen(false); }}
                                    className={`relative p-3 rounded-lg border text-left transition-all overflow-hidden group ${
                                        selectedMaterial.id === mat.id
                                        ? 'border-pink-500/50 shadow-md ring-1 ring-pink-500/20 bg-zinc-900'
                                        : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900/50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 relative z-10">
                                        <div className="w-6 h-6 rounded-full border border-white/10 shadow-inner" style={{ backgroundColor: mat.color }}></div>
                                        <div>
                                            <div className={`text-[10px] font-bold uppercase truncate ${selectedMaterial.id === mat.id ? 'text-white' : 'text-zinc-400'}`}>{mat.label}</div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* --- LOGIC TOGGLE (Surface vs Structure) --- */}
            <div className="bg-zinc-900/50 p-1 rounded-lg border border-zinc-800 flex gap-1">
                <button
                    onClick={() => setMode('surface')}
                    className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                        mode === 'surface' 
                        ? 'bg-zinc-700 text-white shadow-sm' 
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                    }`}
                >
                    Surface Wrap
                </button>
                <button
                    onClick={() => setMode('structure')}
                    className={`flex-1 py-2 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                        mode === 'structure' 
                        ? 'bg-pink-600 text-white shadow-sm' 
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                    }`}
                >
                    Structure (Deep)
                </button>
            </div>

            {/* --- INFO CARD (MATERIAL TRANSFER) --- */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-pink-500 to-purple-600"></div>
                <div className="flex gap-3">
                    <div className="text-xl pt-0.5">🧬</div>
                    <div>
                        <div className="text-[10px] font-bold text-white uppercase tracking-widest mb-1">Material Transfer Mode</div>
                        <p className="text-[9px] text-zinc-400 leading-relaxed">
                            {mode === 'structure' 
                             ? "The AI will reconstruct the subject's volume using the selected material. The silhouette and edges will be modified to look physically realistic (e.g. bumpy for pulp)."
                             : "The AI will retexture the surface of the subject while strictly preserving its original smooth geometry and shape."}
                        </p>
                    </div>
                </div>
            </div>

            {/* --- PROPERTIES (TOGGLEABLE) --- */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-5">
                <SectionHeader 
                    title="PhysX Properties" 
                    action={
                        <div
                            className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${showPhysX ? 'bg-cockpit-accent' : 'bg-zinc-800'}`}
                            onClick={() => setShowPhysX(!showPhysX)}
                        >
                            <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${showPhysX ? 'translate-x-4' : 'translate-x-0'}`} />
                        </div>
                    }
                />
                
                {showPhysX && (
                    <div className="space-y-5 animate-in slide-in-from-top-2">
                        <RangeControl 
                            label="Roughness / Matte" 
                            value={roughness} 
                            min={0} max={100} 
                            unit="%" 
                            onChange={setRoughness} 
                            resetValue={50}
                        />
                        <RangeControl 
                            label={mode === 'structure' ? "Displacement Depth" : "Texture Scale"}
                            value={detail} 
                            min={0} max={100} 
                            unit="%" 
                            onChange={setDetail} 
                            resetValue={80}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};
