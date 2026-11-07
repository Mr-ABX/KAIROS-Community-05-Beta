
import React, { useState, useEffect, useRef } from 'react';
import { chatWithKai } from '../services/geminiService';

interface KaiAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    currentMode: string;
}

// Strip formatting for TTS
const cleanTextForSpeech = (text: string): string => {
    return text
        .replace(/\*\*/g, '') // Remove double asterisks
        .replace(/[*#_`]/g, '') // Remove other MD chars
        .replace(/\n+/g, '. ') // Replace newlines with pauses
        .replace(/\s+/g, ' ') // Collapse whitespace
        .trim();
};

// Render bold text safely
const FormattedText = ({ text }: { text: string }) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
        <span>
            {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
                }
                return <span key={i}>{part}</span>;
            })}
        </span>
    );
};

export const KaiAssistant: React.FC<KaiAssistantProps> = ({ isOpen, onClose, currentMode }) => {
    const [viewMode, setViewMode] = useState<'menu' | 'chat'>('menu');
    const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial load
    useEffect(() => {
        if (isOpen) {
            setViewMode('menu');
            if (messages.length === 0) {
                setMessages([{ 
                    role: 'model', 
                    text: `Hey there! I'm Kai. Need help navigating the ${currentMode === 'landing' ? 'System' : currentMode}?` 
                }]);
            }
        } else {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
    }, [isOpen, currentMode]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isThinking, viewMode]);

    const speak = (text: string) => {
        if (!window.speechSynthesis || !soundEnabled) return;
        
        window.speechSynthesis.cancel();

        const cleanText = cleanTextForSpeech(text);
        const utterance = new SpeechSynthesisUtterance(cleanText);
        
        const voices = window.speechSynthesis.getVoices();
        
        // Prioritize a specific synthetic feel:
        // 1. Google US English (Standard neutral)
        // 2. Microsoft Zira (Classic digital assistant)
        // 3. Any Female English voice
        const preferredVoice = voices.find(v => v.name === 'Google US English') ||
                               voices.find(v => v.name.includes('Zira')) ||
                               voices.find(v => v.name.includes('Samantha')) ||
                               voices.find(v => v.name.toLowerCase().includes('female') && v.lang.startsWith('en')) || 
                               voices.find(v => v.lang.startsWith('en'));
        
        if (preferredVoice) utterance.voice = preferredVoice;
        
        // --- ROBOTIC TUNING ---
        // Pitch > 1.0 makes it sound more "digital/anime AI"
        // Rate > 1.0 makes it sound faster, more efficient/computed
        utterance.pitch = 1.1; 
        utterance.rate = 1.1;
        
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        
        window.speechSynthesis.speak(utterance);
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setIsThinking(true);

        // API Call
        const response = await chatWithKai(userMsg, messages, currentMode);
        
        setIsThinking(false);
        setMessages(prev => [...prev, { role: 'model', text: response }]);
        
        if (soundEnabled) speak(response);
    };

    const startChat = () => {
        setViewMode('chat');
        if (messages.length > 0 && soundEnabled) {
            speak(messages[0].text);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="absolute top-16 right-4 z-[100] w-80 bg-[#09090b]/95 backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-top-2 duration-300 ring-1 ring-white/5">
            
            {/* Header / Orb Section - Matching Reference */}
            <div className="pt-8 pb-4 relative flex flex-col items-center justify-center bg-gradient-to-b from-[#1a1a2e] to-[#09090b] border-b border-white/5">
                {/* Close Button */}
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                
                {/* Mute Toggle */}
                {viewMode === 'chat' && (
                    <button 
                        onClick={() => setSoundEnabled(!soundEnabled)} 
                        className={`absolute top-4 left-4 p-1.5 rounded-full transition-all ${soundEnabled ? 'text-indigo-400 bg-indigo-500/10' : 'text-zinc-600 hover:text-zinc-400'}`}
                    >
                        {soundEnabled ? (
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path></svg>
                        ) : (
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path></svg>
                        )}
                    </button>
                )}

                {/* THE GLOWING ORB */}
                <div className="relative w-20 h-20 flex items-center justify-center mb-3">
                    {/* Inner Core */}
                    <div className={`w-10 h-10 rounded-full bg-white shadow-[0_0_25px_rgba(255,255,255,0.9)] z-10 transition-all duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}></div>
                    
                    {/* Pulsing Rings */}
                    <div className={`absolute inset-0 rounded-full border border-indigo-500/30 ${isThinking ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }}></div>
                    <div className={`absolute inset-2 rounded-full border border-purple-500/30 ${isThinking ? 'animate-spin' : ''}`} style={{ animationDuration: '3s', animationDirection: 'reverse' }}></div>
                    
                    {/* Ambient Glow */}
                    <div className={`absolute -inset-4 rounded-full bg-indigo-600/20 blur-2xl transition-all duration-500 ${isThinking || isSpeaking ? 'opacity-100 scale-125' : 'opacity-40 scale-100'}`}></div>
                </div>
                
                <div className="text-center">
                    <h3 className="text-sm font-black text-white tracking-[0.2em] uppercase">KAI</h3>
                    <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase mt-1">{isThinking ? 'Thinking...' : isSpeaking ? 'Speaking...' : 'ONLINE'}</p>
                </div>
            </div>

            {viewMode === 'menu' ? (
                <div className="p-6 flex flex-col items-center text-center space-y-6 animate-in zoom-in-95 duration-200 bg-[#09090b]">
                    <div className="space-y-2">
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            "Hey! I'm your creative co-pilot. Need help with a prompt or just exploring?"
                        </p>
                    </div>

                    <button 
                        onClick={startChat}
                        className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 group"
                    >
                        <span>Start Chat</span>
                        <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                    </button>
                </div>
            ) : (
                <>
                    {/* CHAT SCROLL */}
                    <div className="h-72 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-[#09090b]">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div 
                                    className={`max-w-[85%] p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-sm ${
                                        msg.role === 'user' 
                                        ? 'bg-[#1e1e24] text-zinc-200 rounded-tr-sm' 
                                        : 'bg-indigo-900/10 border border-indigo-500/20 text-indigo-100 rounded-tl-sm'
                                    }`}
                                >
                                    <FormattedText text={msg.text} />
                                </div>
                            </div>
                        ))}
                        {isThinking && (
                            <div className="flex justify-start">
                                <div className="bg-indigo-900/10 border border-indigo-500/10 p-3 rounded-2xl rounded-tl-sm flex gap-1 items-center h-8">
                                    <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce"></span>
                                    <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* INPUT AREA */}
                    <div className="p-3 bg-[#09090b] border-t border-zinc-800">
                        <div className="relative flex items-center">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask Kai..." 
                                className="w-full bg-[#121214] border border-zinc-800 rounded-full py-3 pl-4 pr-12 text-xs text-white focus:border-indigo-500/50 focus:bg-zinc-900 outline-none placeholder:text-zinc-600 transition-all shadow-inner"
                                disabled={isThinking}
                            />
                            <button 
                                onClick={handleSend}
                                disabled={!input.trim() || isThinking}
                                className="absolute right-1.5 top-1.5 p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white disabled:opacity-0 disabled:scale-90 transition-all shadow-md"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
