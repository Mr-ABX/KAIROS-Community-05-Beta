
import React, { useState, useEffect, useRef } from 'react';

interface VaultLandingProps {
  onEnter: () => void;
  onOpenLanding?: () => void;
}

export const VaultLanding: React.FC<VaultLandingProps> = ({ onEnter, onOpenLanding }) => {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simple fade-in on mount
    setIsVisible(true);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    containerRef.current.style.setProperty('--mouse-x', `${x}`);
    containerRef.current.style.setProperty('--mouse-y', `${y}`);
  };

  return (
    <div 
        className="relative h-full w-full bg-[#030304] overflow-hidden flex flex-col items-center justify-center font-sans selection:bg-indigo-500/30 selection:text-indigo-200"
        onMouseMove={handleMouseMove}
        ref={containerRef}
    >
      
      {/* 1. DYNAMIC SPOTLIGHT BACKGROUND */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40 transition-opacity duration-1000"
        style={{
            background: `radial-gradient(circle at calc(var(--mouse-x, 0.5) * 100%) calc(var(--mouse-y, 0.5) * 100%), rgba(67, 56, 202, 0.15), transparent 40%)`
        }}
      ></div>

      <div className="absolute inset-0 pointer-events-none">
          {/* Subtle Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" style={{ backgroundSize: '60px 60px' }}></div>
          
          {/* Ambient Glows */}
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[120px] animate-pulse duration-[8000ms]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[120px] animate-pulse duration-[10000ms]"></div>
          
          {/* Noise Texture */}
          <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
      </div>

      {/* Dynamic Header Controls */}
      {onOpenLanding && (
        <div className={`absolute top-6 right-8 z-30 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
          <button 
            onClick={onOpenLanding}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-indigo-500/50 text-xs font-semibold text-zinc-300 hover:text-white transition-all shadow-xl backdrop-blur-md group cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-indigo-400 group-hover:scale-125 transition-transform animate-pulse"></span>
            <span>🌐 View Public Landing Page</span>
          </button>
        </div>
      )}

      {/* 2. MAIN CONTENT CARD */}
      <div className={`relative z-10 max-w-4xl w-full px-8 flex flex-col items-center text-center transition-all duration-1000 ease-out transform ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'}`}>
        
        {/* Floating Glass Container */}
        <div className="relative p-12 rounded-[40px] border border-white/5 bg-zinc-900/40 backdrop-blur-2xl shadow-2xl overflow-hidden group">
            
            {/* Glossy Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            
            {/* Logo Mark */}
            <div className="mb-10 flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-br from-zinc-800 to-zinc-950 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-white/10 group-hover:scale-105 transition-transform duration-500 p-6">
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(167,139,250,0.5)]">
                        <defs>
                            <linearGradient id="landingPrismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="50%" stopColor="#c084fc" />
                                <stop offset="100%" stopColor="#6366f1" />
                            </linearGradient>
                        </defs>
                        <path d="M50 15 L85 50 L50 85 L15 50 Z" fill="none" stroke="url(#landingPrismGrad)" strokeWidth="6" strokeLinejoin="round"/>
                        <path d="M50 15 L50 85 M15 50 L85 50" stroke="url(#landingPrismGrad)" strokeWidth="3" opacity="0.5"/>
                        <circle cx="50" cy="50" r="4" fill="white" className="animate-pulse" />
                    </svg>
                </div>
            </div>

            {/* Typography - Fixed alignment with flex */}
            <div className="flex justify-center mb-6">
                <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-none drop-shadow-lg flex items-center justify-center gap-[0.05em]">
                  <span>K</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-500 to-indigo-600">AI</span>
                  <span>R</span>
                  <span className="inline-block w-[0.8em] h-[0.8em] relative top-[0.05em]">
                     <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(167,139,250,0.6)]">
                        <defs>
                            <linearGradient id="textLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="50%" stopColor="#c084fc" />
                                <stop offset="100%" stopColor="#6366f1" />
                            </linearGradient>
                        </defs>
                        <path d="M50 10 L90 50 L50 90 L10 50 Z" fill="none" stroke="url(#textLogoGrad)" strokeWidth="8" strokeLinejoin="round"/>
                        <path d="M50 10 L50 90 M10 50 L90 50" stroke="url(#textLogoGrad)" strokeWidth="4" opacity="0.5"/>
                        <circle cx="50" cy="50" r="6" fill="white" className="animate-pulse" />
                     </svg>
                  </span>
                  <span>S</span>
                </h1>
            </div>
            
            <p className="text-base md:text-lg text-zinc-400 font-medium max-w-2xl mx-auto leading-relaxed mb-12 tracking-wide uppercase">
              Intelligent AI Brand Cockpit • Your Ultimate Brand Operating & Scaling System
            </p>

            {/* Interactive CTA */}
            <div className="flex flex-col items-center gap-8">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button 
                      onClick={onEnter}
                      className="group relative px-10 py-4 bg-white text-black rounded-full font-bold text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] overflow-hidden cursor-pointer"
                  >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-zinc-300 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                      <span className="relative z-10 flex items-center gap-3">
                          Start Engine
                          <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                      </span>
                  </button>

                  {onOpenLanding && (
                    <button 
                      onClick={onOpenLanding}
                      className="px-8 py-4 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-indigo-500/40 text-zinc-300 hover:text-white rounded-full font-bold text-xs uppercase tracking-[0.15em] transition-all flex items-center gap-2 cursor-pointer shadow-lg"
                    >
                      <span>Public Landing Page</span>
                      <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </button>
                  )}
                </div>
                
                {/* Status Pills */}
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <div className="px-3 py-1 bg-zinc-950/50 border border-white/5 rounded-full text-[9px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                        Top Creative AI Models Connected
                    </div>
                    {/* VERSION PILL */}
                    <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-mono text-indigo-400 uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span> SYSTEM v5.0 (COMMUNITY EDITION)
                    </div>
                </div>
            </div>
        </div>
    </div>

      {/* 3. FOOTER */}
      <div className={`absolute bottom-8 w-full text-center transition-all duration-1000 delay-500 flex flex-col items-center gap-2 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
          {onOpenLanding && (
            <button 
              onClick={onOpenLanding}
              className="text-[10px] font-mono text-zinc-500 hover:text-indigo-400 transition-colors uppercase tracking-widest underline underline-offset-4 cursor-pointer"
            >
              🌐 View Public Landing Page
            </button>
          )}
          <p className="text-[9px] text-zinc-600 uppercase tracking-[0.3em] font-bold">Authorized Access Only • Secure Connection</p>
      </div>

    </div>
  );
};
