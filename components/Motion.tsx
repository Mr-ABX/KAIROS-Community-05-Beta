
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';
import { generateKeyframes, generateVeoVideo, generateNextFrame } from '../services/geminiService';
import { SectionHeader } from './StudioShared';
import { useToast } from './ToastSystem';
import { MotionDevOverlay } from './MotionDevOverlay';

interface MotionProps {
    onConsumeCredits: (amount: number) => void;
    userCredits: number;
}

const VEO_PRESETS = [
    { id: 'cinematic', label: 'Cinematic Pan', icon: '🎥', desc: 'Slow, smooth camera movement' },
    { id: 'orbit', label: 'Orbit / 360', icon: '🔄', desc: 'Rotate around the subject' },
    { id: 'bullet', label: 'Bullet Time', icon: '⚡', desc: 'Frozen time, moving camera' },
    { id: 'zoom', label: 'Crash Zoom', icon: '🔍', desc: 'Fast dynamic zoom in/out' },
    { id: 'dolly', label: 'Dolly Zoom', icon: '😵', desc: 'Vertigo effect' },
    { id: 'handheld', label: 'Handheld', icon: '🫨', desc: 'Realistic shaky cam' },
];

const VIDEO_STYLES = [
    { id: 'ad', label: 'Commercial Ad', icon: '📺', desc: 'High-contrast, glossy, scroll-stopping visual appeal.' },
    { id: 'cinematic', label: 'Cinematic Intro', icon: '🎬', desc: 'Moody lighting, dramatic angles, narrative feel.' },
    { id: 'social', label: 'Social Viral', icon: '🔥', desc: 'Bright, punchy, fast-paced aesthetic for TikTok/Reels.' },
    { id: 'product', label: 'E-Com Showcase', icon: '🛍️', desc: 'Clean studio background, focus purely on product details.' },
    { id: 'artistic', label: 'Abstract Art', icon: '🎨', desc: 'Surreal, dreamlike, fluid motion and physics.' }
];

const ASPECT_RATIOS = [
    { id: '16:9', label: '16:9 (Landscape)' },
    { id: '9:16', label: '9:16 (Vertical)' },
    { id: '1:1', label: '1:1 (Square)' },
    { id: '4:5', label: '4:5 (Portrait)' }
];

