
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '4:5' | '9:16' | '16:9' | '21:9';
export type ImageSize = '1K' | '2K' | '4K';
export type SubjectType = 'product' | 'model';

export type CarouselStyle = 'standard' | 'seamless' | 'editorial';
export type ContentLength = 'short' | 'medium' | 'long';
export type CarouselGenerationMode = 'visual-only' | 'visual-text';

export interface StudioTask {
  id: string;
  label: string;
  isActive: boolean;
  timestamp: number;
}

export interface CarouselSlide {
  id: string;
  order: number;
  type: 'title' | 'content' | 'quote' | 'cta';
  title: string;
  body: string;
  visualPrompt: string;
  imageUrl?: string;
  isGenerating?: boolean;
}

export interface BrandDNA {
  id: string;
  name: string;
  logo?: string; // Primary / Full Lockup (Base64 Data URL)
  logoIcon?: string; // Icon / Symbol only
  logoWordmark?: string; // Text / Wordmark only
  logoAlt?: string; // Alternative / Monochrome / Badge
  primaryColor: string;
  secondaryColor: string;
  accentColor: string; 
  extraColors?: { name: string; value: string }[];
  fontHeader: string;
  fontBody: string;
  fontAccent?: string;
  voice: string;
  audience: string;
  visualMotifs: string;
  brandAvoidance: string;
  additionalInfo?: string;
  moodboardImages?: string[];
  textureImages?: string[];
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  fontSize: number;
  fontFamily: string;
  color: string;
  fontWeight: string;
  align: 'left' | 'center' | 'right';
  shadow: boolean;
}

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
  icon: string;
  previewColor?: string;
}

export interface TonePreset {
  id: string;
  label: string;
  icon: string;
  desc: string;
  group: 'emotional' | 'aesthetic' | 'professional';
}

export interface VirtualModel {
  id: string;
  name: string;
  description: string; // Vibe
  icon: string; // Avatar
  
  // Biological / Physical Details
  age: number;
  height: string;
  ethnicity: string;
  gender: 'Female' | 'Male' | 'Non-Binary';
  bodyType: 'Slim' | 'Athletic' | 'Curvy' | 'Muscular' | 'Plus-Size' | 'Petite';
  eyeColor: string;
  hairColor: string;
  hairStyle: string;
  skinTone: string;
  
  // Realism Boosters
  distinguishingFeatures: string; // e.g. "Freckles, Gap tooth"
  clothingStyle: string;
}

export interface StagePreset {
  id: string;
  name: string;
  category: 'minimal' | 'nature' | 'studio' | 'abstract';
  prompt: string;
  icon: string;
}

export interface OutputFormat {
  id: string;
  label: string;
  description: string;
  prompt: string;
  icon: string;
}

export type AssetType = 'image' | 'video' | 'text';

export interface GeneratedAsset {
  id: string;
  url: string; // Data URL (or placeholder for text)
  prompt: string;
  timestamp: number;
  model: string;
  aspectRatio: AspectRatio;
  isHidden?: boolean; 
  isStarred?: boolean; // Persistent favorite
  expiresAt?: number; // Auto-deletion timestamp
  
  // NEW FIELDS
  type?: AssetType;
  brandId?: string; // Link to Project/Brand
  campaignId?: string; // Link to specific Campaign
  textContent?: string; // For text assets
}

export interface Campaign {
  id: string;
  name: string;
  brandId: string;
  status: 'active' | 'archived' | 'completed';
  brief: string; // The strategic goal
  createdAt: number;
  
  // Extended Strategy Fields
  theme?: string;
  description?: string;
  goals?: string;
  audience?: string;
  visualModifiers?: {
      textures: string;
      colorAccents: string;
      visualEffects: string;
      elementsToInclude: string;
      blendRatio: number;
  };
  voiceModifiers?: {
      toneShift: string;
      vocabulary: string;
      wordsToAvoid: string;
      examplePhrases: string;
  };
  contentDirection?: {
      themes: string;
      keyMessage: string;
      instagramDirection: string;
      tiktokDirection: string;
  };
}

export interface PosePreset {
  id: string;
  label: string;
  icon: string;
  desc: string;
  textDescription?: string; // For text-based poses without skeleton data
  joints?: { x: number; y: number }[]; // For skeleton-based poses
}

export interface ExpressionPreset {
  id: string;
  label: string;
  icon: string;
  desc: string;
  textDescription?: string;
}

// Added 'system-log'
export type AppMode = 'landing' | 'home' | 'strategy' | 'sandbox' | 'studio' | 'vault' | 'design' | 'copy-forge' | 'casting' | 'motion' | 'media-vault' | 'apps' | 'guide' | 'marketing' | 'whiteboard' | 'audio' | 'editor' | 'logo-test' | 'system-log';

export type MaterialMode = 'surface' | 'structure';

// UPDATED: Added applyLogo
export interface GenerationConfig {
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  subjectType: SubjectType;
  productCategory: 'general' | 'intimates' | 'activewear' | 'automotive' | 'food';
  negativePrompt?: string;
  backgroundMode?: 'new' | 'solid' | 'preserve';
  isUltraReal?: boolean;
  model?: 'gemini-2.5-flash-image' | 'gemini-3-pro-image-preview' | string;
  logoVariation?: 'primary' | 'icon' | 'wordmark' | 'alt';
  logoApplicationMethod?: 'overlay' | 'integrated' | 'pattern' | 'neon';
  logoPosition?: 'auto' | 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  logoOverridePrompt?: string;
  applyLogo?: boolean;
}

export interface UserQuota {
    credits: number;
    maxCredits: number;
    plan: 'free' | 'pro' | 'agency';
}

export interface AppSettings {
    autoSave: boolean;
    highFidelity: boolean;
    gridSnapping: boolean;
    navigationLayout: 'top-bar' | 'sidebar'; 
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}
