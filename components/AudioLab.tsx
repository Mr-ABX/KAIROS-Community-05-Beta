import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Modality } from '@google/genai';
import { BrandDNA } from '../types';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

interface AudioLabProps {
  brand?: BrandDNA;
  onConsumeCredits?: (amount: number) => void;
}

// Helper to get active BYOK API key
const getActiveApiKey = (): string => {
  return localStorage.getItem('kairos_user_api_key') || process.env.API_KEY || process.env.GEMINI_API_KEY || '';
};

// Helper to convert raw PCM (from TTS) to playable WAV Blob
function pcmToWav(pcmBytes: Uint8Array, sampleRate: number = 24000, numChannels: number = 1): Blob {
  const wavHeader = new ArrayBuffer(44);
  const view = new DataView(wavHeader);
  
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true); // ByteRate
  view.setUint16(32, numChannels * 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeString(36, 'data');
  view.setUint32(40, pcmBytes.length, true);
  
  return new Blob([wavHeader, pcmBytes.buffer as ArrayBuffer], { type: 'audio/wav' });
}

export const AudioLab: React.FC<AudioLabProps> = ({ brand, onConsumeCredits }) => {
  const [activeTool, setActiveTool] = useState<'menu' | 'music' | 'tts'>('menu');

  // --- Music Generation State ---
  const [musicPrompt, setMusicPrompt] = useState('');
  const [musicModel, setMusicModel] = useState<'lyria-3-clip-preview' | 'lyria-3-pro-preview'>('lyria-3-clip-preview');
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [musicAudioUrl, setMusicAudioUrl] = useState<string | null>(null);
  const [musicLyrics, setMusicLyrics] = useState<string>('');
  const [musicError, setMusicError] = useState<string>('');

  // --- TTS Generation State ---
  const [ttsPrompt, setTtsPrompt] = useState('');
  const [ttsVoice, setTtsVoice] = useState('Kore');
  const [isGeneratingTTS, setIsGeneratingTTS] = useState(false);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string>('');

  const handleGenerateMusic = async () => {
    if (!musicPrompt.trim()) return;
    setIsGeneratingMusic(true);
    setMusicAudioUrl(null);
    setMusicLyrics('');
    setMusicError('');

    try {
      const apiKey = getActiveApiKey();
      if (!apiKey) {
        throw new Error("No API Key configured. Please add your Google API Key in Settings.");
      }
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContentStream({
        model: musicModel,
        contents: musicPrompt,
      });

      let audioBase64 = "";
      let lyrics = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioBase64 += part.inlineData.data;
          }
          if (part.text && !lyrics) {
            lyrics = part.text;
            setMusicLyrics(lyrics);
          }
        }
      }

      if (audioBase64) {
        const binary = atob(audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mimeType });
        setMusicAudioUrl(URL.createObjectURL(blob));
        if (onConsumeCredits) onConsumeCredits(musicModel === 'lyria-3-pro-preview' ? 25 : 10);
      } else {
        setMusicError('No audio generated. Please try a different prompt.');
      }
    } catch (err: any) {
      console.error('Music generation failed:', err);
      setMusicError(err.message || 'Failed to generate music.');
    } finally {
      setIsGeneratingMusic(false);
    }
  };

  const handleGenerateTTS = async () => {
    if (!ttsPrompt.trim()) return;
    setIsGeneratingTTS(true);
    setTtsAudioUrl(null);
    setTtsError('');

    try {
      const apiKey = getActiveApiKey();
      if (!apiKey) {
        throw new Error("No API Key configured. Please add your Google API Key in Settings.");
      }
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: ttsPrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: ttsVoice },
              },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = pcmToWav(bytes, 24000, 1);
        setTtsAudioUrl(URL.createObjectURL(blob));
        if (onConsumeCredits) onConsumeCredits(5);
      } else {
        setTtsError('No audio generated. Please try a different script.');
      }
    } catch (err: any) {
      console.error('TTS generation failed:', err);
      setTtsError(err.message || 'Failed to generate voiceover.');
    } finally {
      setIsGeneratingTTS(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-cockpit-bg text-cockpit-text overflow-y-auto">
      <div className="p-8 max-w-6xl mx-auto w-full">
        
        {/* Header */}
        <div className="mb-10 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              Sonic Forge
            </div>
            <h1 className="text-3xl font-black tracking-tighter mb-2">AUDIO & MUSIC LAB</h1>
            <p className="text-cockpit-subtext font-medium">Generate cinematic tracks, voiceovers, and sound effects powered by Lyria and Gemini TTS.</p>
          </div>
          
          {activeTool !== 'menu' && (
            <button 
              onClick={() => setActiveTool('menu')}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Lab
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {/* --- MAIN MENU --- */}
          {activeTool === 'menu' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Music Generation Card */}
              <motion.div 
                whileHover={{ y: -4 }}
                onClick={() => setActiveTool('music')}
                className="bg-cockpit-panel border border-cockpit-border hover:border-purple-500/50 rounded-2xl p-6 relative overflow-hidden group cursor-pointer transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full group-hover:bg-purple-500/20 transition-colors"></div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20 relative z-10">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <h3 className="text-lg font-black tracking-tight mb-2 relative z-10">Music Generation (Lyria)</h3>
                <p className="text-sm text-cockpit-subtext leading-relaxed mb-6 relative z-10">
                  Generate short 30-second clips or full-length orchestral, electronic, or acoustic tracks using Google's Lyria models.
                </p>
                <div className="w-full py-3 bg-purple-600/10 text-purple-400 text-xs font-black uppercase tracking-widest rounded-xl border border-purple-500/20 text-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  Open Generator
                </div>
              </motion.div>

              {/* Voiceover Card */}
              <motion.div 
                whileHover={{ y: -4 }}
                onClick={() => setActiveTool('tts')}
                className="bg-cockpit-panel border border-cockpit-border hover:border-emerald-500/50 rounded-2xl p-6 relative overflow-hidden group cursor-pointer transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px] rounded-full group-hover:bg-emerald-500/20 transition-colors"></div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20 relative z-10">
                  <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-black tracking-tight mb-2 relative z-10">Neural Voiceovers (TTS)</h3>
                <p className="text-sm text-cockpit-subtext leading-relaxed mb-6 relative z-10">
                  Transform copy into studio-quality voiceovers with multi-speaker support using Gemini TTS.
                </p>
                <div className="w-full py-3 bg-emerald-600/10 text-emerald-400 text-xs font-black uppercase tracking-widest rounded-xl border border-emerald-500/20 text-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  Open Generator
                </div>
              </motion.div>

              {/* Sound Effects Placeholder */}
              <div className="bg-cockpit-panel/50 border border-cockpit-border border-dashed rounded-2xl p-6 relative overflow-hidden opacity-70">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-6 border border-amber-500/20">
                  <svg className="w-6 h-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-black tracking-tight mb-2">Sound Effects (SFX)</h3>
                <p className="text-sm text-cockpit-subtext leading-relaxed mb-6">
                  Generate precise sound effects for UI interactions, video transitions, and cinematic impacts.
                </p>
                <div className="inline-block px-3 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-widest rounded border border-amber-500/20">
                  Planning
                </div>
              </div>

              {/* Brand Audio DNA Placeholder */}
              <div className="bg-cockpit-panel/50 border border-cockpit-border border-dashed rounded-2xl p-6 relative overflow-hidden opacity-70">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/20">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <h3 className="text-lg font-black tracking-tight mb-2">Brand Audio DNA</h3>
                <p className="text-sm text-cockpit-subtext leading-relaxed mb-6">
                  Save preferred voice actors, musical genres, and pacing to ensure all generated audio matches your brand.
                </p>
                <div className="inline-block px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black uppercase tracking-widest rounded border border-blue-500/20">
                  Coming Soon
                </div>
              </div>
            </motion.div>
          )}

          {/* --- MUSIC GENERATOR --- */}
          {activeTool === 'music' && (
            <motion.div 
              key="music"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-cockpit-panel border border-cockpit-border rounded-2xl p-6">
                  <h3 className="text-lg font-black tracking-tight mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                    Track Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Prompt</label>
                      <textarea
                        value={musicPrompt}
                        onChange={(e) => setMusicPrompt(e.target.value)}
                        placeholder="e.g., An upbeat electronic track for a tech product launch, featuring driving synths and a punchy bassline..."
                        className="w-full h-32 bg-black/50 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Model</label>
                      <div className="flex gap-4">
                        <button
                          onClick={() => setMusicModel('lyria-3-clip-preview')}
                          className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${
                            musicModel === 'lyria-3-clip-preview' 
                              ? 'bg-purple-600/20 border-purple-500 text-purple-300' 
                              : 'bg-black/50 border-white/10 text-zinc-400 hover:bg-white/5'
                          }`}
                        >
                          Lyria Clip (30s)
                        </button>
                        <button
                          onClick={() => setMusicModel('lyria-3-pro-preview')}
                          className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${
                            musicModel === 'lyria-3-pro-preview' 
                              ? 'bg-purple-600/20 border-purple-500 text-purple-300' 
                              : 'bg-black/50 border-white/10 text-zinc-400 hover:bg-white/5'
                          }`}
                        >
                          Lyria Pro (Full Track)
                        </button>
                      </div>
                    </div>

                    {musicError && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
                        {musicError}
                      </div>
                    )}

                    <button
                      onClick={handleGenerateMusic}
                      disabled={isGeneratingMusic || !musicPrompt.trim()}
                      className="w-full py-4 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
                    >
                      {isGeneratingMusic ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Generating Track...
                        </>
                      ) : (
                        <>
                          Generate Track
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-cockpit-panel border border-cockpit-border rounded-2xl p-6 min-h-[300px] flex flex-col">
                  <h3 className="text-lg font-black tracking-tight mb-4">Output</h3>
                  
                  <div className="flex-1 flex flex-col items-center justify-center bg-black/30 rounded-xl border border-white/5 p-6">
                    {isGeneratingMusic ? (
                      <div className="text-center">
                        <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-xs font-bold text-purple-400 uppercase tracking-widest animate-pulse">Synthesizing Audio...</p>
                      </div>
                    ) : musicAudioUrl ? (
                      <div className="w-full space-y-6">
                        <div className="w-full h-24 bg-gradient-to-r from-purple-900/40 to-indigo-900/40 rounded-xl border border-purple-500/20 flex items-center justify-center overflow-hidden relative">
                          {/* Fake waveform visualizer */}
                          <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-50">
                            {[...Array(30)].map((_, i) => (
                              <div key={i} className="w-1 bg-purple-400 rounded-full" style={{ height: `${Math.max(10, Math.random() * 80)}%` }}></div>
                            ))}
                          </div>
                        </div>
                        <audio controls src={musicAudioUrl} className="w-full outline-none" />
                        
                        {musicLyrics && (
                          <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
                            <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Generated Lyrics</h4>
                            <p className="text-sm text-zinc-300 whitespace-pre-wrap font-medium">{musicLyrics}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center text-zinc-600">
                        <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                        <p className="text-xs font-bold uppercase tracking-widest">Awaiting Prompt</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- TTS GENERATOR --- */}
          {activeTool === 'tts' && (
            <motion.div 
              key="tts"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-cockpit-panel border border-cockpit-border rounded-2xl p-6">
                  <h3 className="text-lg font-black tracking-tight mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    Voiceover Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Script</label>
                      <textarea
                        value={ttsPrompt}
                        onChange={(e) => setTtsPrompt(e.target.value)}
                        placeholder="Enter the text you want to convert to speech..."
                        className="w-full h-32 bg-black/50 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Voice Profile</label>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'].map((voice) => (
                          <button
                            key={voice}
                            onClick={() => setTtsVoice(voice)}
                            className={`py-3 px-2 rounded-xl border text-sm font-bold transition-all ${
                              ttsVoice === voice 
                                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' 
                                : 'bg-black/50 border-white/10 text-zinc-400 hover:bg-white/5'
                            }`}
                          >
                            {voice}
                          </button>
                        ))}
                      </div>
                    </div>

                    {ttsError && (
                      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
                        {ttsError}
                      </div>
                    )}

                    <button
                      onClick={handleGenerateTTS}
                      disabled={isGeneratingTTS || !ttsPrompt.trim()}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                    >
                      {isGeneratingTTS ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Generating Audio...
                        </>
                      ) : (
                        <>
                          Generate Voiceover
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-cockpit-panel border border-cockpit-border rounded-2xl p-6 min-h-[300px] flex flex-col">
                  <h3 className="text-lg font-black tracking-tight mb-4">Output</h3>
                  
                  <div className="flex-1 flex flex-col items-center justify-center bg-black/30 rounded-xl border border-white/5 p-6">
                    {isGeneratingTTS ? (
                      <div className="text-center">
                        <div className="w-16 h-16 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest animate-pulse">Synthesizing Voice...</p>
                      </div>
                    ) : ttsAudioUrl ? (
                      <div className="w-full space-y-6">
                        <div className="w-full h-24 bg-gradient-to-r from-emerald-900/40 to-teal-900/40 rounded-xl border border-emerald-500/20 flex items-center justify-center overflow-hidden relative">
                          {/* Fake waveform visualizer */}
                          <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-50">
                            {[...Array(30)].map((_, i) => (
                              <div key={i} className="w-1 bg-emerald-400 rounded-full" style={{ height: `${Math.max(10, Math.random() * 80)}%` }}></div>
                            ))}
                          </div>
                        </div>
                        <audio controls src={ttsAudioUrl} className="w-full outline-none" />
                      </div>
                    ) : (
                      <div className="text-center text-zinc-600">
                        <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                        <p className="text-xs font-bold uppercase tracking-widest">Awaiting Script</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
