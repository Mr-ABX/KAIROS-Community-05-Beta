
import React, { useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { StorageService } from '../services/storageService';
import { AppSettings, UserQuota } from '../types';
import { useConfirm } from './ConfirmDialog';
import { useToast } from './ToastSystem';
import { validateConnection } from '../services/geminiService';
import { validateOpenRouterConnection } from '../services/openRouterService';
import { GOOGLE_TEXT_MODELS, GOOGLE_IMAGE_MODELS, OPENROUTER_IMAGE_MODELS, OPENROUTER_TEXT_MODELS } from '../constants';

interface AccountSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (s: AppSettings) => void;
  onOpenGuide: () => void;
  onOpenMarketing: () => void;
  onOpenSystemLog?: () => void;
  quota: UserQuota;
  onRefuel: () => void;
  userProfile: { name: string; avatar: string | null };
  onUpdateProfile: (profile: { name: string; avatar: string | null }) => void;
}

export const AccountSettingsPanel: React.FC<AccountSettingsPanelProps> = ({ 
    isOpen, onClose, settings, onSettingsChange, onOpenGuide, onOpenMarketing, onOpenSystemLog, quota, onRefuel,
    userProfile, onUpdateProfile
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [latency, setLatency] = useState(142);
  const [tokenLimit, setTokenLimit] = useState(88);
  const { confirm } = useConfirm();
  const { addToast } = useToast();

  // --- PROVIDER TAB STATE ---
  const [providerTab, setProviderTab] = useState<'google' | 'openrouter'>('google');

  // --- GOOGLE API KEY STATE ---
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [textModel, setTextModel] = useState('gemini-2.5-flash');
  const [googleImageModel, setGoogleImageModel] = useState('gemini-2.5-flash-image');
  const [customGoogleText, setCustomGoogleText] = useState('');
  const [customGoogleImage, setCustomGoogleImage] = useState('');

  // --- OPENROUTER API KEY STATE ---
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [showOpenRouterKey, setShowOpenRouterKey] = useState(false);
  const [openRouterStatus, setOpenRouterStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [openRouterTextModel, setOpenRouterTextModel] = useState('anthropic/claude-3.7-sonnet');
  const [openRouterImageModel, setOpenRouterImageModel] = useState('black-forest-labs/flux-1.1-pro');
  const [customOpenRouterText, setCustomOpenRouterText] = useState('');
  const [customOpenRouterImage, setCustomOpenRouterImage] = useState('');

  // --- ACTIVE ROUTING PREFERENCES ---
  const [activeImageProvider, setActiveImageProvider] = useState<'google' | 'openrouter'>('google');
  const [activeTextProvider, setActiveTextProvider] = useState<'google' | 'openrouter'>('google');

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
        setLatency(Math.round(130 + Math.random() * 30));
        setTokenLimit(prev => Math.max(1, prev - (Math.random() > 0.9 ? 0.1 : 0)));
    }, 2000);
    
    // Load persisted settings
    const storedKey = localStorage.getItem('kairos_user_api_key') || '';
    setApiKey(storedKey);
    const storedModel = localStorage.getItem('kairos_text_model') || 'gemini-2.5-flash';
    if (GOOGLE_TEXT_MODELS.some(m => m.id === storedModel)) {
        setTextModel(storedModel);
    } else {
        setTextModel('custom');
        setCustomGoogleText(storedModel);
    }

    const storedGoogleImg = localStorage.getItem('kairos_google_image_model') || 'gemini-2.5-flash-image';
    if (GOOGLE_IMAGE_MODELS.some(m => m.id === storedGoogleImg)) {
        setGoogleImageModel(storedGoogleImg);
    } else {
        setGoogleImageModel('custom');
        setCustomGoogleImage(storedGoogleImg);
    }

    const storedORKey = localStorage.getItem('kairos_openrouter_api_key') || '';
    setOpenRouterKey(storedORKey);
    const storedORTxt = localStorage.getItem('kairos_openrouter_text_model') || 'anthropic/claude-3.7-sonnet';
    if (OPENROUTER_TEXT_MODELS.some(m => m.id === storedORTxt)) {
        setOpenRouterTextModel(storedORTxt);
    } else {
        setOpenRouterTextModel('custom');
        setCustomOpenRouterText(storedORTxt);
    }

    const storedORImg = localStorage.getItem('kairos_openrouter_image_model') || 'black-forest-labs/flux-1.1-pro';
    if (OPENROUTER_IMAGE_MODELS.some(m => m.id === storedORImg)) {
        setOpenRouterImageModel(storedORImg);
    } else {
        setOpenRouterImageModel('custom');
        setCustomOpenRouterImage(storedORImg);
    }

    const storedActiveImgProv = (localStorage.getItem('kairos_active_image_provider') as 'google' | 'openrouter') || 'google';
    setActiveImageProvider(storedActiveImgProv);
    const storedActiveTxtProv = (localStorage.getItem('kairos_active_text_provider') as 'google' | 'openrouter') || 'google';
    setActiveTextProvider(storedActiveTxtProv);

    return () => clearInterval(interval);
  }, [isOpen]);

  const handleSaveGoogleConnection = async () => {
      setConnectionStatus('testing');
      const isValid = await validateConnection(apiKey);
      if (isValid) {
          setConnectionStatus('success');
          localStorage.setItem('kairos_user_api_key', apiKey);
          
          const finalTxtModel = textModel === 'custom' ? (customGoogleText.trim() || 'gemini-2.5-flash') : textModel;
          const finalImgModel = googleImageModel === 'custom' ? (customGoogleImage.trim() || 'gemini-2.5-flash-image') : googleImageModel;

          localStorage.setItem('kairos_text_model', finalTxtModel);
          localStorage.setItem('kairos_google_image_model', finalImgModel);
          localStorage.setItem('kairos_active_text_provider', activeTextProvider);
          localStorage.setItem('kairos_active_image_provider', activeImageProvider);
          addToast('Google Gemini Connection Verified', 'success');
          setTimeout(() => setConnectionStatus('idle'), 2000);
      } else {
          setConnectionStatus('failed');
          addToast('Google Connection Failed: Invalid API Key', 'error');
      }
  };


  const handleClearGoogleKey = () => {
      setApiKey('');
      localStorage.removeItem('kairos_user_api_key');
      addToast('Google API Key Cleared', 'info');
  };

  const handleSaveOpenRouterConnection = async () => {
      setOpenRouterStatus('testing');
      const isValid = await validateOpenRouterConnection(openRouterKey);
      if (isValid) {
          setOpenRouterStatus('success');
          localStorage.setItem('kairos_openrouter_api_key', openRouterKey);
          
          const finalTxtModel = openRouterTextModel === 'custom' ? customOpenRouterText : openRouterTextModel;
          const finalImgModel = openRouterImageModel === 'custom' ? customOpenRouterImage : openRouterImageModel;
          
          localStorage.setItem('kairos_openrouter_text_model', finalTxtModel);
          localStorage.setItem('kairos_openrouter_image_model', finalImgModel);
          localStorage.setItem('kairos_active_text_provider', activeTextProvider);
          localStorage.setItem('kairos_active_image_provider', activeImageProvider);
          
          addToast('OpenRouter Connection Verified', 'success');
          setTimeout(() => setOpenRouterStatus('idle'), 2000);
      } else {
          setOpenRouterStatus('failed');
          addToast('OpenRouter Connection Failed: Invalid Key', 'error');
      }
  };

  const handleClearOpenRouterKey = () => {
      setOpenRouterKey('');
      localStorage.removeItem('kairos_openrouter_api_key');
      addToast('OpenRouter Key Cleared', 'info');
  };

  const handleSetRouting = (type: 'text' | 'image', provider: 'google' | 'openrouter') => {
      if (type === 'text') {
          setActiveTextProvider(provider);
          localStorage.setItem('kairos_active_text_provider', provider);
          addToast(`Text / Strategy Router: ${provider.toUpperCase()}`, 'info');
      } else {
          setActiveImageProvider(provider);
          localStorage.setItem('kairos_active_image_provider', provider);
          addToast(`Studio Image Router: ${provider.toUpperCase()}`, 'info');
      }
  };


  // ... (Existing Event Listeners) ...
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
              onUpdateProfile({ ...userProfile, avatar: ev.target?.result as string });
              addToast("Profile picture updated", 'success');
          };
          reader.readAsDataURL(file);
      }
  };

  if (!isOpen) return null;

  const handlePurgeHistory = async () => {
      const shouldPurge = await confirm({
          title: "Purge System Cache?",
          message: "DANGER: This will delete ALL local history and vaulted media permanently. This action is irreversible.",
          confirmLabel: 'PURGE ALL',
          variant: 'danger'
      });

      if (shouldPurge) {
          const assets = await StorageService.getAllAssets();
          for (const a of assets) {
              await StorageService.deleteAsset(a.id);
          }
          addToast("Local data purged. Refreshing...", 'info');
          setTimeout(() => window.location.reload(), 1000);
      }
  };

  const toggleSetting = (key: keyof AppSettings) => {
      onSettingsChange({ ...settings, [key]: !settings[key] });
  };

  const setNavLayout = (layout: 'top-bar' | 'sidebar') => {
      onSettingsChange({ ...settings, navigationLayout: layout });
  };

  const SettingRow = ({ label, desc, isActive, onClick }: { label: string; desc: string; isActive: boolean; onClick: () => void }) => (
      <div className="flex items-center justify-between py-4 border-b border-zinc-800/50 last:border-0">
          <div className="flex flex-col gap-0.5 max-w-[240px]">
              <span className="text-[11px] font-bold text-zinc-200 uppercase tracking-wide">{label}</span>
              <span className="text-[10px] text-zinc-500 leading-tight">{desc}</span>
          </div>
          <button 
            onClick={onClick}
            className={`w-10 h-5 rounded-full p-1 transition-all duration-300 flex items-center ${isActive ? 'bg-indigo-600' : 'bg-zinc-800'}`}
          >
              <div className={`w-3 h-3 bg-white rounded-full shadow-md transition-transform duration-300 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
      </div>
  );

  const ManualLink = ({ icon, title, desc, onClick }: { icon: string, title: string, desc: string, onClick?: () => void }) => (
      <button 
        onClick={onClick}
        className="w-full text-left flex items-start gap-4 p-3 rounded-xl hover:bg-zinc-900 transition-colors group"
      >
          <div className="text-xl shrink-0 mt-1">{icon}</div>
          <div>
              <div className="text-xs font-bold text-zinc-200 group-hover:text-white transition-colors">{title}</div>
              <div className="text-[10px] text-zinc-600 group-hover:text-zinc-500 transition-colors">{desc}</div>
          </div>
      </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" />
      <div 
        ref={panelRef}
        className="relative w-[400px] h-full bg-[#0c0c0e]/95 backdrop-blur-3xl border-l border-zinc-800 shadow-[20px_0_50_rgba(0,0,0,0.5)] flex flex-col animate-in slide-in-from-right duration-500 ease-out"
      >
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/50">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-900/40"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></div>
                <h2 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Control Center</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-10">
            {/* USER PROFILE */}
            <section>
                <div className="flex items-center gap-4 p-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl mb-4">
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-white/10 flex items-center justify-center text-2xl font-bold shadow-2xl cursor-pointer hover:opacity-90 overflow-hidden relative group shrink-0"
                    >
                        {userProfile.avatar ? (
                            <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <svg className="w-8 h-8 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} className="hidden" accept="image/*" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <input 
                            type="text" 
                            value={userProfile.name}
                            onChange={(e) => onUpdateProfile({...userProfile, name: e.target.value})}
                            className="bg-transparent border-none p-0 text-base font-bold text-white tracking-tight focus:ring-0 w-full hover:bg-zinc-800/50 rounded px-1 transition-colors outline-none mb-1"
                            placeholder="Your Name"
                        />
                        <div className="flex items-center gap-2"><span className="px-2 py-0.5 bg-indigo-500 text-[8px] font-black uppercase rounded tracking-widest">Enterprise</span><span className="text-[10px] text-zinc-500 font-mono">Plan: Pro Elite</span></div>
                    </div>
                </div>
            </section>

            {/* --- SYSTEM CONNECTION (DUAL BYOK ENGINE) --- */}
            <section className="space-y-4">
                <div className="flex items-center justify-between px-1">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Neural Connection (BYOK)</h4>
                    <span className="text-[8px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest">Dual Router</span>
                </div>

                {/* Primary Global Routing Selector */}
                <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 space-y-3">
                    <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Active Generation Engines</div>
                    <div className="grid grid-cols-2 gap-2">
                        {/* Text Router Toggle */}
                        <div className="p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800">
                            <span className="block text-[8px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Strategy / Text</span>
                            <div className="flex rounded-lg bg-zinc-950 p-0.5 border border-zinc-800">
                                <button
                                    onClick={() => handleSetRouting('text', 'google')}
                                    className={`flex-1 py-1 text-[9px] font-bold rounded-md transition-all ${activeTextProvider === 'google' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Google
                                </button>
                                <button
                                    onClick={() => handleSetRouting('text', 'openrouter')}
                                    className={`flex-1 py-1 text-[9px] font-bold rounded-md transition-all ${activeTextProvider === 'openrouter' ? 'bg-purple-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    OpenRouter
                                </button>
                            </div>
                        </div>

                        {/* Image Router Toggle */}
                        <div className="p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800">
                            <span className="block text-[8px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Studio / Images</span>
                            <div className="flex rounded-lg bg-zinc-950 p-0.5 border border-zinc-800">
                                <button
                                    onClick={() => handleSetRouting('image', 'google')}
                                    className={`flex-1 py-1 text-[9px] font-bold rounded-md transition-all ${activeImageProvider === 'google' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    Google
                                </button>
                                <button
                                    onClick={() => handleSetRouting('image', 'openrouter')}
                                    className={`flex-1 py-1 text-[9px] font-bold rounded-md transition-all ${activeImageProvider === 'openrouter' ? 'bg-purple-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    OpenRouter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Provider Tab Pills */}
                <div className="flex gap-2 p-1 bg-zinc-950 border border-zinc-800 rounded-xl">
                    <button
                        onClick={() => setProviderTab('google')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                            providerTab === 'google'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        <span>🔵</span> Google AI Studio
                    </button>
                    <button
                        onClick={() => setProviderTab('openrouter')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                            providerTab === 'openrouter'
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                    >
                        <span>🟣</span> OpenRouter (FLUX/Claude)
                    </button>
                </div>

                {/* TAB 1: GOOGLE AI STUDIO */}
                {providerTab === 'google' && (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4 animate-in fade-in duration-200">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Google Gemini API Key</label>
                                {apiKey && (
                                    <button onClick={handleClearGoogleKey} className="text-[9px] text-red-400 hover:text-red-300 uppercase tracking-wide">Clear Key</button>
                                )}
                            </div>
                            <div className="relative flex items-center">
                                <input 
                                    type={showKey ? "text" : "password"} 
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="Starts with AIza..."
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-4 pr-10 text-xs text-white focus:border-indigo-500 outline-none transition-all font-mono"
                                />
                                <button 
                                    onClick={() => setShowKey(!showKey)}
                                    className="absolute right-3 text-zinc-500 hover:text-white"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        {showKey ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Google Models Configuration</label>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 space-y-1.5">
                                    <span className="block text-[8px] text-zinc-500 uppercase">Text / Logic</span>
                                    <select 
                                        value={textModel} 
                                        onChange={(e) => setTextModel(e.target.value)}
                                        className="w-full bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer"
                                    >
                                        {GOOGLE_TEXT_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label}</option>
                                        ))}
                                        <option value="custom" className="bg-zinc-950 text-amber-400">+ Custom Model Slug...</option>
                                    </select>
                                    {textModel === 'custom' && (
                                        <input
                                            type="text"
                                            value={customGoogleText}
                                            onChange={(e) => setCustomGoogleText(e.target.value)}
                                            placeholder="e.g. gemini-2.5-flash"
                                            className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-1.5 text-[9px] text-amber-300 font-mono outline-none"
                                        />
                                    )}
                                </div>
                                <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 space-y-1.5">
                                    <span className="block text-[8px] text-zinc-500 uppercase">Image Engine</span>
                                    <select 
                                        value={googleImageModel} 
                                        onChange={(e) => setGoogleImageModel(e.target.value)}
                                        className="w-full bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer"
                                    >
                                        {GOOGLE_IMAGE_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label}</option>
                                        ))}
                                        <option value="custom" className="bg-zinc-950 text-amber-400">+ Custom Model Slug...</option>
                                    </select>
                                    {googleImageModel === 'custom' && (
                                        <input
                                            type="text"
                                            value={customGoogleImage}
                                            onChange={(e) => setCustomGoogleImage(e.target.value)}
                                            placeholder="e.g. nanobana-2.1 or gemini-3.1-flash-image"
                                            className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-1.5 text-[9px] text-amber-300 font-mono outline-none"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>


                        <div className="flex items-center gap-2 pt-1">
                            <Button 
                                onClick={handleSaveGoogleConnection} 
                                disabled={!apiKey || connectionStatus === 'testing'}
                                className={`w-full py-3 text-[10px] uppercase font-bold tracking-widest ${
                                    connectionStatus === 'success' ? 'bg-emerald-600 hover:bg-emerald-500' :
                                    connectionStatus === 'failed' ? 'bg-red-600 hover:bg-red-500' : 
                                    'bg-indigo-600 hover:bg-indigo-500'
                                }`}
                            >
                                {connectionStatus === 'testing' ? 'Validating Google API...' : 
                                 connectionStatus === 'success' ? '✓ Google Key Verified' : 
                                 connectionStatus === 'failed' ? 'Retry Google Connection' : 'Save Google Connection'}
                            </Button>
                        </div>
                        
                        <div className="flex items-center justify-center gap-4 text-center border-t border-zinc-800 pt-3 mt-1">
                            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[9px] text-zinc-500 hover:text-indigo-400 underline decoration-zinc-700 hover:decoration-indigo-500 transition-colors flex items-center gap-1">
                                <span>🔑</span> Get Google API Key
                            </a>
                            <span className="text-zinc-800 text-[9px]">•</span>
                            <span className="text-[9px] text-zinc-500">Gemini 2.5 & Imagen 3</span>
                        </div>
                    </div>
                )}

                {/* TAB 2: OPENROUTER */}
                {providerTab === 'openrouter' && (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4 animate-in fade-in duration-200">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">OpenRouter API Key</label>
                                {openRouterKey && (
                                    <button onClick={handleClearOpenRouterKey} className="text-[9px] text-red-400 hover:text-red-300 uppercase tracking-wide">Clear Key</button>
                                )}
                            </div>
                            <div className="relative flex items-center">
                                <input 
                                    type={showOpenRouterKey ? "text" : "password"} 
                                    value={openRouterKey}
                                    onChange={(e) => setOpenRouterKey(e.target.value)}
                                    placeholder="Starts with sk-or-v1-..."
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-4 pr-10 text-xs text-white focus:border-purple-500 outline-none transition-all font-mono"
                                />
                                <button 
                                    onClick={() => setShowOpenRouterKey(!showOpenRouterKey)}
                                    className="absolute right-3 text-zinc-500 hover:text-white"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        {showOpenRouterKey ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">OpenRouter Engine Preferences</label>
                            <div className="space-y-3">
                                {/* OpenRouter Image Model */}
                                <div className="p-2.5 bg-zinc-900 rounded-lg border border-zinc-800 space-y-1.5">
                                    <span className="block text-[8px] text-zinc-500 uppercase">Image Model (FLUX / Recraft / DALL-E)</span>
                                    <select 
                                        value={openRouterImageModel} 
                                        onChange={(e) => setOpenRouterImageModel(e.target.value)}
                                        className="w-full bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer"
                                    >
                                        {OPENROUTER_IMAGE_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label} ({m.desc})</option>
                                        ))}
                                        <option value="custom" className="bg-zinc-950 text-purple-400">+ Enter Custom Model Slug...</option>
                                    </select>
                                    {openRouterImageModel === 'custom' && (
                                        <input
                                            type="text"
                                            value={customOpenRouterImage}
                                            onChange={(e) => setCustomOpenRouterImage(e.target.value)}
                                            placeholder="e.g. black-forest-labs/flux-1.1-pro"
                                            className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-1.5 text-[10px] text-purple-300 font-mono outline-none"
                                        />
                                    )}
                                </div>

                                {/* OpenRouter Text Model */}
                                <div className="p-2.5 bg-zinc-900 rounded-lg border border-zinc-800 space-y-1.5">
                                    <span className="block text-[8px] text-zinc-500 uppercase">Strategy & Text (Claude / GPT-4o / DeepSeek)</span>
                                    <select 
                                        value={openRouterTextModel} 
                                        onChange={(e) => setOpenRouterTextModel(e.target.value)}
                                        className="w-full bg-transparent text-[10px] font-bold text-white outline-none cursor-pointer"
                                    >
                                        {OPENROUTER_TEXT_MODELS.map(m => (
                                            <option key={m.id} value={m.id} className="bg-zinc-950 text-white">{m.label} ({m.desc})</option>
                                        ))}
                                        <option value="custom" className="bg-zinc-950 text-purple-400">+ Enter Custom Model Slug...</option>
                                    </select>
                                    {openRouterTextModel === 'custom' && (
                                        <input
                                            type="text"
                                            value={customOpenRouterText}
                                            onChange={(e) => setCustomOpenRouterText(e.target.value)}
                                            placeholder="e.g. anthropic/claude-3.7-sonnet"
                                            className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-1.5 text-[10px] text-purple-300 font-mono outline-none"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                            <Button 
                                onClick={handleSaveOpenRouterConnection} 
                                disabled={!openRouterKey || openRouterStatus === 'testing'}
                                className={`w-full py-3 text-[10px] uppercase font-bold tracking-widest ${
                                    openRouterStatus === 'success' ? 'bg-emerald-600 hover:bg-emerald-500' :
                                    openRouterStatus === 'failed' ? 'bg-red-600 hover:bg-red-500' : 
                                    'bg-purple-600 hover:bg-purple-500'
                                }`}
                            >
                                {openRouterStatus === 'testing' ? 'Validating OpenRouter Key...' : 
                                 openRouterStatus === 'success' ? '✓ OpenRouter Verified' : 
                                 openRouterStatus === 'failed' ? 'Retry OpenRouter Connection' : 'Save OpenRouter Connection'}
                            </Button>
                        </div>
                        
                        <div className="flex items-center justify-center gap-4 text-center border-t border-zinc-800 pt-3 mt-1">
                            <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="text-[9px] text-zinc-500 hover:text-purple-400 underline decoration-zinc-700 hover:decoration-purple-500 transition-colors flex items-center gap-1">
                                <span>🔑</span> Get OpenRouter Key
                            </a>
                            <span className="text-zinc-800 text-[9px]">•</span>
                            <a href="https://openrouter.ai/models" target="_blank" rel="noreferrer" className="text-[9px] text-zinc-500 hover:text-purple-400 underline decoration-zinc-700 hover:decoration-purple-500 transition-colors flex items-center gap-1">
                                <span>🌐</span> Explore Models
                            </a>
                        </div>
                    </div>
                )}
            </section>


            {/* COMMUNITY EDITION STATUS */}
            <div className="flex flex-col gap-2">
                <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="text-[11px] font-bold text-white uppercase tracking-wider">Community Edition (BYOK)</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        UNLIMITED
                    </span>
                </div>
                <button 
                    onClick={() => { onClose(); onOpenSystemLog?.(); }}
                    className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                    Future Updates & Fixes
                </button>
            </div>

            <section className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1">Layout Configuration</h4>
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex gap-2">
                    <button 
                        onClick={() => setNavLayout('top-bar')}
                        className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${settings.navigationLayout === 'top-bar' ? 'bg-zinc-800 border-indigo-500/50 text-white shadow-lg' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}`}
                    >
                        <div className="w-full max-w-[40px] h-3 rounded-sm border border-current opacity-50 flex flex-col gap-0.5 p-0.5">
                            <div className="w-full h-1 bg-current rounded-[1px]"></div>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">Top Bar</span>
                    </button>
                    <button 
                        onClick={() => setNavLayout('sidebar')}
                        className={`flex-1 py-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${settings.navigationLayout === 'sidebar' ? 'bg-zinc-800 border-indigo-500/50 text-white shadow-lg' : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}`}
                    >
                        <div className="w-full max-w-[40px] h-3 rounded-sm border border-current opacity-50 flex gap-0.5 p-0.5">
                            <div className="w-1 h-full bg-current rounded-[1px]"></div>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider">Vertical Rail</span>
                    </button>
                </div>
            </section>

            <section className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1">System Diagnostics</h4>
                <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-4 font-mono">
                    <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-500 uppercase">API Latency</span>
                        <span className="text-indigo-400 font-bold">{latency}ms</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                        <span className="text-zinc-500 uppercase">Token Capacity</span>
                        <span className="text-emerald-500 font-bold">{tokenLimit}%</span>
                    </div>
                    <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 animate-pulse" style={{ width: '65%' }}></div>
                    </div>
                </div>
            </section>

            <section className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1">Flight Manual (Help)</h4>
                <div className="space-y-2">
                    <ManualLink icon="📖" title="Creative Strategy Guide" desc="Mastering the Alchemist & Bio-Engine" onClick={onOpenGuide} />
                    <ManualLink icon="⌨️" title="Keyboard Shortcuts" desc="Z: Undo, Y: Redo, B: Brush, V: Pan" />
                    <ManualLink icon="📡" title="Support Frequency" desc="Reach out to the engineering team" />
                </div>
            </section>

            <section className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1">Resource Quota</h4>
                <div className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span className="text-xs font-bold text-zinc-300">Community BYOK Quota</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-400">∞ UNLIMITED</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full w-full bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500 animate-pulse" />
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">
                        Unlimited generations with 0% platform markup. Direct-to-provider execution via your configured Google Gemini and OpenRouter keys.
                    </p>
                </div>
            </section>

            <section className="space-y-2">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1 mb-4">Studio Preferences</h4>
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl px-5">
                    <SettingRow label="Auto-Save Generations" desc="Automatically persist every AI output to IndexedDB." isActive={settings.autoSave} onClick={() => toggleSetting('autoSave')} />
                    <SettingRow label="High-Fidelity UI" desc="Extra backdrop blurs and smooth transparency effects." isActive={settings.highFidelity} onClick={() => toggleSetting('highFidelity')} />
                    <SettingRow label="Grid Snapping" desc="Snap text and layers to a logic grid." isActive={settings.gridSnapping} onClick={() => toggleSetting('gridSnapping')} />
                </div>
            </section>

            <section className="space-y-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] px-1">Maintenance</h4>
                <button onClick={handlePurgeHistory} className="w-full text-left p-4 bg-red-900/10 border border-red-900/30 hover:bg-red-900/20 rounded-xl transition-all group"><div className="text-[11px] font-bold text-red-400 uppercase tracking-wide group-hover:text-red-300">Purge Storage Cache</div></button>
            </section>
        </div>

        <div className="p-6 border-t border-zinc-800 bg-zinc-950/50 flex flex-col items-center gap-2"><div className="text-[9px] font-bold text-zinc-600 uppercase tracking-[0.4em]">KAIROS v5.0 (Community Edition)</div></div>
      </div>
    </div>
  );
};
