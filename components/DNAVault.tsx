
import React, { useState, useEffect, useRef, memo } from 'react';
import { BrandDNA } from '../types';
import { Button } from './Button';
import { useToast } from './ToastSystem';

interface DNAVaultProps {
  currentBrand: BrandDNA;
  availableBrands?: BrandDNA[];
  onUpdateBrand: (brand: BrandDNA) => void;
  onSelectBrand?: (id: string) => void;
  onAddBrand?: (brand: BrandDNA) => void;
  onDeleteBrand?: (id: string) => void;
}

// --- HELPER: Get Effective Brand Avatar (Icon Priority) ---
const getBrandAvatar = (brand: BrandDNA): string | undefined => {
    // Priority: Icon -> Primary -> Wordmark -> Alt
    return brand.logoIcon || brand.logo || brand.logoWordmark || brand.logoAlt;
};

const isExampleBrand = (id: string) => id === 'default-cockpit' || id === 'guest';

// --- MEMOIZED UI COMPONENTS ---

const InputGroup = memo(({ 
    label, name, value, type = "text", placeholder, rows, onChange 
}: { 
    label: string; name: string; value: string; type?: "text" | "textarea"; placeholder?: string; rows?: number; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}) => (
    <div className="space-y-3 group">
      <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between group-focus-within:text-indigo-400 transition-colors pl-1">
          {label}
      </label>
      <div className="relative">
          {type === 'textarea' ? (
            <textarea
              name={name}
              value={value}
              onChange={onChange}
              rows={rows || 3}
              placeholder={placeholder}
              className="w-full bg-[#0c0c0e] border border-zinc-800/80 rounded-3xl p-5 text-xs text-zinc-300 focus:border-indigo-500 focus:bg-zinc-900/50 outline-none transition-all resize-none placeholder:text-zinc-700 font-medium leading-relaxed shadow-inner"
            />
          ) : (
            <input 
              type={type}
              name={name}
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              className="w-full bg-[#0c0c0e] border border-zinc-800/80 rounded-full h-14 px-6 text-xs text-zinc-300 focus:border-indigo-500 focus:bg-zinc-900/50 outline-none transition-all placeholder:text-zinc-700 font-medium shadow-inner"
            />
          )}
      </div>
    </div>
));

const ColorInput = memo(({ 
    label, value, onChange, onDelete, onLabelChange 
}: { 
    label?: string; value: string; onChange: (val: string) => void; onDelete?: () => void; onLabelChange?: (val: string) => void; 
}) => {
    const pickerRef = useRef<HTMLInputElement>(null);

    return (
      <div className="group relative flex flex-col gap-3">
          <div 
            className="w-full aspect-[4/3] rounded-[24px] border border-zinc-800/80 relative overflow-hidden transition-all group-hover:border-zinc-600 cursor-pointer shadow-sm hover:shadow-lg hover:shadow-indigo-500/10"
            onClick={() => pickerRef.current?.click()}
          >
              <div className="absolute inset-0 transition-colors duration-300" style={{ backgroundColor: value }} />
              
              <input 
                ref={pickerRef}
                type="color" 
                value={value} 
                onChange={(e) => onChange(e.target.value)} 
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
              />
              
              {onDelete && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="absolute top-2 right-2 p-2 bg-black/20 text-white rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all z-20 backdrop-blur-sm"
                  >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
              )}
          </div>
          <div className="px-1 space-y-1">
              {onLabelChange ? (
                  <input 
                    type="text" 
                    value={label} 
                    onChange={(e) => onLabelChange(e.target.value)} 
                    className="w-full bg-transparent text-[10px] font-bold text-zinc-500 uppercase tracking-widest outline-none hover:text-zinc-300 focus:text-indigo-400 transition-colors placeholder:text-zinc-700"
                    placeholder="LABEL"
                  />
              ) : (
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest truncate">{label}</div>
              )}
              
              <div className="flex items-center gap-1">
                  <span className="text-zinc-600 text-[10px] font-mono select-none">#</span>
                  <input 
                      type="text" 
                      value={value.replace('#', '')} 
                      onChange={(e) => onChange(`#${e.target.value}`)} 
                      className="bg-transparent text-[10px] font-mono text-zinc-400 outline-none w-full uppercase focus:text-white transition-colors" 
                      spellCheck={false}
                  />
              </div>
          </div>
      </div>
    );
});

