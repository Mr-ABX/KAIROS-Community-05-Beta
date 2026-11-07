
import React, { useRef } from 'react';
import { SectionHeader, RangeControl } from './StudioShared';
import { ANGLE_PRESETS } from '../constants';

interface StudioAnglesPanelProps {
  camera: { azimuth: number; elevation: number; roll: number; zoom: number };
  setCamera: (key: string, value: number) => void;
  selectedAngleId: string;
  onSelectAngleId: (id: string) => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (v: boolean) => void;
  customDescription: string;
  setCustomDescription: (s: string) => void;
  strictConsistency: boolean;
  setStrictConsistency: (b: boolean) => void;
}

export const StudioAnglesPanel: React.FC<StudioAnglesPanelProps> = ({
    camera, setCamera, selectedAngleId, onSelectAngleId, 
    isDropdownOpen, setIsDropdownOpen,
    customDescription, setCustomDescription,
    strictConsistency, setStrictConsistency
}) => {
    
    const dropdownRef = useRef<HTMLDivElement>(null);
    const selectedAngle = ANGLE_PRESETS.find(a => a.id === selectedAngleId);

    const handlePresetSelect = (preset: typeof ANGLE_PRESETS[0]) => {
        onSelectAngleId(preset.id);
        setIsDropdownOpen(false);
        setCamera('azimuth', preset.azimuth);
        setCamera('elevation', preset.elevation);
        setCamera('roll', preset.roll);
        setCamera('zoom', preset.zoom);
    };

    return (
        <div className="mb-6 animate-in slide-in-from-top-4 space-y-4">
            <SectionHeader title="Camera Control" />

            {/* 3D CUBE INTERACTIVE */}
            <div className="flex justify-center items-center py-12 bg-zinc-900/10 rounded-xl mb-2 overflow-hidden relative min-h-[160px]">
                <div className="scene">
                <div className="cube" style={{ transform: `scale(${camera.zoom}) rotateX(${-camera.elevation}deg) rotateY(${-camera.azimuth}deg) rotateZ(${-camera.roll}deg)` }}>
                    <div className="cube-face face-front" onClick={() => { setCamera('azimuth', 0); setCamera('elevation', 0); }}>FRONT</div>
                    <div className="cube-face face-back" onClick={() => { setCamera('azimuth', 180); setCamera('elevation', 0); }}>BACK</div>
                    <div className="cube-face face-right" onClick={() => { setCamera('azimuth', 90); setCamera('elevation', 0); }}>RIGHT</div>
                    <div className="cube-face face-left" onClick={() => { setCamera('azimuth', -90); setCamera('elevation', 0); }}>LEFT</div>
                    <div className="cube-face face-top" onClick={() => { setCamera('azimuth', 0); setCamera('elevation', 90); }}>TOP</div>
                    <div className="cube-face face-bottom" onClick={() => { setCamera('azimuth', 0); setCamera('elevation', -90); }}>BTM</div>
                </div>
                </div>
            </div>
            
            {/* Presets Dropdown */}
            <div className="relative" ref={dropdownRef}>
                <button 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-all text-left group"
                >
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider">{selectedAngle?.label}</span>
                        <span className="text-[9px] text-zinc-500">{selectedAngle?.description}</span>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden">
                        {ANGLE_PRESETS.map((angle) => (
                            <button
                                key={angle.id}
                                onClick={() => handlePresetSelect(angle)}
                                className={`w-full text-left p-3 text-xs border-b border-zinc-800 last:border-0 hover:bg-zinc-900 transition-colors ${selectedAngleId === angle.id ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
                            >
                                <div className="font-bold">{angle.label}</div>
                                <div className="text-[9px] text-zinc-600">{angle.description}</div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            
            {/* CUSTOM ANGLE FIELD */}
            <div className="space-y-2">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Custom Angle Description</label>
                <input 
                    type="text" 
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    placeholder="e.g. Worm's eye view from below..."
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg p-2 text-xs text-white focus:border-cockpit-accent outline-none transition-all placeholder:text-zinc-600"
                />
            </div>
            
            {/* TRANSFORMATION LOGIC TOGGLE */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wide">Transformation Logic</span>
                    <button 
                        onClick={() => setStrictConsistency(!strictConsistency)}
                        className={`w-8 h-4 rounded-full relative transition-all duration-300 focus:outline-none ${strictConsistency ? 'bg-indigo-500' : 'bg-emerald-500'}`}
                        title="Toggle Transformation Mode"
                    >
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${strictConsistency ? 'translate-x-4 left-0' : 'left-0.5'}`} />
                    </button>
                </div>
                <div className="text-[9px] text-zinc-500 leading-relaxed">
                    {strictConsistency 
                        ? <span className="text-indigo-400 font-bold">HARD ROTATION:</span> 
                        : <span className="text-emerald-400 font-bold">CREATIVE RESHOOT:</span>
                    } 
                    {strictConsistency
                        ? " Forces strict geometry handling. Best for technical products."
                        : " Allows AI to hallucinate new details for dynamic angles."
                    }
                </div>
            </div>

            {/* Fine-Tune Sliders */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-5">
                <div className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mb-1 border-b border-zinc-800/50 pb-2">Fine-Tune Camera</div>
                
                <RangeControl 
                    label="Orbit / Rotation" 
                    value={camera.azimuth} 
                    min={-180} max={180} 
                    unit="°" 
                    onChange={(v) => setCamera('azimuth', v)} 
                    resetValue={0}
                />
                <RangeControl 
                    label="Elevation / Height" 
                    value={camera.elevation} 
                    min={-90} max={90} 
                    unit="°" 
                    onChange={(v) => setCamera('elevation', v)} 
                    resetValue={0}
                />
                <RangeControl 
                    label="Roll / Tilt" 
                    value={camera.roll} 
                    min={-180} max={180} 
                    unit="°" 
                    onChange={(v) => setCamera('roll', v)} 
                    resetValue={0}
                />
                <RangeControl 
                    label="Distance / Zoom" 
                    value={camera.zoom} 
                    min={0.5} max={3} step={0.1}
                    unit="x" 
                    onChange={(v) => setCamera('zoom', v)} 
                    resetValue={1}
                />
            </div>
        </div>
    );
};
