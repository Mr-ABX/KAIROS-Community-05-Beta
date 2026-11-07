
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { BrandDNA, TonePreset, Campaign, OutputFormat, GeneratedAsset } from '../types';
import { generateMarketingCopy, generateCopyFormatVariations } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { TONE_PRESETS } from '../constants';
import { Button } from './Button';
import { SectionHeader, RangeControl } from './StudioShared';
import { useToast } from './ToastSystem';
import { MediaPickerModal } from './MediaPickerModal';

interface CopyForgeProps {
  brand: BrandDNA;
  availableBrands?: BrandDNA[];
  onSelectBrand?: (id: string) => void;
  activeCampaignId?: string | null;
  setActiveCampaignId?: (id: string | null) => void;
  onConsumeCredits: (amount: number) => void;
  userCredits: number;
}

const COPY_FORMATS = [
  { id: 'standard', label: 'Standard / Custom', description: 'Open ended generation', icon: '✨' },
  { id: 'ad-creative', label: 'Ad Creative', description: 'Headline, Primary Text, CTA', icon: '🎯' },
  { id: 'video-script', label: 'Video Script', description: 'YouTube, Reels, TikTok', icon: '🎬' },
  { id: 'social-caption', label: 'Social Caption', description: 'Engaging post text with hashtags', icon: '📱' },
  { id: 'product-desc', label: 'Product Description', description: 'Compelling features & benefits', icon: '🛍️' },
  { id: 'email-subject', label: 'Email Subject Lines', description: 'High open-rate hooks', icon: '📧' },
  { id: 'blog-article', label: 'Blog & Article', description: 'Outlines or full drafts', icon: '📝' },
  { id: 'landing-hero', label: 'Landing Page Hero', description: 'H1, Subhead, Button text', icon: '💻' },
];

const RAW_BRAND: BrandDNA = {
    id: 'raw-mode',
    name: 'Raw / No DNA',
    primaryColor: '#52525b',
    secondaryColor: '#27272a',
    accentColor: '#ffffff',
    fontHeader: '',
    fontBody: '',
    voice: 'Neutral, Direct, Unbranded',
    audience: 'General Audience',
    visualMotifs: '',
    brandAvoidance: ''
};

