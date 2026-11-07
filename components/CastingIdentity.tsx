
import React, { useRef } from 'react';
import { VirtualModel } from '../types';
import { Button } from './Button';

const InputLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
    {children}
  </label>
);

interface CastingIdentityProps {
  formData: VirtualModel;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSave: () => void;
  onFormDataUpdate: (updater: (prev: VirtualModel) => VirtualModel) => void;
  isGeneratingFace: boolean;
  onGenerateFace: () => Promise<void>;
}

export const CastingIdentity: React.FC<CastingIdentityProps> = ({ 
    formData, onChange, onSave, onFormDataUpdate, isGeneratingFace, onGenerateFace 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onFormDataUpdate(prev => ({ ...prev, icon: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{formData.name || 'New Model'}</h1>
          <p className="text-zinc-500 text-sm">Define physical traits for hyper-realistic AI generation.</p>
        </div>
        <Button onClick={onSave} className="px-6 shadow-lg shadow-purple-900/20">Save to Roster</Button>
      </div>
      
      <div className="grid grid-cols-12 gap-10">
        {/* LEFT COLUMN: VISUAL IDENTITY */}
        <div className="col-span-4 space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Identity Reference</label>
            <div className="space-y-3">
              <div onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 hover:bg-zinc-900 hover:border-zinc-500 cursor-pointer transition-all flex flex-col items-center justify-center group overflow-hidden relative shadow-inner">
                {formData.icon && formData.icon.startsWith('data:') ? (
                  <>
                    <img src={formData.icon} className="w-full h-full object-cover" alt="Preview" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <span className="text-xs font-bold text-white uppercase border border-white/20 px-3 py-1.5 rounded-lg">Change Photo</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-zinc-500 group-hover:text-zinc-300">
                    <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 border border-zinc-700">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wide">Upload Photo</span>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>

              <button 
                onClick={onGenerateFace}
                disabled={isGeneratingFace}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-[11px] font-bold uppercase tracking-[0.1em] transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingFace ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Sculpting Identity...
                  </>
                ) : (
                  <>
                    <span className="text-sm group-hover:rotate-12 transition-transform">✨</span>
                    Generate Face Reference
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Realism Boosters</label>
            <div className="space-y-2">
              {['Visible Pores', 'Natural Asymmetry', 'Film Grain', 'Peach Fuzz', 'Micro-Imperfections'].map(trait => (
                <label key={trait} className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={formData.distinguishingFeatures?.includes(trait)} onChange={(e) => {
                    const current = formData.distinguishingFeatures ? formData.distinguishingFeatures.split(', ').filter(Boolean) : [];
                    const updated = e.target.checked ? [...current, trait] : current.filter(t => t !== trait);
                    onFormDataUpdate(prev => ({...prev, distinguishingFeatures: updated.join(', ')}));
                  }} className="rounded border-zinc-700 bg-zinc-800 text-cockpit-accent focus:ring-offset-0 focus:ring-0 w-3.5 h-3.5" />
                  <span className="text-xs text-zinc-400 group-hover:text-zinc-200">{trait}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TRAITS FORM */}
        <div className="col-span-8 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Model Name</label>
              <input type="text" name="name" value={formData.name} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-cockpit-accent outline-none" placeholder="e.g. Alex" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Vibe / Persona</label>
              <input type="text" name="description" value={formData.description} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-cockpit-accent outline-none" placeholder="e.g. Urban Streetwear, Tech CEO" />
            </div>
          </div>

          <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-xl p-6 space-y-8">
            <div>
              <h3 className="text-xs font-bold text-white mb-6 flex items-center gap-2"><span className="w-1 h-4 bg-cockpit-accent rounded-full"></span>Biological Profile</h3>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <InputLabel>Age: <span className="text-white">{formData.age}</span></InputLabel>
                  <input type="range" min="18" max="80" name="age" value={formData.age || 25} onChange={onChange} className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-cockpit-accent" />
                </div>
                <div>
                  <InputLabel>Gender Identity</InputLabel>
                  <select name="gender" value={formData.gender} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none">
                    <option>Female</option><option>Male</option><option>Non-Binary</option>
                  </select>
                </div>
                <div>
                  <InputLabel>Height</InputLabel>
                  <input type="text" name="height" value={formData.height} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none" placeholder="e.g. 5'9" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <InputLabel>Ethnicity / Heritage</InputLabel>
                <input type="text" name="ethnicity" value={formData.ethnicity} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm text-white outline-none" placeholder="e.g. Scandinavian, East Asian..." />
              </div>
              <div>
                <InputLabel>Body Type</InputLabel>
                <div className="grid grid-cols-3 gap-1">
                  {['Slim', 'Athletic', 'Curvy', 'Muscular', 'Plus-Size', 'Petite'].map(type => (
                    <button key={type} onClick={() => onFormDataUpdate(p => ({...p, bodyType: type as any}))} className={`px-2 py-1.5 rounded text-[10px] border transition-all ${formData.bodyType === type ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-600'}`}>{type}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <InputLabel>Eye Color</InputLabel>
                <input type="text" name="eyeColor" value={formData.eyeColor} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none" placeholder="e.g. Ice Blue" />
              </div>
              <div>
                <InputLabel>Hair Style & Color</InputLabel>
                <input type="text" name="hairStyle" value={formData.hairStyle} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none" placeholder="e.g. Sharp Bob Cut" />
              </div>
              <div>
                <InputLabel>Skin Texture/Tone</InputLabel>
                <input type="text" name="skinTone" value={formData.skinTone} onChange={onChange} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-xs text-white outline-none" placeholder="e.g. Pale with cool undertones" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Additional Distinguishing Features</label>
            <textarea name="distinguishingFeatures" value={formData.distinguishingFeatures} onChange={onChange} className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-gray-300 focus:border-cockpit-accent outline-none resize-none leading-relaxed" placeholder="e.g. Light dusting of freckles across nose, high cheekbones..." />
          </div>
        </div>
      </div>
    </div>
  );
};
