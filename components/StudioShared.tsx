
import React from 'react';
import { POSE_COORDINATES, LIMB_CONNECTIONS } from '../constants';
import { PosePreset } from '../types';

export const SectionHeader = ({ title, action }: { title: string, action?: React.ReactNode }) => (
  <div className="flex items-center justify-between mb-3 mt-8 first:mt-0">
    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{title}</span>
    {action}
  </div>
);

export const RangeControl = ({ label, value, min, max, onChange, unit = '', resetValue = 0, step = 1 }: { label: string, value: number, min: number, max: number, onChange: (v: number) => void, unit?: string, resetValue?: number, step?: number }) => (
  <div className="space-y-2">
    <div className="flex justify-between text-[10px] uppercase font-bold text-zinc-500">
      <span>{label}</span>
      <span className="text-cockpit-accent font-mono bg-cockpit-accent/10 px-1.5 rounded">{value > 0 && unit !== 'x' ? '+' : ''}{value}{unit}</span>
    </div>
    <div className="flex items-center gap-3 group">
        <input 
          type="range" min={min} max={max} step={step} value={value} 
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cockpit-accent hover:accent-cockpit-accentHover"
        />
        <button onClick={() => onChange(resetValue)} className="text-zinc-600 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" title="Reset">
           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
        </button>
    </div>
  </div>
);

export const createPoseSvg = (poseId: string, customPoses?: PosePreset[]): string => {
  let coords = POSE_COORDINATES[poseId];
  
  // If not found in default constants, check the custom poses roster
  if (!coords && customPoses) {
      const custom = customPoses.find(p => p.id === poseId);
      if (custom && custom.joints) {
          coords = custom.joints;
      }
  }

  if (!coords) return '';
  
  // Create SVG string
  const lines = LIMB_CONNECTIONS.map(([start, end, color]) => {
      const s = coords[start];
      const e = coords[end];
      if (!s || !e) return '';
      // SVG coordinate space is 0-200 width, 0-250 height. 
      return `<line x1="${s.x}" y1="${s.y}" x2="${e.x}" y2="${e.y}" stroke="${color}" stroke-width="4" stroke-linecap="round" />`;
  }).filter(Boolean).join('');
  
  const points = coords.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="white" />`).join('');
  
  const svgString = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="1024" height="1280" style="background-color: black;">
    ${lines}
    ${points}
  </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svgString)}`;
};

export const convertSvgToPng = (svgDataUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1280;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to create canvas context'));
        return;
      }
      // Ensure black background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (e) => reject(e);
    img.src = svgDataUrl;
  });
};
