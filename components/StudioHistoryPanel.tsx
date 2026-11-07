
import React from 'react';
import { GeneratedAsset } from '../types';
import { SectionHeader } from './StudioShared';

interface StudioHistoryPanelProps {
    history: (GeneratedAsset & { displayUrl: string })[];
    onSelect: (asset: GeneratedAsset) => void;
    onToggleStar: (id: string) => void;
    onToggleArchive: (id: string) => void;
    onDelete: (id: string) => void;
}

export const StudioHistoryPanel: React.FC<StudioHistoryPanelProps> = ({
    history, onSelect, onToggleStar, onToggleArchive, onDelete
}) => {
    return (
        <div className="h-full flex flex-col animate-in slide-in-from-right-4 duration-500">
            <div className="mb-4 px-1">
                <SectionHeader title="Generation Timeline" />
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-1 space-y-3">
                {history.length === 0 && (
                    <div className="text-center p-8 opacity-40">
                        <div className="text-4xl mb-2">🕰️</div>
                        <div className="text-[10px] uppercase font-bold text-zinc-500">No History Yet</div>
                    </div>
                )}
                {history.map(asset => (
                    <div 
                        key={asset.id} 
                        className="group relative aspect-square bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden shrink-0 transition-all hover:border-zinc-600"
                        onClick={() => onSelect(asset)}
                    >
                        <img src={asset.displayUrl} className={`w-full h-full object-cover transition-all duration-500 ${asset.isHidden ? 'grayscale opacity-30' : ''}`} alt="Asset" />
                        
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                        {/* Top-Left: Archive */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleArchive(asset.id); }}
                            className={`absolute top-2 left-2 p-1.5 rounded-lg transition-all backdrop-blur-sm ${asset.isHidden ? 'bg-zinc-800 text-zinc-400 opacity-100' : 'bg-black/60 text-white opacity-0 group-hover:opacity-100 hover:bg-zinc-700'}`}
                            title={asset.isHidden ? "Unarchive" : "Archive"}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                        </button>

                        {/* Top-Right: Favorite */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleStar(asset.id); }}
                            className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all backdrop-blur-sm ${asset.isStarred ? 'bg-amber-500 text-white opacity-100 shadow-lg' : 'bg-black/60 text-zinc-400 hover:text-amber-400 opacity-0 group-hover:opacity-100'}`}
                            title="Favorite / Add to Vault"
                        >
                            <svg className="w-3.5 h-3.5" fill={asset.isStarred ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                        </button>

                        {/* Bottom-Left: Use/Library */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onSelect(asset); }}
                            className="absolute bottom-2 left-2 p-1.5 bg-black/60 hover:bg-indigo-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                            title="Load to Canvas"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4-4m4 4V4"></path></svg>
                        </button>

                        {/* Bottom-Right: Delete */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onDelete(asset.id); }}
                            className="absolute bottom-2 right-2 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                            title="Delete Permanently"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