const LogoSlot = memo(({ 
    label, value, onChange, onClear, icon 
}: { 
    label: string; value: string | undefined; onChange: (val: string) => void; onClear: () => void; icon: string;
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    
    return (
        <div 
            onClick={() => inputRef.current?.click()}
            className={`relative aspect-square rounded-[24px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all group overflow-hidden ${
                value ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-800 hover:border-zinc-600 bg-zinc-900/10 hover:bg-zinc-900/20'
            }`}
        >
            {value ? (
                <>
                    <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-10"></div>
                    <img src={value} alt={label} className="w-2/3 h-2/3 object-contain p-2 relative z-10 drop-shadow-2xl" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 backdrop-blur-sm">
                        <span className="text-[9px] font-bold text-white uppercase tracking-widest border border-white/20 px-3 py-1.5 rounded-full bg-black/50">Replace</span>
                    </div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onClear(); }}
                        className="absolute top-2 right-2 p-1.5 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-full opacity-0 group-hover:opacity-100 transition-all z-30"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </>
            ) : (
                <div className="text-center p-2 flex flex-col items-center gap-2">
                    <span className="text-2xl opacity-20 grayscale">{icon}</span>
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{label}</span>
                </div>
            )}
            
            {/* Status Indicator */}
            <div className={`absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full ${value ? 'bg-emerald-500' : 'bg-zinc-700'}`}></div>

            <input 
                type="file" 
                ref={inputRef} 
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => onChange(ev.target?.result as string);
                        reader.readAsDataURL(file);
                    }
                }} 
                className="hidden" 
                accept="image/*" 
            />
        </div>
    );
});

// --- MAIN COMPONENT ---

