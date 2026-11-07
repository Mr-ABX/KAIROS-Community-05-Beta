
import React from 'react';
import { Button } from './Button';

interface CastingLibraryProps {
  mode?: 'poses' | 'expressions';
  poseName: string;
  setPoseName: (s: string) => void;
  poseDescription: string;
  setPoseDescription: (s: string) => void;
  isRefiningPose: boolean;
  onRefinePose: () => Promise<void>;
  onSaveTextPose: () => void;
}

export const CastingLibrary: React.FC<CastingLibraryProps> = ({
  mode = 'poses', poseName, setPoseName, poseDescription, setPoseDescription, isRefiningPose, onRefinePose, onSaveTextPose
}) => {
  const isPose = mode === 'poses';
  const labelPrefix = isPose ? 'Pose' : 'Expression';
  const placeholderName = isPose ? 'e.g. Drinking Coffee' : 'e.g. Sultry Editorial Glare';
  const placeholderDesc = isPose 
    ? "Describe the pose naturally. E.g. 'Sitting on a park bench reading a book...'" 
    : "Describe the facial expression. E.g. 'Narrowed eyes, slightly parted lips, high-fashion stoic look...'";

  return (
    <div className="w-full h-full flex flex-col p-12">
      <div className="max-w-2xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{labelPrefix} Library</h1>
          <p className="text-zinc-500 text-sm">
              {isPose 
                ? 'Create reusable text-based pose presets for the studio. Use the AI to translate casual language into technical photography briefs.'
                : 'Curate a collection of facial expressions. Define the subtle emotional cues for consistent identity across various shoot scenarios.'
              }
          </p>
        </div>
        <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{labelPrefix} Name</label>
            <input 
              type="text" 
              value={poseName} 
              onChange={(e) => setPoseName(e.target.value)} 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-purple-500 outline-none transition-colors" 
              placeholder={placeholderName} 
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Description</label>
              <button 
                onClick={onRefinePose} 
                disabled={!poseDescription || isRefiningPose} 
                className="text-[10px] font-bold text-purple-400 hover:text-white disabled:opacity-50 flex items-center gap-1 transition-colors"
              >
                {isRefiningPose ? 'Refining...' : '✨ AI Refine'}
              </button>
            </div>
            <textarea 
              value={poseDescription} 
              onChange={(e) => setPoseDescription(e.target.value)} 
              className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-sm text-white focus:border-purple-500 outline-none resize-none leading-relaxed transition-colors" 
              placeholder={placeholderDesc} 
            />
          </div>
          <Button onClick={onSaveTextPose} disabled={!poseName || !poseDescription} className="w-full py-3 shadow-lg shadow-purple-900/20">
              Save to Global {isPose ? 'Poses' : 'Expressions'}
          </Button>
        </div>
      </div>
    </div>
  );
};
