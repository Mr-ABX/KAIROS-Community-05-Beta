
import React from 'react';
import { SectionHeader } from './StudioShared';
import { MAGIC_TOOLS } from '../constants';

interface StudioEditPanelProps {
    onSelectTool: (prompt: string) => void;
}

const MagicToolButton: React.FC<{ tool: typeof MAGIC_TOOLS[0], onClick: () => void }> = ({ tool, onClick }) => (
  <button 
    onClick={onClick}
    className="flex items-center gap-3 p-3 w-full text-left bg-zinc-900 border border-zinc-800 rounded-lg hover:border-cockpit-accent/50 hover:bg-zinc-800 transition-all group"
  >
    <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
      {tool.icon}
    </div>
    <div className="flex-1">
      <div className="text-xs font-bold text-zinc-300 group-hover:text-white">{tool.label}</div>
    </div>
  </button>
);

export const StudioEditPanel: React.FC<StudioEditPanelProps> = ({ onSelectTool }) => {
    return (
        <div className="mb-6 animate-in slide-in-from-top-4">
            <SectionHeader title="Magic Manipulation" />
            <div className="space-y-2">
                {MAGIC_TOOLS.map(tool => (
                    <MagicToolButton 
                        key={tool.id} 
                        tool={tool} 
                        onClick={() => onSelectTool(tool.prompt)}
                    />
                ))}
            </div>
        </div>
    );
};