export const DNAVault: React.FC<DNAVaultProps> = ({ 
  currentBrand, 
  availableBrands = [],
  onUpdateBrand, 
  onSelectBrand,
  onAddBrand,
  onDeleteBrand
}) => {
  const [formData, setFormData] = useState<BrandDNA>(currentBrand);
  const [searchTerm, setSearchTerm] = useState('');
  
  const moodboardInputRef = useRef<HTMLInputElement>(null);
  const textureInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  useEffect(() => {
    setFormData({
        ...currentBrand,
        extraColors: currentBrand.extraColors || [],
        additionalInfo: currentBrand.additionalInfo || '',
        fontAccent: currentBrand.fontAccent || '',
        moodboardImages: currentBrand.moodboardImages || [],
        textureImages: currentBrand.textureImages || [],
        logoIcon: currentBrand.logoIcon || '',
        logoWordmark: currentBrand.logoWordmark || '',
        logoAlt: currentBrand.logoAlt || ''
    });
  }, [currentBrand]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMultiUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'moodboard' | 'textures') => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const promises: Promise<string>[] = [];
      Array.from(files).forEach((file: File) => {
          if (!file.type.startsWith('image/')) return;
          const promise = new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onload = (ev) => resolve(ev.target?.result as string);
              reader.readAsDataURL(file);
          });
          promises.push(promise);
      });

      Promise.all(promises).then(results => {
          setFormData(prev => ({
              ...prev,
              [target === 'moodboard' ? 'moodboardImages' : 'textureImages']: [
                  ...(prev[target === 'moodboard' ? 'moodboardImages' : 'textureImages'] || []),
                  ...results
              ]
          }));
      });
  };

  const removeImage = (index: number, target: 'moodboard' | 'textures') => {
      setFormData(prev => {
          const list = [...(prev[target === 'moodboard' ? 'moodboardImages' : 'textureImages'] || [])];
          list.splice(index, 1);
          return {
              ...prev,
              [target === 'moodboard' ? 'moodboardImages' : 'textureImages']: list
          };
      });
  };

  // --- Color Palette Logic ---
  const updateExtraColorValue = (index: number, val: string) => {
      const newExtras = [...(formData.extraColors || [])];
      if (newExtras[index]) {
          newExtras[index] = { ...newExtras[index], value: val };
          setFormData(prev => ({ ...prev, extraColors: newExtras }));
      }
  };

  const updateExtraColorName = (index: number, name: string) => {
      const newExtras = [...(formData.extraColors || [])];
      if (newExtras[index]) {
          newExtras[index] = { ...newExtras[index], name: name };
          setFormData(prev => ({ ...prev, extraColors: newExtras }));
      }
  };

  const addExtraColor = () => {
      if ((formData.extraColors?.length || 0) >= 3) return;
      setFormData(prev => ({ ...prev, extraColors: [...(prev.extraColors || []), { name: 'CUSTOM', value: '#ffffff' }] }));
  };

  const removeExtraColor = (index: number) => {
      const newExtras = [...(formData.extraColors || [])];
      newExtras.splice(index, 1);
      setFormData(prev => ({ ...prev, extraColors: newExtras }));
  };

  const handleSave = () => {
    onUpdateBrand(formData);
    addToast('Enclave Updated', 'success');
  };

  const handleCreateNew = () => {
    const newBrand: BrandDNA = {
      id: `brand-${Date.now()}`,
      name: 'New Operation',
      primaryColor: '#ffffff',
      secondaryColor: '#000000',
      accentColor: '#3b82f6',
      extraColors: [],
      fontHeader: 'Inter',
      fontBody: 'Inter',
      fontAccent: '',
      voice: 'Professional',
      audience: 'General',
      additionalInfo: '',
      visualMotifs: '',
      brandAvoidance: '',
      moodboardImages: [],
      textureImages: []
    };
    if (onAddBrand) onAddBrand(newBrand);
  };

  const filteredBrands = availableBrands.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const effectiveAvatar = getBrandAvatar(formData);

  return (
    <div className="flex h-full bg-[#050507] text-zinc-200 font-sans selection:bg-indigo-500/30">
      
      {/* SIDEBAR: BRAND ROSTER */}
      <div className="w-80 border-r border-white/5 bg-[#08080a] flex flex-col shrink-0 z-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none"></div>
        
        <div className="p-6 pb-4 border-b border-white/5 z-10 bg-[#08080a]">
          <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Enclave Roster</span>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => importInputRef.current?.click()} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-colors"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg></button>
                 <button onClick={handleCreateNew} className="p-2 hover:bg-zinc-800 rounded-lg text-indigo-400 hover:text-indigo-300 transition-colors"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
              </div>
          </div>
          
          <div className="relative group">
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Identity..." 
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-[10px] text-white focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
              />
              <svg className="w-3.5 h-3.5 absolute left-3.5 top-3.5 text-zinc-600 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar z-10">
          {filteredBrands.map(brand => {
            const avatar = getBrandAvatar(brand);
            const isExample = isExampleBrand(brand.id);

            return (
                <div
                key={brand.id}
                onClick={() => onSelectBrand?.(brand.id)}
                className={`w-full relative px-4 py-4 rounded-[20px] transition-all cursor-pointer group border ${
                    brand.id === currentBrand.id 
                    ? 'bg-zinc-900 border-zinc-700 shadow-lg' 
                    : 'border-transparent hover:bg-zinc-900/30 hover:border-zinc-800 text-zinc-500 hover:text-zinc-300'
                }`}
                >
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-black border overflow-hidden shrink-0 ${brand.id === currentBrand.id ? 'border-white/20 text-white' : 'border-zinc-700 text-zinc-600'}`}>
                        {avatar ? <img src={avatar} className="w-full h-full object-contain p-2 opacity-90" alt="" /> : brand.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                             <div className="truncate font-bold text-xs font-sans tracking-wide">{brand.name}</div>
                             {isExample && <span className="text-[7px] font-bold bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded border border-zinc-700 uppercase tracking-tight">Example</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${brand.id === currentBrand.id ? 'bg-emerald-500' : 'bg-zinc-600'}`}></span>
                            <span className="text-[9px] uppercase tracking-wider opacity-60">ID-{brand.id.slice(-4)}</span>
                        </div>
                    </div>
                </div>
                
                {brand.id !== 'default-cockpit' && onDeleteBrand && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDeleteBrand(brand.id); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-red-900/20 rounded-full text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                )}
                </div>
            );
          })}
        </div>
        
        <input type="file" ref={importInputRef} className="hidden" accept=".json" />
      </div>

      {/* MAIN CONTENT: THE VAULT INTERFACE */}
      <div className="flex-1 overflow-y-auto bg-[#050507] custom-scrollbar relative flex flex-col">
        
        {/* Background Ambience */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-[#050507] to-[#050507] pointer-events-none"></div>

        {/* HEADER BAR */}
        <div className="sticky top-0 z-30 bg-[#050507]/90 backdrop-blur-xl border-b border-white/5 px-12 py-8 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-8">
                <div className="relative w-20 h-20 rounded-[24px] bg-zinc-900 border border-white/10 flex items-center justify-center shadow-2xl overflow-hidden group">
                    {effectiveAvatar ? (
                        <img src={effectiveAvatar} alt="Logo" className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                        <span className="text-3xl font-black text-zinc-700">{formData.name.charAt(0)}</span>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-[200%] w-full -top-full group-hover:top-full transition-all duration-1000 ease-in-out pointer-events-none"></div>
                </div>
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-4xl font-black text-white tracking-tighter uppercase">{formData.name}</h1>
                        {isExampleBrand(formData.id) && <span className="text-[10px] font-bold bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full border border-zinc-700 uppercase tracking-widest">Example DNA</span>}
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono bg-zinc-900/50 px-3 py-1 rounded-full border border-zinc-800">
                            <span className="text-emerald-500 animate-pulse">●</span>
                            <span>DNA_SEQUENCE_ACTIVE</span>
                        </div>
                        <div className="text-[10px] text-zinc-600 font-mono">UPDATED: {new Date().toLocaleDateString()}</div>
                    </div>
                </div>
            </div>
            
            <div className="flex gap-4">
               <Button variant="ghost" onClick={() => setFormData(currentBrand)} className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 hover:text-white border-zinc-800 rounded-full px-8 py-4">Revert</Button>
               <Button onClick={handleSave} className="px-10 py-4 shadow-[0_0_30px_rgba(99,102,241,0.3)] bg-indigo-600 border border-indigo-400/20 text-[10px] uppercase font-black tracking-widest hover:bg-indigo-500 rounded-full">
                   Update Enclave
               </Button>
            </div>
        </div>

        <div className="p-12 pb-32 max-w-[1800px] mx-auto w-full relative z-10 grid grid-cols-12 gap-10">
            
            {/* LEFT COLUMN: STRATEGIC CORE (4) */}
            <div className="col-span-4 space-y-10">
                
                {/* Panel 1: Identity Matrix */}
                <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-1 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500/50 to-transparent opacity-50"></div>
                    <div className="p-10 space-y-8">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                                <span className="text-indigo-500 text-lg">❖</span> Identity Matrix
                            </h2>
                            <div className="px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-[9px] font-mono text-zinc-600 uppercase">Core Data</div>
                        </div>

                        <div className="space-y-6">
                            <InputGroup label="Brand Name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Acme Corp" />
                            <InputGroup label="Target Audience" name="audience" value={formData.audience} onChange={handleChange} placeholder="e.g. Gen Z" />
                        </div>
                        
                        <InputGroup 
                            label="Voice & Tone" 
                            name="voice" 
                            value={formData.voice} 
                            onChange={handleChange}
                            type="textarea"
                            placeholder="Describe how the brand communicates..." 
                            rows={4}
                        />

                        <InputGroup 
                            label="Additional Context" 
                            name="additionalInfo" 
                            value={formData.additionalInfo || ''} 
                            onChange={handleChange}
                            type="textarea"
                            placeholder="Any extra strategic notes..." 
                            rows={2}
                        />
                    </div>
                </div>

                {/* Panel 2: Typography System */}
                <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-10">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-8 flex items-center gap-2">
                        <span className="text-zinc-600 text-lg">Aa</span> Typography System
                    </h2>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                             <InputGroup label="Header Font" name="fontHeader" value={formData.fontHeader} onChange={handleChange} placeholder="e.g. Inter" />
                             <InputGroup label="Body Font" name="fontBody" value={formData.fontBody} onChange={handleChange} placeholder="e.g. Roboto" />
                        </div>
                        <InputGroup label="Accent / Display Font" name="fontAccent" value={formData.fontAccent || ''} onChange={handleChange} placeholder="e.g. Playfair Display (Optional)" />
                    </div>
                </div>

                {/* Panel 3: Visual Guidelines */}
                <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-10">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-8 flex items-center gap-2">
                        <span className="text-zinc-600 text-lg">👁️</span> Visual Guidelines
                    </h2>
                    <div className="space-y-8">
                        <InputGroup 
                            label="Visual Motifs (Positive)" 
                            name="visualMotifs" 
                            value={formData.visualMotifs || ''} 
                            onChange={handleChange}
                            placeholder="e.g. Glass textures, neon lines..." 
                            rows={3}
                        />
                        <InputGroup 
                            label="Avoidance (Negative)" 
                            name="brandAvoidance" 
                            value={formData.brandAvoidance || ''} 
                            onChange={handleChange}
                            placeholder="e.g. No cartoons, no dark backgrounds..." 
                            rows={3}
                        />
                    </div>
                </div>

            </div>

            {/* RIGHT COLUMN: VISUAL CORTEX (8) */}
            <div className="col-span-8 space-y-10">
                
                {/* Section 1: Visual Anchor (Logos) & Color Palette - Grid Row */}
                <div className="grid grid-cols-2 gap-10">
                    {/* Visual Anchor Grid */}
                    <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-10 relative overflow-hidden flex flex-col">
                        <div className="flex justify-between items-start mb-8 relative z-10">
                            <div>
                                <h2 className="text-xl font-bold text-white mb-1">Visual Anchors</h2>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">Logo System</p>
                            </div>
                            <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[9px] font-mono text-zinc-400 uppercase">
                                { [formData.logo, formData.logoIcon, formData.logoWordmark, formData.logoAlt].filter(Boolean).length } / 4 SLOTS
                            </div>
                        </div>

                        {/* 4-Slot Grid */}
                        <div className="grid grid-cols-2 gap-4 flex-1">
                            <LogoSlot 
                                label="Icon / Mark" 
                                value={formData.logoIcon} 
                                onChange={(v) => setFormData(p => ({...p, logoIcon: v}))} 
                                onClear={() => setFormData(p => ({...p, logoIcon: ''}))}
                                icon="✦"
                            />
                            <LogoSlot 
                                label="Wordmark" 
                                value={formData.logoWordmark} 
                                onChange={(v) => setFormData(p => ({...p, logoWordmark: v}))} 
                                onClear={() => setFormData(p => ({...p, logoWordmark: ''}))}
                                icon="✒️"
                            />
                            <LogoSlot 
                                label="Full Lockup (Primary)" 
                                value={formData.logo} // Used as Primary
                                onChange={(v) => setFormData(p => ({...p, logo: v}))} 
                                onClear={() => setFormData(p => ({...p, logo: ''}))}
                                icon="🛡️"
                            />
                            <LogoSlot 
                                label="Alt / Monochrome" 
                                value={formData.logoAlt} 
                                onChange={(v) => setFormData(p => ({...p, logoAlt: v}))} 
                                onClear={() => setFormData(p => ({...p, logoAlt: ''}))}
                                icon="⚫"
                            />
                        </div>
                    </div>

                    {/* Color Palette */}
                    <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-10">
                         <div className="flex items-center gap-2 mb-8">
                            <span className="text-zinc-600 text-lg">🎨</span>
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Color Palette</h2>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-6">
                            <ColorInput label="Primary" value={formData.primaryColor} onChange={(v) => setFormData(p => ({...p, primaryColor: v}))} />
                            <ColorInput label="Secondary" value={formData.secondaryColor} onChange={(v) => setFormData(p => ({...p, secondaryColor: v}))} />
                            <ColorInput label="Accent" value={formData.accentColor} onChange={(v) => setFormData(p => ({...p, accentColor: v}))} />
                            
                            {/* Dynamic Extras */}
                            {formData.extraColors && formData.extraColors.map((colorObj, idx) => (
                                <ColorInput 
                                    key={idx} 
                                    label={colorObj.name}
                                    value={colorObj.value} 
                                    onChange={(v) => updateExtraColorValue(idx, v)}
                                    onLabelChange={(v) => updateExtraColorName(idx, v)}
                                    onDelete={() => removeExtraColor(idx)} 
                                />
                            ))}

                            {/* Add Button */}
                            {(!formData.extraColors || formData.extraColors.length < 3) && (
                                <button 
                                    onClick={addExtraColor}
                                    className="w-full aspect-[4/3] rounded-[24px] border border-dashed border-zinc-800 flex items-center justify-center hover:bg-zinc-900 hover:border-zinc-700 transition-all group"
                                >
                                    <div className="text-zinc-600 group-hover:text-white transition-colors text-2xl font-light">+</div>
                                </button>
                            )}
                         </div>
                    </div>
                </div>

                {/* Section 2: Moodboard Grid */}
                <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-12">
                    <div className="flex justify-between items-end mb-10 border-b border-zinc-800 pb-6">
                        <div>
                            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2 mb-2">
                                <span className="text-lg text-zinc-600">🧠</span> Visual Cortex
                            </h2>
                            <p className="text-[10px] text-zinc-600">Reference imagery for style transfer agents.</p>
                        </div>
                        <button 
                            onClick={() => moodboardInputRef.current?.click()} 
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600/10 border border-indigo-500/30 hover:bg-indigo-600/20 text-indigo-400 rounded-full transition-all group"
                        >
                            <span className="text-[10px] font-bold uppercase tracking-widest">Inject Media</span>
                            <svg className="w-3 h-3 group-hover:translate-y-[-2px] transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        </button>
                        <input type="file" ref={moodboardInputRef} onChange={(e) => handleMultiUpload(e, 'moodboard')} className="hidden" accept="image/*" multiple />
                    </div>

                    <div className="grid grid-cols-5 gap-6">
                        {formData.moodboardImages && formData.moodboardImages.length > 0 ? (
                            formData.moodboardImages.map((img, idx) => (
                                <div key={idx} className="group relative aspect-square bg-zinc-900 rounded-[24px] overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-all shadow-md">
                                    <img src={img} alt={`Mood ${idx}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                                        <button 
                                            onClick={() => removeImage(idx, 'moodboard')}
                                            className="p-3 bg-red-500/20 text-red-400 border border-red-500/50 rounded-full hover:bg-red-500 hover:text-white transition-all"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                        </button>
                                    </div>
                                    <div className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 rounded-lg text-[8px] font-mono text-zinc-400 border border-white/10">REF_0{idx+1}</div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-5 h-40 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-[32px] bg-zinc-900/10">
                                <span className="text-zinc-700 font-bold uppercase text-[10px] tracking-widest">Empty Buffer</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Section 3: Material & Pattern Shelf */}
                <div className="bg-[#09090b] border border-white/5 rounded-[40px] p-12">
                    <div className="flex justify-between items-center mb-10 border-b border-zinc-800 pb-6">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                            <span className="text-lg text-zinc-600">🧱</span> Material Library
                        </h2>
                        <button 
                            onClick={() => textureInputRef.current?.click()} 
                            className="text-[10px] font-bold text-zinc-400 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2 px-4 py-2 rounded-full hover:bg-zinc-800"
                        >
                            <span>+ Add Texture</span>
                        </button>
                        <input type="file" ref={textureInputRef} onChange={(e) => handleMultiUpload(e, 'textures')} className="hidden" accept="image/*" multiple />
                    </div>

                    <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
                        {formData.textureImages && formData.textureImages.length > 0 ? (
                            formData.textureImages.map((img, idx) => (
                                <div key={idx} className="group relative w-32 h-32 shrink-0 bg-zinc-900 rounded-[24px] border border-zinc-800 hover:border-zinc-500 transition-all shadow-lg overflow-hidden">
                                    <img src={img} alt={`Tex ${idx}`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <button 
                                            onClick={() => removeImage(idx, 'textures')}
                                            className="p-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-full hover:bg-red-500 hover:text-white transition-all"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="w-full h-32 flex items-center justify-center text-zinc-700 text-[10px] uppercase font-bold tracking-widest border border-dashed border-zinc-800 rounded-[32px]">
                                No Materials
                            </div>
                        )}
                    </div>
                </div>

            </div>

        </div>
      </div>
    </div>
  );
};
