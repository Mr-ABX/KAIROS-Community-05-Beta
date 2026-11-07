
import React from 'react';
import { StudioTask } from '../types';
import { SectionHeader } from './StudioShared';

interface WorkflowStackProps {
  tasks: StudioTask[];
  onAddTask: (label: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export const WorkflowStack: React.FC<WorkflowStackProps> = ({ tasks, onAddTask, onToggleTask, onDeleteTask }) => {
  const [inputValue, setInputValue] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddTask(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <SectionHeader title="Workflow Stack" />
      
      <form onSubmit={handleSubmit} className="relative">
        <input 
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="New edit instruction..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 pl-10 text-[11px] text-white focus:border-indigo-500 outline-none transition-all placeholder:text-zinc-600"
        />
        <div className="absolute left-3 top-3 text-zinc-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
        </div>
      </form>

      <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
        {tasks.length === 0 ? (
          <div className="py-6 text-center border border-dashed border-zinc-800 rounded-2xl opacity-40">
             <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">History Empty</p>
          </div>
        ) : (
          tasks.map(task => (
            <div 
              key={task.id}
              className={`group flex items-center gap-3 p-3 rounded-xl border transition-all ${
                task.isActive ? 'bg-zinc-900 border-zinc-700 shadow-sm' : 'bg-zinc-950 border-zinc-900 opacity-50 grayscale'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                task.isActive ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'bg-zinc-800'
              }`} />
              
              <span className={`text-[11px] flex-1 truncate font-medium ${
                task.isActive ? 'text-zinc-200' : 'text-zinc-600 line-through'
              }`}>
                {task.label}
              </span>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => onToggleTask(task.id)}
                  className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
                <button 
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 hover:bg-red-900/20 rounded-lg text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl">
        <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider leading-relaxed italic text-center">
          Stack items track cumulative edit history.
        </p>
      </div>
    </div>
  );
};
