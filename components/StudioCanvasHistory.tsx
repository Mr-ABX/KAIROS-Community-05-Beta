
import React, { useMemo } from 'react';
import { GeneratedAsset } from '../types';
import { SectionHeader } from './StudioShared';

interface StudioCanvasHistoryProps {
    history: (GeneratedAsset & { displayUrl: string })[];
    activeImage: string | null;
    onSelect: (asset: GeneratedAsset) => void;
    onDelete?: (id: string) => void;
    onToggleStar?: (id: string) => void;
    onToggleArchive?: (id: string) => void;
}

export const StudioCanvasHistory: React.FC<StudioCanvasHistoryProps> = ({ 
    history, activeImage, onSelect, onDelete, onToggleStar, onToggleArchive 
}) => {
    
    // Split history into Active and Archived
    const { activeItems, archivedItems } = useMemo(() => {
        const active: (GeneratedAsset & { displayUrl: string })[] = [];
        const archived: (GeneratedAsset & { displayUrl: string })[] = [];
        // Limit total displayed items to 30 for performance
        history.slice(0, 30).forEach(item => {
            if (item.isHidden) archived.push(item);
            else active.push(item);
        });
        return { activeItems: active, archivedItems: archived };
    }, [history]);

    const handleDownload = (e: React.MouseEvent, asset: GeneratedAsset) => {
        e.stopPropagation();
        const link = document.createElement('a');
        link.href = asset.url; // Use data URL or remote URL
        link.download = `kairos_asset_${asset.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const AssetCard: React.FC<{ asset: GeneratedAsset & { displayUrl: string }, isArchived?: boolean }> = ({ asset, isArchived = false }) => {
        const isActive = activeImage === asset.displayUrl;
        
        return (
            <div 
                className={`group relative shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer ${
                    isActive 
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 scale-105 z-10' 
                    : isArchived
                        ? 'border-zinc-800 opacity-50 hover:opacity-100 grayscale hover:grayscale-0'
                        : 'border-zinc-800 opacity-90 hover:opacity-100 hover:border-zinc-600 hover:scale-105'
                }`}
                onClick={() => onSelect(asset)}
            >
                <img src={asset.displayUrl} className={`w-full h-full object-cover transition-all duration-500 ${asset.isHidden ? 'grayscale opacity-30' : ''}`} alt="Asset" />
                
                {/* Overlay Background on Hover */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                
                {/* Interactive Overlay Container */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex flex-col justify-between p-1">
                    
                    {/* Top Row */}
                    <div className="flex justify-between items-start">
                        {/* Top Left: Favorite */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleStar?.(asset.id); }}
                            className={`p-1 rounded-md transition-colors ${asset.isStarred ? 'text-amber-400 bg-black/40' : 'text-zinc-400 hover:text-amber-400 bg-black/40'}`}
                            title={asset.isStarred ? "Unfavorite" : "Favorite"}
                        >
                            <svg className="w-3 h-3" fill={asset.isStarred ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                        </button>

                        {/* Top Right: Delete */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onDelete?.(asset.id); }}
                            className="p-1 rounded-md text-zinc-400 hover:text-red-500 bg-black/40 transition-colors"
                            title="Delete"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>

                    {/* Bottom Row */}
                    <div className="flex justify-between items-end">
                        {/* Bottom Left: Download */}
                        <button 
                            onClick={(e) => handleDownload(e, asset)}
                            className="p-1 rounded-md text-zinc-400 hover:text-white bg-black/40 transition-colors"
                            title="Download"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4 4m4 4V4"></path></svg>
                        </button>

                        {/* Bottom Right: Archive/Restore */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onToggleArchive?.(asset.id); }}
                            className={`p-1 rounded-md transition-colors ${isArchived ? 'text-indigo-400 hover:text-white bg-indigo-900/50' : 'text-zinc-400 hover:text-white bg-black/40'}`}
                            title={isArchived ? "Restore to Active" : "Archive / Disable"}
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {isArchived ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /> // Undo Icon
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /> // Eye Off
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        );
    };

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
                
                {/* Active Assets */}
                {activeItems.map(asset => (
                    <AssetCard key={asset.id} asset={asset} />
                ))}

                {/* Separator if both exist */}
                {activeItems.length > 0 && archivedItems.length > 0 && (
                    <div className="flex items-center gap-2 py-2">
                        <div className="h-px bg-zinc-800 flex-1"></div>
                        <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-widest">Archived</span>
                        <div className="h-px bg-zinc-800 flex-1"></div>
                    </div>
                )}

                {/* Archived Assets */}
                {archivedItems.map(asset => (
                    <AssetCard key={asset.id} asset={asset} isArchived />
                ))}
            </div>
        </div>
    );
};
