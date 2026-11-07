
import React from 'react';

export const LogoSandbox: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  
  // --- CONCEPT 1: THE HYPER PRISM (Diamond) ---
  const PrismLogo = ({ size = "w-20 h-20" }: { size?: string }) => (
    <div className={`${size} relative flex items-center justify-center`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(167,139,250,0.5)]">
            <defs>
                <linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#c084fc" />
                    <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
                <linearGradient id="facetGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
                </linearGradient>
            </defs>
            
            {/* Main Diamond Shape */}
            <path 
                d="M50 15 L85 50 L50 85 L15 50 Z" 
                fill="none" 
                stroke="url(#prismGrad)" 
                strokeWidth="2"
            />
            
            {/* Inner Facets */}
            <path 
                d="M50 15 L50 85 M15 50 L85 50" 
                stroke="url(#prismGrad)" 
                strokeWidth="1" 
                opacity="0.5"
            />
            
            {/* Top Facet Highlight */}
            <path d="M50 15 L85 50 L50 50 L15 50 Z" fill="url(#facetGrad)" opacity="0.3" />
            
            {/* Core Glow */}
            <circle cx="50" cy="50" r="4" fill="white" className="animate-pulse" />
        </svg>
    </div>
  );

  // --- CONCEPT 2: THE CYBER FOCUS (Minimal Eye) ---
  const EyeLogo = ({ size = "w-20 h-20" }: { size?: string }) => (
    <div className={`${size} relative flex items-center justify-center group`}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
                <linearGradient id="eyeGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#22d3ee" /> {/* Cyan */}
                    <stop offset="100%" stopColor="#818cf8" /> {/* Indigo */}
                </linearGradient>
            </defs>
            
            {/* Top Lid */}
            <path 
                d="M20 50 Q 50 20, 80 50" 
                fill="none" 
                stroke="white" 
                strokeWidth="3" 
                strokeLinecap="round"
            />
            
            {/* Bottom Lid (Disconnected for digital feel) */}
            <path 
                d="M25 55 Q 50 75, 75 55" 
                fill="none" 
                stroke="zinc-500" 
                strokeWidth="2" 
                strokeLinecap="round"
                opacity="0.5"
            />

            {/* Iris / Aperture */}
            <circle cx="50" cy="50" r="12" stroke="url(#eyeGrad)" strokeWidth="3" fill="none" />
            
            {/* Pupil */}
            <circle cx="50" cy="50" r="4" fill="white" />
            
            {/* Digital Tick Marks */}
            <rect x="49" y="32" width="2" height="4" fill="white" opacity="0.5" />
            <rect x="49" y="64" width="2" height="4" fill="white" opacity="0.5" />
            <rect x="32" y="49" width="4" height="2" fill="white" opacity="0.5" />
            <rect x="64" y="49" width="4" height="2" fill="white" opacity="0.5" />
        </svg>
    </div>
  );

  // --- CONCEPT 3: THE KINETIC K (Sleek Tech) ---
  const KineticKLogo = ({ size = "w-20 h-20" }: { size?: string }) => (
    <div className={`${size} relative flex items-center justify-center`}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
                <linearGradient id="techKGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e4e4e7" />
                    <stop offset="100%" stopColor="#71717a" />
                </linearGradient>
            </defs>
            
            {/* Vertical Bar (Split) */}
            <rect x="25" y="20" width="10" height="25" fill="white" />
            <rect x="25" y="50" width="10" height="30" fill="white" opacity="0.8" />
            
            {/* The Chevron / Arrow Part */}
            <path 
                d="M80 20 L45 50 L80 80" 
                fill="none" 
                stroke="url(#techKGrad)" 
                strokeWidth="10" 
                strokeLinecap="square"
                strokeLinejoin="miter"
            />
            
            {/* Connection Point Accent */}
            <rect x="40" y="45" width="10" height="10" fill="#6366f1" />
        </svg>
    </div>
  );

  const ConceptCard = ({ 
    title, 
    desc, 
    LogoComponent, 
    selected 
  }: { 
    title: string, 
    desc: string, 
    LogoComponent: any, 
    selected?: boolean 
  }) => (
    <div className={`p-8 rounded-3xl border flex flex-col items-center gap-8 transition-all duration-300 ${selected ? 'bg-zinc-900 border-indigo-500/50 shadow-2xl shadow-indigo-900/20' : 'bg-zinc-950 border-zinc-800 hover:bg-zinc-900 hover:border-zinc-700'}`}>
        <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">{title}</h2>
            <p className="text-xs text-zinc-500 max-w-[200px] mx-auto">{desc}</p>
        </div>

        {/* Hero Size */}
        <div className="p-8 bg-black rounded-2xl border border-zinc-800 shadow-inner flex items-center justify-center">
            <LogoComponent size="w-32 h-32" />
        </div>

        {/* Application Contexts */}
        <div className="w-full space-y-4">
            <div className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">App Icon</span>
                <div className="w-12 h-12 bg-black rounded-xl border border-zinc-700 flex items-center justify-center overflow-hidden shadow-lg">
                    <LogoComponent size="w-8 h-8" />
                </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-xl border border-zinc-700/50">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">Header</span>
                <div className="flex items-center gap-3">
                    <LogoComponent size="w-6 h-6" />
                    <span className="text-sm font-bold text-white tracking-tight">KAIROS</span>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col p-12 overflow-y-auto">
        
        <div className="flex justify-between items-end mb-16">
            <div>
                <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">Identity Lab v3</h1>
                <p className="text-zinc-500 font-mono text-sm">Visual Candidate Testing • Round 3</p>
            </div>
            <button onClick={onExit} className="px-6 py-3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-xl text-xs font-bold uppercase tracking-widest transition-all">
                Exit Lab
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-[1600px] mx-auto w-full">
            <ConceptCard 
                title="The Hyper Prism" 
                desc="Geometric diamond shape. Represents value, clarity, and multifaceted intelligence. Premium feel."
                LogoComponent={PrismLogo}
                selected
            />
            
            <ConceptCard 
                title="The Cyber Focus" 
                desc="Minimal digital eye. Uncluttered, modern, and vigilant. Represents AI vision."
                LogoComponent={EyeLogo}
            />
            
            <ConceptCard 
                title="The Kinetic K" 
                desc="Sleek tech monogram. Forward motion, structural integrity. Professional enterprise grade."
                LogoComponent={KineticKLogo}
            />
        </div>

        <div className="mt-20 text-center">
            <p className="text-zinc-600 text-xs uppercase tracking-widest">
                Recommendation: <strong className="text-white">The Hyper Prism</strong> selected as primary candidate.
            </p>
        </div>

    </div>
  );
};
