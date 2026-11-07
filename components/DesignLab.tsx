
import React from 'react';
import { BrandDNA } from '../types';

interface DesignLabProps {
  brand?: BrandDNA;
  onConsumeCredits?: (amount: number) => void;
}

export const DesignLab: React.FC<DesignLabProps> = () => {
  return (
    <div className="h-full w-full bg-[#0c0c0e] flex flex-col items-center justify-center relative overflow-hidden p-8 font-sans">
        {/* Animated Background */}
        <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-indigo-500/5 rounded-full blur-[128px] animate-pulse"></div>
            <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-purple-500/5 rounded-full blur-[128px] animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl w-full flex flex-col items-center">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 mb-8 shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.6)]"></div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Under Development</span>
            </div>
            
            <h1 className="text-5xl font-black text-white mb-6 tracking-tight drop-shadow-2xl">Design Lab</h1>
            
            <p className="text-sm text-zinc-400 text-center max-w-2xl leading-relaxed mb-16 font-medium">
                The next generation of AI-powered UI/UX and Brand Identity generation is being forged. 
                This module will allow for high-precision design tasks beyond photography.
            </p>
            
            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-3xl">
                
                {/* Card 1 */}
                <div className="group p-5 bg-zinc-900/20 border border-zinc-800 hover:border-zinc-700 rounded-2xl flex items-center gap-5 transition-all hover:bg-zinc-900/40 hover:shadow-lg">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner">
                        🎨
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">UI/UX Interface Design</h3>
                        <p className="text-[11px] text-zinc-500 leading-snug">Generate complete mobile and web layouts.</p>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="group p-5 bg-zinc-900/20 border border-zinc-800 hover:border-zinc-700 rounded-2xl flex items-center gap-5 transition-all hover:bg-zinc-900/40 hover:shadow-lg">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner">
                        💠
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">Vector Icon Sets</h3>
                        <p className="text-[11px] text-zinc-500 leading-snug">Create cohesive SVG icon systems.</p>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="group p-5 bg-zinc-900/20 border border-zinc-800 hover:border-zinc-700 rounded-2xl flex items-center gap-5 transition-all hover:bg-zinc-900/40 hover:shadow-lg">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner">
                        📐
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">Brand Guidelines</h3>
                        <p className="text-[11px] text-zinc-500 leading-snug">Automated style guides and asset exports.</p>
                    </div>
                </div>

                {/* Card 4 */}
                <div className="group p-5 bg-zinc-900/20 border border-zinc-800 hover:border-zinc-700 rounded-2xl flex items-center gap-5 transition-all hover:bg-zinc-900/40 hover:shadow-lg">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner">
                        ✒️
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">Logo Variations</h3>
                        <p className="text-[11px] text-zinc-500 leading-snug">Iterate on brand marks and typography.</p>
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};
