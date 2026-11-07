
import React, { useRef, useState } from 'react';
import { GenerationConfig, VirtualModel, SubjectType } from '../types';
import { SectionHeader } from './StudioShared';
import { PRODUCT_CATEGORIES } from '../constants';

interface StudioAssetPanelProps {
    config: GenerationConfig;
    setConfig: (updater: (prev: GenerationConfig) => GenerationConfig) => void;
    selectedModel: VirtualModel | null;
    setSelectedModel: (model: VirtualModel | null) => void;
    models: VirtualModel[];
    productImage: string | null;
    onProductUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    requestRemoveProduct: (e: React.MouseEvent) => void;
    referenceMode: 'content' | 'structure' | 'mannequin'; // Added mannequin
    setReferenceMode: (mode: 'content' | 'structure' | 'mannequin') => void; // Added mannequin
    onOpenPicker: () => void;
}

export const StudioAssetPanel: React.FC<StudioAssetPanelProps> = ({
    config, setConfig, selectedModel, setSelectedModel, models,
    productImage, onProductUpload, requestRemoveProduct,
    referenceMode, setReferenceMode, onOpenPicker
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    
    const modelDropdownRef = useRef<HTMLDivElement>(null);
    const categoryDropdownRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
                setIsModelDropdownOpen(false);
            }
            if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node)) {
                setIsCategoryDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selectedCategory = PRODUCT_CATEGORIES.find(c => c.id === config.productCategory) || PRODUCT_CATEGORIES[0];

    return (
        <div>
            <SectionHeader title="Subject" />
            <div className="flex gap-1 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800 mb-4">
                {['product', 'model'].map((type) => (
                    <button
                        key={type}
                        onClick={() => {
                            setConfig(prev => ({ ...prev, subjectType: type as SubjectType }));
                            if (type === 'product') setSelectedModel(null);
                        }}
                        className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-[6px] transition-all ${config.subjectType === type
                                ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-white/5 border border-zinc-700'
                                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                            }`}
                    >
                        {type}
                    </button>
                ))}
            </div>

            {/* PRODUCT CATEGORY SELECTOR */}
            <div className="relative mb-4" ref={categoryDropdownRef}>
                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Category Context</label>
                <button
                    onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                    className="w-full flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-all text-left group"
                >
                    <div className="flex items-center gap-2">
                        <span className="text-lg">{selectedCategory.icon}</span>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-zinc-200">{selectedCategory.label}</span>
                            <span className="text-[8px] text-zinc-500">Mode: {selectedCategory.safetyLevel}</span>
                        </div>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isCategoryDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 p-1 animate-in fade-in slide-in-from-top-1">
                        {PRODUCT_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => { setConfig(prev => ({ ...prev, productCategory: cat.id as any })); setIsCategoryDropdownOpen(false); }}
                                className={`w-full text-left p-2 rounded-lg flex items-center gap-3 transition-colors ${config.productCategory === cat.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}
                            >
                                <span className="text-lg">{cat.icon}</span>
                                <div>
                                    <div className="text-[10px] font-bold uppercase">{cat.label}</div>
                                    {cat.id === 'intimates' && <div className="text-[8px] text-indigo-400">Strict Compliance Mode Active</div>}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* VIRTUAL MODEL CASTING */}
            {config.subjectType === 'model' && (
                <div className="mb-4 relative" ref={modelDropdownRef}>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase">Casting / Persona</span>
                        {selectedModel && (
                            <button onClick={() => setSelectedModel(null)} className="text-[9px] text-zinc-600 hover:text-red-400">Clear</button>
                        )}
                    </div>
                    <button
                        onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                        className="w-full flex items-center justify-between p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-all text-left group"
                    >
                        {selectedModel ? (
                            <div className="flex items-center gap-3 overflow-hidden">
                                <span className="text-xl shrink-0">
                                    {selectedModel.icon.startsWith('data:') ? (
                                        <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-600">
                                            <img src={selectedModel.icon} alt="" className="w-full h-full object-cover" />
                                        </div>
                                    ) : (
                                        <span className="text-xl">{selectedModel.icon}</span>
                                    )}
                                </span>
                                <div className="flex flex-col truncate">
                                    <span className="text-[10px] font-bold text-zinc-200">{selectedModel.name}</span>
                                    <span className="text-[8px] text-zinc-500 truncate">{selectedModel.description}</span>
                                </div>
                            </div>
                        ) : (
                            <span className="text-[10px] text-zinc-500 font-medium">Select a Virtual Model...</span>
                        )}
                        <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isModelDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>

                    {isModelDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {models.map(model => (
                                <button
                                    key={model.id}
                                    onClick={() => { setSelectedModel(model); setIsModelDropdownOpen(false); }}
                                    className={`w-full text-left p-2 rounded-lg border transition-all flex items-center gap-3 ${selectedModel?.id === model.id
                                            ? 'bg-zinc-800 border-cockpit-accent ring-1 ring-cockpit-accent/30'
                                            : 'bg-transparent border-transparent hover:bg-zinc-900 hover:border-zinc-800'
                                        }`}
                                >
                                    <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                        {model.icon.startsWith('data:') ? (
                                            <img src={model.icon} className="w-full h-full rounded-full object-cover border border-zinc-700" alt="" />
                                        ) : (
                                            <span className="text-xl">{model.icon}</span>
                                        )}
                                    </div>
                                    <div className="overflow-hidden">
                                        <div className="text-[10px] font-bold text-zinc-300 truncate">{model.name}</div>
                                        <div className="text-[8px] text-zinc-500 truncate">{model.description}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="mt-2 text-[9px] text-zinc-600 italic">
                        * Selected model will be generated with hyper-realistic DNA features.
                    </div>
                </div>
            )}

            {/* UPLOAD BOX */}
            <div
                className={`relative h-44 border rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 overflow-hidden group ${productImage
                        ? 'border-zinc-700 bg-zinc-900'
                        : 'border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-900/20 hover:bg-zinc-900/50'
                    }`}
                onClick={() => fileInputRef.current?.click()}
            >
                {productImage ? (
                    <>
                        <img src={productImage} alt="Uploaded Reference" className="relative z-10 w-full h-full object-contain p-4" />
                        <button
                            onClick={requestRemoveProduct}
                            className="absolute top-2 right-2 z-30 p-1.5 bg-zinc-900/80 hover:bg-red-500/80 text-white rounded-full transition-colors border border-white/10"
                            title="Remove Reference Image"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </>
                ) : (
                    <div className="text-center p-4">
                        <div className="w-10 h-10 rounded-lg bg-zinc-800/50 border border-zinc-700 flex items-center justify-center mx-auto mb-3 text-zinc-500 group-hover:text-zinc-300 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        </div>
                        <span className="text-xs text-zinc-400 font-medium block mb-2">
                            {config.subjectType === 'model' ? 'Upload Pose Reference' : 'Upload Product Image'}
                        </span>
                        
                        {/* New Vault Button inside dropzone */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onOpenPicker(); }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md text-[9px] font-bold uppercase tracking-wide text-zinc-400 hover:text-white transition-all shadow-sm"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"></path></svg>
                            Select from Vault
                        </button>
                    </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onProductUpload} />
            </div>

            {/* Sketch/Structure/Mannequin Toggle */}
            {productImage && (
                <div className="mt-3 bg-zinc-900/50 p-2 rounded-lg border border-zinc-800 flex items-center justify-between">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                        Reference Mode
                        <div className="group relative">
                            <svg className="w-3 h-3 text-zinc-600 cursor-help" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl text-[9px] text-zinc-300 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                                <strong className="text-white block mb-1">Content:</strong> Keeps pixels & details.<br />
                                <strong className="text-white block mt-1 mb-1">Structure:</strong> Keeps shape/outline only.<br/>
                                <strong className="text-white block mt-1">Mannequin:</strong> Convert dummy to realistic human.
                            </div>
                        </div>
                    </span>
                    <div className="flex gap-1 bg-zinc-950 p-0.5 rounded border border-zinc-800">
                        <button
                            onClick={() => setReferenceMode('content')}
                            className={`px-2 py-1 text-[9px] font-bold rounded ${referenceMode === 'content' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Content
                        </button>
                        <button
                            onClick={() => setReferenceMode('structure')}
                            className={`px-2 py-1 text-[9px] font-bold rounded ${referenceMode === 'structure' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-white'}`}
                            title="Use as Structure/Sketch"
                        >
                            Structure
                        </button>
                        {config.subjectType === 'model' && (
                             <button
                                onClick={() => setReferenceMode('mannequin')}
                                className={`px-2 py-1 text-[9px] font-bold rounded ${referenceMode === 'mannequin' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-white'}`}
                                title="Mannequin -> Human Transfer"
                            >
                                Mannequin
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
