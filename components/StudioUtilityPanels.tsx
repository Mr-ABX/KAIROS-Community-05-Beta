
import React from 'react';
import { SectionHeader } from './StudioShared';

// --- UPSCALE ---
interface StudioUpscalePanelProps {
    factor: '2x' | '4x';
    setFactor: (f: '2x' | '4x') => void;
}

export const StudioUpscalePanel: React.FC<StudioUpscalePanelProps> = ({ factor, setFactor }) => (
    <div className="mb-6 animate-in slide-in-from-top-4">
        <SectionHeader title="Upscale Config" />
        <div className="grid grid-cols-2 gap-2">
            {['2x', '4x'].map(f => (
                <button
                    key={f}
                    onClick={() => setFactor(f as any)}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                        factor === f 
                        ? 'bg-blue-900/20 border-blue-500 text-blue-100' 
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    <span className="text-xl font-bold">{f}</span>
                    <span className="text-[9px] uppercase tracking-widest opacity-60">Factor</span>
                </button>
            ))}
        </div>
    </div>
);

// --- OUTPAINT ---
interface StudioOutpaintPanelProps {
    direction: 'all' | 'left' | 'right' | 'top' | 'bottom';
    setDirection: (d: 'all' | 'left' | 'right' | 'top' | 'bottom') => void;
}

export const StudioOutpaintPanel: React.FC<StudioOutpaintPanelProps> = ({ direction, setDirection }) => (
    <div className="mb-6 animate-in slide-in-from-top-4">
        <SectionHeader title="Expansion Direction" />
        <div className="grid grid-cols-3 gap-2 p-2 bg-zinc-900/20 border border-zinc-800 rounded-xl">
            <div className="col-start-2">
                <button onClick={() => setDirection('top')} className={`w-full p-2 rounded-lg flex justify-center ${direction === 'top' ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                    <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </button>
            </div>
            <div className="col-start-1 row-start-2">
                <button onClick={() => setDirection('left')} className={`w-full p-2 rounded-lg flex justify-center ${direction === 'left' ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                    <svg className="w-5 h-5 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </button>
            </div>
            <div className="col-start-2 row-start-2">
                    <button onClick={() => setDirection('all')} className={`w-full p-2 rounded-lg flex justify-center text-xs font-bold ${direction === 'all' ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                    ALL
                </button>
            </div>
            <div className="col-start-3 row-start-2">
                <button onClick={() => setDirection('right')} className={`w-full p-2 rounded-lg flex justify-center ${direction === 'right' ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                    <svg className="w-5 h-5 -rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </button>
            </div>
                <div className="col-start-2 row-start-3">
                <button onClick={() => setDirection('bottom')} className={`w-full p-2 rounded-lg flex justify-center ${direction === 'bottom' ? 'bg-pink-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </button>
            </div>
        </div>
    </div>
);
