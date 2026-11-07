
import React, { useState, useEffect, useMemo } from 'react';
import { GeneratedAsset, Campaign, BrandDNA } from '../types';
import { StorageService } from '../services/storageService';
import { useConfirm } from './ConfirmDialog';
import { useToast } from './ToastSystem';
import { MOCK_BRANDS } from '../constants'; // Fallback for mockup if needed

interface MediaVaultProps {
    activeCampaignId?: string | null;
    onSelectCampaign?: (id: string | null) => void;
    currentBrandId?: string;
}

export const MediaVault: React.FC<MediaVaultProps> = ({ activeCampaignId, onSelectCampaign, currentBrandId }) => {
    const [assets, setAssets] = useState<GeneratedAsset[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [brands, setBrands] = useState<BrandDNA[]>([]);
    const [filter, setFilter] = useState<'all' | 'starred' | 'archived'>('starred');
    const [typeFilter, setTypeFilter] = useState<'visual' | 'text'>('visual');
    const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { confirm } = useConfirm();
    const { addToast } = useToast();
    
    // Internal state for campaign/brand filtering if not controlled externally
    // If props are provided (from StrategyHub context), prioritize those, but allow internal navigation
    const [selectedBrandId, setSelectedBrandId] = useState<string | null>(currentBrandId || null);
    const [internalCampaignId, setInternalCampaignId] = useState<string | null>(activeCampaignId || null);
    
    const [expandedBrands, setExpandedBrands] = useState<Record<string, boolean>>({});

    const loadData = async () => {
        setIsLoading(true);
        try {
            // Add a small artificial delay to ensure spinner is visible for feedback
            const [loadedAssets, loadedCampaigns] = await Promise.all([
                StorageService.getAllAssets(),
                StorageService.getCampaigns(),
                new Promise(resolve => setTimeout(resolve, 500))
            ]);
            setAssets(loadedAssets);
            setCampaigns(loadedCampaigns);
            setBrands([...MOCK_BRANDS]); 
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Sync props if they change
    useEffect(() => {
        if (currentBrandId) setSelectedBrandId(currentBrandId);
        if (activeCampaignId) setInternalCampaignId(activeCampaignId);
    }, [currentBrandId, activeCampaignId]);

    const filteredAssets = useMemo(() => {
        let result = assets;
        
        // 1. Status Filter
        if (filter === 'starred') result = result.filter(a => a.isStarred);
        else if (filter === 'archived') result = result.filter(a => a.isHidden);
        else result = result.filter(a => !a.isHidden); 

        // 2. Type Filter
        if (typeFilter === 'visual') result = result.filter(a => !a.type || a.type === 'image' || a.type === 'video');
        if (typeFilter === 'text') result = result.filter(a => a.type === 'text');

        // 3. Project/Campaign Filter
        if (internalCampaignId) {
            // Specific Campaign Selected
            result = result.filter(a => a.campaignId === internalCampaignId);
        } else if (selectedBrandId) {
            // Brand Selected (Show assets with matching brandId OR assets from campaigns of this brand)
            const brandCampaignIds = campaigns.filter(c => c.brandId === selectedBrandId).map(c => c.id);
            result = result.filter(a => a.brandId === selectedBrandId || (a.campaignId && brandCampaignIds.includes(a.campaignId)));
        }

        return result;
    }, [assets, filter, typeFilter, internalCampaignId, selectedBrandId, campaigns]);

    const toggleStar = async (asset: GeneratedAsset) => {
        const updated = { ...asset, isStarred: !asset.isStarred, expiresAt: !asset.isStarred ? undefined : Date.now() + (30 * 24 * 60 * 60 * 1000) };
        await StorageService.saveAsset(updated);
        loadData();
    };

    const toggleArchive = async (asset: GeneratedAsset) => {
        const updated = { ...asset, isHidden: !asset.isHidden };
        await StorageService.saveAsset(updated);
        loadData();
    };

    const deleteAsset = async (id: string) => {
        const shouldDelete = await confirm({
            title: "Delete Asset?",
            message: "This asset will be permanently removed from storage. This action cannot be undone.",
            confirmLabel: 'Delete',
            variant: 'danger'
        });

        if (shouldDelete) {
            await StorageService.deleteAsset(id);
            if (selectedAsset?.id === id) setSelectedAsset(null);
            loadData();
            addToast("Asset deleted permanently.", 'success');
        }
    };

    const downloadAsset = (asset: GeneratedAsset) => {
        if (asset.type === 'text') {
            const blob = new Blob([asset.textContent || ''], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `copy_asset_${asset.id}.txt`;
            link.click();
            URL.revokeObjectURL(url);
        } else {
            const link = document.createElement('a');
            link.href = asset.url;
            link.download = `vault_export_${asset.id}.png`;
            link.click();
        }
    };

    const toggleBrandExpand = (brandId: string) => {
        setExpandedBrands(prev => ({ ...prev, [brandId]: !prev[brandId] }));
    };

    const getCampaignsForBrand = (brandId: string) => {
        return campaigns.filter(c => c.brandId === brandId);
    };

    const cleanAssetName = (name: string) => {
        return name.replace(/^Copy:\s*/i, '');
    };

    return (
        <div className="h-full flex flex-col bg-cockpit-bg animate-in fade-in duration-500">
            {/* Header */}
            <div className="h-16 border-b border-zinc-800 flex items-center px-6 justify-between bg-[#0c0c0e] shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                    </div>
                    <div>
                        <h1 className="text-sm font-bold text-white tracking-wide uppercase">Media Vault</h1>
                        <p className="text-[10px] text-zinc-500">
                            {internalCampaignId ? `Campaign: ${campaigns.find(c => c.id === internalCampaignId)?.name}` : selectedBrandId ? `Project: ${brands.find(b => b.id === selectedBrandId)?.name}` : 'All Media Assets'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* REFRESH BUTTON */}
                    <button 
                        onClick={loadData}
                        disabled={isLoading}
                        className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-white hover:border-zinc-700 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Refresh Assets"
                    >
                        <svg className={`w-4 h-4 transition-transform duration-700 ${isLoading ? 'animate-spin text-indigo-500' : 'group-hover:rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>

                    {/* TYPE TABS */}
                    <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                        <button onClick={() => setTypeFilter('visual')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${typeFilter === 'visual' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Visuals</button>
                        <button onClick={() => setTypeFilter('text')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${typeFilter === 'text' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Docs & Copy</button>
                    </div>
                    
                    <nav className="flex bg-zinc-900/80 p-1 rounded-xl border border-zinc-800">
                        {[
                            { id: 'starred', label: 'Starred', icon: '⭐' },
                            { id: 'all', label: 'All', icon: '🕒' },
                            { id: 'archived', label: 'Archived', icon: '📦' }
                        ].map(t => (
                            <button 
                                key={t.id} 
                                onClick={() => setFilter(t.id as any)}
                                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${filter === t.id ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <span>{t.icon}</span> {t.label}
                            </button>
                        ))}
                    </nav>
                    
                    <div className="text-[10px] font-mono text-indigo-400 px-3 py-1 bg-indigo-900/20 border border-indigo-500/20 rounded-full">
                        {filteredAssets.length} Assets
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* NEW: SIDEBAR EXPLORER */}
                <div className="w-64 bg-[#0c0c0e] border-r border-zinc-800 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
                    <div className="p-4">
                        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3 px-2">Project Explorer</div>
                        
                        {/* All Media Item */}
                        <button 
                            onClick={() => { setSelectedBrandId(null); setInternalCampaignId(null); }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all mb-4 ${!selectedBrandId && !internalCampaignId ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}
                        >
                            <span className="text-lg">📂</span>
                            All Media Assets
                        </button>

                        <div className="space-y-1">
                            {brands.map(brand => {
                                const brandCampaigns = getCampaignsForBrand(brand.id);
                                const isExpanded = expandedBrands[brand.id];
                                const isActiveBrand = selectedBrandId === brand.id && !internalCampaignId;

                                return (
                                    <div key={brand.id} className="space-y-1">
                                        <div 
                                            className={`flex items-center justify-between px-3 py-2 rounded-lg transition-all cursor-pointer group ${isActiveBrand ? 'bg-zinc-800/50 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
                                            onClick={() => { setSelectedBrandId(brand.id); setInternalCampaignId(null); toggleBrandExpand(brand.id); }}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="w-4 h-4 rounded bg-zinc-700 flex items-center justify-center text-[8px] shrink-0 font-bold text-white">
                                                    {brand.logo ? <img src={brand.logo} className="w-full h-full object-cover rounded" alt="" /> : brand.name.charAt(0)}
                                                </div>
                                                <span className="truncate text-xs">{brand.name}</span>
                                            </div>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); toggleBrandExpand(brand.id); }}
                                                className="p-1 hover:bg-zinc-700 rounded text-zinc-600 hover:text-zinc-300"
                                            >
                                                <svg className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                            </button>
                                        </div>

                                        {isExpanded && (
                                            <div className="pl-9 space-y-0.5 relative">
                                                <div className="absolute left-5 top-0 bottom-0 w-px bg-zinc-800"></div>
                                                {brandCampaigns.length > 0 ? brandCampaigns.map(camp => (
                                                    <button 
                                                        key={camp.id}
                                                        onClick={() => { setInternalCampaignId(camp.id); setSelectedBrandId(brand.id); }}
                                                        className={`w-full text-left px-3 py-1.5 rounded-md text-[11px] truncate relative z-10 transition-colors ${internalCampaignId === camp.id ? 'text-indigo-400 bg-indigo-500/10 font-medium' : 'text-zinc-500 hover:text-zinc-300'}`}
                                                    >
                                                        {camp.name}
                                                    </button>
                                                )) : (
                                                    <div className="px-3 py-1.5 text-[10px] text-zinc-700 italic">No campaigns</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* GRID AREA */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                    {filteredAssets.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale scale-110 select-none">
                            <svg className="w-24 h-24 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            <h2 className="text-2xl font-bold uppercase tracking-[0.2em]">Vault Empty</h2>
                            {internalCampaignId && <p className="text-xs mt-2">No assets for this specific campaign.</p>}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                            {filteredAssets.map(asset => (
                                <div 
                                    key={asset.id}
                                    onClick={() => setSelectedAsset(asset)}
                                    className={`group relative aspect-[3/4] bg-zinc-900 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer hover:shadow-2xl hover:shadow-indigo-500/10 ${selectedAsset?.id === asset.id ? 'border-indigo-500 ring-4 ring-indigo-500/10 scale-[1.02]' : 'border-zinc-800 hover:border-zinc-700'}`}
                                >
                                    {asset.type === 'text' ? (
                                        <div className="w-full h-full p-4 bg-zinc-950 flex flex-col">
                                            <div className="text-3xl mb-2">📄</div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-[10px] text-zinc-400 font-mono leading-relaxed line-clamp-[8] opacity-70">
                                                    {asset.textContent}
                                                </p>
                                            </div>
                                            <div className="mt-2 pt-2 border-t border-zinc-800">
                                                <div className="text-[9px] font-bold text-white truncate">{cleanAssetName(asset.prompt).substring(0, 20)}...</div>
                                            </div>
                                        </div>
                                    ) : (
                                        <img src={asset.url} className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${asset.isHidden ? 'grayscale opacity-40' : ''}`} alt="" />
                                    )}
                                    
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                                            <div className="text-[10px] font-bold text-white uppercase tracking-wider">{asset.type === 'text' ? 'DOC' : asset.aspectRatio} • {new Date(asset.timestamp).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                    
                                    {asset.isStarred && (
                                        <div className="absolute top-3 left-3 w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in">
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* INSPECTOR SIDEBAR */}
                <div className="w-[400px] border-l border-zinc-800 bg-[#0c0c0e] flex flex-col shrink-0 animate-in slide-in-from-right-8 duration-500">
                    {selectedAsset ? (
                        <div className="flex-1 flex flex-col overflow-hidden">
                            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                                <h3 className="text-xs font-bold text-white uppercase tracking-widest">Asset Details</h3>
                                <button onClick={() => setSelectedAsset(null)} className="text-zinc-500 hover:text-white transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                                <div className="aspect-square bg-black rounded-xl overflow-hidden border border-zinc-800 shadow-2xl relative">
                                    {selectedAsset.type === 'text' ? (
                                        <div className="w-full h-full p-6 overflow-y-auto custom-scrollbar bg-zinc-900/50">
                                            <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">{selectedAsset.textContent}</pre>
                                        </div>
                                    ) : (
                                        <img src={selectedAsset.url} className="w-full h-full object-contain" alt="" />
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => toggleStar(selectedAsset)}
                                            className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${selectedAsset.isStarred ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
                                        >
                                            <svg className={`w-5 h-5 mb-2 ${selectedAsset.isStarred ? 'fill-current' : 'fill-none'}`} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                                            <span className="text-[9px] font-black uppercase tracking-widest">{selectedAsset.isStarred ? 'Vaulted' : 'Move to Vault'}</span>
                                        </button>
                                        <button 
                                            onClick={() => downloadAsset(selectedAsset)}
                                            className="flex flex-col items-center justify-center p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-indigo-400 hover:border-indigo-500/30 transition-all"
                                        >
                                            <svg className="w-5 h-5 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                            <span className="text-[9px] font-black uppercase tracking-widest">Download</span>
                                        </button>
                                    </div>

                                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-4">
                                        <div>
                                            <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-2">Context / Prompt</label>
                                            <div className="text-[11px] text-zinc-300 leading-relaxed font-sans italic bg-black/40 p-3 rounded-lg border border-white/5">{cleanAssetName(selectedAsset.prompt)}</div>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4">
                                            <div>
                                                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Generated</label>
                                                <div className="text-[10px] text-white font-mono">{new Date(selectedAsset.timestamp).toLocaleString()}</div>
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Type</label>
                                                <div className="text-[10px] text-white font-mono uppercase">{selectedAsset.type || 'IMAGE'}</div>
                                            </div>
                                        </div>
                                        {selectedAsset.campaignId && (
                                            <div className="pt-2 border-t border-zinc-800">
                                                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Associated Campaign</label>
                                                <div className="text-[10px] text-indigo-400 font-mono uppercase bg-indigo-900/10 px-2 py-1 rounded inline-block border border-indigo-500/20">
                                                    {campaigns.find(c => c.id === selectedAsset.campaignId)?.name || 'Unknown Campaign'}
                                                </div>
                                            </div>
                                        )}
                                        {selectedAsset.brandId && (
                                            <div className="pt-2 border-t border-zinc-800">
                                                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Project / Brand</label>
                                                <div className="text-[10px] text-zinc-300 font-mono uppercase">
                                                    {brands.find(b => b.id === selectedAsset.brandId)?.name || 'Unknown Brand'}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="pt-6 border-t border-zinc-800 flex gap-2">
                                    <button 
                                        onClick={() => toggleArchive(selectedAsset)}
                                        className="flex-1 py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-all"
                                    >
                                        {selectedAsset.isHidden ? 'Unarchive' : 'Archive'}
                                    </button>
                                    <button 
                                        onClick={() => deleteAsset(selectedAsset.id)}
                                        className="py-3 px-4 rounded-xl bg-red-900/10 border border-red-900/30 text-[10px] font-bold uppercase tracking-widest text-red-500 hover:bg-red-900/20 transition-all"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30 select-none">
                            <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Asset Inspector</h3>
                            <p className="text-xs text-zinc-500">Select an asset from the vault to view high-resolution details and metadata.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
