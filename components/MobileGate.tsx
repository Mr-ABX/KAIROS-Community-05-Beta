
import React from 'react';

export const MobileGate: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#050507] flex flex-col items-center justify-center p-8 text-center overflow-hidden font-sans select-none">
      
      {/* 1. Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-transparent to-black pointer-events-none"></div>
      <div 
        className="absolute inset-0 opacity-[0.05] pointer-events-none" 
        style={{ 
          backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)', 
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(circle at center, black, transparent 80%)'
        }} 
      />

      {/* 2. Rotating Lock Ring */}
      <div className="relative mb-12">
        <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse"></div>
        <div className="w-32 h-32 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-xl flex items-center justify-center relative shadow-2xl">
            <div className="absolute inset-0 border border-indigo-500/30 rounded-full border-t-transparent border-l-transparent animate-spin duration-[3s]"></div>
            <div className="absolute inset-2 border border-zinc-700 rounded-full border-b-transparent border-r-transparent animate-[spin_5s_linear_infinite_reverse]"></div>
            
            <svg className="w-12 h-12 text-zinc-400 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
            </svg>
        </div>
      </div>

      {/* 3. Messaging */}
      <div className="relative z-10 max-w-sm space-y-6">
        <div>
            <div className="flex items-center justify-center gap-3 mb-4 opacity-50">
                <div className="h-px w-8 bg-gradient-to-r from-transparent to-red-500"></div>
                <span className="text-[9px] font-black text-red-500 uppercase tracking-[0.3em] animate-pulse">System Lock</span>
                <div className="h-px w-8 bg-gradient-to-l from-transparent to-red-500"></div>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">
                Desktop Uplink<br/>Required
            </h1>
            <p className="text-sm text-zinc-500 leading-relaxed font-medium">
                KAIROS requires a high-fidelity interface for precision control. 
            </p>
        </div>

        <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
            <div className="flex items-start gap-3 text-left">
                <div className="text-lg">🖥️</div>
                <div>
                    <div className="text-[10px] font-bold text-white uppercase tracking-wider mb-1">Access Protocol</div>
                    <p className="text-[10px] text-zinc-500">Please access this terminal via a Desktop, Laptop, or large Tablet device.</p>
                </div>
            </div>
        </div>

        {/* Mobile App Status Chip */}
        <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-md shadow-lg shadow-indigo-900/20">
                <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest">Mobile App In Development</span>
                <span className="flex h-1.5 w-1.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                </span>
            </div>
        </div>
      </div>

      {/* 4. Footer Stats */}
      <div className="absolute bottom-12 font-mono text-[9px] text-zinc-600 uppercase tracking-widest flex flex-col gap-2">
         <div>Viewport: Mobile</div>
         <div>Status: Standby</div>
      </div>

    </div>
  );
};
