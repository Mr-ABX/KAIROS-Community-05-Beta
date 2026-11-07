
import React, { useState, useEffect, useMemo } from 'react';
import { GeneratedAsset } from '../types';
import { StorageService } from '../services/storageService';

interface MediaPickerModalProps {
    onClose: () => void;
    onSelect: (asset: GeneratedAsset) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({ onClose, onSelect }) => {
    const [assets, setAssets] = useState<GeneratedAsset[]>([]);
    const [filter, setFilter] = useState<'all' | 'starred'>('starred');

    useEffect(() => {
        StorageService.getAllAssets().then(setAssets);
    }, []);

    const filteredAssets = useMemo(() => {
        if (filter === 'starred') return assets.filter(a => a.isStarred);
        return assets.filter(a => !a.isHidden); // Don't show archived in picker usually
    }, [assets, filter]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-[#0c0c0e] border border-zinc-800 rounded-2xl shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="p-5 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-950/50 rounded-t-2xl">
                    <div className="flex items-center gap-4">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Select from Vault</h3>
                        <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
                            <button 
                                onClick={() => setFilter('starred')}
                                className={`px-3 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${filter === 'starred' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                Starred
                            </button>
                            <button 
                                onClick={() => setFilter('all')}
                                className={`px-3 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${filter === 'all' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                All History
                            </button>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-white transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {/* Grid */}
                <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-zinc-950/30">
                    {filteredAssets.length === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center text-zinc-500 opacity-50">
                            <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            <p className="text-xs font-medium">No assets found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                            {filteredAssets.map(asset => (
                                <div 
                                    key={asset.id}
                                    onClick={() => onSelect(asset)}
                                    className="group relative aspect-square rounded-xl overflow-hidden border border-zinc-800 hover:border-indigo-500 cursor-pointer transition-all hover:scale-[1.02]"
                                >
                                    <img src={asset.url} alt="" className="w-full h-full object-cover" />
                                    {asset.isStarred && (
                                        <div className="absolute top-1.5 left-1.5 text-amber-500 drop-shadow-md">
                                            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-[9px] font-bold text-white uppercase tracking-widest border border-white/20 px-2 py-1 rounded bg-black/50 backdrop-blur-sm">Select</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
