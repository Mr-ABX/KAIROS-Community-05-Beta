
import React, { useState } from 'react';
import { Button } from './Button';

interface SystemLogProps {
    onReturn: () => void;
}

type LogType = 'update' | 'fix' | 'roadmap';

const LOG_ENTRIES = [
    // --- WHAT'S NEW (Updates) ---
    {
        id: 'new-1',
        type: 'update',
        date: 'Dec 07, 2025',
        version: 'v4.0.0',
        title: 'Ultra-Real Render Engine',
        description: 'Deployed the Gemini 3 Pro pipeline for hyper-realistic skin textures, subsurface scattering, and analog film grain simulation in Studio mode.',
        tags: ['Studio', 'Rendering', 'Major']
    },
    {
        id: 'new-2',
        type: 'update',
        date: 'Dec 07, 2025',
        version: 'v6.9.1',
        title: 'Enhanced DNA Vault Integration',
        description: 'Deep integration of Brand DNA across all modules. Assets are now automatically injected into context windows for Studio, Copy Forge, and Strategy Hub.',
        tags: ['Core', 'DNA']
    },
    {
        id: 'new-3',
        type: 'update',
        date: 'Dec 06, 2025',
        version: 'v6.9.0',
        title: 'Studio Carousel Mode',
        description: 'New narrative engine for creating multi-slide carousels. Includes visual consistency locking and sequential storytelling tools.',
        tags: ['Studio', 'Social']
    },
    {
        id: 'new-4',
        type: 'update',
        date: 'Dec 06, 2025',
        version: 'v6.8.8',
        title: 'Live Mode (Beta)',
        description: 'Real-time generation canvas. Sketch structures and see photorealistic interpretations update instantly (500ms latency).',
        tags: ['Beta', 'Real-Time']
    },
    {
        id: 'new-5',
        type: 'update',
        date: 'Dec 05, 2025',
        version: 'v6.8.5',
        title: 'ONX Creator Intelligence',
        description: 'Added "Content Creator" mode to the AI Assistant. Specialized in viral hooks, trend analysis, and high-engagement social strategy.',
        tags: ['AI Agent', 'Strategy']
    },
    {
        id: 'new-6',
        type: 'update',
        date: 'Dec 05, 2025',
        version: 'v6.8.0',
        title: 'KAI System Enhancements',
        description: 'Upgraded the global KAI assistant with better context awareness of the current active module and user session history.',
        tags: ['UX', 'Assistant']
    },

    // --- FIXES ---
    {
        id: 'fix-1',
        type: 'fix',
        date: 'Dec 07, 2025',
        version: 'Patch 42',
        title: 'Canvas Jitter Correction',
        description: 'Fixed a critical regression where the painting canvas would flicker when zooming in past 300%. Stabilized coordinate mapping.',
        tags: ['Studio', 'Critical']
    },
    {
        id: 'fix-2',
        type: 'fix',
        date: 'Dec 07, 2025',
        version: 'Patch 41',
        title: 'High-Res Export Memory Leak',
        description: 'Resolved a memory overflow issue when exporting 4K assets from the Studio while multiple layers were active.',
        tags: ['Performance']
    },
    {
        id: 'fix-3',
        type: 'fix',
        date: 'Dec 06, 2025',
        version: 'Patch 40',
        title: 'Mobile Viewport Stabilization',
        description: 'Fixed layout shifting on iPad Pro devices when the virtual keyboard was toggled in the Strategy Hub.',
        tags: ['Mobile', 'UI']
    },
    {
        id: 'fix-4',
        type: 'fix',
        date: 'Dec 06, 2025',
        version: 'Patch 39',
        title: 'Asset Persistence Logic',
        description: 'Fixed an issue where "Starred" assets in the Media Vault would occasionally revert to "Draft" status after a hard refresh.',
        tags: ['Data', 'Vault']
    },
    {
        id: 'fix-5',
        type: 'fix',
        date: 'Dec 05, 2025',
        version: 'Patch 38',
        title: 'Text Overlay Drag Precision',
        description: 'Improved the hit-box accuracy for text elements in the Studio Canvas. Dragging small text is now 40% more precise.',
        tags: ['UX', 'Studio']
    },
    {
        id: 'fix-6',
        type: 'fix',
        date: 'Dec 05, 2025',
        version: 'Patch 37',
        title: 'Undo/Redo State Serialization',
        description: 'Fixed a bug where the Undo stack would lose track of layer opacity changes. State history is now fully serialized.',
        tags: ['Logic', 'Studio']
    },
    {
        id: 'fix-7',
        type: 'fix',
        date: 'Dec 04, 2025',
        version: 'Patch 36',
        title: 'Dark Mode Contrast Balancing',
        description: 'Adjusted zinc-950/900 ratios in the sidebar to improve readability of inactive menu items on OLED screens.',
        tags: ['UI', 'A11y']
    },
    {
        id: 'fix-8',
        type: 'fix',
        date: 'Dec 04, 2025',
        version: 'Patch 35',
        title: 'API Latency Handshake',
        description: 'Optimized the initial handshake with the Gemini API to reduce "Cold Start" generation time by 1.2s.',
        tags: ['Network', 'API']
    },
    {
        id: 'fix-9',
        type: 'fix',
        date: 'Dec 03, 2025',
        version: 'Patch 34',
        title: 'Sidebar Collapse Animation',
        description: 'Smoothed out the physics curve for the collapsible sidebar in the Studio. Eliminated frame drops during transition.',
        tags: ['Animation']
    },
    {
        id: 'fix-10',
        type: 'fix',
        date: 'Dec 03, 2025',
        version: 'Patch 33',
        title: 'Font Rendering on Windows',
        description: 'Fixed sub-pixel antialiasing issues for the "Inter" font family on Windows Chrome browsers.',
        tags: ['Rendering']
    },
    {
        id: 'fix-11',
        type: 'fix',
        date: 'Dec 02, 2025',
        version: 'Patch 32',
        title: 'Dropzone Sensitivity',
        description: 'Reduced false positives when dragging files over the Studio canvas. Dropzone now requires a 200ms hover confirmation.',
        tags: ['UX']
    },
    {
        id: 'fix-12',
        type: 'fix',
        date: 'Dec 02, 2025',
        version: 'Patch 31',
        title: 'Layer Opacity Rendering',
        description: 'Fixed a composite bug where 0% opacity layers were still intercepting pointer events.',
        tags: ['Canvas']
    },

    // --- UPCOMING (Roadmap) ---
    { id: 'up-1', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Auto-DNA Website Fetcher', description: 'Automatically scrape and build a Brand DNA profile by analyzing a provided website URL.', tags: ['Automation'] },
    { id: 'up-2', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Design Lab', description: 'Dedicated vector manipulation environment for UI layouts and Icon Sets.', tags: ['New Module'] },
    { id: 'up-3', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'S-Editor', description: 'Advanced vector-based schematic editor for precision layout control.', tags: ['New Module'] },
    { id: 'up-4', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Motion Mode 2.0', description: 'Full video suite with advanced keyframing and timeline management.', tags: ['Video'] },
    { id: 'up-5', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Video & Animation Suite', description: 'Comprehensive tools for character animation and scene kinetics.', tags: ['Video'] },
    { id: 'up-6', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Cinematic Grade Presets', description: 'Premade video effect stacks for instant Hollywood-grade color grading.', tags: ['Assets'] },
    { id: 'up-7', type: 'roadmap', date: 'Q1 2026', version: 'Future', title: 'Casting: New Models', description: 'Expansion of the Virtual Model roster with 20+ new diverse archetypes.', tags: ['Content'] },
    { id: 'up-8', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'Library of Premade Prompts', description: 'Community-driven database of high-performance prompt templates.', tags: ['Community'] },
    { id: 'up-9', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'Advanced SFX Interaction', description: 'Audio-reactive animation generation triggered by sound files.', tags: ['Audio'] },
    { id: 'up-10', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'Automated Workflows', description: 'Chain multiple generation tasks into a single click macro.', tags: ['Productivity'] },
    { id: 'up-11', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'Interactive Tutorials', description: 'Gamified onboarding missions to master the Cockpit tools.', tags: ['Learning'] },
    { id: 'up-12', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'KAI Neuro-Link', description: 'Advanced conversational memory for long-term project context.', tags: ['AI'] },
    { id: 'up-13', type: 'roadmap', date: 'Q2 2026', version: 'Future', title: 'New Studio Modes', description: 'Introducing "Packshot Automator" and "Lifestyle Blender" modes.', tags: ['Studio'] },
    { id: 'up-14', type: 'roadmap', date: 'Q3 2026', version: 'Future', title: 'Studio Stability Core', description: 'Complete rewrite of the canvas engine for 60fps performance on 8K assets.', tags: ['Core'] },
    { id: 'up-15', type: 'roadmap', date: 'Q3 2026', version: 'Future', title: 'Creator Mode Enhancements', description: 'Direct integration with TikTok and Instagram APIs for publishing.', tags: ['Social'] },
];

export const SystemLog: React.FC<SystemLogProps> = ({ onReturn }) => {
    const [activeTab, setActiveTab] = useState<LogType>('update');

    const filteredLogs = LOG_ENTRIES.filter(log => log.type === activeTab);

    return (
        <div className="h-full w-full bg-[#050507] flex flex-col overflow-hidden animate-in fade-in duration-500 font-sans">
            
            {/* HEADER */}
            <div className="h-20 border-b border-zinc-800 flex items-center justify-between px-12 shrink-0 bg-zinc-950/50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xl shadow-lg">
                        📡
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-white uppercase tracking-tighter">System Log</h1>
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Version History & Roadmap</p>
                    </div>
                </div>
                <Button onClick={onReturn} variant="ghost" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white border-zinc-800">
                    Return to Command
                </Button>
            </div>

            <div className="flex-1 flex overflow-hidden">
                
                {/* SIDEBAR NAVIGATION */}
                <div className="w-64 border-r border-zinc-800 p-6 flex flex-col gap-2 shrink-0 bg-zinc-950/30">
                    <div className="text-[9px] font-bold text-zinc-600 uppercase tracking-[0.2em] mb-4 px-2">Transmission Type</div>
                    
                    <button 
                        onClick={() => setActiveTab('update')}
                        className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 transition-all ${
                            activeTab === 'update' 
                            ? 'bg-zinc-800 border-indigo-500/50 text-white shadow-lg' 
                            : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
                        }`}
                    >
                        <div className={`w-2 h-2 rounded-full ${activeTab === 'update' ? 'bg-indigo-500 animate-pulse' : 'bg-zinc-700'}`}></div>
                        <span className="text-xs font-bold uppercase tracking-wide">What's New</span>
                    </button>

                    <button 
                        onClick={() => setActiveTab('fix')}
                        className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 transition-all ${
                            activeTab === 'fix' 
                            ? 'bg-zinc-800 border-emerald-500/50 text-white shadow-lg' 
                            : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
                        }`}
                    >
                        <div className={`w-2 h-2 rounded-full ${activeTab === 'fix' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'}`}></div>
                        <span className="text-xs font-bold uppercase tracking-wide">System Fixes</span>
                    </button>

                    <button 
                        onClick={() => setActiveTab('roadmap')}
                        className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 transition-all ${
                            activeTab === 'roadmap' 
                            ? 'bg-zinc-800 border-amber-500/50 text-white shadow-lg' 
                            : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
                        }`}
                    >
                        <div className={`w-2 h-2 rounded-full ${activeTab === 'roadmap' ? 'bg-amber-500 animate-pulse' : 'bg-zinc-700'}`}></div>
                        <span className="text-xs font-bold uppercase tracking-wide">Upcoming</span>
                    </button>
                </div>

                {/* MAIN CONTENT FEED */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-12">
                    <div className="max-w-4xl mx-auto space-y-8">
                        {filteredLogs.map((log, index) => (
                            <div 
                                key={log.id} 
                                className="relative pl-8 border-l border-zinc-800 animate-in slide-in-from-bottom-4 duration-700"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Timeline Node */}
                                <div className={`absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full border-2 border-[#050507] ${
                                    log.type === 'update' ? 'bg-indigo-500' : 
                                    log.type === 'fix' ? 'bg-emerald-500' : 
                                    'bg-amber-500'
                                }`}></div>

                                <div className="flex items-baseline gap-4 mb-2">
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                                        log.type === 'update' ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10' :
                                        log.type === 'fix' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' :
                                        'text-amber-400 border-amber-500/20 bg-amber-500/10'
                                    }`}>
                                        {log.version}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-500">{log.date}</span>
                                </div>

                                <h3 className="text-2xl font-bold text-white mb-3">{log.title}</h3>
                                <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl mb-4">{log.description}</p>

                                <div className="flex flex-wrap gap-2">
                                    {log.tags.map(tag => (
                                        <span key={tag} className="text-[9px] font-bold text-zinc-600 uppercase tracking-wider bg-zinc-900 px-2 py-1 rounded">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {filteredLogs.length === 0 && (
                            <div className="text-center py-20 opacity-50">
                                <span className="text-4xl block mb-4">📭</span>
                                <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">No logs found for this category</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
