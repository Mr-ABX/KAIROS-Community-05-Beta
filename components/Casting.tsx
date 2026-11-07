
import React, { useState, useRef, useEffect } from 'react';
import { VirtualModel, PosePreset, ExpressionPreset } from '../types';
import { VIRTUAL_MODELS, POSE_COORDINATES, FACE_EXPRESSIONS, POSE_PRESETS, EXPRESSION_PRESETS } from '../constants';
import { refinePoseDescription, generateModelFace } from '../services/geminiService';
import { CastingIdentity } from './CastingIdentity';
import { CastingLibrary } from './CastingLibrary';
import { CastingSkeleton } from './CastingSkeleton';
import { CastingFacialForge } from './CastingFacialForge';
import { useToast } from './ToastSystem';

interface CastingProps {
  models: VirtualModel[];
  onAddModel: (model: VirtualModel) => void;
  onDeleteModel?: (id: string) => void;
  poses: PosePreset[];
  onAddPose: (pose: PosePreset) => void;
  expressions: ExpressionPreset[];
  onAddExpression: (exp: ExpressionPreset) => void;
}

export const Casting: React.FC<CastingProps> = ({ 
    models, onAddModel, onDeleteModel, 
    poses = [], onAddPose,
    expressions = [], onAddExpression
}) => {
  const [activeMode, setActiveMode] = useState<'identity' | 'facial-forge' | 'skeleton' | 'library'>('identity');
  const [librarySubTab, setLibrarySubTab] = useState<'poses' | 'expressions'>('poses');
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [selectedPose, setSelectedPose] = useState<string | null>('standing'); 
  const [currentJoints, setCurrentJoints] = useState<{x:number, y:number}[]>(POSE_COORDINATES['standing']);
  const [selectedFacePreset, setSelectedFacePreset] = useState<string>('neutral');
  const { addToast } = useToast();

  // Multi-purpose Library State
  const [libName, setLibName] = useState('');
  const [libDescription, setLibDescription] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [isGeneratingFace, setIsGeneratingFace] = useState(false);

  const [formData, setFormData] = useState<VirtualModel>({
    id: '', name: '', description: '', icon: '👤',
    age: 25, height: "5'7\"", ethnicity: 'Mixed', gender: 'Female',
    bodyType: 'Athletic', eyeColor: 'Brown', hairColor: 'Brown', hairStyle: 'Long wavy',
    skinTone: 'Medium', distinguishingFeatures: '', clothingStyle: 'Casual'
  });
  
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
      if (selectedPose) {
          if (POSE_COORDINATES[selectedPose]) {
              setCurrentJoints([...POSE_COORDINATES[selectedPose]]);
          } 
          else {
              const custom = poses.find(p => p.id === selectedPose);
              if (custom && custom.joints) {
                  setCurrentJoints([...custom.joints]);
              }
          }
          setSelectedFacePreset('neutral'); 
      }
  }, [selectedPose, poses]);

  const applyFacePreset = (presetId: string) => {
      setSelectedFacePreset(presetId);
      const preset = FACE_EXPRESSIONS.find(p => p.id === presetId);
      if (!preset) return;
      const nose = currentJoints[0]; 
      const newJoints = [...currentJoints];
      Object.entries(preset.offsets).forEach(([indexStr, offset]) => {
          const index = parseInt(indexStr);
          if (newJoints[index]) { newJoints[index] = { x: nose.x + (offset as any).x, y: nose.y + (offset as any).y }; }
      });
      setCurrentJoints(newJoints);
  };

  const handleSaveSkeletonPose = (name: string, icon: string, joints: {x:number, y:number}[]) => {
      const newId = `custom-skeleton-${Date.now()}`;
      const newPose: PosePreset = { 
          id: newId, 
          label: name, 
          icon: icon || '🦴', 
          desc: 'Custom Skeleton Pose',
          joints: [...joints]
      };
      onAddPose(newPose);
      setSelectedPose(newId);
      addToast(`Pose "${name}" saved to your roster.`, 'success');
  };

  const handleRefine = async () => {
      if (!libDescription) return;
      setIsRefining(true);
      try {
          const refined = await refinePoseDescription(libDescription);
          setLibDescription(refined);
      } catch (error) {
          console.error("Refine failed");
      } finally {
          setIsRefining(false);
      }
  };

  const handleGenerateIdentityFace = async () => {
    if (!formData.name) {
        addToast("Please enter a Model Name first.", 'error');
        return;
    }
    setIsGeneratingFace(true);
    try {
        const faceImage = await generateModelFace(formData);
        setFormData(prev => ({ ...prev, icon: faceImage }));
    } catch (error) {
        addToast("Identity sculpting failed.", 'error');
    } finally {
        setIsGeneratingFace(false);
    }
  };

  const handleSaveToLibrary = () => {
      if (!libName || !libDescription) return;
      const newId = `${librarySubTab}-custom-${Date.now()}`;
      
      if (librarySubTab === 'poses') {
          onAddPose({ 
              id: newId, label: libName, icon: '📝', desc: 'Text-based Pose', textDescription: libDescription
          });
      } else {
          onAddExpression({
              id: newId, label: libName, icon: '😊', desc: 'Text-based Expression', textDescription: libDescription
          });
      }
      
      setLibName('');
      setLibDescription('');
      addToast(`${librarySubTab === 'poses' ? 'Pose' : 'Expression'} saved to global library!`, 'success');
  };

  const handleSaveModel = () => {
    if (!formData.name) return;
    const modelToSave = { ...formData, id: formData.id || `model-${Date.now()}` };
    onAddModel(modelToSave);
    addToast(`Model "${modelToSave.name}" added to roster.`, 'success');
    setSelectedModelId(null);
    setFormData({ id: '', name: '', description: '', icon: '👤', age: 25, height: "5'7\"", ethnicity: 'Mixed', gender: 'Female', bodyType: 'Athletic', eyeColor: 'Brown', hairColor: 'Brown', hairStyle: 'Long wavy', skinTone: 'Medium', distinguishingFeatures: '', clothingStyle: 'Casual' });
  };

  const handleExportModel = (e: React.MouseEvent, model: VirtualModel) => {
      e.stopPropagation();
      const blob = new Blob([JSON.stringify({ version: "1.0", type: "virtual-model", data: model }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${model.name.replace(/\s+/g, '_').toLowerCase()}_model.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
  };

  const handleImportModel = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
          try {
              const json = JSON.parse(ev.target?.result as string);
              if (json.type !== 'virtual-model' || !json.data) throw new Error('Invalid Model file');
              onAddModel({ ...json.data, id: `model-${Date.now()}`, name: `${json.data.name} (Imported)` });
              addToast(`Successfully imported "${json.data.name}"`, 'success');
          } catch (err) {
              addToast('Failed to import model profile.', 'error');
          } finally {
              if (importInputRef.current) importInputRef.current.value = '';
          }
      };
      reader.readAsText(file);
  };

  const isPoseTab = librarySubTab === 'poses';

  return (
    <div className="flex h-full bg-cockpit-bg">
      {/* SIDEBAR */}
      <div className="w-72 bg-[#0c0c0e] border-r border-cockpit-border flex flex-col shrink-0 shadow-xl z-20">
        <div className="p-4 border-b border-cockpit-border bg-zinc-950/50 backdrop-blur sticky top-0 z-20">
           <div className="flex gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800 mb-4">
               <button onClick={() => setActiveMode('identity')} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-[6px] transition-all ${activeMode === 'identity' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}>Identity</button>
               <button onClick={() => setActiveMode('facial-forge')} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-[6px] transition-all ${activeMode === 'facial-forge' ? 'bg-pink-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}>Forge</button>
               <button onClick={() => setActiveMode('skeleton')} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-[6px] transition-all ${activeMode === 'skeleton' ? 'bg-blue-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}>Skeleton</button>
               <button onClick={() => setActiveMode('library')} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-[6px] transition-all ${activeMode === 'library' ? 'bg-purple-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}>Lib</button>
           </div>

           {/* SUB-TABS FOR LIBRARY */}
           {activeMode === 'library' && (
               <div className="flex bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg mb-3">
                   <button onClick={() => setLibrarySubTab('poses')} className={`flex-1 py-1 text-[8px] font-bold uppercase rounded transition-all ${isPoseTab ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Poses</button>
                   <button onClick={() => setLibrarySubTab('expressions')} className={`flex-1 py-1 text-[8px] font-bold uppercase rounded transition-all ${!isPoseTab ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Expressions</button>
               </div>
           )}

           {activeMode === 'identity' && (
               <div className="flex items-center justify-between">
                 <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Model Roster</span>
                 <div className="flex items-center gap-1">
                     <button onClick={() => importInputRef.current?.click()} className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors text-zinc-500 hover:text-white border border-transparent hover:border-zinc-700"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg></button>
                     <input type="file" ref={importInputRef} className="hidden" accept=".json" onChange={handleImportModel} />
                     <button onClick={() => { setSelectedModelId(null); setFormData({ id: `model-${Date.now()}`, name: 'New Model', description: 'Fashion / Lifestyle', icon: '👤', age: 25, height: "5'7\"", ethnicity: 'Mixed', gender: 'Female', bodyType: 'Athletic', eyeColor: 'Brown', hairColor: 'Brown', hairStyle: 'Long wavy', skinTone: 'Medium', distinguishingFeatures: '', clothingStyle: 'Casual' }); }} className="p-1.5 hover:bg-zinc-800 rounded-md text-cockpit-accent"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
                 </div>
               </div>
           )}
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
           {activeMode === 'identity' ? (
               models.map(model => (
                 <div key={model.id} onClick={() => { setSelectedModelId(model.id); setFormData(model); }} className={`w-full text-left p-2 rounded-lg transition-all flex items-center gap-3 group border cursor-pointer ${selectedModelId === model.id ? 'bg-zinc-800 border-zinc-700 text-white shadow-sm' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}>
                   <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0 text-sm">
                      {model.icon.startsWith('data:') ? <img src={model.icon} className="w-full h-full object-cover" alt="icon" /> : <span>{model.icon}</span>}
                   </div>
                   <div className="overflow-hidden flex-1"><div className="text-xs font-bold truncate">{model.name}</div><div className="text-[9px] opacity-70 truncate">{model.description}</div></div>
                   <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={(e) => handleExportModel(e, model)} className="p-1 hover:bg-zinc-700 rounded text-zinc-600 hover:text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg></button>
                       {!VIRTUAL_MODELS.some(m => m.id === model.id) && onDeleteModel && (
                           <button onClick={(e) => { e.stopPropagation(); onDeleteModel(model.id); }} className="p-1 hover:bg-red-900/30 rounded text-zinc-600 hover:text-red-400"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
                       )}
                   </div>
                 </div>
               ))
           ) : activeMode === 'library' ? (
                <div className="space-y-4 animate-in slide-in-from-left-4">
                    <div className="bg-blue-900/20 border border-blue-500/20 p-2.5 rounded-lg">
                        <div className="text-[10px] font-bold text-blue-300 uppercase tracking-wide mb-1">{isPoseTab ? 'Pose Types Guide' : 'Expression Guide'}</div>
                        <div className="space-y-2 text-[9px] text-zinc-400 leading-relaxed">
                            <p><strong className="text-white">🦴 {isPoseTab ? 'Skeleton' : 'Face Map'}:</strong> Exact {isPoseTab ? 'limb' : 'muscular'} data.</p>
                            <p><strong className="text-white">📝 Text:</strong> AI Descriptive brief.</p>
                        </div>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Global {isPoseTab ? 'Poses' : 'Expressions'}</div>
                    <div className="space-y-2">
                        {(isPoseTab ? poses : expressions).map(item => (
                            <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 flex items-start gap-3 transition-colors">
                                <div className="text-xl bg-black w-8 h-8 rounded flex items-center justify-center border border-zinc-800 shrink-0">{item.icon}</div>
                                <div>
                                    <div className="text-xs font-bold text-zinc-300">{item.label}</div>
                                    <div className="text-[9px] text-zinc-500 leading-tight mt-0.5">{item.desc}</div>
                                    {item.textDescription && (
                                        <div className="text-[8px] text-indigo-400 mt-1 font-mono bg-indigo-900/10 px-1 py-0.5 rounded inline-block">Text-Based</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
           ) : (
               <div className="space-y-6 animate-in slide-in-from-left-4">
                   <div>
                       <h4 className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 px-1">Quick Select</h4>
                       <div className="grid grid-cols-2 gap-2">
                           {poses.filter(p => !p.textDescription).map(pose => (
                               <button key={pose.id} onClick={() => setSelectedPose(pose.id)} className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-2 transition-all ${selectedPose === pose.id ? 'bg-blue-900/20 border-blue-500 text-blue-100 shadow-lg' : 'bg-zinc-900/30 border-zinc-800 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}`}>
                                   <span className="text-2xl">{pose.icon}</span>
                                   <span className="text-[10px] font-bold uppercase truncate max-w-full">{pose.label}</span>
                               </button>
                           ))}
                       </div>
                   </div>
               </div>
           )}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 bg-cockpit-bg overflow-y-auto custom-scrollbar relative">
         {activeMode === 'identity' && (
           <CastingIdentity 
             formData={formData} onChange={handleChange} onSave={handleSaveModel} onFormDataUpdate={setFormData}
             isGeneratingFace={isGeneratingFace} onGenerateFace={handleGenerateIdentityFace}
           />
         )}
         {activeMode === 'facial-forge' && (
           <CastingFacialForge />
         )}
         {activeMode === 'library' && (
           <CastingLibrary 
             mode={librarySubTab}
             poseName={libName} setPoseName={setLibName} poseDescription={libDescription} setPoseDescription={setLibDescription}
             isRefiningPose={isRefining} onRefinePose={handleRefine} onSaveTextPose={handleSaveToLibrary}
           />
         )}
         {activeMode === 'skeleton' && (
           <CastingSkeleton joints={currentJoints} setJoints={setCurrentJoints} onSaveCustom={handleSaveSkeletonPose} />
         )}
      </div>
    </div>
  );
};
