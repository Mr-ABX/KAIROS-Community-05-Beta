
import React from 'react';
import { Button } from './Button';

export const FlightManual: React.FC<{ onReturn: () => void }> = ({ onReturn }) => {
    
    const SidebarItem = ({ label, target, isSoon = false }: { label: string, target: string, isSoon?: boolean }) => (
        <a 
            href={`#${target}`}
            className={`block py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition-all border-l-2 pl-4 ${
                isSoon 
                ? 'text-zinc-700 pointer-events-none' 
                : 'text-zinc-500 hover:text-indigo-400 border-transparent hover:border-indigo-500'
            }`}
        >
            {label} {isSoon && <span className="text-[7px] bg-zinc-800 px-1 rounded ml-1 opacity-50">SOON</span>}
        </a>
    );

    const SectionTitle = ({ title, subtitle, module }: any) => (
        <div className="border-b border-zinc-800 pb-6 mb-10">
            <div className="flex items-center gap-3 mb-2">
                <span className="text-[10px] font-mono text-indigo-500 font-bold tracking-widest">{module}</span>
                <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase">{title}</h2>
            <p className="text-zinc-500 text-sm mt-2 font-medium">{subtitle}</p>
        </div>
    );

    const TabBox = ({ label, desc, icon, isSoon = false }: any) => (
        <div className={`p-5 rounded-2xl border transition-all ${isSoon ? 'bg-zinc-950/20 border-zinc-900 opacity-50' : 'bg-zinc-900/40 border-zinc-800 hover:border-indigo-500/30'}`}>
            <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">{icon}</span>
                <span className="text-[11px] font-bold text-white uppercase tracking-wider">{label}</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">{desc}</p>
        </div>
    );

    return (
        <div className="h-full w-full bg-[#09090b] flex overflow-hidden animate-in fade-in duration-700">
            
            {/* STICKY NAV SIDEBAR */}
            <div className="w-80 border-r border-zinc-800 flex flex-col shrink-0 p-8 pt-12 overflow-y-auto custom-scrollbar bg-zinc-950/30 backdrop-blur-md">
                <div className="mb-12">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl mb-4 flex items-center justify-center shadow-lg shadow-indigo-900/40">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    </div>
                    <h2 className="text-2xl font-black text-white tracking-tighter uppercase leading-none">Flight Manual</h2>
                    <p className="text-zinc-600 text-[10px] uppercase font-bold mt-2 tracking-widest">Pilot's Operating Handbook</p>
                </div>
                
                <nav className="space-y-10">
                    <div>
                        <div className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.2em] mb-4">I. Primary Systems</div>
                        <div className="space-y-1">
                            <SidebarItem label="The Creative Studio" target="studio" />
                            <SidebarItem label="The Sandbox" target="sandbox" />
                            <SidebarItem label="DNA Vault" target="dna" />
                        </div>
                    </div>
                    <div>
                        <div className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.2em] mb-4">II. Advanced Labs</div>
                        <div className="space-y-1">
                            <SidebarItem label="Casting & Bio-DNA" target="casting" />
                            <SidebarItem label="Copy Forge" target="copy" />
                            <SidebarItem label="Motion Dynamics" target="motion" />
                            <SidebarItem label="Design Lab" target="design" isSoon />
                        </div>
                    </div>
                    <div>
                        <div className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.2em] mb-4">III. Storage</div>
                        <div className="space-y-1">
                            <SidebarItem label="Media Archive" target="media" />
                        </div>
                    </div>
                </nav>
                
                <div className="mt-auto pt-10">
                    <Button onClick={onReturn} variant="secondary" className="w-full text-[10px] uppercase font-black tracking-widest py-4 border-zinc-800 hover:bg-zinc-900">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                        Return to Command
                    </Button>
                </div>
            </div>

            {/* MAIN GUIDE CONTENT */}
            <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth">
                <div className="max-w-5xl mx-auto py-24 px-16 space-y-40 pb-60">
                    
                    {/* SECTION: STUDIO */}
                    <section id="studio">
                        <SectionTitle 
                            module="SYSTEM_01" 
                            title="The Creative Studio" 
                            subtitle="The heart of the Cockpit. A high-fidelity pipeline for ad asset production." 
                        />
                        
                        <div className="grid grid-cols-2 gap-4 mb-12">
                            <TabBox label="Generate" icon="✨" desc="The base engine. Use prompts and project DNA to forge new concepts from scratch." />
                            <TabBox label="In-Paint" icon="🖌️" desc="Masked editing. Color over specific areas to change textures, items, or background elements." />
                            <TabBox label="Edit" icon="🛠️" desc="Global manipulation. Use 'Magic Tools' for liquify, color grading, and perspective warping." />
                            <TabBox label="Angles" icon="📐" desc="3D Re-shooting. Orbit the camera around your subject to get the perfect perspective." />
                            <TabBox label="Material" icon="🧬" desc="The Alchemist. Switch between Surface Texturing and Deep Structural Transmutation." />
                            <TabBox label="Upscale" icon="🔍" desc="Fidelity Injection. Enhance drafts to 4K resolution with denoising and sharpening." />
                            <TabBox label="Outpaint" icon="🖼️" desc="Canvas Expansion. Seamlessly grow the environment in any direction to fit banner sizes." />
                            <TabBox label="Relight" icon="💡" desc="Studio Matrix. Position Key and Rim lights in a 3D space to overhaul the atmosphere." />
                            <TabBox label="Live" icon="🔴" desc="Real-time session. Sketch structural lines and watch the AI render photorealism instantly." />
                            <TabBox label="Shots" icon="📸" desc="Automated multi-angle catalog shooting logic." isSoon />
                        </div>

                        <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-[32px] p-10 space-y-6 relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 blur-[80px]"></div>
                            <h4 className="text-lg font-bold text-white flex items-center gap-3">
                                <span className="text-indigo-400">⚡</span> Pro-Pilot Strategies
                            </h4>
                            <div className="grid grid-cols-2 gap-8 text-[12px] text-zinc-400 leading-relaxed">
                                <div className="space-y-4">
                                    <p><strong className="text-zinc-200">The Power Chain:</strong> Start with <span className="text-indigo-400">Generate</span> for the core idea, then move to <span className="text-indigo-400">Angles</span> to lock the shot, and finish with <span className="text-indigo-400">Relight</span> for the final commercial mood.</p>
                                    <p><strong className="text-zinc-200">Hybrid Editing:</strong> Use <span className="text-indigo-400">Inpaint</span> to add a product, then <span className="text-indigo-400">Material</span> in 'Deep Structure' mode to turn that product into liquid gold or organic stone.</p>
                                </div>
                                <div className="space-y-4">
                                    <p><strong className="text-zinc-200">Consistency Hack:</strong> Always keep <span className="text-indigo-400">Strict Consistency</span> ON in the Angles panel when reshooting products to ensure logos and geometry don't drift.</p>
                                    <p><strong className="text-zinc-200">Live Wireframing:</strong> Use <span className="text-indigo-400">Live Mode</span> with a 'Structure' reference mode to iterate on composition before committing to a high-res generation.</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* SECTION: SANDBOX */}
                    <section id="sandbox">
                        <SectionTitle 
                            module="SYSTEM_02" 
                            title="The Sandbox" 
                            subtitle="A specialized environment for creative experimentation and raw testing." 
                        />
                        <div className="p-8 bg-zinc-900 border border-zinc-800 rounded-3xl flex gap-10 items-center">
                            <div className="flex-1 space-y-4">
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    The Sandbox mirrors the Studio but grants the ability to <strong className="text-white">Disable Project DNA</strong>. This allows pilots to test "wild" concepts without the constraints of current brand palettes or voices.
                                </p>
                                <ul className="space-y-2 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-orange-500"></div> Rapid Prototyping</li>
                                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-orange-500"></div> Visual Research</li>
                                    <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-orange-500"></div> DNA-Free Testing</li>
                                </ul>
                            </div>
                            <div className="w-48 aspect-square bg-zinc-950 border border-orange-500/20 rounded-2xl flex items-center justify-center relative shadow-2xl">
                                <div className="absolute inset-0 bg-orange-500/5 animate-pulse"></div>
                                <span className="text-4xl">🧪</span>
                            </div>
                        </div>
                    </section>

                    {/* SECTION: DNA VAULT */}
                    <section id="dna">
                        <SectionTitle 
                            module="SYSTEM_03" 
                            title="DNA Vault" 
                            subtitle="Persistent brand identity management for automated multi-agent consistency." 
                        />
                        <div className="grid grid-cols-3 gap-6">
                            {[
                                { t: 'Core Strategy', d: 'Define the brand voice, audience, and key visual motifs.', i: '🧠' },
                                { t: 'Color Matrix', d: 'Primary, Secondary, and Accent hex codes calibrate scene lighting.', i: '🎨' },
                                { t: 'Logo Logic', d: 'Upload brand marks for the AI to analyze geometric weight.', i: '📐' }
                            ].map(card => (
                                <div key={card.t} className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                                    <div className="text-3xl mb-4">{card.i}</div>
                                    <h5 className="text-[11px] font-black text-white uppercase tracking-widest mb-2">{card.t}</h5>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">{card.d}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* SECTION: CASTING */}
                    <section id="casting">
                        <SectionTitle 
                            module="SYSTEM_04" 
                            title="Casting Lab" 
                            subtitle="Sculpting virtual identities and body mechanics." 
                        />
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="p-8 bg-zinc-900 border border-zinc-800 rounded-[32px] space-y-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">🧬</span>
                                        <h4 className="text-sm font-black text-white uppercase tracking-widest">Bio-Identity Engine</h4>
                                    </div>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                                        Define age, ethnicity, and hair DNA. The system performs <strong className="text-zinc-300">Identity Lock</strong>, preserving facial structures across different Studio shoots. Select "Ultra-Real" in the Studio to activate skin micro-details like pores and vellus hair.
                                    </p>
                                </div>
                                <div className="p-8 bg-pink-900/10 border border-pink-500/20 rounded-[32px] space-y-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">🎭</span>
                                        <h4 className="text-sm font-black text-white uppercase tracking-widest">Facial Forge</h4>
                                    </div>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                                        Fine-tune anatomical proportions including <strong className="text-zinc-300">Jawline Definition</strong> and <strong className="text-zinc-300">Zygomatic Lift</strong>. Use expression presets to calibrate the emotional response of your virtual subject.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-4">
                                <TabBox label="Identity" icon="👤" desc="Core physical traits and bio-DNA." />
                                <TabBox label="Facial Forge" icon="🎭" desc="Fine anatomy and expression mapping." />
                                <TabBox label="Skeleton" icon="🦴" desc="Body posture and limb rigging." />
                                <TabBox label="Library" icon="📚" desc="Saved custom poses and expressions." />
                            </div>
                        </div>
                    </section>

                    {/* SECTION: COPY FORGE */}
                    <section id="copy">
                        <SectionTitle 
                            module="SYSTEM_05" 
                            title="Copy Forge" 
                            subtitle="AI-Powered brand narrative and high-conversion ad writing." 
                        />
                        <div className="p-10 bg-zinc-950 border border-zinc-800 rounded-[40px] flex items-center gap-12">
                             <div className="w-24 h-24 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                                <span className="text-4xl text-indigo-500">🖋️</span>
                             </div>
                             <div className="flex-1 space-y-4">
                                <p className="text-sm text-zinc-400 leading-relaxed italic">
                                    "The Copy Forge uses the persona from your DNA Vault to write headlines, captions, and product descriptions that sound exactly like your brand."
                                </p>
                                <div className="flex gap-4">
                                    {['Ad Creatives', 'Social Captions', 'E-com Lists'].map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-zinc-900 text-[9px] font-bold text-zinc-500 rounded border border-zinc-800 uppercase tracking-widest">{tag}</span>
                                    ))}
                                </div>
                             </div>
                        </div>
                    </section>

                    {/* SECTION: MOTION */}
                    <section id="motion">
                        <SectionTitle 
                            module="SYSTEM_06" 
                            title="Motion Dynamics" 
                            subtitle="Temporal sequencing and high-fidelity video synthesis." 
                        />
                        <div className="grid grid-cols-2 gap-8">
                             <div className="p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl space-y-4">
                                <h4 className="text-[11px] font-black text-white uppercase tracking-widest">Sequencer Engine</h4>
                                <p className="text-[11px] text-zinc-500 leading-relaxed">Define a start and end frame. The sequencer interpolates the motion between them, creating consistent keyframes for social carousels or simple video strips.</p>
                             </div>
                             <div className="p-8 bg-pink-900/10 border border-pink-500/20 rounded-3xl space-y-4">
                                <h4 className="text-[11px] font-black text-white uppercase tracking-widest">Veo Studio</h4>
                                <p className="text-[11px] text-zinc-500 leading-relaxed">Direct full video generation using Veo 3.1. Requires a premium API key. High-fidelity cinematic movements and physics simulations.</p>
                             </div>
                        </div>
                    </section>

                    {/* SECTION: MEDIA */}
                    <section id="media">
                        <SectionTitle 
                            module="SYSTEM_07" 
                            title="Media Archive" 
                            subtitle="Persistent storage and asset management." 
                        />
                        <div className="p-8 bg-zinc-950 border border-zinc-800 rounded-3xl flex gap-6">
                            <div className="w-1/3 aspect-square bg-zinc-900 rounded-2xl border border-dashed border-zinc-700 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Asset Grid View</span>
                            </div>
                            <div className="flex-1 space-y-6">
                                <div className="space-y-2">
                                    <div className="text-[11px] font-bold text-white uppercase tracking-widest">Automatic Cleanup</div>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">Generations are stored as <strong className="text-zinc-400">Drafts</strong> for 30 days. After this period, they are automatically purged from the local cache.</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-[11px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">⭐ The Vault Logic</div>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">"Starring" an asset moves it to the <strong className="text-white">Media Vault</strong>. Starred items never expire and are permanently persisted in your local IndexedDB.</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* FOOTER CALL TO ACTION */}
                    <div className="text-center py-20 space-y-6 border-t border-zinc-900">
                        <div className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">Flight Manual v6.9.1 COMPLETE</div>
                        <Button onClick={onReturn} size="lg" className="px-16 py-6 text-sm">Initiate Command Sequence</Button>
                    </div>

                </div>
            </div>
        </div>
    );
};
