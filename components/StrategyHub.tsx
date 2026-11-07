
import React, { useState, useEffect, useRef } from 'react';
import { BrandDNA, Campaign } from '../types';
import { StorageService } from '../services/storageService';
import { chatWithStrategist } from '../services/geminiService';
import { Button } from './Button';
import { useToast } from './ToastSystem';

interface StrategyHubProps {
    brand: BrandDNA;
    availableBrands: BrandDNA[];
    onSelectBrand: (id: string) => void;
    activeCampaignId: string | null;
    setActiveCampaignId: (id: string | null) => void;
    onNavigateToStudio: () => void;
    onConsumeCredits: (amount: number) => void;
    onAddBrand: (brand: BrandDNA) => void;
    onUpdateBrand: (brand: BrandDNA) => void;
}

interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
    action?: { label: string; type: 'navigate' | 'generate_dna' | 'create_campaign'; payload?: any };
    image?: string; // For inline image generation
}

// --- PURE CREATOR DNA (Used when Brand Link is OFF) ---
const PURE_CREATOR_DNA: BrandDNA = {
    id: 'onx-creator',
    name: 'Viral Creator Agent',
    voice: 'High-Energy, Provocative, Trend-Focused, Viral',
    audience: 'Social Media Natives, Gen-Z, Mass Market',
    visualMotifs: 'High contrast, bold typography, engaging hooks',
    brandAvoidance: 'Corporate jargon, boring safe choices, formal tone',
    primaryColor: '#f97316', // Orange
    secondaryColor: '#000000',
    accentColor: '#ffffff',
    fontHeader: 'Inter',
    fontBody: 'Inter'
};

