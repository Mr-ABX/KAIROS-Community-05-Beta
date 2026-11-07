
import React, { useEffect, useState } from 'react';

interface VaultDoorsProps {
  isClosing: boolean;
  onTransitionComplete: () => void;
}

export const VaultDoors: React.FC<VaultDoorsProps> = ({ isClosing, onTransitionComplete }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [state, setState] = useState<'idle' | 'closing' | 'locked' | 'unlocking' | 'opening'>('idle');

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];

    if (isClosing) {
      setIsVisible(true);
      
      // 1. Start closing (Doors move in)
      requestAnimationFrame(() => {
        setState('closing');
      });

      // 2. Lock engages (after doors meet)
      timers.push(setTimeout(() => {
        setState('locked');
        
        // 3. Hold closed, trigger app state change
        timers.push(setTimeout(() => {
            onTransitionComplete();
        }, 1000)); // Hold for 1 second while locked
      }, 1000)); // 1s slide in duration

    } else {
      // If we are currently locked, start the unlocking sequence
      if (state === 'locked') {
        // 1. Unlock animation
        setState('unlocking');
        
        // 2. Start opening (Doors slide out)
        timers.push(setTimeout(() => {
            setState('opening');
            
            // 3. Cleanup
            timers.push(setTimeout(() => {
                setState('idle');
                setIsVisible(false);
            }, 1000)); // 1s slide out duration
        }, 800)); // 0.8s for lock to spin/unlock
      } else if (state === 'idle' && !isVisible) {
          // Keep hidden if already idle
          setIsVisible(false);
      }
    }

    return () => timers.forEach(clearTimeout);
  }, [isClosing]);

  if (!isVisible) return null;

  // Animation States
  const isClosedPos = state === 'locked' || state === 'unlocking';
  
  // Transforms
  const getTransform = (side: 'left' | 'right') => {
      // Idle/Open state
      if (state === 'idle') return side === 'left' ? 'translateX(-100%)' : 'translateX(100%)';
      
      // Opening state
      if (state === 'opening') return side === 'left' ? 'translateX(-100%)' : 'translateX(100%)';
      
      // Closing, Locked, Unlocking states -> Closed (0%)
      return 'translateX(0%)';
  };

  // Heavy hydraulic easing
  const transitionStyle = 'transform 1000ms cubic-bezier(0.2, 0, 0.2, 1)'; 

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none flex flex-col justify-center items-center overflow-hidden">
      
      {/* 1. Backdrop (Hides content seams) */}
      <div className={`absolute inset-0 bg-black transition-opacity duration-300 ${isClosedPos ? 'opacity-100' : 'opacity-0'}`}></div>

      {/* 2. Left Door Panel */}
      <div 
        className="absolute top-0 bottom-0 left-0 w-1/2 bg-[#08080a] z-20 flex items-center justify-end border-r border-zinc-800 will-change-transform"
        style={{ 
            transform: getTransform('left'),
            transition: transitionStyle,
            boxShadow: 'inset -20px 0 100px rgba(0,0,0,0.8)' // Inner shadow for depth
        }}
      >
          {/* Subtle Grid Texture */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(45deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          
          {/* Vertical Details - Sleeker Width (w-1) */}
          <div className="absolute right-8 top-0 bottom-0 w-px bg-zinc-800/50"></div>
          <div className="absolute right-16 top-1/3 bottom-1/3 w-1 rounded-full bg-zinc-900 border border-zinc-800 shadow-inner"></div>
          
          <div className="absolute bottom-12 right-24 text-[9px] font-black text-zinc-700 uppercase tracking-[0.3em] rotate-180 [writing-mode:vertical-rl] opacity-50">
              Sector A-1
          </div>
      </div>

      {/* 3. Right Door Panel */}
      <div 
        className="absolute top-0 bottom-0 right-0 w-1/2 bg-[#08080a] z-20 flex items-center justify-start border-l border-zinc-800 will-change-transform"
        style={{ 
            transform: getTransform('right'),
            transition: transitionStyle,
            boxShadow: 'inset 20px 0 100px rgba(0,0,0,0.8)'
        }}
      >
          {/* Subtle Grid Texture */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(-45deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

          {/* Vertical Details - Sleeker Width (w-1) */}
          <div className="absolute left-8 top-0 bottom-0 w-px bg-zinc-800/50"></div>
          <div className="absolute left-16 top-1/3 bottom-1/3 w-1 rounded-full bg-zinc-900 border border-zinc-800 shadow-inner"></div>

          <div className="absolute top-12 left-24 text-[9px] font-black text-zinc-700 uppercase tracking-[0.3em] [writing-mode:vertical-rl] opacity-50">
              Sector B-2
          </div>
      </div>

      {/* 4. Center Seam (Only visible when closed) */}
      <div 
        className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-black z-30 transition-opacity duration-300 ${isClosedPos ? 'opacity-100' : 'opacity-0'}`}
      ></div>

      {/* 5. Simplified Central Dial Mechanism */}
      <div className={`relative z-40 transition-all duration-700 ${isClosedPos ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
          
          {/* Outer Housing - Subtler Glow */}
          <div className={`w-48 h-48 bg-[#0c0c0e] rounded-full border border-zinc-800 flex items-center justify-center relative overflow-hidden transition-all duration-500 ${state === 'locked' ? 'shadow-[0_0_30px_rgba(124,58,237,0.1)] border-zinc-700' : 'shadow-2xl'}`}>
              
              {/* Spinning Ring - THINNER (2px) and VIOLET ACCENT - Subtler Glow */}
              <div 
                className={`absolute inset-4 rounded-full border-2 border-dashed transition-all duration-[1200ms] cubic-bezier(0.34, 1.56, 0.64, 1) ${state === 'locked' ? 'rotate-180 border-violet-500/40 shadow-[0_0_10px_rgba(139,92,246,0.1)]' : 'rotate-0 border-zinc-800'}`}
              ></div>

              {/* Status Core */}
              <div className={`w-24 h-24 rounded-full bg-zinc-900 border-2 flex flex-col items-center justify-center gap-1 z-10 shadow-inner transition-colors duration-500 ${state === 'locked' ? 'border-violet-900/50' : 'border-zinc-800'}`}>
                  
                  {/* Status Light */}
                  <div className={`w-3 h-3 rounded-full transition-all duration-500 ${state === 'unlocking' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : (state === 'locked' ? 'bg-violet-500 shadow-[0_0_10px_#8b5cf6]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]')}`}></div>
                  
                  {/* Status Text */}
                  <div className="text-[8px] font-mono font-bold text-zinc-500 uppercase tracking-wider mt-2">
                      {state === 'unlocking' ? 'OPEN' : 'LOCK'}
                  </div>
              </div>

              {/* Clamp Teeth Top/Bottom */}
              <div className={`absolute top-0 w-8 h-6 bg-zinc-800 transition-transform duration-500 ${state === 'locked' ? 'translate-y-0' : '-translate-y-full'}`}></div>
              <div className={`absolute bottom-0 w-8 h-6 bg-zinc-800 transition-transform duration-500 ${state === 'locked' ? 'translate-y-0' : 'translate-y-full'}`}></div>
          </div>
      </div>

    </div>
  );
};
