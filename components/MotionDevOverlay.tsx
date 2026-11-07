
import React, { useState, useRef } from 'react';

interface MotionDevOverlayProps {
    onUnlock: () => void;
}

export const MotionDevOverlay: React.FC<MotionDevOverlayProps> = ({ onUnlock }) => {
    const [clickCount, setClickCount] = useState(0);
    const [isUnlocking, setIsUnlocking] = useState(false);
    const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSecretClick = () => {
        // Clear any existing reset timer so we don't reset while the user is actively clicking
        if (resetTimerRef.current) {
            clearTimeout(resetTimerRef.current);
        }

        const newCount = clickCount + 1;
        setClickCount(newCount);

        if (newCount >= 5) {
            triggerUnlock();
        } else {
            // Set a timer to reset the count if no click happens within 5 seconds
            resetTimerRef.current = setTimeout(() => {
                setClickCount(0);
            }, 5000);
        }
    };

    const triggerUnlock = () => {
        setIsUnlocking(true);
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        setTimeout(() => {
            onUnlock();
        }, 800);
    };

    return (
        <div className={`absolute inset-0 z-50 bg-[#050507] overflow-hidden flex flex-col items-center justify-center p-8 select-none transition-opacity duration-1000 ${isUnlocking ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            
            {/* 1. QUANTUM FIELD BACKGROUND */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Slow spinning nebula */}
                <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-[spin_60s_linear_infinite] opacity-40">
                    <div className="absolute top-[30%] left-[30%] w-[40vw] h-[40vw] bg-pink-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse"></div>
                    <div className="absolute top-[50%] left-[50%] w-[35vw] h-[35vw] bg-purple-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse delay-1000"></div>
                    <div className="absolute top-[40%] left-[60%] w-[30vw] h-[30vw] bg-indigo-600/10 rounded-full blur-[120px] mix-blend-screen animate-pulse delay-2000"></div>
                </div>
                {/* Noise texture */}
                <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
            </div>

            {/* 2. CENTRAL CONTENT */}
            <div className="relative z-10 max-w-5xl w-full flex flex-col items-center text-center space-y-12">
                
                {/* Status Badge (Secret Unlock) */}
                <button 
                    onClick={handleSecretClick}
                    className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-900/50 border border-zinc-800 backdrop-blur-md hover:bg-zinc-800/50 transition-colors group cursor-default active:scale-95"
                >
                    <div className={`w-2 h-2 rounded-full ${clickCount > 0 ? 'bg-amber-500 animate-ping' : 'bg-pink-500 animate-pulse'}`}></div>
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest group-hover:text-white transition-colors">
                        {clickCount > 0 ? `Bypass Sequence ${clickCount}/5` : 'System Status: Under Development'}
                    </span>
                </button>

                {/* Headline */}
                <div className="space-y-6">
                    <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase leading-none drop-shadow-2xl">
                        Motion<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">Dynamics</span>
                    </h1>
                    <p className="text-zinc-400 text-lg max-w-xl mx-auto font-medium leading-relaxed">
                        A next-generation suite for cinematic video synthesis. <br/>
                        Direct camera moves, sequence frames, and forge motion.
                    </p>
                </div>

                {/* Feature Grid (Internal Features) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
                    {/* Card 1: Sequencer */}
                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md flex flex-col gap-4 group hover:bg-zinc-900/60 transition-all duration-500 hover:border-pink-500/30">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-2xl shadow-inner border border-zinc-700/50 group-hover:scale-110 transition-transform text-pink-400">
                            🎞️
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sequencer Engine</h3>
                                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-900/20 px-2 py-0.5 rounded border border-emerald-500/20">READY</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors">
                                Frame-by-frame interpolation. Define start and end keyframes to generate smooth, consistent transition animations.
                            </p>
                        </div>
                    </div>

                    {/* Card 2: Video Studio */}
                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md flex flex-col gap-4 group hover:bg-zinc-900/60 transition-all duration-500 hover:border-indigo-500/30">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-2xl shadow-inner border border-zinc-700/50 group-hover:scale-110 transition-transform text-indigo-400">
                            🎥
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Video Studio</h3>
                                <span className="text-[9px] font-mono text-amber-400 bg-amber-900/20 px-2 py-0.5 rounded border border-amber-500/20">BETA</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors">
                                High-fidelity video generation powered by Veo. Create cinematic 1080p clips with physics-accurate lighting.
                            </p>
                        </div>
                    </div>

                    {/* Card 3: Camera Control */}
                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md flex flex-col gap-4 group hover:bg-zinc-900/60 transition-all duration-500 hover:border-purple-500/30">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-2xl shadow-inner border border-zinc-700/50 group-hover:scale-110 transition-transform text-purple-400">
                            🕹️
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Cinematic Control</h3>
                                <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">CONFIG</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors">
                                Precise director tools. Control Pan, Tilt, Zoom, and Orbit to craft the perfect shot movement.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer / Temp Toggle */}
                <div className="w-full flex justify-center pt-8">
                    <button 
                        onClick={triggerUnlock}
                        className="text-[9px] font-bold uppercase tracking-widest text-zinc-600 hover:text-white transition-colors border-b border-transparent hover:border-white pb-0.5"
                    >
                        [DEV] Toggle UI Visibility
                    </button>
                </div>
                
                <div className="absolute bottom-8 text-[9px] font-mono text-zinc-600 uppercase tracking-[0.2em]">
                    Restricted Area • Dev Build v7.0.0-alpha
                </div>
            </div>
        </div>
    );
};
