
import React, { useState, useRef, useEffect } from 'react';

interface SEditorDevOverlayProps {
    onUnlock: () => void;
}

export const SEditorDevOverlay: React.FC<SEditorDevOverlayProps> = ({ onUnlock }) => {
    const [clickCount, setClickCount] = useState(0);
    const [isUnlocking, setIsUnlocking] = useState(false);
    const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSecretClick = () => {
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

        const newCount = clickCount + 1;
        setClickCount(newCount);

        if (newCount >= 5) {
            triggerUnlock();
        } else {
            resetTimerRef.current = setTimeout(() => setClickCount(0), 4000);
        }
    };

    const triggerUnlock = () => {
        setIsUnlocking(true);
        setTimeout(onUnlock, 1000);
    };

    return (
        <div className={`absolute inset-0 z-[100] bg-[#050507] overflow-hidden flex flex-col items-center justify-center p-8 select-none transition-all duration-1000 ${isUnlocking ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'}`}>
            
            {/* --- BACKGROUND: SCHEMATIC BLUEPRINT --- */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
                {/* Simulated UI: Left Toolbar */}
                <div className="absolute left-6 top-1/2 -translate-y-1/2 w-16 h-[80%] border border-dashed border-zinc-700 rounded-2xl flex flex-col gap-4 p-4 items-center">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="w-8 h-8 rounded-lg border border-zinc-800 bg-zinc-900/50"></div>
                    ))}
                </div>

                {/* Simulated UI: Right Properties */}
                <div className="absolute right-6 top-1/2 -translate-y-1/2 w-64 h-[80%] border border-dashed border-zinc-700 rounded-2xl p-6 space-y-6">
                    <div className="h-32 w-full border border-zinc-800 bg-zinc-900/50 rounded-xl"></div>
                    <div className="space-y-3">
                        <div className="h-2 w-1/3 bg-zinc-800 rounded"></div>
                        <div className="h-8 w-full bg-zinc-800/50 rounded"></div>
                    </div>
                    <div className="space-y-3">
                        <div className="h-2 w-1/2 bg-zinc-800 rounded"></div>
                        <div className="flex gap-2">
                            <div className="h-8 flex-1 bg-zinc-800/50 rounded"></div>
                            <div className="h-8 flex-1 bg-zinc-800/50 rounded"></div>
                        </div>
                    </div>
                </div>

                {/* Simulated Canvas: Vector Nodes */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg width="600" height="400" viewBox="0 0 600 400" className="opacity-30">
                        {/* Bezier Curve */}
                        <path d="M 50 350 C 150 50, 450 350, 550 50" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500" strokeDasharray="10 5" />
                        
                        {/* Anchor Points */}
                        <circle cx="50" cy="350" r="6" fill="#09090b" stroke="currentColor" strokeWidth="2" className="text-indigo-500" />
                        <circle cx="550" cy="50" r="6" fill="#09090b" stroke="currentColor" strokeWidth="2" className="text-indigo-500" />
                        
                        {/* Control Handles */}
                        <line x1="50" y1="350" x2="150" y2="50" stroke="currentColor" strokeWidth="1" className="text-zinc-600" />
                        <circle cx="150" cy="50" r="4" fill="#09090b" stroke="currentColor" strokeWidth="1" className="text-zinc-400" />
                        
                        <line x1="550" y1="50" x2="450" y2="350" stroke="currentColor" strokeWidth="1" className="text-zinc-600" />
                        <circle cx="450" cy="350" r="4" fill="#09090b" stroke="currentColor" strokeWidth="1" className="text-zinc-400" />
                    </svg>
                </div>
            </div>

            {/* --- FOREGROUND CONTENT --- */}
            <div className="relative z-10 max-w-2xl w-full flex flex-col items-center text-center space-y-10">
                
                {/* Icon Container */}
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-zinc-800 to-zinc-950 border border-zinc-700 flex items-center justify-center shadow-2xl relative group">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full opacity-50 group-hover:opacity-80 transition-opacity animate-pulse"></div>
                    <svg className="w-12 h-12 text-zinc-300 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    {/* Floating Nodes */}
                    <div className="absolute -top-2 -right-2 w-4 h-4 bg-indigo-500 rounded-full border-2 border-[#050507]"></div>
                    <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white rounded-full border-2 border-[#050507]"></div>
                </div>

                {/* Typography */}
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                            Module In Construction
                        </span>
                    </div>
                    
                    <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase leading-[0.9]">
                        S-Editor<br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Vector Command</span>
                    </h1>
                    
                    <p className="text-sm text-zinc-500 max-w-md mx-auto font-medium leading-relaxed">
                        Precision layout engine. Manipulate vector paths, arrange layers, and composite assets with pixel-perfect control.
                    </p>
                </div>

                {/* Feature Pills */}
                <div className="flex gap-3 justify-center">
                    {['Bezier Control', 'Smart Layout', 'Generative Fill'].map((feat, i) => (
                        <div key={i} className="px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/30 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            {feat}
                        </div>
                    ))}
                </div>

                {/* SECRET BYPASS FOOTER */}
                <div className="absolute -bottom-32 w-full flex flex-col items-center gap-4">
                    <button 
                        onClick={handleSecretClick}
                        className="group flex flex-col items-center gap-2 opacity-50 hover:opacity-100 transition-opacity"
                    >
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div 
                                    key={i} 
                                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i <= clickCount ? 'bg-indigo-500 scale-125' : 'bg-zinc-800'}`} 
                                />
                            ))}
                        </div>
                        <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-[0.2em] group-hover:text-zinc-400">
                            Internal System Access
                        </span>
                    </button>
                </div>

            </div>
        </div>
    );
};