// --- ONX AVATAR COMPONENT ---
const OnxOrb = ({ isThinking, isSpeaking, mode }: { isThinking: boolean; isSpeaking: boolean; mode: 'strategist' | 'creator' }) => (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
        {/* Outer Glow - Purple/Indigo for Brand, Orange/Pink for Creator */}
        <div className={`absolute inset-0 rounded-full blur-xl transition-all duration-1000 ${
            isThinking 
                ? 'bg-indigo-500/60 scale-150 animate-pulse' 
                : isSpeaking 
                    ? 'bg-purple-500/40 scale-125 animate-pulse'
                    : mode === 'creator' ? 'bg-orange-500/10 scale-100' : 'bg-indigo-500/10 scale-100'
        }`}></div>
        
        {/* The Onyx Sphere */}
        <div className="w-10 h-10 rounded-full bg-black relative overflow-hidden shadow-[inset_0_-4px_8px_rgba(255,255,255,0.1),0_10px_20px_rgba(0,0,0,0.8)] border border-white/10 z-10 group">
            {/* Surface Shine */}
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.15),transparent_50%)]"></div>
            
            {/* Core Activity Light */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full blur-md transition-all duration-500 ${
                isThinking 
                    ? 'bg-indigo-400 opacity-100 scale-150' 
                    : isSpeaking 
                        ? 'bg-purple-400 opacity-80 scale-125'
                        : 'bg-zinc-700 opacity-30 scale-100'
            }`}></div>

            {/* Mode Indicator Ring */}
            <div className={`absolute inset-0 rounded-full border-[0.5px] opacity-30 ${mode === 'creator' ? 'border-orange-500' : 'border-indigo-500'}`}></div>
        </div>
        
        {/* Status Dot */}
        {isThinking && (
            <div className="absolute -bottom-1 right-0 flex h-2.5 w-2.5 z-20">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500 border border-black"></span>
            </div>
        )}
    </div>
);

const UserAvatar = () => (
    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 text-xs text-zinc-400 font-bold tracking-wider">
        YOU
    </div>
);

const SmartMessage: React.FC<{ text: string }> = ({ text }) => {
    const cleanText = text.replace(/\*\*/g, ''); 
    const sections = cleanText.split(/(?=###)/g);

    return (
        <div className="space-y-4 font-sans text-sm">
            {sections.map((section, idx) => {
                const trimmed = section.trim();
                if (!trimmed) return null;

                if (trimmed.startsWith('###')) {
                    const lines = trimmed.split('\n');
                    const title = lines[0].replace(/###/g, '').trim();
                    const content = lines.slice(1).join('\n').trim();

                    return (
                        <div key={idx} className="group">
                            <div className="flex items-center gap-3 mb-2">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/5 px-2 py-1 rounded border border-indigo-500/10">
                                    {title}
                                </h4>
                                <div className="h-px flex-1 bg-zinc-800/50"></div>
                            </div>
                            <div className="text-zinc-300 leading-relaxed whitespace-pre-wrap pl-1">
                                {content}
                            </div>
                        </div>
                    );
                } else if (trimmed.startsWith('-')) {
                    return (
                        <ul key={idx} className="space-y-2 my-2 pl-2">
                            {trimmed.split('\n').map((line, i) => (
                                line.trim() && (
                                    <li key={i} className="flex gap-2 text-zinc-300">
                                        <span className="text-indigo-500 mt-1.5 text-[6px]">●</span>
                                        <span className="leading-relaxed">{line.replace(/^-/, '').trim()}</span>
                                    </li>
                                )
                            ))}
                        </ul>
                    );
                } else {
                    return (
                        <div key={idx} className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
                            {trimmed}
                        </div>
                    );
                }
            })}
        </div>
    );
};

export const StrategyHub: React.FC<StrategyHubProps> = ({ 
    brand, availableBrands, onSelectBrand, activeCampaignId, setActiveCampaignId, onNavigateToStudio, onConsumeCredits, onAddBrand, onUpdateBrand
}) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    
    // ONX STATE
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [onxMode, setOnxMode] = useState<'strategist' | 'creator'>('strategist');
    const [creatorBrandLink, setCreatorBrandLink] = useState(false);

    // NEW CONTROLS
    const [responseLength, setResponseLength] = useState<'concise' | 'balanced' | 'detailed'>('balanced');
    const [responseStyle, setResponseStyle] = useState<'laser' | 'human'>('human');
    const [isListening, setIsListening] = useState(false);

    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
    
    const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
    const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
    
    const [brandForm, setBrandForm] = useState<BrandDNA>(brand);
    const [campaignForm, setCampaignForm] = useState({ name: '', brief: '' });

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const brandRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const { addToast } = useToast();

    // Load campaigns
    useEffect(() => {
        if (brand.id !== 'guest') {
            StorageService.getCampaigns(brand.id).then(setCampaigns);
        } else {
            setCampaigns([]);
        }
    }, [brand.id]);

    // Click Outside Handling
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (brandRef.current && !brandRef.current.contains(e.target as Node)) {
                setIsBrandDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Cleanup Audio on Unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    const activeCampaign = campaigns.find(c => c.id === activeCampaignId);

    // Initial Greeting & Context Switch
    useEffect(() => {
        setMessages([]); 
        window.speechSynthesis?.cancel(); // Stop speaking on context switch

        const greetingTitle = onxMode === 'creator' ? 'Creator Lab Active' : 'Strategy Core Online';
        const contextText = activeCampaign 
            ? `Locked to Campaign: **${activeCampaign.name}**`
            : `Analysis: **${brand.name}** DNA`;
        
        const modeText = onxMode === 'creator'
            ? "I am ready to brainstorm viral hooks, trends, and high-engagement content."
            : "I am ready to align asset production with brand guidelines and strategic goals.";

        setMessages([{
            id: 'init',
            role: 'model',
            text: `### ${greetingTitle}\n${contextText}\n\n${modeText}`,
            timestamp: Date.now()
        }]);
    }, [brand.id, activeCampaignId, activeCampaign, onxMode]);

    // Auto-scroll
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    // TTS Function
    const speak = (text: string) => {
        if (!voiceEnabled || !window.speechSynthesis) return;
        
        window.speechSynthesis.cancel();
        
        // Strip markdown for speech
        const cleanText = text.replace(/[#*]/g, '').replace(/\n/g, '. ');
        
        const utterance = new SpeechSynthesisUtterance(cleanText);
        
        // Try to find a good deep/authoritative voice for ONX
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Daniel')) || voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;
        
        utterance.pitch = 0.9; // Lower pitch for ONX
        utterance.rate = 1.0;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    // Toggle Microphone
    const toggleMicrophone = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            addToast("Speech recognition not supported in this browser.", 'error');
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + (prev ? ' ' : '') + transcript);
            setIsListening(false);
        };

        recognition.onerror = (event: any) => {
            console.error(event.error);
            setIsListening(false);
            addToast("Microphone error. Please check permissions.", 'error');
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    const handleSendMessage = async (textOverride?: string) => {
        const textToSend = textOverride || input;
        if (!textToSend.trim()) return;
        
        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: textToSend, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Prep context based on mode, link status, and new controls
        let contextPrefix = "";
        let effectiveBrand = brand; 

        // 1. Mode Context
        if (onxMode === 'creator') {
            if (creatorBrandLink) {
                contextPrefix = `[MODE: CREATOR + BRAND LINK]. Generate high-engagement, viral content ideas. You MUST incorporate the core Brand Voice (${brand.voice}), but prioritize engagement hooks and social trends. `;
                effectiveBrand = brand;
            } else {
                contextPrefix = `[MODE: PURE CREATOR]. Ignore any previous brand constraints. You are a generic Viral Content Specialist. Focus PURELY on viral potential, engagement, social trends, and punchy hooks. `;
                effectiveBrand = PURE_CREATOR_DNA;
            }
        } else {
            contextPrefix = `[MODE: BRAND STRATEGIST]. Strictly adhere to the ${brand.name} Brand DNA. `;
            effectiveBrand = brand;
        }

        // 2. Length Context
        if (responseLength === 'concise') {
            contextPrefix += ` [LENGTH: SHORT]. Keep response under 50 words. Bullet points if possible. `;
        } else if (responseLength === 'detailed') {
            contextPrefix += ` [LENGTH: DETAILED]. Provide in-depth analysis and comprehensive strategy. `;
        }

        // 3. Style Context
        if (responseStyle === 'laser') {
            contextPrefix += ` [STYLE: LASER FOCUS]. Be robotic, direct, efficient. No fluff, no "Sure, here is...". Just data and strategy. `;
        } else {
            contextPrefix += ` [STYLE: CONVERSATIONAL]. Be warm, helpful, and human-like. Use analogies where helpful. `;
        }

        try {
            const responseText = await chatWithStrategist(
                contextPrefix + textToSend, 
                messages.map(m => ({ role: m.role, text: m.text })), 
                effectiveBrand, 
                activeCampaign
            );
            
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: responseText,
                timestamp: Date.now()
            }]);

            if (voiceEnabled) {
                speak(responseText);
            }

        } catch (error) {
            addToast("Connection to ONX failed.", 'error');
        } finally {
            setIsTyping(false);
        }
    };

    // ... (Handlers for Save/Create remain same) ...
    const handleSaveBrand = () => {
        if (!brandForm.name) return;
        if (brandForm.id === 'new') {
            const newBrand = { ...brandForm, id: `brand-${Date.now()}` };
            onAddBrand(newBrand);
            onSelectBrand(newBrand.id);
            addToast("New Brand Context Created", 'success');
        } else {
            onUpdateBrand(brandForm);
            addToast("Brand Context Updated", 'success');
        }
        setIsBrandModalOpen(false);
    };

    const handleCreateCampaign = async () => {
        if (!campaignForm.name) return;
        const newCampaign: Campaign = {
            id: `camp-${Date.now()}`,
            name: campaignForm.name,
            brief: campaignForm.brief,
            brandId: brand.id,
            status: 'active',
            createdAt: Date.now(),
            theme: campaignForm.name,
            description: campaignForm.brief,
            goals: '', audience: '',
            visualModifiers: { textures: '', colorAccents: '', visualEffects: '', elementsToInclude: '', blendRatio: 70 },
            voiceModifiers: { toneShift: '', vocabulary: '', wordsToAvoid: '', examplePhrases: '' },
            contentDirection: { themes: '', keyMessage: '', instagramDirection: '', tiktokDirection: '' }
        };
        await StorageService.saveCampaign(newCampaign);
        setCampaigns(prev => [newCampaign, ...prev]);
        setActiveCampaignId(newCampaign.id);
        setIsCampaignModalOpen(false);
        setCampaignForm({ name: '', brief: '' });
        addToast("Campaign Initialized", 'success');
    };

    const QuickAction = ({ label, prompt, icon }: { label: string, prompt: string, icon: string }) => (
        <button 
            onClick={() => handleSendMessage(prompt)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-full text-xs text-zinc-400 hover:text-white transition-all whitespace-nowrap shadow-sm group"
        >
            <span className="opacity-60 group-hover:opacity-100 transition-opacity">{icon}</span>
            <span className="font-medium">{label}</span>
        </button>
    );

    // Determine if Brand Context should be visible/active
    const isBrandContextActive = onxMode === 'strategist' || (onxMode === 'creator' && creatorBrandLink);

    return (
        <div className="flex h-full bg-cockpit-bg animate-in fade-in duration-500">
            
            {/* SIDEBAR: CONTEXT CONTROL */}
            <div className="w-80 bg-[#0c0c0e] border-r border-cockpit-border flex flex-col shrink-0 z-20">
                
                {/* Brand Selector - Visual State Depends on Mode */}
                <div 
                    className={`p-5 border-b border-cockpit-border bg-zinc-950/50 relative transition-all duration-300 ${isBrandContextActive ? '' : 'opacity-40 grayscale pointer-events-none'}`} 
                    ref={brandRef}
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Brand Context</span>
                        {brand.id !== 'guest' && (
                            <button 
                                onClick={() => { setBrandForm(brand); setIsBrandModalOpen(true); }}
                                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                            >
                                EDIT
                            </button>
                        )}
                    </div>
                    
                    <button 
                        onClick={() => setIsBrandDropdownOpen(!isBrandDropdownOpen)}
                        className="w-full flex items-center justify-between p-3 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group shadow-sm"
                    >
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-sm font-bold text-white shrink-0 border border-zinc-700 shadow-inner overflow-hidden">
                                {brand.logo ? <img src={brand.logo} className="w-full h-full object-cover" alt="Brand Logo" /> : brand.name.charAt(0)}
                            </div>
                            <div className="flex flex-col items-start overflow-hidden">
                                <h3 className="text-sm font-bold text-white truncate w-full text-left">{brand.name}</h3>
                                <p className="text-[10px] text-zinc-500 truncate w-full text-left group-hover:text-zinc-400 transition-colors">{brand.voice} Voice</p>
                            </div>
                        </div>
                        <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isBrandDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </button>

                    {isBrandDropdownOpen && (
                        <div className="absolute top-full left-4 right-4 mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2">
                            {availableBrands.map(b => (
                                <button
                                    key={b.id}
                                    onClick={() => { onSelectBrand(b.id); setIsBrandDropdownOpen(false); }}
                                    className={`w-full text-left px-3 py-2.5 flex items-center gap-3 hover:bg-zinc-800 transition-colors ${b.id === brand.id ? 'bg-zinc-800/50' : ''}`}
                                >
                                    <div className="w-5 h-5 rounded bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-white shrink-0 overflow-hidden">
                                        {b.logo ? <img src={b.logo} className="w-full h-full object-cover" alt="" /> : b.name.charAt(0)}
                                    </div>
                                    <span className={`text-xs ${b.id === brand.id ? 'text-white font-medium' : 'text-zinc-400'}`}>{b.name}</span>
                                </button>
                            ))}
                            <div className="h-px bg-zinc-800 my-1 mx-3"></div>
                            <button
                                onClick={() => { 
                                    setBrandForm({
                                        id: 'new', name: '', primaryColor: '#ffffff', secondaryColor: '#000000', accentColor: '#3b82f6',
                                        fontHeader: 'Inter', fontBody: 'Inter', voice: '', audience: '', visualMotifs: '', brandAvoidance: ''
                                    });
                                    setIsBrandModalOpen(true);
                                    setIsBrandDropdownOpen(false);
                                }}
                                className="w-full text-left px-3 py-2.5 flex items-center gap-3 hover:bg-zinc-800 transition-colors"
                            >
                                <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shrink-0">+</div>
                                <span className="text-xs text-indigo-400 font-bold">Create New Brand</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* --- NEURAL MODE SWITCHER --- */}
                <div className="p-4 border-b border-zinc-800">
                    <div className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest px-2 mb-2">Neural Mode</div>
                    <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                        <button 
                            onClick={() => setOnxMode('strategist')}
                            className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-1 ${onxMode === 'strategist' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            <span>🧠</span>
                            Brand Strategist
                        </button>
                        <button 
                            onClick={() => setOnxMode('creator')}
                            className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-1 ${onxMode === 'creator' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            <span>⚡</span>
                            Content Creator
                        </button>
                    </div>
                    <p className="text-[9px] text-zinc-500 mt-2 px-2 leading-relaxed text-center">
                        {onxMode === 'strategist' ? 'Strict Brand Adherence' : 'Viral & Trend Focused'}
                    </p>

                    {/* BRAND LINK TOGGLE FOR CREATOR MODE */}
                    {onxMode === 'creator' && (
                        <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between px-2 animate-in slide-in-from-top-2">
                            <div>
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block">Link Brand DNA</span>
                                <span className="text-[9px] text-zinc-600">{creatorBrandLink ? 'Hybrid Strategy' : 'Rogue Viral Mode'}</span>
                            </div>
                            <button 
                                onClick={() => setCreatorBrandLink(!creatorBrandLink)}
                                className={`w-9 h-5 rounded-full relative transition-all duration-300 focus:outline-none ${creatorBrandLink ? 'bg-orange-500' : 'bg-zinc-800'}`}
                            >
                                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${creatorBrandLink ? 'translate-x-4 left-0' : 'left-0.5'}`} />
                            </button>
                        </div>
                    )}
                </div>

                {/* --- NEW RESPONSE CALIBRATION --- */}
                <div className="p-4 border-b border-zinc-800">
                    <div className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest px-2 mb-2">Response Calibration</div>
                    
                    {/* Output Length */}
                    <div className="mb-3">
                        <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
                            {['concise', 'balanced', 'detailed'].map((len) => (
                                <button
                                    key={len}
                                    onClick={() => setResponseLength(len as any)}
                                    className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded-md transition-all ${responseLength === len ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    {len}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Thinking Style */}
                    <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
                        <button 
                            onClick={() => setResponseStyle('laser')} 
                            className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded-md transition-all flex items-center justify-center gap-1 ${responseStyle === 'laser' ? 'bg-red-900/50 text-red-200 border border-red-500/30' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            <span>🎯</span> Laser Focus
                        </button>
                        <button 
                            onClick={() => setResponseStyle('human')} 
                            className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded-md transition-all flex items-center justify-center gap-1 ${responseStyle === 'human' ? 'bg-indigo-900/50 text-indigo-200 border border-indigo-500/30' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            <span>🗣️</span> Human-Like
                        </button>
                    </div>
                </div>

                {/* Campaign List */}
                <div className={`flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2 transition-all duration-300 ${isBrandContextActive ? '' : 'opacity-40 grayscale pointer-events-none'}`}>
                    <div className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest px-2 mb-2">Active Operations</div>
                    
                    <button
                        onClick={() => setActiveCampaignId(null)}
                        className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 border group ${
                            !activeCampaignId 
                            ? 'bg-zinc-900 border-indigo-500/30 text-white shadow-md' 
                            : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                        }`}
                    >
                        <span className={`text-lg p-1.5 rounded-lg ${!activeCampaignId ? 'bg-indigo-500/20 text-indigo-400' : 'bg-zinc-800 text-zinc-600'}`}>🌐</span>
                        <div>
                            <div className="text-xs font-bold">Global Context</div>
                            <div className="text-[9px] opacity-60">Brand Wide</div>
                        </div>
                    </button>

                    {campaigns.map(camp => (
                        <button
                            key={camp.id}
                            onClick={() => setActiveCampaignId(camp.id)}
                            className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center gap-3 border group ${
                                activeCampaignId === camp.id 
                                ? 'bg-zinc-900 border-emerald-500/20 text-white shadow-sm' 
                                : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30'
                            }`}
                        >
                            <div className={`w-1.5 h-1.5 rounded-full ${activeCampaignId === camp.id ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-zinc-700 group-hover:bg-zinc-600'}`}></div>
                            <div className="overflow-hidden flex-1">
                                <div className="text-xs font-bold truncate">{camp.name}</div>
                            </div>
                            {activeCampaignId === camp.id && <span className="text-[8px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">LIVE</span>}
                        </button>
                    ))}

                    <button 
                        onClick={() => setIsCampaignModalOpen(true)}
                        className="w-full py-2 border border-dashed border-zinc-800 rounded-xl text-[10px] text-zinc-600 font-bold uppercase tracking-widest hover:text-indigo-400 hover:border-indigo-500/30 transition-all mt-4"
                    >
                        + New Campaign
                    </button>
                </div>
            </div>

            {/* MAIN CHAT AREA */}
            <div className="flex-1 flex flex-col relative w-full h-full bg-[#050507]">
                
                {/* Background Ambience */}
                <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] via-transparent to-transparent pointer-events-none transition-colors duration-700 ${onxMode === 'creator' ? 'from-orange-500/5' : 'from-indigo-900/5'}`}></div>
                <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                {/* Header */}
                <div className="h-20 flex items-center px-8 justify-between bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 z-10 shrink-0">
                    <div className="flex items-center gap-5">
                        <OnxOrb isThinking={isTyping} isSpeaking={isSpeaking} mode={onxMode} />
                        <div>
                            <h2 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2 leading-none">
                                ONX 
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-widest ${
                                    onxMode === 'creator' 
                                    ? 'text-orange-400 border-orange-500/20 bg-orange-500/10' 
                                    : 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10'
                                }`}>
                                    {onxMode === 'creator' ? 'CREATIVE DIRECTOR' : 'CHIEF STRATEGIST'}
                                </span>
                            </h2>
                            <div className="flex items-center gap-2 mt-1.5">
                                {isBrandContextActive ? (
                                    <>
                                        <span className={`w-1.5 h-1.5 rounded-full ${activeCampaign ? 'bg-emerald-500' : 'bg-zinc-600'}`}></span>
                                        <span className="text-[10px] text-zinc-500 font-mono">
                                            CONTEXT_LOCK: {activeCampaign ? activeCampaign.name.toUpperCase() : brand.name.toUpperCase()}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                                        <span className="text-[10px] text-orange-500 font-mono font-bold">
                                            ROGUE MODE: BRAND DISCONNECTED
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {/* VOICE TOGGLE */}
                        <button 
                            onClick={() => { setVoiceEnabled(!voiceEnabled); window.speechSynthesis?.cancel(); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                                voiceEnabled 
                                ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                                : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            {voiceEnabled ? (
                                <>
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                    </span>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Voice Active</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path></svg>
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Voice Muted</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar relative z-0" ref={chatContainerRef}>
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                            {msg.role === 'model' && (
                                <div className="mt-1">
                                    <div className="w-8 h-8 rounded-full bg-black border border-zinc-800 flex items-center justify-center shadow-lg">
                                        <div className={`w-3 h-3 rounded-full ${onxMode === 'creator' ? 'bg-orange-500' : 'bg-indigo-500'}`}></div>
                                    </div>
                                </div>
                            )}
                            
                            <div className={`max-w-[70%] space-y-3 ${msg.role === 'user' ? 'items-end flex flex-col' : ''}`}>
                                <div className={`p-5 shadow-xl backdrop-blur-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-2xl rounded-tr-none border border-indigo-500/20' 
                                    : 'bg-[#121214]/90 border border-zinc-800 text-zinc-300 rounded-2xl rounded-tl-none'
                                }`}>
                                    {msg.role === 'model' ? <SmartMessage text={msg.text} /> : <p className="text-sm leading-relaxed">{msg.text}</p>}
                                </div>
                                
                                {msg.image && (
                                    <div className="rounded-xl overflow-hidden border border-zinc-700 shadow-2xl max-w-sm group relative">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-end p-4">
                                            <div className="flex gap-2 w-full">
                                                <button className="flex-1 py-2 bg-white text-black text-[10px] font-bold uppercase rounded hover:bg-zinc-200 transition-colors">Download</button>
                                                <button onClick={onNavigateToStudio} className="flex-1 py-2 bg-indigo-600 text-white text-[10px] font-bold uppercase rounded hover:bg-indigo-500 transition-colors">Refine in Studio</button>
                                            </div>
                                        </div>
                                        <img src={msg.image} alt="Generated Concept" className="w-full h-auto" />
                                        <div className="bg-zinc-900 p-2 flex justify-between items-center border-t border-zinc-800">
                                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Concept Preview</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {msg.role === 'user' && <UserAvatar />}
                        </div>
                    ))}
                    
                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex gap-4 animate-in fade-in">
                            <div className="mt-1 w-8 h-8 rounded-full bg-black border border-zinc-800 flex items-center justify-center">
                                <div className="w-3 h-3 rounded-full bg-zinc-600 animate-pulse"></div>
                            </div>
                            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 h-14 w-20 justify-center">
                                <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${onxMode === 'creator' ? 'bg-orange-500' : 'bg-indigo-500'}`}></span>
                                <span className={`w-1.5 h-1.5 rounded-full animate-bounce delay-100 ${onxMode === 'creator' ? 'bg-orange-500' : 'bg-indigo-500'}`}></span>
                                <span className={`w-1.5 h-1.5 rounded-full animate-bounce delay-200 ${onxMode === 'creator' ? 'bg-orange-500' : 'bg-indigo-500'}`}></span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Floating Input Area */}
                <div className="p-6 pt-0 z-20">
                    <div className="max-w-4xl mx-auto bg-zinc-950/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-2 shadow-2xl flex flex-col gap-2">
                        
                        {/* Quick Actions */}
                        <div className="flex gap-2 overflow-x-auto custom-scrollbar px-2 pt-2 pb-1">
                            {onxMode === 'creator' ? (
                                <>
                                    <QuickAction label="Viral Hook" icon="🔥" prompt="Write 3 viral opening hooks for a TikTok video about this brand." />
                                    <QuickAction label="Trend Analysis" icon="📈" prompt="What are the current visual trends in this niche? Suggest an adaptation." />
                                    <QuickAction label="Meme Concept" icon="🤪" prompt="Brainstorm a funny, relatable meme concept for our target audience." />
                                </>
                            ) : (
                                <>
                                    <QuickAction label="Market Trends" icon="📊" prompt="Analyze current market trends for my brand's niche and suggest 3 angles." />
                                    <QuickAction label="Draft Copy" icon="🖋️" prompt="Draft 3 variations of punchy instagram captions for a new product launch." />
                                    <QuickAction label="Visual Concept" icon="🎨" prompt="Generate a text-to-image prompt for a minimalist product shot on a podium." />
                                </>
                            )}
                        </div>

                        {/* Text Input with Microphone */}
                        <div className="relative flex items-end gap-2 bg-zinc-900/50 rounded-2xl p-2 border border-zinc-800/50 focus-within:border-indigo-500/50 focus-within:bg-zinc-900 transition-all">
                            <textarea 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }}}
                                placeholder={isListening ? "Listening..." : (onxMode === 'creator' ? "Ask ONX to brainstorm viral ideas..." : `Ask ONX to strategize for ${brand.name}...`)}
                                className={`w-full bg-transparent border-none text-sm text-white focus:ring-0 outline-none resize-none max-h-32 min-h-[48px] py-3 px-3 custom-scrollbar placeholder:text-zinc-600 ${isListening ? 'animate-pulse text-red-400 placeholder:text-red-500/50' : ''}`}
                                rows={1}
                            />
                            
                            {/* Microphone Button */}
                            <button
                                onClick={toggleMicrophone}
                                className={`w-10 h-10 mb-1 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                                    isListening 
                                    ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/50' 
                                    : 'text-zinc-500 hover:text-white hover:bg-zinc-800'
                                }`}
                                title={isListening ? "Stop Listening" : "Voice Input"}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
                            </button>

                            {/* Send Button */}
                            <button 
                                onClick={() => handleSendMessage()}
                                disabled={!input.trim()}
                                className={`w-10 h-10 mb-1 rounded-xl text-white flex items-center justify-center transition-all disabled:opacity-0 disabled:scale-90 shadow-lg shrink-0 ${onxMode === 'creator' ? 'bg-orange-600 hover:bg-orange-500 shadow-orange-500/20' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20'}`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                            </button>
                        </div>
                    </div>
                    <div className="text-center mt-3">
                        <span className="text-[9px] text-zinc-600 font-medium">ONX Intelligence v1.0 • {voiceEnabled ? 'Voice Output Active' : 'Text Mode'}</span>
                    </div>
                </div>
            </div>

            {/* MODALS - Styled consistently */}
            {isBrandModalOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in" onClick={() => setIsBrandModalOpen(false)}>
                    <div className="w-full max-w-lg bg-[#0c0c0e] border border-zinc-800 rounded-2xl p-8 shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-bold text-white tracking-tight">{brandForm.id === 'new' ? 'New Identity' : 'Edit Identity'}</h3>
                            <button onClick={() => setIsBrandModalOpen(false)} className="text-zinc-500 hover:text-white"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Brand Name</label>
                                <input autoFocus type="text" value={brandForm.name} onChange={e => setBrandForm({...brandForm, name: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none transition-colors" placeholder="Brand Name" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Primary Color</label>
                                    <div className="flex gap-2">
                                        <input type="color" value={brandForm.primaryColor} onChange={e => setBrandForm({...brandForm, primaryColor: e.target.value})} className="w-10 h-10 rounded-lg bg-transparent border-0 cursor-pointer" />
                                        <input type="text" value={brandForm.primaryColor} onChange={e => setBrandForm({...brandForm, primaryColor: e.target.value})} className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-white outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Secondary Color</label>
                                    <div className="flex gap-2">
                                        <input type="color" value={brandForm.secondaryColor} onChange={e => setBrandForm({...brandForm, secondaryColor: e.target.value})} className="w-10 h-10 rounded-lg bg-transparent border-0 cursor-pointer" />
                                        <input type="text" value={brandForm.secondaryColor} onChange={e => setBrandForm({...brandForm, secondaryColor: e.target.value})} className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-white outline-none" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Voice & Tone</label>
                                <textarea value={brandForm.voice} onChange={e => setBrandForm({...brandForm, voice: e.target.value})} className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none resize-none" placeholder="Describe tone (e.g. Professional, Witty...)" />
                            </div>
                            <Button onClick={handleSaveBrand} className="w-full py-3 shadow-lg shadow-indigo-500/20">Save Configuration</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* CAMPAIGN CREATE MODAL */}
            {isCampaignModalOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in" onClick={() => setIsCampaignModalOpen(false)}>
                    <div className="w-full max-w-md bg-[#0c0c0e] border border-zinc-800 rounded-2xl p-8 shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-bold text-white tracking-tight">Initialize Campaign</h3>
                            <button onClick={() => setIsCampaignModalOpen(false)} className="text-zinc-500 hover:text-white"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Operation Name</label>
                                <input autoFocus type="text" value={campaignForm.name} onChange={e => setCampaignForm({...campaignForm, name: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none transition-colors" placeholder="e.g. Summer Launch Protocol" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Strategic Brief</label>
                                <textarea value={campaignForm.brief} onChange={e => setCampaignForm({...campaignForm, brief: e.target.value})} className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none resize-none" placeholder="Define goals, key message, and required deliverables..." />
                            </div>
                            <Button onClick={handleCreateCampaign} disabled={!campaignForm.name} className="w-full py-3 shadow-lg shadow-indigo-500/20">Launch Operation</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
