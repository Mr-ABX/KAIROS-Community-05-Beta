
import React, { useState, useEffect } from 'react';

interface QuickStartOverlayProps {
  currentMode: string;
  onOpenKai: () => void;
}

export const QuickStartOverlay: React.FC<QuickStartOverlayProps> = ({ currentMode, onOpenKai }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only trigger logic when user enters 'home' mode
    if (currentMode === 'home') {
      const timer = setTimeout(() => {
        // Retrieve current session count
        const countStr = localStorage.getItem('kairos_launch_count');
        const count = countStr ? parseInt(countStr, 10) : 0;

        // Show if seen less than 3 times
        if (count < 3) {
          setIsVisible(true);
          // Increment count immediately for this session
          localStorage.setItem('kairos_launch_count', (count + 1).toString());
        }
      }, 2000); // 2-second delay

      return () => clearTimeout(timer);
    }
  }, [currentMode]);

  const handleEngage = () => {
    // Perform the requested action: Open Kai and Close Overlay
    onOpenKai();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-500">
      
      {/* Visual Guide Line pointing to Top Right (Where Kai usually lives in Top Bar mode) */}
      <div className="absolute top-16 right-16 w-32 h-32 pointer-events-none hidden md:block">
          <svg className="w-full h-full text-indigo-500 drop-shadow-[0_0_10px_rgba(99,102,241,0.8)]" viewBox="0 0 100 100">
              <path 
                d="M 10 90 Q 50 90 80 20" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeDasharray="4 2"
                className="animate-pulse"
              />
              <circle cx="80" cy="20" r="4" fill="currentColor" />
          </svg>
      </div>

      <div className="max-w-md w-full bg-[#0c0c0e] border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center mx-4">
        
        {/* Background FX */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col items-center">
            
            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/20 animate-bounce">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
            </div>

            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-2">
                Co-Pilot Detected
            </h2>
            
            <div className="h-px w-12 bg-indigo-500 mb-6"></div>

            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                System complexity is high. It is recommended to initialize the AI Assistant for guidance.
            </p>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 mb-8 w-full text-left flex gap-4">
                <div className="text-2xl">🤖</div>
                <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Required Action</span>
                    <p className="text-xs text-zinc-300">
                        Click the button below to connect to the <strong>KAI Assistant</strong> neural network.
                    </p>
                </div>
            </div>

            <button 
                onClick={handleEngage}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-lg hover:shadow-indigo-500/25"
            >
                Engage Assistant
            </button>
        </div>
      </div>
    </div>
  );
};
