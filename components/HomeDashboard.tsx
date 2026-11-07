
import React, { useEffect, useState } from 'react';
import { AppMode, GeneratedAsset, UserQuota } from '../types';
import { StorageService } from '../services/storageService';

interface HomeDashboardProps {
  onNavigate: (mode: AppMode) => void;
  userProfile: { name: string; avatar: string | null };
  quota: UserQuota;
  onOpenSettings: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ onNavigate, userProfile, quota, onOpenSettings }) => {
  const [recents, setRecents] = useState<GeneratedAsset[]>([]);

  useEffect(() => {
    StorageService.getAllAssets().then(assets => {
      // Filter out hidden/archived assets for the dashboard view
      const validAssets = assets.filter(a => !a.isHidden);
      setRecents(validAssets.slice(0, 5)); // Get top 5 recent valid assets
    });
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const ActionCard = ({ 
      title, sub, desc, icon, mode, color, delay,
      highlight = false 
  }: { 
      title: string, sub: string, desc: string, icon: string, mode: AppMode, color: string, delay: string,
      highlight?: boolean 
  }) => (
    <button
      onClick={() => onNavigate(mode)}
      className={`relative group overflow-hidden rounded-[32px] border text-left p-8 flex flex-col justify-between transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 fill-mode-backwards h-full w-full ${
          highlight 
          ? 'bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700 shadow-xl' 
          : 'bg-zinc-900/30 border-zinc-800 hover:bg-zinc-900/60 hover:border-zinc-700'
      }`}
      style={{ animationDelay: delay }}
    >
      {/* Background Gradient Hover */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${color}, transparent 70%)` }}
      />

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-6">
            <div 
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-white/5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`} 
                style={{ backgroundColor: `${color}15`, color: color }}
            >
                {icon}
            </div>
            {highlight && (
                <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-white uppercase tracking-wider">
                    Recommended
                </div>
            )}
        </div>
        
        <div className="mt-auto">
            <h3 className={`font-black text-white mb-2 tracking-tight ${highlight ? 'text-3xl' : 'text-xl'}`}>{title}</h3>
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-current"></span>
                {sub}
            </p>
            <p className="text-[11px] text-zinc-400 leading-relaxed max-w-[90%] opacity-80 group-hover:opacity-100 transition-opacity">
                {desc}
            </p>
        </div>
      </div>
      
      {/* Decorative Icon Watermark */}
      <div className={`absolute -bottom-4 -right-4 text-[8rem] opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none select-none`} style={{ color }}>
          {icon}
      </div>
    </button>
  );

  return (
    <div className="h-full w-full bg-[#050507] overflow-y-auto custom-scrollbar p-6 md:p-12 font-sans flex flex-col">
      <div className="max-w-[1600px] mx-auto w-full space-y-12 pb-20">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-in slide-in-from-top-8 duration-700">
          <div>
            <div className="flex items-center gap-3 mb-4">
                <div className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">System Online</span>
                </div>
                {/* VERSION CHIP */}
                <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center gap-2">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">v5.0 Community Edition</span>
                </div>
                <div className="h-px w-12 bg-zinc-800"></div>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-2">
              {getGreeting()}, <br className="md:hidden" /><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient">{userProfile.name}</span>
            </h1>
            <p className="text-zinc-500 font-medium text-lg max-w-xl">
                The Cockpit is primed. Select a module to begin your creative session.
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            {/* User Profile Icon */}
            <button onClick={onOpenSettings} className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all hover:scale-105 hover:border-zinc-600 shadow-lg overflow-hidden shrink-0 group">
              {userProfile.avatar ? (
                  <img src={userProfile.avatar} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
              ) : (
                  <svg className="w-7 h-7 text-zinc-500 group-hover:text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              )}
            </button>
            
            {/* UNLIMITED BYOK ENERGY CORE WIDGET */}
            <div 
              className="group relative bg-[#0c0c0e] hover:bg-zinc-900/90 border border-zinc-800 hover:border-indigo-500/40 rounded-full pl-6 pr-3 py-2.5 flex items-center gap-5 shadow-xl transition-all cursor-default"
              title="Community Edition: Unlimited Generations. Direct connection to your API keys with zero markup and no artificial credit limits."
            >
                <div className="flex flex-col items-end justify-center">
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.2em]">Unlimited BYOK</span>
                    </div>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Direct API • 0% Markup</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-white font-mono text-2xl font-black group-hover:scale-110 transition-transform">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-300">∞</span>
                </div>

                {/* Floating Tooltip Hover */}
                <div className="absolute top-full right-0 mt-2 z-50 w-72 p-3.5 bg-zinc-950/95 border border-zinc-800 rounded-2xl shadow-2xl backdrop-blur-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Community Edition</span>
                        <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">Active</span>
                    </div>
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                        No energy limits or API credits needed. KAIROS connects directly to your own provider keys (Google Gemini & OpenRouter) with 0% markup and infinite generations.
                    </p>
                </div>
            </div>
          </div>
        </header>

        {/* Quick Actions Bar - Updated Style */}
        <div className="flex flex-wrap gap-4 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100 p-6 border border-dashed border-zinc-800/50 rounded-[2rem] w-fit">
            <button onClick={() => onNavigate('studio')} className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-600 hover:shadow-2xl hover:scale-105 transition-all group whitespace-nowrap">
                <span className="text-2xl group-hover:scale-110 transition-transform text-yellow-400">✨</span>
                <span className="text-xs font-bold text-white uppercase tracking-wider">New Generation</span>
            </button>
            <button onClick={() => onNavigate('copy-forge')} className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-600 hover:shadow-2xl hover:scale-105 transition-all group whitespace-nowrap">
                <span className="text-2xl group-hover:scale-110 transition-transform text-emerald-400">📝</span>
                <span className="text-xs font-bold text-white uppercase tracking-wider">Draft Copy</span>
            </button>
            <button onClick={() => onNavigate('media-vault')} className="flex items-center gap-4 px-8 py-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-600 hover:shadow-2xl hover:scale-105 transition-all group whitespace-nowrap">
                <span className="text-2xl group-hover:scale-110 transition-transform text-indigo-400">📂</span>
                <span className="text-xs font-bold text-white uppercase tracking-wider">Browse Vault</span>
            </button>
        </div>

        {/* Brand Launchpad Grid */}
        <section>
          <div className="flex items-center gap-4 mb-8 opacity-80">
            <div className="h-px w-8 bg-indigo-500"></div>
            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Brand Launchpad</span>
            <div className="h-px flex-1 bg-zinc-800"></div>
          </div>
          
          {/* Main Grid: Studio takes full left column height, others fit in right column grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 auto-rows-fr">
            
            {/* HERO CARD: THE STUDIO - Spans full height of the row */}
            <div className="lg:col-span-1 flex">
                <button
                  onClick={() => onNavigate('studio')}
                  className="relative w-full group overflow-hidden rounded-[40px] border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900/80 transition-all duration-500 text-left p-12 flex flex-col justify-between hover:shadow-[0_0_50px_rgba(139,92,246,0.15)] hover:border-zinc-600 animate-in fade-in zoom-in-95 duration-500 min-h-[500px]"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-transparent to-purple-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    
                    <div className="relative z-10">
                        <div className="w-20 h-20 rounded-3xl bg-indigo-600 text-white flex items-center justify-center text-4xl shadow-lg shadow-indigo-900/30 mb-10 group-hover:scale-110 transition-transform duration-500">
                            ✨
                        </div>
                        <h2 className="text-5xl font-black text-white tracking-tighter mb-3">The Studio</h2>
                        <p className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-8">Visual Asset Engine</p>
                        <p className="text-sm text-zinc-400 leading-relaxed max-w-md font-medium">
                            The core production engine. Create high-fidelity visuals, perform deep retouching, and orchestrate full-scale campaigns.
                        </p>
                    </div>

                    <div className="relative z-10 mt-12 flex items-center gap-4 group-hover:gap-6 transition-all">
                        <span className="text-xs font-black text-white uppercase tracking-[0.2em]">Enter Studio</span>
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                    </div>
                </button>
            </div>
            
            {/* GRID: SECONDARY TOOLS - 2x2 Layout */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                  <ActionCard 
                    title="AI Director" 
                    sub="Strategy & Briefs" 
                    desc="Stuck? Start here. Consult the Director for hooks, angles, and strategic briefs."
                    icon="🧠" 
                    mode="strategy" 
                    color="#10b981" 
                    delay="100ms"
                    highlight
                  />
                  <ActionCard 
                    title="Motion Lab" 
                    sub="Video Synthesis" 
                    desc="Transform static assets into cinematic videos with Veo integration."
                    icon="🎥" 
                    mode="motion" 
                    color="#f59e0b"
                    delay="150ms"
                  />
                  <ActionCard 
                    title="DNA Vault" 
                    sub="Brand Identity" 
                    desc="Manage logos, colors, and voice profiles to ensure total consistency."
                    icon="🧬" 
                    mode="vault" 
                    color="#3b82f6"
                    delay="200ms"
                  />
                  <ActionCard 
                    title="Casting" 
                    sub="Virtual Models" 
                    desc="Design and manage your roster of AI models with specific bio-traits."
                    icon="👤" 
                    mode="casting" 
                    color="#ec4899"
                    delay="250ms"
                  />
            </div>
          </div>
        </section>

        {/* Recents Strip */}
        <section className="animate-in slide-in-from-bottom-8 duration-700 delay-300">
          <div className="flex items-center justify-between mb-6">
             <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">Recent Transmissions</span>
             <button onClick={() => onNavigate('media-vault')} className="flex items-center gap-2 text-[10px] font-bold text-indigo-500 hover:text-indigo-400 uppercase tracking-widest transition-colors group">
                 View Full Archive <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
             </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {recents.length > 0 ? recents.map((asset) => (
              <div 
                key={asset.id} 
                onClick={() => onNavigate('studio')}
                className="aspect-[4/5] bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:border-zinc-600 hover:scale-[1.02] transition-all cursor-pointer group relative shadow-lg"
              >
                {asset.type === 'text' ? (
                   <div className="w-full h-full p-6 bg-zinc-950 flex flex-col justify-between">
                      <div className="text-3xl">📄</div>
                      <span className="text-[10px] text-zinc-500 line-clamp-4 font-mono leading-relaxed">{asset.textContent}</span>
                      <div className="flex justify-between items-center mt-auto pt-4 border-t border-zinc-800/50 w-full">
                          <span className="text-[9px] font-bold text-zinc-600 uppercase">DOC</span>
                      </div>
                   </div>
                ) : (
                   <>
                       <img src={asset.url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
                       <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 rounded backdrop-blur-md border border-white/10">
                           <span className="text-[8px] font-bold text-white uppercase tracking-wider">{asset.model === 'gemini-3-pro-image-preview' ? 'Pro' : 'Flash'}</span>
                       </div>
                   </>
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                   <div>
                       <span className="text-[9px] font-bold text-white uppercase tracking-wider block mb-1">Open in Studio</span>
                       <span className="text-[8px] text-zinc-400 font-mono">{new Date(asset.timestamp).toLocaleDateString()}</span>
                   </div>
                </div>
              </div>
            )) : (
              <div className="col-span-5 h-48 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-3xl text-zinc-600 gap-4 bg-zinc-900/10">
                <span className="text-4xl grayscale opacity-30">📡</span>
                <div className="text-center">
                    <span className="text-xs font-bold uppercase tracking-widest block mb-1">No recent transmissions</span>
                    <span className="text-[10px] text-zinc-500">Your generated assets will appear here.</span>
                </div>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};
