
import React, { useState, useRef, useEffect } from 'react';
import { RangeControl, SectionHeader } from './StudioShared';
import { EXPRESSION_PRESETS } from '../constants';
import { Button } from './Button';

export const CastingFacialForge: React.FC = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedExpression, setSelectedExpression] = useState(EXPRESSION_PRESETS[0].id);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [anatomy, setAnatomy] = useState({
        eyeWidth: 50,
        eyeHeight: 40,
        noseBridge: 30,
        jawWidth: 60,
        lipFullness: 70,
        browAngle: 50,
        cheekboneHeight: 45
    });

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleExpressionSelect = (id: string) => {
        setSelectedExpression(id);
        setIsDropdownOpen(false);
        // Map presets to anatomical state
        if (id === 'joyful') setAnatomy({ eyeWidth: 50, eyeHeight: 20, noseBridge: 30, jawWidth: 60, lipFullness: 90, browAngle: 60, cheekboneHeight: 75 });
        else if (id === 'fierce') setAnatomy({ eyeWidth: 55, eyeHeight: 30, noseBridge: 30, jawWidth: 70, lipFullness: 60, browAngle: 10, cheekboneHeight: 55 });
        else if (id === 'shock') setAnatomy({ eyeWidth: 65, eyeHeight: 90, noseBridge: 30, jawWidth: 50, lipFullness: 80, browAngle: 80, cheekboneHeight: 35 });
        else if (id === 'sad') setAnatomy({ eyeWidth: 45, eyeHeight: 30, noseBridge: 30, jawWidth: 55, lipFullness: 40, browAngle: 90, cheekboneHeight: 40 });
        else if (id === 'angry') setAnatomy({ eyeWidth: 50, eyeHeight: 25, noseBridge: 30, jawWidth: 85, lipFullness: 50, browAngle: 0, cheekboneHeight: 60 });
        else if (id === 'neutral') setAnatomy({ eyeWidth: 50, eyeHeight: 40, noseBridge: 30, jawWidth: 60, lipFullness: 70, browAngle: 50, cheekboneHeight: 45 });
        else if (id === 'smize') setAnatomy({ eyeWidth: 50, eyeHeight: 15, noseBridge: 30, jawWidth: 60, lipFullness: 75, browAngle: 55, cheekboneHeight: 65 });
        else if (id === 'sultry') setAnatomy({ eyeWidth: 55, eyeHeight: 35, noseBridge: 30, jawWidth: 58, lipFullness: 85, browAngle: 45, cheekboneHeight: 55 });
    };

    const activeExp = EXPRESSION_PRESETS.find(e => e.id === selectedExpression) || EXPRESSION_PRESETS[0];

    return (
        <div className="w-full h-full flex flex-col p-12 bg-cockpit-bg animate-in fade-in duration-500 overflow-hidden">
            <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-6 shrink-0">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Facial Forge</h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
                        Precision Anatomical Engineering
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => handleExpressionSelect('neutral')} className="text-[10px] uppercase font-bold tracking-widest">Reset Mesh</Button>
                    <Button className="px-8 shadow-lg shadow-pink-900/20">Commit to DNA</Button>
                </div>
            </div>

            <div className="flex-1 flex gap-12 overflow-hidden">
                {/* LEFT: EXPRESSION DROPDOWN & INFO */}
                <div className="w-80 flex flex-col gap-6 shrink-0 overflow-y-auto custom-scrollbar pr-4">
                    <SectionHeader title="Emotional Base" />
                    
                    {/* PREMIUM DROPDOWN */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-zinc-700 transition-all group shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-2xl group-hover:scale-110 transition-transform">{activeExp.icon}</span>
                                <div className="text-left">
                                    <div className="text-[10px] font-black uppercase tracking-wider text-pink-300">{activeExp.label}</div>
                                    <div className="text-[9px] text-zinc-500 truncate max-w-[140px]">{activeExp.desc}</div>
                                </div>
                            </div>
                            <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>

                        {isDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl z-50 p-2 space-y-1 animate-in fade-in slide-in-from-top-2">
                                {EXPRESSION_PRESETS.map(exp => (
                                    <button
                                        key={exp.id}
                                        onClick={() => handleExpressionSelect(exp.id)}
                                        className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                                            selectedExpression === exp.id 
                                            ? 'bg-pink-900/20 border-pink-500/50 text-white' 
                                            : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                                        }`}
                                    >
                                        <span className="text-xl">{exp.icon}</span>
                                        <div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider">{exp.label}</div>
                                            <div className="text-[8px] opacity-60 leading-tight">{exp.desc}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl">
                        <h5 className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3">AI Context Hint</h5>
                        <p className="text-[10px] text-zinc-600 leading-relaxed italic">
                            "The selected expression will influence the muscle tension and micro-folds during the high-res generation phase."
                        </p>
                    </div>

                    <div className="space-y-3">
                        <SectionHeader title="Quick Actions" />
                        <div className="grid grid-cols-2 gap-2">
                            {['Happy', 'Angry', 'Fierce', 'Sad'].map(label => {
                                const id = label.toLowerCase();
                                const exp = EXPRESSION_PRESETS.find(e => e.label === label);
                                return (
                                    <button
                                        key={id}
                                        onClick={() => handleExpressionSelect(exp?.id || id)}
                                        className="py-2.5 px-3 bg-zinc-900/40 border border-zinc-800 rounded-xl text-[9px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white hover:border-zinc-700 transition-all"
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* CENTER: ANATOMICAL SCHEMATIC */}
                <div className="flex-1 bg-black rounded-[40px] border border-zinc-800 relative flex items-center justify-center p-12 overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-pink-500/5 via-transparent to-transparent"></div>
                    
                    <svg viewBox="0 0 200 200" className="w-full h-full max-w-md transition-all duration-700">
                        <path 
                            d="M100 20 C 60 20, 40 60, 40 100 C 40 160, 70 180, 100 180 C 130 180, 160 160, 160 100 C 160 60, 140 20, 100 20" 
                            fill="none" 
                            stroke="rgba(255,255,255,0.15)" 
                            strokeWidth="1" 
                        />
                        
                        <path 
                            d={`M 40 100 Q ${100 - anatomy.jawWidth/2} 180, 100 180 Q ${100 + anatomy.jawWidth/2} 180, 160 100`} 
                            fill="none" 
                            stroke="rgba(236,72,153,0.3)" 
                            strokeWidth="2" 
                            className="transition-all duration-500"
                        />

                        <g className="transition-all duration-500">
                            <ellipse cx={100 - 30} cy="80" rx={10 * (anatomy.eyeWidth/50)} ry={5 * (anatomy.eyeHeight/40)} fill="none" stroke="white" strokeWidth="1.5" />
                            <circle cx={100 - 30} cy="80" r="2" fill="white" />
                            <ellipse cx={100 + 30} cy="80" rx={10 * (anatomy.eyeWidth/50)} ry={5 * (anatomy.eyeHeight/40)} fill="none" stroke="white" strokeWidth="1.5" />
                            <circle cx={100 + 30} cy="80" r="2" fill="white" />
                        </g>

                        <path 
                            d={`M ${70-10} ${70 - (anatomy.browAngle-50)/5} L ${70+10} 68`} 
                            stroke="rgba(236,72,153,0.8)" 
                            strokeWidth="2" 
                            fill="none" 
                        />
                        <path 
                            d={`M ${130-10} 68 L ${130+10} ${70 - (anatomy.browAngle-50)/5}`} 
                            stroke="rgba(236,72,153,0.8)" 
                            strokeWidth="2" 
                            fill="none" 
                        />

                        <path d={`M 100 75 L 100 ${110 + (anatomy.noseBridge-30)/5}`} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />

                        <path 
                            d={`M 85 140 Q 100 ${140 + anatomy.lipFullness/10}, 115 140 Q 100 ${140 - anatomy.lipFullness/10}, 85 140`} 
                            fill="rgba(236,72,153,0.1)" 
                            stroke="rgba(236,72,153,0.9)" 
                            strokeWidth="2" 
                        />
                    </svg>

                    <div className="absolute top-6 left-6 flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-900 px-2 py-1 rounded border border-zinc-800">Biometric Live View</span>
                        <span className="text-[8px] font-mono text-zinc-700">COORD_SYNC_ID: {selectedExpression.toUpperCase()}</span>
                    </div>
                </div>

                {/* RIGHT: FINE TUNING CONTROLS */}
                <div className="w-80 flex flex-col gap-8 shrink-0 overflow-y-auto custom-scrollbar pl-4">
                    <section>
                        <SectionHeader title="Upper Face" />
                        <div className="space-y-6 bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800">
                            <RangeControl 
                                label="Eye Aperture (Width)" 
                                value={anatomy.eyeWidth} 
                                min={20} max={80} 
                                onChange={(v) => setAnatomy(p => ({...p, eyeWidth: v}))} 
                                resetValue={50} 
                                unit="pt"
                            />
                            <RangeControl 
                                label="Lid Tension (Height)" 
                                value={anatomy.eyeHeight} 
                                min={10} max={90} 
                                onChange={(v) => setAnatomy(p => ({...p, eyeHeight: v}))} 
                                resetValue={40} 
                                unit="pt"
                            />
                            <RangeControl 
                                label="Brow Vector (Angle)" 
                                value={anatomy.browAngle} 
                                min={0} max={100} 
                                onChange={(v) => setAnatomy(p => ({...p, browAngle: v}))} 
                                resetValue={50} 
                                unit="°"
                            />
                        </div>
                    </section>

                    <section>
                        <SectionHeader title="Lower Face & Jaw" />
                        <div className="space-y-6 bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800">
                            <RangeControl 
                                label="Jaw Definition" 
                                value={anatomy.jawWidth} 
                                min={30} max={90} 
                                onChange={(v) => setAnatomy(p => ({...p, jawWidth: v}))} 
                                resetValue={60} 
                                unit="mm"
                            />
                            <RangeControl 
                                label="Lip Volumization" 
                                value={anatomy.lipFullness} 
                                min={20} max={100} 
                                onChange={(v) => setAnatomy(p => ({...p, lipFullness: v}))} 
                                resetValue={70} 
                                unit="cc"
                            />
                            <RangeControl 
                                label="Zygomatic Lift" 
                                value={anatomy.cheekboneHeight} 
                                min={0} max={100} 
                                onChange={(v) => setAnatomy(p => ({...p, cheekboneHeight: v}))} 
                                resetValue={45} 
                                unit="%"
                            />
                        </div>
                    </section>

                    <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-4">
                        <div className="flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                             <span className="text-[10px] font-black uppercase text-white tracking-widest">Commitment Logic</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 leading-relaxed">
                             committing these facial adjustments will update the model's <strong className="text-zinc-300">Identity DNA</strong>. This ensures subsequent generations in the Studio use these exact anatomical proportions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