export const Motion: React.FC<MotionProps> = ({ onConsumeCredits, userCredits }) => {
    // --- LOCK STATE FOR DEV OVERLAY ---
    const [showOverlay, setShowOverlay] = useState(true);

    const [subTab, setSubTab] = useState<'sequencer' | 'veo'>('sequencer');
    const [prompt, setPrompt] = useState('');
    const [startImage, setStartImage] = useState<string | null>(null);
    const [endImage, setEndImage] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingStep, setProcessingStep] = useState<number>(0); 
    const { addToast } = useToast();
    
    const [duration, setDuration] = useState(10);
    const [interval, setInterval] = useState(2);
    const [videoStyle, setVideoStyle] = useState(VIDEO_STYLES[0]);
    const [aspectRatio, setAspectRatio] = useState('16:9');
    const [generationMode, setGenerationMode] = useState<'strip' | 'sequential'>('sequential');
    
    const [generatedFrames, setGeneratedFrames] = useState<string[]>([]);
    const [selectedFrameIndex, setSelectedFrameIndex] = useState<number>(0);

    const [selectedPreset, setSelectedPreset] = useState(VEO_PRESETS[0]);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    // Dropdown state for Video Style
    const [isVideoStyleDropdownOpen, setIsVideoStyleDropdownOpen] = useState(false);
    const videoStyleDropdownRef = useRef<HTMLDivElement>(null);

    const startInputRef = useRef<HTMLInputElement>(null);
    const endInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (videoStyleDropdownRef.current && !videoStyleDropdownRef.current.contains(e.target as Node)) {
                setIsVideoStyleDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isStart: boolean) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (isStart) {
                    setStartImage(ev.target?.result as string);
                    setGeneratedFrames([]);
                }
                else setEndImage(ev.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const sliceImageStrip = (dataUrl: string, count: number): Promise<string[]> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const frameWidth = img.width / count;
                const frameHeight = img.height;
                const frames: string[] = [];
                for (let i = 0; i < count; i++) {
                    const canvas = document.createElement('canvas');
                    canvas.width = frameWidth;
                    canvas.height = frameHeight;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, i * frameWidth, 0, frameWidth, frameHeight, 0, 0, canvas.width, canvas.height);
                        frames.push(canvas.toDataURL('image/png'));
                    }
                }
                resolve(frames);
            };
            img.src = dataUrl;
        });
    };

    const handleGenerate = async () => {
        if (!startImage) {
            addToast("Please upload a Start Frame first.", 'error');
            return;
        }

        const cost = subTab === 'veo' ? 50 : 10;
        if (userCredits < cost) {
            addToast(`Insufficient Energy. Required: ${cost} credits. Please refuel in settings.`, 'error');
            return;
        }

        setIsProcessing(true);
        setProcessingStep(0);
        
        try {
            if (subTab === 'sequencer') {
                const frameCount = Math.floor(duration / interval);
                if (generationMode === 'strip') {
                    setProcessingStep(1); 
                    const stripResult = await generateKeyframes(
                        prompt, startImage, endImage, duration, interval, videoStyle.label, aspectRatio
                    );
                    const frames = await sliceImageStrip(stripResult, frameCount);
                    setGeneratedFrames(frames);
                    setSelectedFrameIndex(0);
                } else {
                    const newFrames = [startImage];
                    setGeneratedFrames(newFrames);
                    for (let i = 1; i < frameCount; i++) {
                        setProcessingStep(i + 1); 
                        const previousFrame = newFrames[i-1];
                        const nextFrame = await generateNextFrame(
                            previousFrame, prompt, i, frameCount, endImage, videoStyle.label, aspectRatio
                        );
                        newFrames.push(nextFrame);
                        setGeneratedFrames([...newFrames]); 
                        setSelectedFrameIndex(i);
                    }
                }
                onConsumeCredits(10);
            } else {
                if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
                     await window.aistudio.openSelectKey();
                }
                const uri = await generateVeoVideo(prompt, startImage, selectedPreset.label);
                const userKey = localStorage.getItem('kairos_user_api_key') || process.env.API_KEY || '';
                setVideoUrl(`${uri}&key=${userKey}`); 
                onConsumeCredits(50);
            }
        } catch (err: any) {
            console.error("Motion Generation Error:", err);
            const errorStr = JSON.stringify(err);
            if (errorStr.includes("403") || errorStr.includes("PERMISSION_DENIED")) {
                if (window.aistudio) {
                    try { await window.aistudio.openSelectKey(); } catch (e) { addToast("Permission Denied (403).", 'error'); }
                } else { addToast("Permission Denied (403).", 'error'); }
            } else { addToast("Generation failed.", 'error'); }
        } finally {
            setIsProcessing(false);
            setProcessingStep(0);
        }
    };

    const downloadFrame = (url: string, index: number) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = `frame_${index + 1}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const totalFrames = Math.floor(duration / interval);
    const frameSlots = Array.from({ length: totalFrames }, (_, i) => i);

    return (
        <div className="flex h-full bg-cockpit-bg relative">
            
            {/* DEV OVERLAY */}
            {showOverlay && <MotionDevOverlay onUnlock={() => setShowOverlay(false)} />}

            {/* --- MAIN CONTENT BELOW --- */}
            <div className="w-[300px] bg-[#0c0c0e] border-r border-cockpit-border flex flex-col shrink-0 shadow-xl z-20">
                <div className="p-4 border-b border-cockpit-border bg-zinc-950/50 backdrop-blur sticky top-0 z-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-pink-500/10 rounded-md border border-pink-500/20">
                                <svg className="w-4 h-4 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                            </div>
                            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Motion Lab</span>
                        </div>
                        <span className="text-[9px] font-bold bg-pink-500/10 text-pink-400 px-1.5 py-0.5 rounded border border-pink-500/20 tracking-wider">BETA</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-8">
                     <div>
                        <SectionHeader title={subTab === 'sequencer' ? 'Start Frame (Required)' : 'Reference Asset'} />
                        <div onClick={() => startInputRef.current?.click()} className={`h-40 border border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group relative overflow-hidden ${startImage ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/50'}`}>
                            {startImage ? (
                                <>
                                    <img src={startImage} className="w-full h-full object-contain p-2" alt="Ref" />
                                    <div className="absolute top-2 left-2 bg-green-500/20 border border-green-500/30 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded">START</div>
                                    <button onClick={(e) => { e.stopPropagation(); setStartImage(null); }} className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 text-white rounded-full transition-colors opacity-0 group-hover:opacity-100"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                                </>
                            ) : (
                                <div className="text-center text-zinc-500 group-hover:text-zinc-300"><div className="w-8 h-8 rounded-lg bg-zinc-800/50 flex items-center justify-center mx-auto mb-2 border border-zinc-700"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div><span className="text-[9px] uppercase font-bold tracking-wide">Upload Source</span></div>
                            )}
                            <input type="file" ref={startInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, true)} />
                        </div>
                    </div>

                    {subTab === 'sequencer' && (
                        <div className="animate-in slide-in-from-left-4">
                            <SectionHeader title="End Frame (Optional)" />
                            <div onClick={() => endInputRef.current?.click()} className={`h-40 border border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group relative overflow-hidden ${endImage ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-800 bg-zinc-900/10 hover:bg-zinc-900/30'}`}>
                                {endImage ? (
                                    <>
                                        <img src={endImage} className="w-full h-full object-contain p-2" alt="Ref" />
                                        <div className="absolute top-2 left-2 bg-pink-500/20 border border-pink-500/30 text-pink-400 text-[9px] font-bold px-1.5 py-0.5 rounded">END</div>
                                        <button onClick={(e) => { e.stopPropagation(); setEndImage(null); }} className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 text-white rounded-full transition-colors opacity-0 group-hover:opacity-100"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                                    </>
                                ) : (
                                    <div className="text-center text-zinc-600 group-hover:text-zinc-500"><span className="text-2xl mb-2 block opacity-50">🏁</span><span className="text-[9px] uppercase font-bold tracking-wide">Add Target Frame</span></div>
                                )}
                                <input type="file" ref={endInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, false)} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col min-w-0 bg-[#0c0c0e] relative z-10">
                <div className="h-14 border-b border-cockpit-border flex items-center justify-between px-6 bg-[#0c0c0e] z-20">
                     <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800 shadow-sm">
                        <button onClick={() => setSubTab('sequencer')} className={`px-4 py-1.5 rounded-[6px] text-[10px] font-bold tracking-widest uppercase transition-all ${subTab === 'sequencer' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Sequencer</button>
                        <button onClick={() => setSubTab('veo')} className={`px-4 py-1.5 rounded-[6px] text-[10px] font-bold tracking-widest uppercase transition-all ${subTab === 'veo' ? 'bg-pink-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Video Studio</button>
                     </div>
                     
                     {/* DEV TOGGLE BUTTON */}
                     {!showOverlay && (
                         <button 
                            onClick={() => setShowOverlay(true)} 
                            className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[9px] font-bold text-zinc-500 hover:text-white uppercase tracking-widest transition-colors"
                         >
                             Dev: Relock
                         </button>
                     )}
                </div>

                <div className="flex-1 bg-black relative flex flex-col overflow-hidden">
                    <div className="absolute inset-0 pointer-events-none opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                    {isProcessing && (
                        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm transition-opacity">
                            <div className="text-center bg-zinc-900 p-6 rounded-xl border border-zinc-800 shadow-2xl">
                                <div className="w-12 h-12 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
                                <h3 className="text-white font-bold tracking-widest uppercase text-sm">Processing Motion</h3>
                                {processingStep > 0 && <p className="text-zinc-400 text-xs mt-2 font-mono">Step {processingStep} / {totalFrames}...</p>}
                            </div>
                        </div>
                    )}

                    <div className="flex-1 relative flex items-center justify-center p-8 overflow-hidden">
                        {subTab === 'sequencer' && (
                            generatedFrames.length > 0 ? (
                                <div className="w-full h-full flex flex-col items-center animate-in zoom-in-95 duration-500">
                                    <div className="flex-1 w-full flex items-center justify-center mb-6 relative">
                                        <div className="relative max-h-full aspect-video border border-zinc-800 rounded-xl overflow-hidden shadow-2xl bg-zinc-900">
                                            <img src={generatedFrames[selectedFrameIndex]} alt={`Frame ${selectedFrameIndex + 1}`} className="w-full h-full object-contain" />
                                            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-2 py-1 rounded border border-white/10 text-[10px] font-mono text-white">FRAME {selectedFrameIndex + 1}</div>
                                            <button onClick={() => downloadFrame(generatedFrames[selectedFrameIndex], selectedFrameIndex)} className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-zinc-700 text-white rounded-lg transition-colors border border-white/10"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg></button>
                                        </div>
                                    </div>
                                    <div className="w-full max-w-5xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-2xl p-2 overflow-x-auto custom-scrollbar">
                                        <div className="flex gap-2 pb-1">
                                            {generatedFrames.map((frame, i) => (
                                                <button key={i} onClick={() => setSelectedFrameIndex(i)} className={`relative flex-shrink-0 w-24 aspect-video rounded-lg overflow-hidden border-2 transition-all group ${selectedFrameIndex === i ? 'border-pink-500 ring-2 ring-pink-500/20 scale-105 z-10' : 'border-transparent opacity-60 hover:opacity-100 hover:border-zinc-600'}`}><img src={frame} className="w-full h-full object-cover" /><div className="absolute bottom-0 left-0 right-0 bg-black/70 text-[8px] text-center text-zinc-400 font-mono py-0.5">{i + 1}</div></button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full max-w-5xl opacity-50">
                                    <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
                                        {frameSlots.map((f, i) => (
                                            <div key={i} className="flex-shrink-0 w-48 aspect-video bg-zinc-900/50 border border-zinc-800 rounded-lg flex items-center justify-center relative overflow-hidden group">
                                                {i === 0 && startImage ? <img src={startImage} className="w-full h-full object-cover opacity-80" /> : <div className="text-zinc-700 text-xs font-mono">{i === 0 ? 'START' : `FRAME ${i+1}`}</div>}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-center mt-12"><span className="text-4xl block mb-4 opacity-50">🎬</span><div className="text-sm font-bold uppercase tracking-widest text-zinc-500">Ready to animate</div></div>
                                </div>
                            )
                        )}
                        {subTab === 'veo' && (
                            videoUrl ? (
                                <div className="aspect-video w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl border border-zinc-800 relative group"><video src={videoUrl} controls autoPlay loop className="w-full h-full" /></div>
                            ) : (
                                <div className="text-center opacity-30 select-none"><div className="w-24 h-24 rounded-3xl bg-zinc-900/50 border border-zinc-800 flex items-center justify-center mx-auto mb-6"><span className="text-4xl filter grayscale">🎥</span></div><div className="text-sm font-bold uppercase tracking-widest text-zinc-500">Ready to Generate Video</div></div>
                            )
                        )}
                    </div>
                </div>
            </div>

            <div className="w-[340px] bg-cockpit-bg border-l border-cockpit-border flex flex-col z-20 shrink-0 shadow-xl">
                 <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-8">
                    {subTab === 'sequencer' && (
                        <div className="space-y-6">
                            
                            {/* VIDEO STYLE DROPDOWN */}
                            <div className="relative" ref={videoStyleDropdownRef}>
                                <SectionHeader title="Video Style" />
                                <button
                                    onClick={() => setIsVideoStyleDropdownOpen(!isVideoStyleDropdownOpen)}
                                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-lg shrink-0">
                                            {videoStyle.icon}
                                        </div>
                                        <div className="text-left overflow-hidden">
                                            <div className="text-xs font-bold text-gray-200 truncate">{videoStyle.label}</div>
                                            <div className="text-[9px] text-zinc-500 truncate max-w-[150px]">{videoStyle.desc}</div>
                                        </div>
                                    </div>
                                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isVideoStyleDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </button>

                                {isVideoStyleDropdownOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-2 p-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[300px] overflow-y-auto custom-scrollbar">
                                        <div className="grid grid-cols-1 gap-1">
                                            {VIDEO_STYLES.map((style) => (
                                                <button
                                                    key={style.id}
                                                    onClick={() => { setVideoStyle(style); setIsVideoStyleDropdownOpen(false); }}
                                                    className={`w-full flex items-center gap-3 p-2 rounded-lg border transition-all text-left ${
                                                        videoStyle.id === style.id
                                                        ? 'bg-zinc-800 border-zinc-600 shadow-sm'
                                                        : 'bg-transparent border-transparent hover:bg-zinc-900 hover:border-zinc-800'
                                                    }`}
                                                >
                                                    <div className="text-lg w-6 text-center">{style.icon}</div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-gray-200">{style.label}</div>
                                                        <div className="text-[8px] text-zinc-500 leading-tight">{style.desc}</div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <SectionHeader title="Output Config" />
                            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-5">
                                <div>
                                    <span className="text-[9px] font-bold text-zinc-500 uppercase block mb-2">Aspect Ratio</span>
                                    <div className="grid grid-cols-2 gap-1.5">{ASPECT_RATIOS.map(ratio => <button key={ratio.id} onClick={() => setAspectRatio(ratio.id)} className={`px-2 py-1.5 rounded text-[9px] font-bold border transition-all ${aspectRatio === ratio.id ? 'bg-zinc-800 border-white/20 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}>{ratio.label}</button>)}</div>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                                    <div className="group relative"><div className="flex justify-between text-[9px] font-bold text-zinc-500 mb-1"><span>Duration</span><span className="text-white font-mono">{duration}s</span></div><input type="range" min="5" max="30" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-500" /></div>
                                    <div className="group relative"><div className="flex justify-between text-[9px] font-bold text-zinc-500 mb-1"><span>Interval</span><span className="text-white font-mono">{interval}s</span></div><input type="range" min="1" max="5" value={interval} onChange={(e) => setInterval(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-500" /></div>
                                </div>
                            </div>
                        </div>
                    )}
                    {subTab === 'veo' && (
                        <div className="space-y-6">
                            <div><SectionHeader title="Camera Movement" /><div className="grid grid-cols-2 gap-2">{VEO_PRESETS.map(preset => <button key={preset.id} onClick={() => setSelectedPreset(preset)} className={`p-3 rounded-lg border text-left transition-all group ${selectedPreset.id === preset.id ? 'bg-zinc-800 border-pink-500 shadow-md' : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700'}`}><div className="text-xl mb-2 grayscale group-hover:grayscale-0">{preset.icon}</div><div className={`text-[10px] font-bold uppercase ${selectedPreset.id === preset.id ? 'text-white' : 'text-zinc-400'}`}>{preset.label}</div></button>)}</div></div>
                        </div>
                    )}
                    <div><SectionHeader title="Motion Prompt" /><div className="relative"><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the sequence..." className="w-full h-32 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-sm text-gray-200 outline-none focus:border-pink-500 transition-all resize-none font-sans" /></div></div>
                 </div>
                 <div className="p-5 border-t border-cockpit-border bg-cockpit-bg z-10 flex flex-col gap-3">
                    <div className="flex items-center justify-between px-2">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Required Energy</span>
                        
                        {/* CHIP DESIGN FOR COST */}
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${subTab === 'veo' ? 'bg-pink-500/10 border-pink-500/20 text-pink-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                            <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            <span className="text-[10px] font-bold uppercase tracking-wide">{subTab === 'veo' ? 50 : 10} Credits</span>
                        </div>
                    </div>
                    <Button onClick={handleGenerate} isLoading={isProcessing} className="w-full py-4 uppercase tracking-widest font-bold text-xs bg-pink-600 hover:bg-pink-500">
                        {subTab === 'sequencer' ? 'Render Sequence' : 'Generate Video'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
