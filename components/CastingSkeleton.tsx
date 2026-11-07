
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './Button';
import { POSE_COORDINATES, HAND_COORDINATES, POSE_PRESETS, EXPRESSION_PRESETS } from '../constants';
import { RangeControl, SectionHeader } from './StudioShared';
import { Skeleton3DScene } from './Skeleton3DScene';
import { Skeleton2DRenderer } from './Skeleton2DRenderer';

type SkeletonSubTab = 'body' | 'face' | 'hands' | 'multi';

const HAND_UI_PRESETS = [
    { id: 'open-palm', label: 'Open Palm', icon: '✋' },
    { id: 'fist', label: 'Fist', icon: '✊' },
    { id: 'peace', label: 'Peace', icon: '✌️' },
];

export const CastingSkeleton: React.FC<{
    joints: {x:number, y:number}[], 
    setJoints: (j: {x:number, y:number}[]) => void,
    onSaveCustom: (name: string, icon: string, joints: {x:number, y:number}[]) => void
}> = ({ joints, setJoints, onSaveCustom }) => {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [subTab, setSubTab] = useState<SkeletonSubTab>('body');
  const [enableIK, setEnableIK] = useState(true);
  const [showHands, setShowHands] = useState(true);
  const [showHead, setShowHead] = useState(true);
  const [showFeet, setShowFeet] = useState(true);
  const [depthEnabled, setDepthEnabled] = useState(true);
  const [zDepth, setZDepth] = useState<Record<string, number>>({ torso: 0, head: 2, rightArm: 5, leftArm: 5, rightLeg: -2, leftLeg: -2 });
  const [poseName, setPoseName] = useState('');
  const [poseIcon, setPoseIcon] = useState('🧍');

  const [handJoints, setHandJoints] = useState<{x:number, y:number}[]>(HAND_COORDINATES['open-palm']);
  const [selectedHandPresetId, setSelectedHandPresetId] = useState('open-palm');
  
  // High-fidelity face anatomy state
  const [faceAnatomy, setFaceAnatomy] = useState({ 
    eyeWidth: 50, 
    eyeHeight: 40, 
    noseBridge: 30,
    jawWidth: 60, 
    lipFullness: 70, 
    browAngle: 50, 
    cheekHeight: 45 
  });

  const [selectedExpressionId, setSelectedExpressionId] = useState<string>(EXPRESSION_PRESETS[0].id);
  const [isExpressionDropdownOpen, setIsExpressionDropdownOpen] = useState(false);
  const expressionDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!joints || joints.length < 32) {
        const basePos = POSE_COORDINATES['standing'];
        setJoints([...basePos]);
        return;
    }
  }, [joints, setJoints]);

  // Click outside listener for expression dropdown
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (expressionDropdownRef.current && !expressionDropdownRef.current.contains(e.target as Node)) {
        setIsExpressionDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleExpressionSelect = (id: string) => {
    setSelectedExpressionId(id);
    if (id === 'joyful') setFaceAnatomy({ eyeWidth: 50, eyeHeight: 20, noseBridge: 30, jawWidth: 60, lipFullness: 90, browAngle: 60, cheekHeight: 75 });
    else if (id === 'fierce') setFaceAnatomy({ eyeWidth: 55, eyeHeight: 30, noseBridge: 30, jawWidth: 70, lipFullness: 60, browAngle: 10, cheekHeight: 55 });
    else if (id === 'shock') setFaceAnatomy({ eyeWidth: 65, eyeHeight: 90, noseBridge: 30, jawWidth: 50, lipFullness: 80, browAngle: 80, cheekHeight: 35 });
    else if (id === 'sad') setFaceAnatomy({ eyeWidth: 45, eyeHeight: 30, noseBridge: 30, jawWidth: 55, lipFullness: 40, browAngle: 90, cheekHeight: 40 });
    else if (id === 'angry') setFaceAnatomy({ eyeWidth: 50, eyeHeight: 25, noseBridge: 30, jawWidth: 85, lipFullness: 50, browAngle: 0, cheekHeight: 60 });
    else if (id === 'neutral') setFaceAnatomy({ eyeWidth: 50, eyeHeight: 40, noseBridge: 30, jawWidth: 60, lipFullness: 70, browAngle: 50, cheekHeight: 45 });
    else if (id === 'smize') setFaceAnatomy({ eyeWidth: 50, eyeHeight: 15, noseBridge: 30, jawWidth: 60, lipFullness: 75, browAngle: 55, cheekHeight: 65 });
    else if (id === 'sultry') setFaceAnatomy({ eyeWidth: 55, eyeHeight: 35, noseBridge: 30, jawWidth: 58, lipFullness: 85, browAngle: 45, cheekHeight: 55 });
  };

  const handleHandPresetSelect = (id: string) => {
      setSelectedHandPresetId(id);
      if (HAND_COORDINATES[id]) {
          setHandJoints([...HAND_COORDINATES[id]]);
      }
  };

  const activeExp = EXPRESSION_PRESETS.find(e => e.id === selectedExpressionId) || EXPRESSION_PRESETS[0];

  return (
    <div className="w-full h-full flex flex-col bg-cockpit-bg overflow-hidden animate-in fade-in duration-500">
      {/* Structural DNA Header */}
      <div className="h-16 border-b border-zinc-800 flex items-center px-8 justify-between bg-[#0c0c0e] shrink-0">
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white uppercase tracking-wider">Structural DNA</h1>
                <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-blue-900/30 border border-blue-500/30 text-[10px] font-bold text-blue-400 uppercase tracking-wide">Engine v2.0</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[9px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse"></span>
                        Beta
                    </span>
                </div>
            </div>
            
            <nav className="flex bg-zinc-900/80 p-1 rounded-xl border border-zinc-800">
                {[
                  { id: 'body', label: 'Full Body', icon: '🧍' },
                  { id: 'face', label: 'Expression', icon: '🎭' },
                  { id: 'hands', label: 'Hands', icon: '🖐️' },
                  { id: 'multi', label: 'Multi-Pose', icon: '👥', locked: true }
                ].map(t => (
                    <button 
                        key={t.id} 
                        disabled={t.locked}
                        onClick={() => setSubTab(t.id as any)} 
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${subTab === t.id ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'} ${t.locked ? 'opacity-30 cursor-not-allowed' : ''}`}
                    >
                        <span>{t.icon}</span>
                        {t.label}
                        {t.locked && <span className="text-[7px] bg-zinc-950 px-1 rounded border border-white/10 text-zinc-600">LOCKED</span>}
                    </button>
                ))}
            </nav>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex bg-zinc-900 p-1 rounded-full border border-zinc-800">
            <button onClick={() => setViewMode('2d')} className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${viewMode === '2d' ? 'bg-zinc-200 text-black shadow-lg shadow-white/10' : 'text-zinc-400 hover:text-white'}`}>2D Editor</button>
            <button onClick={() => setViewMode('3d')} className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${viewMode === '3d' ? 'bg-zinc-200 text-black shadow-lg shadow-white/10' : 'text-zinc-400 hover:text-white'}`}>3D Posing</button>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL */}
        <div className="w-80 p-6 border-r border-zinc-800 bg-[#0c0c0e] overflow-y-auto custom-scrollbar flex flex-col gap-8 shrink-0">
            {subTab === 'body' ? (
              <>
                <div>
                  <SectionHeader title="Inverse Kinematics" />
                  <div className="p-4 bg-zinc-900/40 rounded-xl border border-zinc-800 space-y-4">
                      <div className="flex items-center justify-between">
                          <span className="text-[10px] text-zinc-300 font-bold uppercase tracking-wider">Real-Time Solver</span>
                          <button onClick={() => setEnableIK(!enableIK)} className={`w-8 h-4 rounded-full relative transition-all ${enableIK ? 'bg-blue-600' : 'bg-zinc-700'}`}>
                              <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-all ${enableIK ? 'left-5' : 'left-0.5'}`}></div>
                          </button>
                      </div>
                      <div className="h-px bg-zinc-800 mx-1"></div>
                      <div className="flex items-center justify-between">
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Show Hand Detail</span>
                          <button onClick={() => setShowHands(!showHands)} className={`w-8 h-4 rounded-full relative transition-all ${showHands ? 'bg-indigo-600' : 'bg-zinc-700'}`}>
                              <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-all ${showHands ? 'left-5' : 'left-0.5'}`}></div>
                          </button>
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Show Head</span>
                          <button onClick={() => setShowHead(!showHead)} className={`w-8 h-4 rounded-full relative transition-all ${showHead ? 'bg-pink-600' : 'bg-zinc-700'}`}>
                              <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-all ${showHead ? 'left-5' : 'left-0.5'}`}></div>
                          </button>
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Show Feet</span>
                          <button onClick={() => setShowFeet(!showFeet)} className={`w-8 h-4 rounded-full relative transition-all ${showFeet ? 'bg-emerald-600' : 'bg-zinc-700'}`}>
                              <div className={`w-2.5 h-2.5 bg-white rounded-full absolute top-0.5 transition-all ${showFeet ? 'left-5' : 'left-0.5'}`}></div>
                          </button>
                      </div>
                  </div>
                </div>

                {/* Depth Layering moved from right to left */}
                <div>
                    <SectionHeader title="Depth Layering" />
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Enable Depth</span>
                            <button onClick={() => setDepthEnabled(!depthEnabled)} className={`w-7 h-3.5 rounded-full relative transition-all ${depthEnabled ? 'bg-indigo-600' : 'bg-zinc-800'}`}>
                                <div className={`w-2 h-2 bg-white rounded-full absolute top-0.5 transition-all ${depthEnabled ? 'translate-x-3.5' : 'translate-x-0'}`}></div>
                            </button>
                        </div>
                        <div className={`space-y-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800 transition-all ${depthEnabled ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                            {Object.entries(zDepth).map(([key, val]) => (
                                <div key={key} className="space-y-2">
                                    <div className="flex justify-between text-[8px] uppercase font-bold text-zinc-500">
                                        <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                                        <span className="text-indigo-400 font-mono">{(val as number) > 0 ? '+' : ''}{val as number}</span>
                                    </div>
                                    <input type="range" min="-10" max="10" value={val as number} onChange={(e) => setZDepth(p => ({...p, [key]: Number(e.target.value)}))} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
              </>
            ) : subTab === 'face' ? (
              <div className="animate-in slide-in-from-left-4 space-y-10">
                <div className="space-y-3 relative" ref={expressionDropdownRef}>
                  <SectionHeader title="Expression Presets" />
                  <div 
                    onClick={() => setIsExpressionDropdownOpen(!isExpressionDropdownOpen)}
                    className="w-full p-4 bg-zinc-900/40 border border-zinc-800 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-zinc-900/60 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{activeExp.icon}</span>
                      <div>
                        <div className="text-xs font-black uppercase tracking-widest text-pink-300">{activeExp.label}</div>
                        <div className="text-[9px] text-zinc-500 font-medium truncate max-w-[140px] mt-0.5">{activeExp.desc}</div>
                      </div>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isExpressionDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>

                  {isExpressionDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl z-50 p-2 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200 max-h-64 overflow-y-auto custom-scrollbar">
                        {EXPRESSION_PRESETS.map(exp => (
                            <button
                                key={exp.id}
                                onClick={() => { handleExpressionSelect(exp.id); setIsExpressionDropdownOpen(false); }}
                                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                                    selectedExpressionId === exp.id 
                                    ? 'bg-pink-900/20 border-pink-500/50 text-white' 
                                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                                }`}
                            >
                                <span className="text-xl">{exp.icon}</span>
                                <div>
                                    <div className="text-[10px] font-bold uppercase tracking-wider">{exp.label}</div>
                                    <div className="text-[8px] opacity-60 leading-tight">{exp.desc}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                  )}
                </div>

                <div className="p-6 bg-zinc-950 border border-zinc-900 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-pink-500/20"></div>
                  <h5 className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">AI Context Hint</h5>
                  <p className="text-[11px] text-zinc-400 leading-relaxed italic font-medium">
                    "The selected expression will influence the muscle tension and micro-folds during the high-res generation phase."
                  </p>
                </div>

                <div className="space-y-4">
                  <SectionHeader title="Quick Actions" />
                  <div className="grid grid-cols-2 gap-2">
                    {['Happy', 'Angry', 'Fierce', 'Sad'].map((label) => (
                      <button
                        key={label}
                        onClick={() => handleExpressionSelect(label.toLowerCase() === 'happy' ? 'joyful' : label.toLowerCase())}
                        className="py-3 px-4 bg-zinc-900/40 border border-zinc-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-zinc-800 hover:border-zinc-700 transition-all"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : subTab === 'hands' ? (
                <div className="animate-in slide-in-from-left-4 space-y-10">
                    <div>
                        <SectionHeader title="Hand Biometric Presets" />
                        <div className="grid grid-cols-1 gap-2">
                            {HAND_UI_PRESETS.map(h => (
                                <button
                                    key={h.id}
                                    onClick={() => handleHandPresetSelect(h.id)}
                                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center gap-4 ${
                                        selectedHandPresetId === h.id 
                                        ? 'bg-blue-900/20 border-blue-500/50 text-white' 
                                        : 'bg-zinc-900/40 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    <span className="text-2xl">{h.icon}</span>
                                    <div className="text-xs font-black uppercase tracking-widest">{h.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="p-6 bg-zinc-950 border border-zinc-900 rounded-3xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/20"></div>
                        <h5 className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">Tactile Feedback</h5>
                        <p className="text-[11px] text-zinc-400 leading-relaxed italic font-medium">
                            "Directly manipulation is active. Drag any joint node to pose individual finger segments for precise product interaction."
                        </p>
                    </div>
                </div>
            ) : null}

            <div className="mt-auto p-4 bg-zinc-900/20 rounded-xl border border-zinc-800">
                <p className="text-[9px] text-zinc-600 leading-relaxed italic font-medium uppercase tracking-tighter">
                    * {subTab === 'face' ? 'Structural Mesh Active' : subTab === 'hands' ? 'Hand Kinematics Active' : 'Full context active.'}
                </p>
            </div>
        </div>

        {/* WORKSPACE */}
        <div className="flex-1 bg-black relative flex items-center justify-center p-12">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
            
            <div className="absolute top-8 left-8 flex flex-col gap-1 z-30">
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800">Structural Schematic</span>
                <span className="text-[8px] font-mono text-zinc-700 uppercase">Focal_Target: {subTab === 'face' ? 'BIOMETRIC_FACE_MAP' : subTab === 'hands' ? 'HAND_KINETICS' : 'FULL_BODY_RIG'}</span>
            </div>

            <div className={`w-full h-full border-2 border-dashed rounded-[40px] bg-[#0c0c0e]/30 shadow-2xl relative overflow-hidden flex items-center justify-center transition-all duration-700 ${subTab === 'face' ? 'border-pink-500/30' : subTab === 'hands' ? 'border-blue-500/30' : 'border-zinc-800/50'}`}>
                {viewMode === '2d' ? (
                    <Skeleton2DRenderer 
                        joints={subTab === 'hands' ? handJoints : joints} 
                        handJoints={handJoints}
                        onJointsChange={subTab === 'hands' ? setHandJoints : setJoints} 
                        enableIK={enableIK} 
                        showHands={showHands}
                        showHead={showHead}
                        showFeet={showFeet}
                        subTab={subTab}
                        faceAnatomy={faceAnatomy}
                    />
                ) : (
                    <Skeleton3DScene 
                        joints={subTab === 'hands' ? handJoints : joints} 
                        zDepth={zDepth} 
                        depthEnabled={depthEnabled} 
                        onJointsChange={subTab === 'hands' ? setHandJoints : setJoints} 
                        subTab={subTab}
                        showHead={showHead}
                        showFeet={showFeet}
                    />
                )}
            </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-[340px] p-6 border-l border-zinc-800 bg-[#0c0c0e] shrink-0 space-y-8 overflow-y-auto custom-scrollbar pl-4">
            {subTab === 'face' ? (
              <div className="animate-in slide-in-from-right-4 space-y-10">
                <section className="space-y-4">
                  <SectionHeader title="Upper Face" />
                  <div className="space-y-8 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800 shadow-inner">
                      <RangeControl label="Eye Aperture (Width)" value={faceAnatomy.eyeWidth} min={20} max={80} onChange={(v) => setFaceAnatomy(p => ({...p, eyeWidth: v}))} unit="PT" />
                      <RangeControl label="Lid Tension (Height)" value={faceAnatomy.eyeHeight} min={10} max={90} onChange={(v) => setFaceAnatomy(p => ({...p, eyeHeight: v}))} unit="PT" />
                      <RangeControl label="Brow Vector (Angle)" value={faceAnatomy.browAngle} min={0} max={100} onChange={(v) => setFaceAnatomy(p => ({...p, browAngle: v}))} unit="°" />
                  </div>
                </section>

                <section className="space-y-4">
                  <SectionHeader title="Lower Face & Jaw" />
                  <div className="space-y-8 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800 shadow-inner">
                      <RangeControl label="Jaw Definition" value={faceAnatomy.jawWidth} min={30} max={90} onChange={(v) => setFaceAnatomy(p => ({...p, jawWidth: v}))} unit="MM" />
                      <RangeControl label="Lip Volumization" value={faceAnatomy.lipFullness} min={20} max={100} onChange={(v) => setFaceAnatomy(p => ({...p, lipFullness: v}))} unit="CC" />
                      <RangeControl label="Zygomatic Lift" value={faceAnatomy.cheekHeight} min={0} max={100} onChange={(v) => setFaceAnatomy(p => ({...p, cheekHeight: v}))} unit="%" />
                  </div>
                </section>

                <section className="space-y-4">
                  <SectionHeader title="Structure" />
                  <div className="space-y-8 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800 shadow-inner">
                      <RangeControl label="Nose Bridge Depth" value={faceAnatomy.noseBridge} min={10} max={60} onChange={(v) => setFaceAnatomy(p => ({...p, noseBridge: v}))} unit="MM" />
                  </div>
                </section>
              </div>
            ) : subTab === 'hands' ? (
                <div className="animate-in slide-in-from-right-4 space-y-10">
                    <section className="space-y-4">
                        <SectionHeader title="Direct Manipulation" />
                        <div className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-2xl space-y-4 shadow-inner">
                            <p className="text-[10px] text-zinc-500 leading-relaxed uppercase font-bold tracking-wider">
                                Rig Status: <span className="text-blue-400">UNLOCKED</span>
                            </p>
                            <p className="text-[9px] text-zinc-600 leading-relaxed">
                                Use the cursor to drag individual knuckle and tip nodes. The skeleton updates the bio-structure in real-time.
                            </p>
                            <div className="h-px bg-zinc-800 my-2" />
                            <div className="flex flex-col gap-2">
                                <div className="flex justify-between text-[8px] text-zinc-500 uppercase font-black">
                                    <span>Thumb Segments</span>
                                    <span>Active</span>
                                </div>
                                <div className="flex justify-between text-[8px] text-zinc-500 uppercase font-black">
                                    <span>Proximal Falanges</span>
                                    <span>Active</span>
                                </div>
                                <div className="flex justify-between text-[8px] text-zinc-500 uppercase font-black">
                                    <span>Distal Tips</span>
                                    <span>Active</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            ) : null}

            <div className="pt-8 border-t border-zinc-800 space-y-4">
                 <SectionHeader title="Commit Changes" />
                 <input 
                    type="text" 
                    value={poseName} 
                    onChange={(e) => setPoseName(e.target.value)} 
                    placeholder="Pose or Identity Name..." 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-white outline-none focus:border-indigo-500 transition-all" 
                />
                <Button onClick={() => onSaveCustom(poseName, poseIcon, subTab === 'hands' ? handJoints : joints)} disabled={!poseName} className="w-full py-4 text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.2)]">Commit Rig to DNA</Button>
            </div>
        </div>
      </div>
    </div>
  );
};