export const CopyForge: React.FC<CopyForgeProps> = ({ 
    brand, availableBrands = [], onSelectBrand, 
    activeCampaignId, setActiveCampaignId,
    onConsumeCredits, userCredits 
}) => {
  const [topic, setTopic] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<any>(COPY_FORMATS[0]);
  
  // New State for Result Locking
  const [lastGeneratedFormatId, setLastGeneratedFormatId] = useState<string | null>(null);

  const [image, setImage] = useState<string | null>(null);
  const [results, setResults] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Updated Tone State
  const [selectedTones, setSelectedTones] = useState<string[]>([]);
  const [toneInput, setToneInput] = useState('');

  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const { addToast } = useToast();

  // Campaign Context State
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isCampaignDropdownOpen, setIsCampaignDropdownOpen] = useState(false);
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [isRawMode, setIsRawMode] = useState(false);

  // Media Picker
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Alchemist State
  const [customTypeInput, setCustomTypeInput] = useState('');
  const [isAnalyzingType, setIsAnalyzingType] = useState(false);
  const [generatedTypes, setGeneratedTypes] = useState<OutputFormat[]>([]);
  const [isAlchemistCollapsed, setIsAlchemistCollapsed] = useState(false);

  // --- CONTENT TYPE TOOLS CONFIG ---
  const [toolsEnabled, setToolsEnabled] = useState(true);

  // --- CONTENT LENGTH CONFIG ---
  const [lengthEnabled, setLengthEnabled] = useState(false);
  const [lengthConfig, setLengthConfig] = useState({
      preset: 'Medium', // Short, Medium, Long, Custom
      unit: 'Words', // Words, Characters
      value: 200
  });

  // 1. Ad Creative
  const [adConfig, setAdConfig] = useState({
      primaryTextCount: 3,
      headlineCount: 3,
      ctaCount: 3,
      descriptionCount: 2
  });

  // 2. Social Caption
  const [socialConfig, setSocialConfig] = useState({
      platform: 'Instagram',
      hashtags: 'Minimal (3-5)',
      emoji: 'Tasteful'
  });

  // 3. Product Description
  const [productConfig, setProductConfig] = useState({
      format: 'Paragraph',
      focus: 'Lifestyle Benefits',
      keywords: ''
  });

  // 4. Email Subject Lines
  const [emailConfig, setEmailConfig] = useState({
      strategy: 'Curiosity',
      count: 5
  });

  // 5. Blog / Article
  const [blogConfig, setBlogConfig] = useState({
      output: 'Full Draft', // Outline, Full Draft
      structure: 'Listicle', // How-To, Case Study, Thought Leadership
      seoKeywords: ''
  });

  // 6. Landing Hero
  const [landingConfig, setLandingConfig] = useState({
      subheadline: true,
      microcopy: false,
      focus: 'Speed'
  });

  // 7. Video Script (NEW)
  const [scriptConfig, setScriptConfig] = useState({
      format: 'Short Form', // Short Form, Long Form
      hookStyle: 'Visual Surprise', // Question, Story, Negative
      includeVisuals: true
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);

  // Load Campaigns
  useEffect(() => {
      if (brand.id !== 'guest') {
          StorageService.getCampaigns(brand.id).then(setCampaigns);
      } else {
          setCampaigns([]);
      }
  }, [brand.id]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
            setIsFormatDropdownOpen(false);
        }
        if (brandRef.current && !brandRef.current.contains(e.target as Node)) {
            setIsBrandDropdownOpen(false);
            setIsCampaignDropdownOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeCampaign = campaigns.find(c => c.id === activeCampaignId);
  const isAlchemistTypeActive = generatedTypes.some(t => t.id === selectedFormat.id);
  
  // Use generic brand if Raw Mode is active
  const activeBrand = isRawMode ? RAW_BRAND : brand;

  // --- TONE LOGIC ---
  const handleAddTone = (tone: string) => {
      if (selectedTones.includes(tone)) return;
      if (selectedTones.length >= 3) {
          addToast("Maximum 3 tones allowed", 'info');
          return;
      }
      setSelectedTones([...selectedTones, tone]);
  };

  const handleRemoveTone = (tone: string) => {
      setSelectedTones(selectedTones.filter(t => t !== tone));
  };

  const handleToneInputKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          e.preventDefault();
          if (toneInput.trim()) {
              handleAddTone(toneInput.trim());
              setToneInput('');
          }
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeType = async () => {
      if (!customTypeInput.trim()) return;
      setIsAnalyzingType(true);
      setIsAlchemistCollapsed(false);
      try {
          const variations = await generateCopyFormatVariations(customTypeInput);
          setGeneratedTypes(variations);
      } catch (error) {
          console.error("Type generation failed", error);
          addToast("Failed to analyze type.", 'error');
      } finally {
          setIsAnalyzingType(false);
      }
  };

  const handleSaveTextAsset = async (content: string, typeLabel: string) => {
      // Clean up title: Remove "Copy:" prefix if present in label
      const cleanLabel = typeLabel.replace(/^Copy:\s*/i, '');
      const newAsset: GeneratedAsset = {
          id: Date.now().toString(),
          url: '', // Text asset
          type: 'text',
          textContent: content,
          prompt: `${cleanLabel} - ${topic.substring(0, 30)}...`,
          timestamp: Date.now(),
          model: 'gemini-2.5-flash',
          aspectRatio: '1:1', // N/A
          brandId: isRawMode ? undefined : brand.id,
          campaignId: activeCampaignId || undefined,
          isStarred: true // Auto-star saved docs
      };
      
      try {
          await StorageService.saveAsset(newAsset);
          addToast("Saved to Docs Vault", 'success');
      } catch (err) {
          addToast("Failed to save doc", 'error');
      }
  };

  // Helper to compile all results into one doc
  const handleSaveFullDoc = async () => {
      if (!parsedResults) return;

      let fullContent = `PROJECT: ${activeBrand.name.toUpperCase()}\n`;
      fullContent += `CAMPAIGN: ${activeCampaign ? activeCampaign.name : 'General'}\n`;
      fullContent += `TOPIC: ${topic}\n`;
      fullContent += `DATE: ${new Date().toLocaleDateString()}\n`;
      fullContent += `----------------------------------------\n\n`;

      parsedResults.forEach(([groupTitle, items]) => {
          fullContent += `[ ${groupTitle} ]\n\n`;
          items.forEach((item, idx) => {
              fullContent += `${idx + 1}. ${item}\n\n`;
          });
          fullContent += `----------------------------------------\n\n`;
      });

      try {
          await handleSaveTextAsset(fullContent, `FULL REPORT: ${selectedFormat.label}`);
          addToast("Full Report Saved to Vault", 'success');
      } catch (err) {
          addToast("Failed to save full report", 'error');
      }
  };

  const handleGenerate = async () => {
    if (!topic && !image) return;
    if (userCredits < 1) {
        addToast("Insufficient Energy. Required: 1 credit.", 'error');
        return;
    }

    setIsProcessing(true);
    try {
      // Build Instruction Logic
      let additionalInstructions = "";
      let count = 1;

      if (activeCampaign) {
          additionalInstructions += `\nContext: Align with campaign "${activeCampaign.name}" - ${activeCampaign.brief}`;
      }
      
      // Inject Tones
      const effectiveTone = selectedTones.join(', ');

      // Inject Specific Tool Instructions if Enabled and NOT Standard
      if (toolsEnabled && selectedFormat.id !== 'standard') {
          if (selectedFormat.id === 'ad-creative') {
              additionalInstructions += `\n[STRUCTURE REQUIREMENTS]:
              - Headlines: ${adConfig.headlineCount} variations
              - Primary Texts: ${adConfig.primaryTextCount} variations
              - Descriptions: ${adConfig.descriptionCount} variations
              - CTAs: ${adConfig.ctaCount} variations
              Format output as a flat JSON array of strings, prefixing each with type (e.g. "Headline: ...", "Primary: ..."). Do not nest them.`;
          }
          else if (selectedFormat.id === 'video-script') {
              const isShort = scriptConfig.format === 'Short Form';
              additionalInstructions += `\n[VIDEO SCRIPT SPECS]:
              - FORMAT: ${scriptConfig.format} (${isShort ? 'Vertical 9:16, Under 60s, Fast Paced' : 'Horizontal 16:9, Structured, Educational'}).
              - HOOK STRATEGY: ${scriptConfig.hookStyle}
              ${scriptConfig.includeVisuals ? '- INCLUDE VISUAL CUES: Yes, use [Visual: ...] brackets.' : '- AUDIO ONLY: No visual cues.'}
              - Structure: ${isShort ? 'Hook -> Value -> Twist/CTA' : 'Hook -> Intro -> Core Content -> Summary -> CTA'}.
              Generate 2 variations.`;
              count = 2;
          } 
          else if (selectedFormat.id === 'social-caption') {
              additionalInstructions += `\n[PLATFORM OPTIMIZATION]: ${socialConfig.platform}
              - Hashtag Strategy: ${socialConfig.hashtags}
              - Emoji Usage: ${socialConfig.emoji}
              Generate 3 distinct options.`;
              count = 3;
          }
          else if (selectedFormat.id === 'product-desc') {
              additionalInstructions += `\n[FORMAT STYLE]: ${productConfig.format}
              - Focus Angle: ${productConfig.focus}
              ${productConfig.keywords ? `- Mandatory Keywords: ${productConfig.keywords}` : ''}
              Generate 2 distinct options.`;
              count = 2;
          }
          else if (selectedFormat.id === 'email-subject') {
              additionalInstructions += `\n[STRATEGY]: ${emailConfig.strategy}
              - Quantity: Generate exactly ${emailConfig.count} subject lines.`;
          }
          else if (selectedFormat.id === 'blog-article') {
              additionalInstructions += `\n[CONTENT SPECS]:
              - OUTPUT DEPTH: ${blogConfig.output}
              - STRUCTURE FRAMEWORK: ${blogConfig.structure}
              ${blogConfig.seoKeywords ? `- SEO TARGETS: ${blogConfig.seoKeywords}` : ''}
              ${blogConfig.output === 'Full Draft' ? 'Write the complete article with H1, H2s, and paragraphs.' : 'Generate a detailed nested outline with H1, H2s, and bullet points for key arguments.'}
              Generate 1 high-quality version.`;
          }
          else if (selectedFormat.id === 'landing-hero') {
              additionalInstructions += `\n[COMPONENTS]:
              - H1 Headline: Required
              ${landingConfig.subheadline ? '- Subheadline: Required' : '- Subheadline: Omit'}
              - CTA Button Text: Required
              ${landingConfig.microcopy ? '- Button Microcopy: Required' : '- Button Microcopy: Omit'}
              - Value Prop Focus: ${landingConfig.focus}
              Generate 3 variations.`;
              count = 3;
          }
      } else {
          // Default counts if tools disabled or Standard mode
          if (selectedFormat.id === 'ad-creative') count = 5;
          if (selectedFormat.id === 'email-subject') count = 5;
          if (selectedFormat.id === 'social-caption') count = 3;
          if (selectedFormat.id === 'video-script') count = 2;
          // Standard / Custom Mode
          if (selectedFormat.id === 'standard' || generatedTypes.some(t => t.id === selectedFormat.id)) {
              count = 3;
              // If it's a custom type from Alchemist, add its prompt
              if (selectedFormat.prompt) {
                  additionalInstructions += `\n[FORMAT INSTRUCTION]: ${selectedFormat.prompt}`;
              }
          }
      }

      // Inject Length Constraints
      if (lengthEnabled) {
          if (lengthConfig.preset !== 'Custom') {
              additionalInstructions += `\n[LENGTH CONSTRAINT]: Target a ${lengthConfig.preset} length relative to the format.`;
          } else {
              additionalInstructions += `\n[LENGTH CONSTRAINT]: Strictly adhere to a limit of approximately ${lengthConfig.value} ${lengthConfig.unit}. Do not exceed significantly.`;
          }
      }

      const variations = await generateMarketingCopy(
        topic || "Describe the image content",
        selectedFormat.label,
        image,
        activeBrand,
        count, 
        effectiveTone,
        additionalInstructions
      );
      
      setResults(variations);
      // LOCK RESULTS FORMAT
      setLastGeneratedFormatId(selectedFormat.id);
      
      onConsumeCredits(1);
    } catch (err) {
      console.error(err);
      addToast("Failed to generate copy.", 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast('Copy copied to clipboard', 'info');
  };

  // Helper to render segmented controls
  const SegmentedControl = ({ options, value, onChange }: { options: string[], value: string, onChange: (v: string) => void }) => (
      <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
          {options.map(opt => (
              <button
                  key={opt}
                  onClick={() => onChange(opt)}
                  className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all ${value === opt ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                  {opt}
              </button>
          ))}
      </div>
  );

  // Helper to render simple toggles
  const ToggleRow = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (v: boolean) => void }) => (
      <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">{label}</span>
          <button 
              onClick={() => onChange(!checked)}
              className={`w-8 h-4 rounded-full p-0.5 transition-colors ${checked ? 'bg-purple-600' : 'bg-zinc-800'}`}
          >
              <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
          </button>
      </div>
  );

  // Advanced Parsing Logic for Display
  const parsedResults = useMemo((): [string, string[]][] | null => {
      if (!results.length) return null;

      // Use the format that was active WHEN GENERATED, fallback to current if freshly generated
      const formatIdToUse = lastGeneratedFormatId || selectedFormat.id;

      if (formatIdToUse === 'ad-creative') {
          const groups: Record<string, string[]> = {
              'HEADLINES': [],
              'PRIMARY TEXT': [],
              'DESCRIPTIONS': [],
              'CTAs': []
          };
          
          const other: string[] = [];

          results.forEach(res => {
              const lower = res.toLowerCase();
              if (lower.startsWith('headline:')) {
                  groups['HEADLINES'].push(res.substring(9).trim());
              } else if (lower.startsWith('primary') && (lower.includes('text:') || lower.includes(':'))) {
                  // Catch "Primary Text:" or "Primary:"
                  groups['PRIMARY TEXT'].push(res.replace(/^primary( text)?:/i, '').trim());
              } else if (lower.startsWith('desc') && (lower.includes('ription:') || lower.includes(':'))) {
                  groups['DESCRIPTIONS'].push(res.replace(/^(description|desc):/i, '').trim());
              } else if (lower.startsWith('cta:') || lower.startsWith('button:')) {
                  groups['CTAs'].push(res.replace(/^(cta|button):/i, '').trim());
              } else {
                  other.push(res);
              }
          });

          // Filter out empty groups and convert to array of [key, items]
          const finalGroups: [string, string[]][] = Object.entries(groups).filter(([_, items]) => items.length > 0);
          if (other.length > 0) finalGroups.push(['OTHER VARIANTS', other]);
          
          return finalGroups;
      }

      // Default Grouping for non-Ad formats
      return [['GENERATED CONTENT', results]];
  }, [results, lastGeneratedFormatId, selectedFormat.id]);

  return (
    <div className="flex h-full bg-cockpit-bg">
      <div className="w-[400px] bg-[#0c0c0e] border-r border-cockpit-border flex flex-col z-20 shrink-0 shadow-xl overflow-y-auto custom-scrollbar">
        <div className="p-6 space-y-8">
           <div className="flex items-center gap-3">
               <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2"><span className="text-cockpit-accent">⚡</span> Copy Forge</h2>
               <span className="text-[9px] font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/20 tracking-wider self-center mt-1">BETA</span>
           </div>
           
           {/* BRAND & CAMPAIGN CONTEXT */}
           <div className="relative" ref={brandRef}>
                <button 
                    onClick={() => setIsBrandDropdownOpen(!isBrandDropdownOpen)}
                    className="w-full p-4 bg-zinc-900/40 border border-zinc-800 rounded-xl flex items-center justify-between hover:bg-zinc-900 transition-all group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-300 border border-zinc-700">
                            {activeBrand.logo ? <img src={activeBrand.logo} className="w-full h-full object-cover rounded-lg" alt="" /> : activeBrand.name.charAt(0)}
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-bold text-white">{activeBrand.name}</div>
                            <div className="text-[10px] text-zinc-500">{activeBrand.voice} Voice</div>
                        </div>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isBrandDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </button>

                {/* Campaign Sub-Selector */}
                {!isRawMode && brand.id !== 'guest' && (
                    <div className="mt-2">
                        <button 
                            onClick={() => setIsCampaignDropdownOpen(!isCampaignDropdownOpen)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-all ${activeCampaign ? 'bg-emerald-900/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-900/20 border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}
                        >
                            <span className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${activeCampaign ? 'bg-emerald-500' : 'bg-zinc-600'}`}></span>
                                {activeCampaign ? activeCampaign.name : 'Select Campaign Context...'}
                            </span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        
                        {isCampaignDropdownOpen && (
                            <div className="absolute top-full mt-2 left-0 right-0 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 p-1 animate-in fade-in slide-in-from-top-1">
                                <button onClick={() => { setActiveCampaignId?.(null); setIsCampaignDropdownOpen(false); }} className="w-full text-left px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">Global Context (No Campaign)</button>
                                <div className="h-px bg-zinc-800 my-1"></div>
                                {campaigns.map(c => (
                                    <button key={c.id} onClick={() => { setActiveCampaignId?.(c.id); setIsCampaignDropdownOpen(false); }} className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg truncate">{c.name}</button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {isBrandDropdownOpen && onSelectBrand && availableBrands && (
                    <div className="absolute top-16 left-0 right-0 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 p-2 animate-in fade-in slide-in-from-top-2">
                        {/* RAW MODE OPTION */}
                        <button onClick={() => { setIsRawMode(true); setIsBrandDropdownOpen(false); }} className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center gap-2 mb-1 ${isRawMode ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}>
                            <div className="w-4 h-4 rounded bg-zinc-700 flex items-center justify-center text-[9px] text-zinc-400">Ø</div>
                            Raw / No DNA
                        </button>
                        <div className="h-px bg-zinc-800 my-1"></div>
                        {availableBrands.map(b => (
                            <button key={b.id} onClick={() => { setIsRawMode(false); onSelectBrand(b.id); setIsBrandDropdownOpen(false); }} className={`w-full text-left px-3 py-2 text-xs rounded-lg flex items-center gap-2 ${!isRawMode && brand.id === b.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}>
                                <div className="w-4 h-4 rounded bg-zinc-700 flex items-center justify-center text-[9px]">{b.name.charAt(0)}</div>
                                {b.name}
                            </button>
                        ))}
                    </div>
                )}
           </div>
           
           {/* FORMAT SELECTOR */}
           <div className="relative" ref={dropdownRef}>
               <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Content Type</label>
               <button
                    onClick={() => setIsFormatDropdownOpen(!isFormatDropdownOpen)}
                    className="w-full flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all group"
               >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-lg">
                            {selectedFormat.icon}
                        </div>
                        <div className="text-left overflow-hidden">
                            <div className="text-xs font-bold text-gray-200 truncate">{selectedFormat.label}</div>
                            <div className="text-[9px] text-zinc-500 truncate max-w-[150px]">{selectedFormat.description}</div>
                        </div>
                    </div>
                    <svg className={`w-4 h-4 text-zinc-500 transition-transform ${isFormatDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
               </button>

               {isFormatDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-1 gap-2">
                            {COPY_FORMATS.map((format) => (
                                <button
                                    key={format.id}
                                    onClick={() => { setSelectedFormat(format); setIsFormatDropdownOpen(false); }}
                                    className={`relative p-3 rounded-xl border flex items-center gap-3 transition-all group text-left ${selectedFormat.id === format.id
                                            ? 'bg-zinc-800 border-cockpit-accent shadow-[0_0_15px_rgba(124,58,237,0.15)] ring-1 ring-cockpit-accent/50'
                                            : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                                        }`}
                                >
                                    <div className="shrink-0 text-xl">{format.icon}</div>
                                    <div className="flex flex-col overflow-hidden">
                                        <div className={`text-[10px] font-bold ${selectedFormat.id === format.id ? 'text-white' : 'text-zinc-300'}`}>{format.label}</div>
                                        <div className="text-[8px] text-zinc-500 leading-tight">{format.description}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
               )}

               {/* TYPE ALCHEMIST */}
               <div className="mt-3 p-3 bg-gradient-to-br from-zinc-900/50 to-zinc-900/20 border border-zinc-800 rounded-xl transition-all duration-300">
                    <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <span className="text-lg">⚗️</span> Type Alchemist
                    </div>
                    
                    <div className="flex gap-2 mb-3">
                        <input 
                            type="text" 
                            value={customTypeInput}
                            onChange={(e) => setCustomTypeInput(e.target.value)}
                            placeholder="Describe Format (e.g. 'Viral Tweet Thread')"
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 transition-colors"
                            onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeType()}
                        />
                        <button 
                            onClick={handleAnalyzeType}
                            disabled={isAnalyzingType || !customTypeInput.trim()}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-zinc-700"
                        >
                            {isAnalyzingType ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>}
                        </button>
                    </div>
                    
                    {generatedTypes.length > 0 && (
                        <div className="animate-in fade-in slide-in-from-top-2 border-t border-zinc-800/50 pt-3">
                            {isAlchemistCollapsed && isAlchemistCollapsed ? (
                                <div className="flex items-center justify-between p-2.5 bg-indigo-900/10 border border-indigo-500/30 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded bg-indigo-900/20 flex items-center justify-center text-xl">{selectedFormat.icon}</div>
                                        <div>
                                            <div className="text-[10px] font-bold text-white uppercase tracking-wide flex items-center gap-2">Active Alchemy Selection<span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse"></span></div>
                                            <div className="text-[9px] text-zinc-500">{selectedFormat.label}</div>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsAlchemistCollapsed(false)} className="text-[9px] font-bold text-indigo-400 hover:text-white px-2 py-1 bg-indigo-900/30 rounded transition-all uppercase tracking-tighter">Change</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-2">
                                    {generatedTypes.map((fmt, idx) => (
                                        <button
                                            key={fmt.id}
                                            onClick={() => { setSelectedFormat(fmt); setIsAlchemistCollapsed(true); }}
                                            className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all hover:scale-[1.02] ${selectedFormat.id === fmt.id ? 'bg-zinc-800 border-cockpit-accent shadow-md ring-1 ring-cockpit-accent/30' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'}`}
                                        >
                                            <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-xl">{fmt.icon}</div>
                                            <div className="flex-1 overflow-hidden">
                                                <div className="flex items-center gap-2 mb-0.5"><span className="text-[10px] font-bold text-white truncate">{fmt.label}</span>{idx === 0 && <span className="text-[8px] bg-indigo-900/50 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30 uppercase tracking-wide">Direct</span>}</div>
                                                <div className="text-[8px] text-zinc-500 truncate">{fmt.description}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
               </div>
           </div>

           {/* DYNAMIC CONTENT TYPE TOOLS WIDGET */}
           {(selectedFormat.id !== 'standard' && !generatedTypes.some(t => t.id === selectedFormat.id)) ? (
               <div className={`bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-2 transition-all ${toolsEnabled ? 'border-zinc-700' : 'opacity-70'}`}>
                   <div className="p-3 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                       <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Content Type Tools</span>
                       <div 
                            className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${toolsEnabled ? 'bg-purple-600' : 'bg-zinc-700'}`} 
                            onClick={() => setToolsEnabled(!toolsEnabled)}
                        >
                            <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ${toolsEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                        </div>
                   </div>
                   
                   {toolsEnabled && (
                       <div className="p-5 space-y-6">
                           
                           {/* 1. AD CREATIVE */}
                           {selectedFormat.id === 'ad-creative' && (
                               <>
                                   <RangeControl label="Headlines" value={adConfig.headlineCount} min={1} max={5} onChange={(v) => setAdConfig(p => ({...p, headlineCount: v}))} unit=" VARS" />
                                   <RangeControl label="Primary Texts" value={adConfig.primaryTextCount} min={1} max={5} onChange={(v) => setAdConfig(p => ({...p, primaryTextCount: v}))} unit=" VARS" />
                                   <RangeControl label="Descriptions" value={adConfig.descriptionCount} min={1} max={5} onChange={(v) => setAdConfig(p => ({...p, descriptionCount: v}))} unit=" VARS" />
                                   <RangeControl label="CTAs" value={adConfig.ctaCount} min={1} max={5} onChange={(v) => setAdConfig(p => ({...p, ctaCount: v}))} unit=" VARS" />
                               </>
                           )}

                           {/* 2. VIDEO SCRIPT */}
                           {selectedFormat.id === 'video-script' && (
                               <>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Video Format</label>
                                       <SegmentedControl options={['Short Form', 'Long Form']} value={scriptConfig.format} onChange={(v) => setScriptConfig(c => ({...c, format: v}))} />
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Hook Strategy</label>
                                       <div className="grid grid-cols-2 gap-2">
                                           {['Visual Surprise', 'Question', 'Story', 'Negative/Warn'].map(h => (
                                               <button key={h} onClick={() => setScriptConfig(c => ({...c, hookStyle: h}))} className={`py-2 rounded-md text-[9px] font-bold uppercase tracking-wider border transition-all ${scriptConfig.hookStyle === h ? 'bg-zinc-800 text-white border-zinc-600' : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:bg-zinc-900'}`}>{h}</button>
                                           ))}
                                       </div>
                                   </div>
                                   <ToggleRow label="Include Visual Cues" checked={scriptConfig.includeVisuals} onChange={(v) => setScriptConfig(c => ({...c, includeVisuals: v}))} />
                               </>
                           )}

                           {/* 3. SOCIAL CAPTION */}
                           {selectedFormat.id === 'social-caption' && (
                               <>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Platform Target</label>
                                       <div className="grid grid-cols-2 gap-2">
                                           {['Instagram', 'TikTok', 'LinkedIn', 'Twitter/X'].map(p => (
                                               <button key={p} onClick={() => setSocialConfig(c => ({...c, platform: p}))} className={`py-2 rounded-md text-[9px] font-bold uppercase tracking-wider border transition-all ${socialConfig.platform === p ? 'bg-zinc-800 text-white border-zinc-600' : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:bg-zinc-900'}`}>{p}</button>
                                           ))}
                                       </div>
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Hashtag Strategy</label>
                                       <SegmentedControl options={['None', 'Minimal (3-5)', 'Packed (15+)']} value={socialConfig.hashtags} onChange={(v) => setSocialConfig(c => ({...c, hashtags: v}))} />
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Emoji Usage</label>
                                       <SegmentedControl options={['None', 'Tasteful', 'Heavy']} value={socialConfig.emoji} onChange={(v) => setSocialConfig(c => ({...c, emoji: v}))} />
                                   </div>
                               </>
                           )}

                           {/* 4. PRODUCT DESCRIPTION */}
                           {selectedFormat.id === 'product-desc' && (
                               <>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Format Style</label>
                                       <SegmentedControl options={['Paragraph', 'Bullet Points', 'Hybrid']} value={productConfig.format} onChange={(v) => setProductConfig(c => ({...c, format: v}))} />
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Focus Angle</label>
                                       <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
                                           <button onClick={() => setProductConfig(c => ({...c, focus: 'Technical Specs'}))} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all ${productConfig.focus === 'Technical Specs' ? 'bg-blue-900/30 text-blue-300 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Technical</button>
                                           <button onClick={() => setProductConfig(c => ({...c, focus: 'Lifestyle Benefits'}))} className={`flex-1 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all ${productConfig.focus === 'Lifestyle Benefits' ? 'bg-pink-900/30 text-pink-300 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}>Lifestyle</button>
                                       </div>
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">SEO Keywords (Optional)</label>
                                       <input type="text" value={productConfig.keywords} onChange={(e) => setProductConfig(c => ({...c, keywords: e.target.value}))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white focus:border-purple-600 outline-none placeholder:text-zinc-700" placeholder="e.g. organic, handcrafted, durable..." />
                                   </div>
                               </>
                           )}

                           {/* 5. EMAIL SUBJECT LINES */}
                           {selectedFormat.id === 'email-subject' && (
                               <>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Hook Strategy</label>
                                       <div className="grid grid-cols-2 gap-2">
                                           {['Urgency', 'Curiosity', 'Direct Offer', 'Personalized'].map(s => (
                                               <button key={s} onClick={() => setEmailConfig(c => ({...c, strategy: s}))} className={`py-2 rounded-md text-[9px] font-bold uppercase tracking-wider border transition-all ${emailConfig.strategy === s ? 'bg-zinc-800 text-white border-zinc-600' : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:bg-zinc-900'}`}>{s}</button>
                                           ))}
                                       </div>
                                   </div>
                                   <RangeControl label="Variation Count" value={emailConfig.count} min={3} max={10} onChange={(v) => setEmailConfig(c => ({...c, count: v}))} unit=" Lines" />
                               </>
                           )}

                           {/* 6. BLOG & ARTICLE */}
                           {selectedFormat.id === 'blog-article' && (
                               <>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Output Depth</label>
                                       <SegmentedControl options={['Structural Outline', 'Full Draft']} value={blogConfig.output} onChange={(v) => setBlogConfig(c => ({...c, output: v}))} />
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Framework</label>
                                       <div className="grid grid-cols-2 gap-2">
                                           {['Listicle', 'How-To Guide', 'Case Study', 'Thought Leadership'].map(s => (
                                               <button key={s} onClick={() => setBlogConfig(c => ({...c, structure: s}))} className={`py-2 rounded-md text-[9px] font-bold uppercase tracking-wider border transition-all ${blogConfig.structure === s ? 'bg-zinc-800 text-white border-zinc-600' : 'bg-zinc-950 text-zinc-500 border-zinc-800 hover:bg-zinc-900'}`}>{s}</button>
                                           ))}
                                       </div>
                                   </div>
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">SEO Keyword Injection</label>
                                       <input type="text" value={blogConfig.seoKeywords} onChange={(e) => setBlogConfig(c => ({...c, seoKeywords: e.target.value}))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white focus:border-purple-600 outline-none placeholder:text-zinc-700" placeholder="e.g. sustainable fashion trends 2025" />
                                   </div>
                               </>
                           )}

                           {/* 7. LANDING HERO */}
                           {selectedFormat.id === 'landing-hero' && (
                               <>
                                   <ToggleRow label="Include Subheadline" checked={landingConfig.subheadline} onChange={(v) => setLandingConfig(c => ({...c, subheadline: v}))} />
                                   <ToggleRow label="Include Button Microcopy" checked={landingConfig.microcopy} onChange={(v) => setLandingConfig(c => ({...c, microcopy: v}))} />
                                   <div>
                                       <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Value Prop Focus</label>
                                       <SegmentedControl options={['Speed', 'Quality', 'Trust']} value={landingConfig.focus} onChange={(v) => setLandingConfig(c => ({...c, focus: v}))} />
                                   </div>
                               </>
                           )}

                       </div>
                   )}
               </div>
           ) : (
                <div className="bg-[#09090b] border border-zinc-800 rounded-xl p-5 text-center transition-all opacity-70">
                    <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-3 text-zinc-500">
                        <span className="text-xl grayscale opacity-50">{selectedFormat.icon}</span>
                    </div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">No tools available for this type</p>
                    <p className="text-[9px] text-zinc-500 max-w-[200px] mx-auto">
                        {isAlchemistTypeActive 
                            ? "Using custom alchemist instruction."
                            : "Standard mode allows free-form content generation without structural constraints."}
                    </p>
                </div>
           )}

           {/* CONTENT LENGTH CONTROL */}
           <div className={`bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden shadow-sm transition-all ${lengthEnabled ? 'border-zinc-700' : 'opacity-70'}`}>
               <div className="p-3 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                   <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Content Length</span>
                   <div 
                        className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer ${lengthEnabled ? 'bg-purple-600' : 'bg-zinc-700'}`} 
                        onClick={() => setLengthEnabled(!lengthEnabled)}
                    >
                        <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ${lengthEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
               </div>
               
               {lengthEnabled && (
                   <div className="p-5 space-y-4">
                        <SegmentedControl options={['Short', 'Medium', 'Long', 'Custom']} value={lengthConfig.preset} onChange={(v) => setLengthConfig(prev => ({ ...prev, preset: v }))} />
                        
                        {lengthConfig.preset === 'Custom' && (
                            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        min={10} 
                                        max={2000} 
                                        value={lengthConfig.value} 
                                        onChange={(e) => setLengthConfig(prev => ({ ...prev, value: Number(e.target.value) }))}
                                        className="w-20 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-white font-mono text-center focus:border-purple-600 outline-none"
                                    />
                                    <div className="flex-1 flex bg-black p-1 rounded-lg border border-zinc-800">
                                        <button onClick={() => setLengthConfig(p => ({...p, unit: 'Words'}))} className={`flex-1 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${lengthConfig.unit === 'Words' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Words</button>
                                        <button onClick={() => setLengthConfig(p => ({...p, unit: 'Characters'}))} className={`flex-1 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${lengthConfig.unit === 'Characters' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Chars</button>
                                    </div>
                                </div>
                                <div className="text-[9px] text-zinc-500 text-center">Max limit: 2000</div>
                            </div>
                        )}
                   </div>
               )}
           </div>

           {/* VISUAL CONTEXT - IMPROVED PREMIUM UI */}
           <div>
               <SectionHeader title="Visual Context (Optional)" />
               <div className={`relative border rounded-xl flex flex-col items-center justify-center transition-all overflow-hidden group ${image ? 'border-zinc-700 bg-zinc-900/50 h-40' : 'border-dashed border-zinc-800 bg-zinc-900/20 hover:border-zinc-600 hover:bg-zinc-900/40 h-32'}`}>
                   {image ? (
                       <div className="relative w-full h-full p-2 group-hover:scale-[1.02] transition-transform duration-500">
                           <img src={image} alt="Context" className="w-full h-full object-contain rounded-lg shadow-lg" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                               <button onClick={(e) => { e.stopPropagation(); setImage(null); }} className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-all shadow-lg transform hover:scale-110">
                                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                           </div>
                           <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[8px] font-bold text-white border border-white/10 uppercase tracking-wider">Reference Active</div>
                       </div>
                   ) : (
                       <div className="flex flex-col items-center gap-3 w-full px-4">
                           <div className="flex gap-2 w-full">
                               <button 
                                    onClick={() => fileInputRef.current?.click()} 
                                    className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-[10px] font-bold uppercase tracking-wide text-zinc-300 transition-all flex items-center justify-center gap-2 group-hover:border-zinc-600"
                                >
                                   <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                                   Upload
                               </button>
                               <button 
                                    onClick={() => setIsMediaPickerOpen(true)} 
                                    className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-lg text-[10px] font-bold uppercase tracking-wide text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-2"
                                >
                                   <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"></path></svg>
                                   Vault
                               </button>
                           </div>
                           <p className="text-[9px] text-zinc-600 text-center leading-tight">Provide visual context for better descriptions.</p>
                       </div>
                   )}
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
               </div>
           </div>

           {/* IMPROVED TONE WIDGET */}
           <div>
               <SectionHeader title="Tone & Vibe" />
               
               {/* Selected Chips */}
               <div className="flex flex-wrap gap-2 mb-3 min-h-[32px]">
                   {selectedTones.map(tone => (
                       <div key={tone} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 rounded-full border border-zinc-700 text-xs font-bold text-white animate-in zoom-in">
                           <span>{tone}</span>
                           <button onClick={() => handleRemoveTone(tone)} className="text-zinc-500 hover:text-white">
                               <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                           </button>
                       </div>
                   ))}
               </div>

               {/* Input */}
               <div className="relative group mb-4">
                   <input 
                       type="text" 
                       value={toneInput}
                       onChange={(e) => setToneInput(e.target.value)}
                       onKeyDown={handleToneInputKeyDown}
                       placeholder="Type custom vibe & press Enter..."
                       disabled={selectedTones.length >= 3}
                       className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-3 pr-10 py-2.5 text-xs text-white focus:border-cockpit-accent outline-none placeholder:text-zinc-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                   />
                   <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">
                       {selectedTones.length}/3
                   </div>
               </div>

               {/* Suggestions */}
               <div>
                   <label className="block text-[9px] font-bold text-zinc-600 uppercase tracking-widest mb-2">Suggestions</label>
                   <div className="flex flex-wrap gap-2">
                       {TONE_PRESETS.filter(t => t.group === 'emotional' || t.group === 'professional').map(tone => (
                           <button 
                               key={tone.id} 
                               onClick={() => handleAddTone(tone.label)} 
                               disabled={selectedTones.includes(tone.label) || selectedTones.length >= 3}
                               className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                                   selectedTones.includes(tone.label)
                                   ? 'bg-zinc-800 border-zinc-700 text-zinc-500 opacity-50 cursor-default'
                                   : 'bg-zinc-900/30 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600'
                               }`}
                           >
                               {tone.label}
                           </button>
                       ))}
                   </div>
               </div>
           </div>

           <div><label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Topic / Key Details</label><textarea value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Describe your creative angle..." className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-sm text-gray-200 focus:border-cockpit-accent outline-none transition-all resize-none placeholder:text-zinc-600" /></div>
           <div className="pt-4 flex flex-col gap-2 border-t border-zinc-800">
                <div className="flex items-center justify-between px-2">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Required Energy</span>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-amber-500/10 border-amber-500/20 text-amber-500">
                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        <span className="text-[10px] font-bold uppercase tracking-wide">1 Credit</span>
                    </div>
                </div>
                <Button onClick={handleGenerate} isLoading={isProcessing} className="w-full py-4 uppercase tracking-widest font-bold text-xs bg-cockpit-accent hover:bg-cockpit-accentHover">Generate Copy</Button>
           </div>
        </div>
      </div>

      <div className="flex-1 bg-black p-8 overflow-y-auto custom-scrollbar relative">
        <div className="max-w-3xl mx-auto pb-20">
          
          {/* RESULTS HEADER WITH SAVE ALL BUTTON */}
          {parsedResults && (
              <div className="flex items-center justify-between mb-6 animate-in slide-in-from-top-4">
                  <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                      <span className="text-indigo-500">❖</span> Generated Output
                  </h3>
                  <button 
                      onClick={handleSaveFullDoc}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-lg hover:shadow-indigo-500/30 active:scale-95"
                  >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
                      Save Full Report
                  </button>
              </div>
          )}

          {parsedResults ? (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              {parsedResults.map(([groupTitle, items], groupIdx) => (
                <div key={groupTitle} className="bg-zinc-900/30 border border-zinc-800 rounded-xl overflow-hidden" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                    {/* Container Header */}
                    <div className="bg-zinc-900/80 border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
                        <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{groupTitle}</h3>
                        <span className="text-[9px] font-mono text-zinc-600 font-bold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">{items.length} OPTIONS</span>
                    </div>
                    
                    {/* Items List */}
                    <div className="divide-y divide-zinc-800/50">
                        {items.map((item, idx) => (
                            <div key={idx} className="group flex items-start gap-4 p-5 hover:bg-zinc-900/40 transition-colors relative">
                                {/* Numbering */}
                                <div className="text-[9px] font-black text-zinc-600 pt-1.5 select-none w-6 shrink-0">#{idx + 1}</div>
                                
                                {/* Content */}
                                <div className="flex-1 text-sm text-zinc-300 font-medium leading-relaxed whitespace-pre-wrap font-sans">
                                    {item}
                                </div>
                                
                                {/* Hover Actions */}
                                <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 absolute right-4 top-4 flex gap-2">
                                    <button 
                                        onClick={() => handleSaveTextAsset(item, groupTitle)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-600 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-lg active:scale-95 transition-all"
                                        title="Save to Media Vault"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
                                        <span>Save</span>
                                    </button>
                                    <button 
                                        onClick={() => copyToClipboard(item)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-lg transform active:scale-95 transition-all"
                                    >
                                        <span>Copy</span>
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 opacity-50 mt-20">
                <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6">
                    <span className="text-4xl grayscale">⚡</span>
                </div>
                <p className="text-sm font-bold uppercase tracking-widest">Ready to Forge Content</p>
                <p className="text-xs mt-2">Configure parameters on the left to begin.</p>
            </div>
          )}
        </div>
      </div>

      {isMediaPickerOpen && (
          <MediaPickerModal 
            onClose={() => setIsMediaPickerOpen(false)}
            onSelect={(asset) => {
                setImage(asset.url);
                setIsMediaPickerOpen(false);
            }}
          />
      )}
    </div>
  );
};
