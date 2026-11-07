import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// Kairo Spaces Logo Component
const KairoSpacesLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <defs>
      <linearGradient id="spacesGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
    </defs>
    <rect 
      x="20" y="20" width="60" height="60" rx="16" 
      fill="url(#spacesGrad)" 
      transform="rotate(45 50 50)" 
    />
    <rect 
      x="40" y="40" width="20" height="20" rx="4" 
      fill="none" stroke="white" strokeWidth="4" 
      transform="rotate(45 50 50)" 
    />
    <circle cx="50" cy="50" r="3" fill="white" />
  </svg>
);

export const AppsPage: React.FC = () => {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const handleOpenApp = (link: string) => {
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="h-full flex flex-col bg-cockpit-bg text-cockpit-text overflow-y-auto">
      <div className="p-8 max-w-6xl mx-auto w-full">
        <div className="mb-10">
          <h1 className="text-3xl font-black tracking-tighter mb-2">INTEGRATED APPS</h1>
          <p className="text-cockpit-subtext font-medium">Expand your creative capabilities with specialized platforms and workflows.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Kairo Spaces Card */}
          <motion.div 
            whileHover={{ y: -4 }}
            onClick={() => setSelectedApp('spaces')}
            className="bg-cockpit-panel border border-cockpit-border hover:border-indigo-500/50 rounded-2xl p-6 cursor-pointer transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full group-hover:bg-blue-500/20 transition-colors"></div>
            
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <KairoSpacesLogo className="w-14 h-14" />
              <div>
                <h3 className="text-xl font-black tracking-tight flex items-center gap-1">
                  <span className="text-white">Kairo</span>
                  <span className="text-zinc-400">Spaces</span>
                </h3>
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mt-1">
                  YOUR AUTONOMOUS CREATIVE FLOWS
                </p>
              </div>
            </div>
            
            <p className="text-sm text-cockpit-subtext leading-relaxed relative z-10">
              Build and deploy autonomous creative workflows. Similar to Freepik Spaces, create automated pipelines for your assets.
            </p>
          </motion.div>

          {/* Coming Soon Card */}
          <div className="bg-cockpit-panel/50 border border-cockpit-border border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center min-h-[200px]">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-2">More Apps</h3>
            <p className="text-xs text-zinc-600 font-medium">New integrations coming soon.</p>
          </div>
        </div>
      </div>

      {/* App Details Modal */}
      <AnimatePresence>
        {selectedApp === 'spaces' && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedApp(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-cockpit-panel border border-cockpit-border rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center gap-4 mb-8">
                  <KairoSpacesLogo className="w-16 h-16 shadow-lg shadow-blue-500/20 rounded-2xl" />
                  <div>
                    <h2 className="text-2xl font-black tracking-tight flex items-center gap-1">
                      <span className="text-white">Kairo</span>
                      <span className="text-zinc-400">Spaces</span>
                    </h2>
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-1">
                      YOUR AUTONOMOUS CREATIVE FLOWS
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4 mb-8">
                  <p className="text-sm text-cockpit-subtext leading-relaxed">
                    Kairo Spaces is a powerful platform for building autonomous creative workflows. Much like Freepik Spaces, it allows you to chain together AI models, asset generators, and processing steps into seamless pipelines.
                  </p>
                  <p className="text-sm text-cockpit-subtext leading-relaxed">
                    Automate your repetitive creative tasks and scale your output without sacrificing quality or brand consistency.
                  </p>
                </div>
                
                <div className="flex gap-4">
                  <button 
                    onClick={() => setSelectedApp(null)}
                    className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => handleOpenApp('https://example.com/kairo-spaces')}
                    className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-colors shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                  >
                    Launch App
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
