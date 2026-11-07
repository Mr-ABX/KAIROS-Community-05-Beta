
import React from 'react';
import { SectionHeader } from './StudioShared';

interface StudioLivePanelProps {
    liveMode: 'manual' | 'realtime';
    setLiveMode: (m: 'manual' | 'realtime') => void;
    onInitialize: () => void;
    onSaveCanvas?: () => void;
}

export const StudioLivePanel: React.FC<StudioLivePanelProps> = ({ liveMode, setLiveMode, onInitialize, onSaveCanvas }) => (
    <div className="mb-6 animate-in slide-in-from-top-4">
        <SectionHeader title="Real-Time Canvas" />
        
        <div className="space-y-4">
                {/* Live Mode Toggle */}
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider block flex items-center gap-2">
                        Live Generation
                        {liveMode === 'realtime' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>}
                    </span>
                    <span className="text-[9px] text-zinc-500">Auto-update 500ms after drawing</span>
                </div>
                <button 
                    onClick={() => setLiveMode(liveMode === 'manual' ? 'realtime' : 'manual')}
                    className={`w-10 h-5 rounded-full relative transition-all duration-300 focus:outline-none ${liveMode === 'realtime' ? 'bg-red-600' : 'bg-zinc-800'}`}
                >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${liveMode === 'realtime' ? 'translate-x-5 left-0' : 'left-0.5'}`} />
                </button>
                </div>

                {/* Initialize Canvas Button */}
                <button 
                    onClick={onInitialize}
                    className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 group"
                >
                    <svg className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    Initialize Blank Canvas
                </button>

                {/* Save Canvas Button */}
                {onSaveCanvas && (
                    <button 
                        onClick={onSaveCanvas}
                        className="w-full py-3 bg-indigo-900/30 hover:bg-indigo-900/50 border border-indigo-500/30 hover:border-indigo-500/50 text-indigo-300 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 group"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
                        Save Canvas to Vault
                    </button>
                )}
                
                <div className="p-3 bg-zinc-900/30 border border-zinc-800 rounded-lg">
                    <p className="text-[9px] text-zinc-500 leading-relaxed">
                    <strong>Tip:</strong> Draw directly on the canvas. In "Real-Time" mode, the AI will update the image 500ms after you stop drawing. Use the "Structure" reference mode for best sketch-to-image results.
                    </p>
                </div>
        </div>
    </div>
);
