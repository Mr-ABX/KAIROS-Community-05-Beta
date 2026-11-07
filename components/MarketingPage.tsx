
import React from 'react';
import { Button } from './Button';

interface MarketingPageProps {
  onEnter: () => void;
}

export const MarketingPage: React.FC<MarketingPageProps> = ({ onEnter }) => {
  return (
    <div className="h-full w-full bg-[#050507] overflow-y-auto custom-scrollbar scroll-smooth selection:bg-indigo-500 selection:text-white">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-8 text-center overflow-hidden">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-black pointer-events-none"></div>
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
        
        {/* Animated Glows */}
        <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse delay-700"></div>

        <div className="relative z-10 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-900/80 border border-white/10 backdrop-blur-md mb-4 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">AI Creative Revolution v6.9</span>
          </div>

          <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter uppercase leading-[0.85] italic">
            K<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-500 to-indigo-600">AI</span>ROS<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-600 drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">Operating System</span>
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed font-medium">
            The world's most advanced Brand Operating System. Relight, re-angle, and re-imagine your products in high fidelity with KAIROS AI.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-8">
            <Button onClick={onEnter} size="lg" className="px-12 py-7 text-sm font-black uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(99,102,241,0.4)] hover:shadow-[0_0_70px_rgba(99,102,241,0.6)] border-indigo-500/50 bg-indigo-600">
              Launch Studio Command
            </Button>
            <a href="#features" className="px-10 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest hover:text-white transition-colors">
              Explore Intelligence →
            </a>
          </div>
        </div>

        {/* Visual Cue - Mouse Icon */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-20 animate-bounce">
            <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center pt-2">
                <div className="w-1 h-2 bg-white rounded-full"></div>
            </div>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section className="bg-zinc-950/50 border-y border-white/5 backdrop-blur-xl py-12">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
                { l: 'Workflow Acceleration', v: '10x', d: 'Faster than traditional pipelines' },
                { l: 'Creative Output', v: '4K', d: 'High-fidelity resolution standard' },
                { l: 'Aesthetic Drift', v: '0%', d: 'Locked consistency via DNA Vault' },
                { l: 'Energy Efficiency', v: '∞', d: 'Endless iterations with AI agents' }
            ].map(stat => (
                <div key={stat.l} className="text-center group hover:scale-105 transition-transform duration-500">
                    <div className="text-3xl font-black text-white mb-1 group-hover:text-indigo-400 transition-colors">{stat.v}</div>
                    <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">{stat.l}</div>
                    <div className="text-[9px] text-zinc-600 font-medium italic">{stat.d}</div>
                </div>
            ))}
        </div>
      </section>

      {/* 3. FEATURE ARCHITECTURE */}
      <section id="features" className="py-40 px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="mb-24 text-center max-w-3xl mx-auto space-y-4">
             <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.6em]">System Capabilities</span>
             <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Engineered for Perfection</h2>
             <p className="text-zinc-500 font-medium">A multi-module architecture designed to handle every step of the creative cycle from identity to motion.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* The Studio */}
            <div className="col-span-1 md:col-span-2 p-1 bg-gradient-to-br from-indigo-500/20 to-transparent rounded-[40px] group transition-all">
                <div className="h-full bg-zinc-900/90 backdrop-blur-3xl rounded-[38px] p-12 border border-white/5 relative overflow-hidden flex flex-col justify-end min-h-[450px]">
                    <div className="absolute top-12 left-12 w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-2xl text-3xl">✨</div>
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">The 3D Studio</h3>
                        <p className="text-lg text-zinc-400 leading-relaxed max-w-xl">
                            Don't just generate images—manipulate reality. Our proprietary re-lighting and camera-orbiting tools allow you to reshoot any product from any angle without losing a single pixel of detail.
                        </p>
                        <div className="flex gap-3">
                            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest">Ray-Traced Shadowing</span>
                            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest">Orbital Camera Control</span>
                        </div>
                    </div>
                    {/* Visual Decoration */}
                    <div className="absolute -bottom-20 -right-20 w-[400px] h-[400px] border border-white/5 rounded-full group-hover:scale-110 transition-transform duration-1000"></div>
                </div>
            </div>

            {/* Casting Lab */}
            <div className="p-1 bg-gradient-to-br from-pink-500/20 to-transparent rounded-[40px] group transition-all">
                <div className="h-full bg-zinc-900/90 backdrop-blur-3xl rounded-[38px] p-12 border border-white/5 relative overflow-hidden flex flex-col justify-end">
                    <div className="absolute top-12 left-12 w-16 h-16 rounded-2xl bg-pink-600 flex items-center justify-center shadow-2xl text-3xl">👤</div>
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">Casting Lab</h3>
                        <p className="text-zinc-400 leading-relaxed font-medium">
                            Sculpt virtual brand ambassadors with consistent identities. Control everything from bio-DNA down to micro-facial muscle tension.
                        </p>
                    </div>
                </div>
            </div>

            {/* DNA Vault */}
            <div className="p-1 bg-gradient-to-br from-emerald-500/20 to-transparent rounded-[40px] group transition-all">
                <div className="h-full bg-zinc-900/90 backdrop-blur-3xl rounded-[38px] p-12 border border-white/5 relative overflow-hidden flex flex-col justify-end min-h-[400px]">
                    <div className="absolute top-12 left-12 w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-2xl text-3xl">🧬</div>
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">DNA Vault</h3>
                        <p className="text-zinc-400 leading-relaxed font-medium">
                            Persistent brand intelligence. Store logos, palettes, and voice patterns that act as a strict aesthetic anchor for all AI generations.
                        </p>
                    </div>
                </div>
            </div>

            {/* Motion Lab */}
            <div className="col-span-1 md:col-span-2 p-1 bg-gradient-to-br from-orange-500/20 to-transparent rounded-[40px] group transition-all">
                <div className="h-full bg-zinc-900/90 backdrop-blur-3xl rounded-[38px] p-12 border border-white/5 relative overflow-hidden flex flex-col justify-end">
                    <div className="absolute top-12 left-12 w-16 h-16 rounded-2xl bg-orange-600 flex items-center justify-center shadow-2xl text-3xl">🎥</div>
                    <div className="relative z-10 space-y-6">
                        <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">Motion Dynamics</h3>
                        <p className="text-lg text-zinc-400 leading-relaxed">
                            Breathe life into stills. Create high-conversion video hooks with the Sequencer and Veo integration. Perfect for social commerce.
                        </p>
                    </div>
                    {/* Scanline Effect */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent h-1/2 w-full -top-full group-hover:top-full transition-all duration-[2000ms] pointer-events-none"></div>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CTA FOOTER */}
      <section className="py-60 px-8 relative overflow-hidden bg-black flex flex-col items-center justify-center text-center">
        {/* Background Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-indigo-600/20 blur-[180px] rounded-full opacity-50"></div>
        
        <div className="relative z-10 space-y-12">
            <h2 className="text-6xl md:text-8xl font-black text-white uppercase tracking-tighter italic leading-none">Ready to Engage?</h2>
            <p className="text-xl text-zinc-500 max-w-xl mx-auto font-medium">Step into the cockpit and take control of your creative destination.</p>
            
            <div className="flex flex-col items-center gap-6">
                <Button onClick={onEnter} size="lg" className="px-20 py-8 text-lg font-black uppercase tracking-[0.4em] shadow-2xl bg-white text-black hover:bg-zinc-200 border-transparent">
                  Initiate System
                </Button>
                <div className="flex items-center gap-4 text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                    <span>No CC Required</span>
                    <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                    <span>Enterprise Encryption</span>
                    <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                    <span>99.9% Uptime</span>
                </div>
            </div>
        </div>

        {/* Brand Footer */}
        <div className="absolute bottom-12 inset-x-0 flex flex-col items-center gap-4 opacity-30">
            <div className="h-px w-32 bg-gradient-to-r from-transparent via-zinc-500 to-transparent"></div>
            <div className="text-[9px] font-bold uppercase tracking-[1em] text-white">KAIROS</div>
            <div className="text-[7px] font-mono text-zinc-600 uppercase">A Next-Gen AI Production Entity • All Rights Reserved 2025</div>
        </div>
      </section>
    </div>
  );
};
