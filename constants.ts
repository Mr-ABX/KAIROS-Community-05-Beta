
import { StylePreset, BrandDNA, VirtualModel, StagePreset, OutputFormat, TonePreset, PosePreset, ExpressionPreset } from './types';

export const GUEST_BRAND: BrandDNA = {
    id: 'guest',
    name: 'Guest Session',
    primaryColor: '#71717a', // Zinc 500
    secondaryColor: '#27272a', // Zinc 800
    accentColor: '#ffffff',
    fontHeader: 'Inter',
    fontBody: 'Inter',
    voice: 'Neutral, Professional',
    audience: 'General Audience',
    visualMotifs: 'Clean, Minimalist',
    brandAvoidance: 'None'
};

// NEW: Product Categories
export const PRODUCT_CATEGORIES = [
    { id: 'general', label: 'General / Standard', icon: '📦', safetyLevel: 'Normal' },
    { id: 'intimates', label: 'Intimates & Swim', icon: '👙', safetyLevel: 'Strict Safe-Mode' },
    { id: 'activewear', label: 'Activewear / Gym', icon: '🧘‍♀️', safetyLevel: 'High' },
    { id: 'automotive', label: 'Automotive', icon: '🚗', safetyLevel: 'Normal' },
    { id: 'food', label: 'Food & Beverage', icon: '🍔', safetyLevel: 'Normal' },
];

export const TONE_PRESETS: TonePreset[] = [
  { id: 'professional', label: 'Professional', icon: '👔', desc: 'Corporate, clean, reliable', group: 'professional' },
  { id: 'luxury', label: 'Luxury', icon: '💎', desc: 'High-end, elegant, sophisticated', group: 'aesthetic' },
  { id: 'friendly', label: 'Friendly', icon: '🤝', desc: 'Warm, inviting, approachable', group: 'emotional' },
  { id: 'playful', label: 'Playful', icon: '🎈', desc: 'Fun, energetic, youthful', group: 'emotional' },
  { id: 'innovative', label: 'Innovative', icon: '💡', desc: 'Modern, tech-forward, smart', group: 'professional' },
  { id: 'minimalist', label: 'Minimalist', icon: '⚪', desc: 'Simple, clean, essential', group: 'aesthetic' },
  { id: 'dramatic', label: 'Dramatic', icon: '🎭', desc: 'Bold, high contrast, moody', group: 'emotional' },
  { id: 'organic', label: 'Organic', icon: '🌿', desc: 'Natural, earthy, authentic', group: 'aesthetic' }
];

export const AD_OBJECTIVES = [
    { id: 'engagement', label: 'Engagement / Viral', icon: '🔥', prompt: 'Maximize engagement. Use high contrast, vibrant colors, slightly surreal or "oddly satisfying" composition to stop the scroll. High energy.' },
    { id: 'conversion', label: 'Sales / Conversion', icon: '💰', prompt: 'Conversion focused. Hero product placement, extremely clear lighting, neutral background, prominent negative space for "Shop Now" overlays.' },
    { id: 'trust', label: 'Trust / Authority', icon: '🤝', prompt: 'Build trust. Use stable, symmetrical composition, calming blue/white tones, professional studio aesthetic, clean lines.' },
    { id: 'tech', label: 'Tech / Specs', icon: '⚙️', prompt: 'Technical detail focus. Macro styling, sharp focus, exploded view or component breakdown feel, sleek futuristic lighting.' }
];

export const GOOGLE_TEXT_MODELS = [
    { id: 'gemini-3.7-flash', label: 'Gemini 3.7 Flash', desc: 'Frontier multimodal reasoning & speed' },
    { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash', desc: 'High-throughput multimodal logic' },
    { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash', desc: 'Fast creative generation & strategy' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite', desc: 'Ultra-efficient prompt enhancer' },
    { id: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro Preview', desc: 'Deep strategic reasoning' },
    { id: 'gemini-3-pro-preview', label: 'Gemini 3.0 Pro Preview', desc: 'Maximum capability reasoning' },
    { id: 'gemini-3-flash-preview', label: 'Gemini 3.0 Flash Preview', desc: 'Next-gen multimodal preview' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', desc: 'Balanced flagship for text & copy' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', desc: 'Deep strategic planning & analysis' },
    { id: 'gemini-2.5-flash-lite-preview-02-05', label: 'Gemini 2.5 Flash Lite', desc: 'Lightweight & cost-efficient' },
];

export const GOOGLE_IMAGE_MODELS = [
    { id: 'gemini-3.1-flash-image', label: 'Gemini 3.1 Flash Image (Nano Banana 2)', desc: 'Next-gen ultra-fast visual synthesis' },
    { id: 'gemini-3.1-flash-lite-image', label: 'Gemini 3.1 Flash Lite Image (Nano Banana 2 Light)', desc: 'Lightweight high-efficiency generator' },
    { id: 'gemini-3-pro-image-preview', label: 'Gemini 3 Pro Image (Nano Banana Pro)', desc: 'Ultra-high-res 2K/4K studio photography' },
    { id: 'gemini-2.5-flash-image', label: 'Gemini 2.5 Flash Image (Nano Banana)', desc: 'Reliable fast visual synthesis' },
    { id: 'nanobana-2.1', label: 'Nano Banana 2.1 (Experimental)', desc: 'Next-gen creative synthesis' },
    { id: 'imagen-3.0-generate-002', label: 'Google Imagen 3', desc: 'Photorealistic textures & lighting' },
];

export const OPENROUTER_IMAGE_MODELS = [
    { id: 'black-forest-labs/flux-1.1-pro', label: 'FLUX 1.1 Pro', desc: 'State-of-the-art visual realism' },
    { id: 'black-forest-labs/flux-1-schnell', label: 'FLUX 1 Schnell', desc: 'Rapid 4-step generation' },
    { id: 'black-forest-labs/flux-dev', label: 'FLUX.1 Dev', desc: 'Open-weight high fidelity' },
    { id: 'black-forest-labs/flux-2', label: 'FLUX.2 (Next-Gen)', desc: 'High-coherence creative synthesis' },
    { id: 'recraft/recraft-v3', label: 'Recraft V3', desc: 'Vector art, graphics & layout design' },
    { id: 'recraft/recraft-v4', label: 'Recraft V4 Styles Pro', desc: 'Brand-accurate vectors & styles' },
    { id: 'openai/gpt-image-2', label: 'OpenAI GPT Image 2', desc: 'Instruction following & graphic layouts' },
    { id: 'openai/gpt-image-2.5', label: 'OpenAI GPT Image 2.5', desc: 'Multi-turn context & typography' },
    { id: 'image-2.5-chiq', label: 'Image 2.5 Chiq (GPT Engine)', desc: 'Commercial product photography' },
    { id: 'openai/dall-e-3', label: 'OpenAI DALL-E 3', desc: 'Complex prompt adherence' },
    { id: 'openai/dall-e-2', label: 'OpenAI DALL-E 2', desc: 'Legacy fast image engine' },
    { id: 'stabilityai/stable-diffusion-3.5-large', label: 'SD 3.5 Large', desc: 'Stability AI flagship' },
    { id: 'stabilityai/stable-diffusion-xl-base-1.0', label: 'SDXL 1.0', desc: 'Stable Diffusion XL Base' },
    { id: 'google/imagen-3', label: 'Google Imagen 3 (via OpenRouter)', desc: 'Photorealistic compositions' },
    { id: 'google/gemini-2.5-flash-image', label: 'Gemini 2.5 Flash Image (via OpenRouter)', desc: 'Google multimodal image generator' },
    { id: 'google/gemini-3.1-flash-image', label: 'Gemini 3.1 Flash Image (via OpenRouter)', desc: 'Nano Banana 2 via OpenRouter' },
];


export const OPENROUTER_TEXT_MODELS = [
    { id: 'anthropic/claude-3.7-sonnet', label: 'Claude 3.7 Sonnet', desc: 'Elite reasoning & creative writing' },
    { id: 'anthropic/claude-3.5-haiku', label: 'Claude 3.5 Haiku', desc: 'High-speed copywriting & tags' },
    { id: 'openai/gpt-4o', label: 'OpenAI GPT-4o', desc: 'Flagship omni-intelligence' },
    { id: 'openai/o3-mini', label: 'OpenAI o3-mini', desc: 'Next-gen high speed reasoning' },
    { id: 'deepseek/deepseek-r1', label: 'DeepSeek R1', desc: 'Open-weight deep reasoning' },
    { id: 'deepseek/deepseek-chat', label: 'DeepSeek V3', desc: 'Versatile conversational engine' },
    { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B', desc: 'Meta open-source flagship' },
    { id: 'google/gemini-2.5-flash', label: 'Gemini 2.5 Flash (via OpenRouter)', desc: 'Google high-speed model' },
    { id: 'google/gemini-2.5-pro', label: 'Gemini 2.5 Pro (via OpenRouter)', desc: 'Google strategic model' },
    { id: 'google/gemini-3-flash', label: 'Gemini 3.0 Flash (via OpenRouter)', desc: 'Google Gemini 3 Preview' },
    { id: 'google/gemini-3.5-flash', label: 'Gemini 3.5 Flash (via OpenRouter)', desc: 'Google Gemini 3.5' },
    { id: 'google/gemini-2.0-flash-001', label: 'Gemini 2.0 Flash (via OpenRouter)', desc: 'Fast multimodal' },
];



export const VIRTUAL_MODELS: VirtualModel[] = [
// ... keep existing models ...
  {
    id: 'aria',
    name: 'Aria',
    description: 'Nordic Minimalist',
    icon: '👩🏼',
    age: 24,
    height: "5'9\"",
    gender: 'Female',
    ethnicity: 'Scandinavian',
    bodyType: 'Slim',
    eyeColor: 'Ice Blue',
    hairColor: 'Platinum Blonde',
    hairStyle: 'Sharp Bob Cut',
    skinTone: 'Pale with cool undertones',
    distinguishingFeatures: 'Light dusting of freckles across nose, high cheekbones',
    clothingStyle: 'Minimalist high-fashion, neutral tones'
  },
  {
    id: 'mahnoor',
    name: 'Mahnoor',
    description: 'Karachi Chic',
    icon: '👩🏻',
    age: 25,
    height: "5'6\"",
    gender: 'Female',
    ethnicity: 'Pakistani',
    bodyType: 'Slim',
    eyeColor: 'Honey Hazel',
    hairColor: 'Dark Chocolate',
    hairStyle: 'Long glossy layers',
    skinTone: 'Fair with porcelain glow',
    distinguishingFeatures: 'Almond shaped eyes, sharp nose, elegant posture',
    clothingStyle: 'Luxury eastern-wear, embroidered chiffon, fusion aesthetics'
  },
  {
    id: 'bilal',
    name: 'Bilal',
    description: 'Islamabad Executive',
    icon: '🧔🏻',
    age: 29,
    height: "6'1\"",
    gender: 'Male',
    ethnicity: 'Pakistani',
    bodyType: 'Athletic',
    eyeColor: 'Deep Brown',
    hairColor: 'Jet Black',
    hairStyle: 'Clean cut side-part, well-groomed beard',
    skinTone: 'Fair',
    distinguishingFeatures: 'Strong jawline, intense gaze, broad shoulders',
    clothingStyle: 'Bespoke Shalwar Kameez with waistcoat, or sharp three-piece suits'
  },
  {
    id: 'kai',
    name: 'Kai',
    description: 'Tokyo Streetwear',
    icon: '🧑🏻',
    age: 21,
    height: "6'0\"",
    gender: 'Male',
    ethnicity: 'Japanese',
    bodyType: 'Athletic',
    eyeColor: 'Dark Brown',
    hairColor: 'Black',
    hairStyle: 'Messy textured undercut',
    skinTone: 'Warm clear skin',
    distinguishingFeatures: 'Sharp jawline, expressive eyebrows',
    clothingStyle: 'Oversized tech-wear, layers'
  },
  {
    id: 'nia',
    name: 'Nia',
    description: 'Afro-Futurism',
    icon: '👩🏿',
    age: 27,
    height: "5'11\"",
    gender: 'Female',
    ethnicity: 'West African',
    bodyType: 'Athletic',
    eyeColor: 'Deep Brown',
    hairColor: 'Black',
    hairStyle: 'Short natural crop or braids',
    skinTone: 'Deep rich cocoa with glow',
    distinguishingFeatures: 'Elegant long neck, regal posture',
    clothingStyle: 'Bold colors, gold jewelry, structural pieces'
  },
  {
    id: 'mateo',
    name: 'Mateo',
    description: 'Mediterranean Classic',
    icon: '🧔🏽',
    age: 32,
    height: "6'1\"",
    gender: 'Male',
    ethnicity: 'Latino / Mediterranean',
    bodyType: 'Muscular',
    eyeColor: 'Hazel',
    hairColor: 'Dark Brown',
    hairStyle: 'Wavy medium length, pushed back',
    skinTone: 'Olive tan',
    distinguishingFeatures: 'Stubble beard, smile lines, sun-kissed skin',
    clothingStyle: 'Smart casual, linen, unbuttoned shirts'
  },
  {
    id: 'zara',
    name: 'Zara',
    description: 'Gen Z Grunge',
    icon: '👩🏽‍🎤',
    age: 19,
    height: "5'5\"",
    gender: 'Female',
    ethnicity: 'Mixed Race',
    bodyType: 'Petite',
    eyeColor: 'Green',
    hairColor: 'Split-dye Black/Pink',
    hairStyle: 'Space buns or loose waves',
    skinTone: 'Medium beige',
    distinguishingFeatures: 'Nose ring, winged eyeliner, expressive',
    clothingStyle: 'Vintage thrift, grunge aesthetic, accessories'
  }
];

export const STAGING_PRESETS: StagePreset[] = [
// ... keep existing staging presets ...
  { id: 'none', name: 'No Stage', category: 'minimal', prompt: '', icon: '🚫' },
  { id: 'modern-podium', name: 'Modern Podium', category: 'studio', prompt: 'placed centrally on a sleek, round modern white podium with soft studio lighting', icon: '🏛️' },
  { id: 'cylinder-white', name: 'White Cylinder', category: 'minimal', prompt: 'placed on a pristine white cylindrical museum pedestal', icon: '⚪' },
  { id: 'concrete-block', name: 'Raw Concrete', category: 'minimal', prompt: 'placed on a rough, industrial raw concrete block', icon: '🔲' },
  { id: 'floating-glass', name: 'Floating Glass', category: 'abstract', prompt: 'floating slightly above a translucent sheet of frosted glass', icon: '🧊' },
  { id: 'rock-formation', name: 'Natural Rock', category: 'nature', prompt: 'balanced on a natural, dark slate rock formation', icon: '🪨' },
  { id: 'mossy-log', name: 'Mossy Log', category: 'nature', prompt: 'placed on an old wooden log covered in lush green moss', icon: '🪵' },
  { id: 'water-ripple', name: 'Water Surface', category: 'nature', prompt: 'resting on the surface of calm water with gentle ripples reflecting the subject', icon: '💧' },
  { id: 'sand-dune', name: 'Sand Dune', category: 'nature', prompt: 'nestled slightly into a soft, wind-swept sand dune', icon: '🏜️' },
  { id: 'neon-grid', name: 'Neon Grid', category: 'abstract', prompt: 'placed on a glowing retro-wave neon grid floor', icon: '🌐' },
  { id: 'velvet-cushion', name: 'Velvet Cushion', category: 'studio', prompt: 'resting elegantly on a plush, deep red velvet cushion', icon: '🛋️' },
  { id: 'mirror-floor', name: 'Mirror Floor', category: 'studio', prompt: 'placed on a highly reflective black mirror floor', icon: '⬛' },
  { id: 'ice-block', name: 'Ice Block', category: 'nature', prompt: 'encased on top of a jagged, melting block of clear ice', icon: '❄️' }
];

export const OUTPUT_FORMATS: OutputFormat[] = [
  { id: 'creator-mode', label: 'Creator Mode', description: 'Personal brand & thumbnails', icon: '🤳', prompt: 'Create a high-energy Personal Brand image. Focus on facial expression, eye contact, and engaging composition suitable for YouTube Thumbnails or Social Profiles.' },
  { id: 'identity-lab', label: 'Identity Lab', description: 'Logos, Icons & Marks', icon: '🛡️', prompt: 'Create a vector-style Brand Identity asset. Clean lines, scalable geometry, distinct silhouette. Focus on Logo/Icon aesthetics.' },
  { id: 'social-post', label: 'Social Post', description: 'Engagement focused', icon: '📱', prompt: 'Create a Social Media Feed Post. layout should be engaging, balanced for mobile viewing, leaving space for caption. Focus on lifestyle appeal.' },
  { id: 'ad-creative', label: 'Ad Creative', description: 'Conversion focused', icon: '🎯', prompt: 'Create a High-Conversion Ad Creative. Bold composition, clear focal point. Leave negative space for a headline and a "Shop Now" button.' },
  { id: 'product-hero', label: 'Product Hero', description: 'E-com listing style', icon: '🛍️', prompt: 'Create a clean E-commerce Product Hero shot. Focus purely on product details and clarity. Professional studio lighting.' },
  { id: 'event-poster', label: 'Event Poster', description: 'High impact composition', icon: '🖼️', prompt: 'Create an Artistic Poster design. Use bold compositional hierarchy. Allow integration of large typography headers. Cinematic and stylized.' },
  { id: 'storyboard', label: 'Storyboard', description: 'Cinematic sequence', icon: '🎬', prompt: 'Create a cinematic storyboard frame. Wide aspect ratio, narrative composition, dramatic lighting, sequential storytelling feel.' },
  { id: 'mannequin', label: 'Mannequin / Ghost', description: 'Apparel display styles', icon: '🧥', prompt: 'Create a professional apparel display using a mannequin or ghost-mannequin technique. Focus on the fit, drape, and fabric texture.' },
  { id: 'web-banner', label: 'Web Banner', description: 'Wide, clean layout', icon: '💻', prompt: 'Create a Website Hero Banner. Wide aspect ratio composition. Place subject to one side (Rule of Thirds) to allow text overlay on the other side.' },
  { id: 'icon-set', label: 'Icon Set', description: '3D Vector style', icon: '💠', prompt: 'Create a 3D Icon Set style image. Isometric view, clean lines, glossy materials, unified color palette, floating elements, app icon aesthetic.' },
  { id: 'email-header', label: 'Email Header', description: 'Inviting & brand focused', icon: '📧', prompt: 'Create an inviting Email Header image. Wide layout, warm and welcoming atmosphere, clear focal point, balanced for text overlay.' },
  { id: 'infographic', label: 'Infographic', description: 'Data-rich visual layouts', icon: '📊', prompt: 'Create a professional Infographic layout. Data-rich, clear hierarchy, modern aesthetic. Focus on clarity and visual structure.' },
];

export const CREATOR_PLATFORMS = [
    { id: 'youtube', label: 'YouTube Thumb' },
    { id: 'instagram', label: 'IG Portrait' },
    { id: 'linkedin', label: 'LinkedIn Pro' },
    { id: 'tiktok', label: 'TikTok Cover' }
];

export const CREATOR_EMOTIONS = [
    { id: 'hype', label: 'Hype / Shock' },
    { id: 'serious', label: 'Serious / Deep' },
    { id: 'happy', label: 'Joy / Welcoming' },
    { id: 'focus', label: 'Focused / Work' }
];

export const IDENTITY_STYLES = [
    { id: 'minimalist', label: 'Minimalist' },
    { id: 'mascot', label: 'Mascot / Character' },
    { id: 'abstract', label: 'Abstract Mark' },
    { id: 'emblem', label: 'Emblem / Badge' }
];

export const MANNEQUIN_STYLES = [
    { id: 'ghost', label: 'Ghost (Invisible)', icon: '👻', prompt: 'Ghost Mannequin effect. The clothing should look 3D and filled out as if worn, but the body is completely invisible. Show the inside of the neck label if visible.' },
    { id: 'abstract', label: 'Abstract Matte', icon: '⚪', prompt: 'Modern Abstract Mannequin. Featureless, smooth matte surface (white or black). No facial features. High-end boutique aesthetic.' },
    { id: 'chrome', label: 'Chrome / Metallic', icon: '🤖', prompt: 'Futuristic Chrome Mannequin. Highly reflective metallic surface. Sci-fi or avant-garde fashion aesthetic.' },
    { id: 'wireframe', label: 'Wireframe / Mesh', icon: '🌐', prompt: 'Architectural Wireframe Mannequin. Constructed from a geometric mesh or wire structure. Tech-fashion aesthetic.' },
    { id: 'tailor', label: 'Vintage Tailor', icon: '🧵', prompt: 'Classic Tailor\'s Dummy. Fabric covered torso, wooden neck cap and stand. Vintage atelier vibe.' },
    { id: 'glass', label: 'Frosted Glass', icon: '🧊', prompt: 'Frosted Glass Mannequin. Semi-translucent material, soft light diffusion through the body.' }
];

export const MANNEQUIN_BUILDS = [
    { id: 'female', label: 'Female' },
    { id: 'male', label: 'Male' },
    { id: 'unisex', label: 'Unisex' },
    { id: 'plus', label: 'Plus Size' },
    { id: 'child', label: 'Child' }
];

export const MANNEQUIN_FRAMING = [
    { id: 'headless', label: 'Headless' },
    { id: 'full', label: 'Full Body' },
    { id: 'bust', label: 'Torso / Bust' }
];

export const INFOGRAPHIC_LAYOUTS = [
  { id: 'anatomy', label: 'Anatomy / Exploded', icon: '🧩', prompt: 'Create an Anatomy/Exploded View layout. Center the subject. Create subtle, thin indicator lines pointing from key features of the product to empty space in the margins. High-tech, blueprint or clean editorial style. Leave negative space for text.' },
  { id: 'list', label: 'List / Benefit Stack', icon: '📋', prompt: 'Create an Infographic layout with a "Benefit Stack" composition. Place the subject on one side. On the other side, render 3 distinct, semi-transparent "Glass Cards" or empty floating panels stacked vertically. Soft shadows. Clean, modern.' },
  { id: 'grid', label: 'Comparison / Grid', icon: '⚖️', prompt: 'Create a Comparison layout. Split the composition into distinct zones (Left/Right or Quadrants) with high contrast separation lines. Symmetrical balance. Good for "Before vs After" or "Product Variants".' },
  { id: 'data', label: 'Data / Analytics', icon: '📉', prompt: 'Create a Data Visualization layout. Integrate the product with 3D abstract floating graphs, rising arrows, and percentage circles. Dynamic, growth-oriented composition. Tech-forward aesthetic.' },
];

export const INFOGRAPHIC_ELEMENTS = [
    { id: '3d-icons', label: '3D Floating Icons', prompt: 'Render glossy 3D floating icons related to the product features.' },
    { id: 'flat-vectors', label: 'Flat Vector UI', prompt: 'Overlay clean, flat vector-style UI icons and lines.' },
    { id: 'neon-hud', label: 'Neon HUD Elements', prompt: 'Add glowing cyberpunk HUD rings and data readouts.' },
    { id: 'glass-cards', label: 'Frosted Glass Cards', prompt: 'Render floating frosted glass panels for text containers.' },
    { id: 'hand-drawn', label: 'Hand-Drawn Arrows', prompt: 'Add playful hand-drawn arrows and scribbles pointing to features.' },
];

export const STYLE_PRESETS: StylePreset[] = [
// ... keep existing styles ...
  { id: 'cyberpunk', name: 'Cyberpunk', description: 'Neon noir, tech aesthetics', promptModifier: 'Cyberpunk style, neon noir lighting, high-tech environment, metallic textures, dark mode aesthetic, cinematic lighting, chromatic aberration, bioluminescent accents.', icon: '⚡', previewColor: '#7c3aed' },
  { id: 'modern-3d', name: 'Modern 3D', description: 'Glossy, abstract, C4D style', promptModifier: 'High-end 3D render, Octane render style, glossy plastic textures, abstract geometric shapes, soft studio lighting, Cinema 4D aesthetic, clean and minimal, clay render finish.', icon: '🧊', previewColor: '#3b82f6' },
  { id: 'new-naturalism', name: 'New Naturalism', description: 'Organic, stone, moss', promptModifier: 'New Naturalism style, organic materials, raw stone textures, moss accents, dappled sunlight, biophilic design, earthy tones, soft shadows, sustainable aesthetic.', icon: '🌿', previewColor: '#10b981' },
  { id: 'maximalism-y2k', name: 'Maximalism Y2K', description: 'Bold colors, collage style', promptModifier: 'Y2K Maximalism, acid graphics, bold saturated colors, collage aesthetic, retro-futurism, plastic textures, chaotic but balanced composition, gradient mesh, chrome type.', icon: '🌈', previewColor: '#ec4899' },
  { id: 'old-money', name: 'Old Money', description: 'Mahogany, gold, moody', promptModifier: 'Old Money aesthetic, quiet luxury, dark mahogany wood, gold accents, moody chiaroscuro lighting, rich velvet textures, sophisticated atmosphere, heritage feel.', icon: '🏛️', previewColor: '#d97706' },
  { id: 'serene', name: 'Serene', description: 'Spa-vibe, minimalism', promptModifier: 'Serene minimalist aesthetic, spa atmosphere, soft white and beige tones, smooth stone textures, steam, water ripples, zen composition, high key lighting, purity.', icon: '🧘', previewColor: '#fcd34d' },
  { id: 'anti-design', name: 'Anti-Design', description: 'Raw, glitch effects', promptModifier: 'Anti-design aesthetic, brutalist typography, glitch effects, raw unpolished look, high contrast, digital noise, chaotic layout, rebellious vibe, asymmetry.', icon: '🏗️', previewColor: '#1f2937' },
  { id: 'tech-brutalism', name: 'Tech Brutalism', description: 'Matrix code, terminal green', promptModifier: 'Tech Brutalism, retro computer terminal aesthetic, matrix green code overlay, wireframe grids, CRT monitor scanlines, industrial sci-fi feel, monospaced typography.', icon: '💾', previewColor: '#22c55e' },
  { id: 'neo-grunge', name: 'Neo-Grunge', description: 'Distressed, dirty, analog', promptModifier: 'Neo-Grunge style, distressed textures, dirty overlays, analog film grain, torn paper edges, dark moody palette, 90s rock aesthetic, high contrast black and white with red accents.', icon: '🎸', previewColor: '#ef4444' },
  { id: 'glassmorphism', name: 'Glassmorphism', description: 'Frosted, soft gradients', promptModifier: 'Glassmorphism UI style, frosted glass effects, background blur, soft pastel gradients, translucent layers, modern interface aesthetic, clean and airy, light refraction.', icon: '💎', previewColor: '#06b6d4' },
  { id: 'data-overlay', name: 'Data Overlay', description: 'Bounding boxes, HUD, labeling', promptModifier: 'Technical data overlay, HUD interface graphics, bounding boxes around objects, measurement lines, cyan text readouts, futuristic UI, wireframe details.', icon: '≣', previewColor: '#0ea5e9' },
  { id: 'sticker-collage', name: 'Sticker Collage', description: 'Cutouts, white borders, pop', promptModifier: 'Sticker art style, die-cut white borders around subjects, collage composition, overlapping elements, vibrant pop art colors, paper texture, playful vibe.', icon: '✂️', previewColor: '#f472b6' },
  { id: 'doodle-overlay', name: 'Doodle Overlay', description: 'Hand-drawn lines on reality', promptModifier: 'Real photography with white hand-drawn doodle overlays, scribbles, arrows, playful sketches on top of the subject, mixed media style, cute annotations.', icon: '✏️', previewColor: '#fbbf24' },
  { id: 'toon-reality', name: 'Toon Reality', description: '2D cartoon mixed with real', promptModifier: 'Mixed media, photorealistic background with 2D cel-shaded cartoon subject, Who Framed Roger Rabbit style, high contrast between real and toon, bold outlines on subject.', icon: '🦊', previewColor: '#f97316' },
  { id: 'notebook-sketch', name: 'Notebook Sketch', description: 'Pen on lined paper', promptModifier: 'Ballpoint pen sketch style, blue ink on lined notebook paper, cross-hatching shading, doodle aesthetic, hand-drawn look, paper texture visible.', icon: '📓', previewColor: '#94a3b8' },
  { id: 'industrial-marker', name: 'Industrial Marker', description: 'Product design, Copic style', promptModifier: 'Industrial design sketch, Copic marker rendering, website marker strokes, design construction lines, white gouache highlights, product concept art, vellum paper texture.', icon: '🖊️', previewColor: '#64748b' },
  { id: 'pop-comic', name: 'Pop Comic', description: 'Double outlines, vibrant dots', promptModifier: 'Pop art illustration style, prominent double contour outlines, vibrant ink colors, Ben-Day dot shading, comic book aesthetic, high energy, bold offset strokes, sticker art vibe.', icon: '💥', previewColor: '#dc2626' }
];

// --- KAIROS LOGO ASSETS (Data URIs) ---
// 1. Icon/Mark (The Prism)
const KAIROS_ICON_URI = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><path d="M50 15 L85 50 L50 85 L15 50 Z" fill="none" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"/><path d="M50 15 L50 85 M15 50 L85 50" stroke="url(#g)" stroke-width="4" opacity="0.5"/><circle cx="50" cy="50" r="6" fill="white"/></svg>`)}`;

// 2. Full Lockup (Prism + Text)
const KAIROS_FULL_URI = `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><g transform="translate(20, 0)"><path d="M50 15 L85 50 L50 85 L15 50 Z" fill="none" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"/><path d="M50 15 L50 85 M15 50 L85 50" stroke="url(#g)" stroke-width="4" opacity="0.5"/><circle cx="50" cy="50" r="6" fill="white"/></g><text x="110" y="68" font-family="sans-serif" font-weight="900" font-size="60" fill="white" letter-spacing="4">KAIROS</text></svg>`)}`;

export const MOCK_BRANDS: BrandDNA[] = [
  {
    id: 'default-cockpit',
    name: 'KAIROS',
    primaryColor: '#7c3aed',
    secondaryColor: '#10b981',
    accentColor: '#f43f5e',
    fontHeader: 'Inter',
    fontBody: 'JetBrains Mono',
    voice: 'Professional, Innovative, Precision',
    audience: 'Creative Directors & AI Artists',
    visualMotifs: 'Holographic interfaces, glass textures, floating geometry',
    brandAvoidance: 'Cartoons, low resolution, cluttered backgrounds',
    // INJECTED ASSETS
    logoIcon: KAIROS_ICON_URI,
    logo: KAIROS_FULL_URI
  }
];

export const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '9:16', '16:9', '21:9'];
export const IMAGE_SIZES = ['1K', '2K', '4K'];
export const BACKGROUND_MODES = [
  { id: 'new', label: 'AI Scene Gen' },
  { id: 'solid', label: 'Solid Color' },
  { id: 'preserve', label: 'Preserve Orig' },
];

export const CREATIVE_ELEMENTS: Record<string, string[]> = {
  Nature: ['Tropical Leaves', 'Cherry Blossoms', 'Floating Clouds', 'Heavy Rain', 'Lightning Bolt', 'Morning Fog', 'Water Splash', 'Ice Crystals', 'Snowflakes', 'Moss Overgrowth'],
  Creatures: ['Unicorn', 'Coiling Snake', 'Majestic Swan', 'Neon Butterfly', 'White Horse', 'Flying Eagle', 'Tiger', 'Jellyfish', 'Tropical Fish', 'Peacock', 'Wolf'],
  Effects: ['Explosion', 'Fire Flames', 'Liquid Gold', 'Neon Rings', 'Floating Geometry', 'Laser Beams', 'Bokeh Lights', 'Glitch Artifacts', 'Smoke Plumes', 'Sparkles'],
  Objects: ['Marble Pedestal', 'Velvet Curtain', 'Broken Mirror', 'Floating Bubbles', 'Balloons', 'Confetti', 'Metal Chains', 'Crystal Shards', 'Greek Statue', 'Vintage Camera'],
  'Abstract Shapes': ['Floating Spheres', 'Twisted Torus', 'Hexagonal Grid', 'Fractal Patterns', 'Low Poly Mountains', 'Liquid Metal blob', 'Geometric Clusters', 'Wireframe Cube'],
  'Food Items': ['Flying Macarons', 'Splashing Coffee', 'Fresh Strawberries', 'Melting Chocolate', 'Citrus Slices', 'Floating Spices', 'Ice Cubes', 'Steam Swirls'],
  Vehicles: ['Vintage Sports Car', 'Futuristic Drone', 'Spaceship', 'Sailboat', 'Cyberpunk Motorcycle', 'Private Jet', 'Retro Van', 'Luxury Yacht'],
  Architecture: ['Modernist Concrete Wall', 'Japanese Torii Gate', 'Gothic Archway', 'Neon Skyscraper', 'Roman Columns', 'Minimalist Stairs', 'Glass Bridge', 'Industrial Pipes']
};

export const STYLE_KEYWORDS: Record<string, string[]> = {
  'cyberpunk': ['Hologram', 'Rain-slicked streets', 'Neon Kanji', 'Cybernetics', 'Night City'],
  'modern-3d': ['Glossy', 'Matte', 'Geometric', 'Octane Render', 'Soft Light', 'Abstract', 'Clay', 'Minimal'],
  'new-naturalism': ['Sunlight Rays', 'Morning Dew', 'Raw Wood', 'Limestone', 'Ferns'],
  'maximalism-y2k': ['Confetti', 'Plastic wrap', 'Gradient Mesh', 'Checkerboard', 'Smileys'],
  'old-money': ['Velvet Texture', 'Marble Surface', 'Gold Foil', 'Chandelier', 'Shadows'],
  'serene': ['Water Ripples', 'White Sand', 'Orchids', 'Smooth Stones', 'Steam'],
  'anti-design': ['Concrete', 'Rebar', 'Warning Tape', 'Static Noise', 'Grayscale'],
  'tech-brutalism': ['Green Code', 'Server Racks', 'Wires', 'CRT Monitor', 'Grid'],
  'neo-grunge': ['Scratches', 'Dust Particles', 'Torn Paper', 'Film Grain', 'Rust'],
  'glassmorphism': ['Frosted Glass', 'Iridescent', 'Translucent', 'Soft Bokeh', 'Pastel'],
  'data-overlay': ['HUD Interface', 'Scanlines', 'Data Points', 'Coordinates', 'Wireframe'],
  'sticker-collage': ['Paper Cutout', 'White Outline', 'Tape Strips', 'Doodles', 'Patterns'],
  'doodle-overlay': ['White Marker', 'Arrows', 'Sparkle doodles', 'Handwritten Text', 'Crown'],
  'toon-reality': ['Cel Shading', 'Outline', 'Comic Smoke', 'Action Lines', '2D Character'],
  'notebook-sketch': ['Lined Paper', 'Blue Ink', 'Eraser Marks', 'Scribbles', 'Coffee Stain'],
  'industrial-marker': ['Construction Lines', 'Design Grid', 'Marker Strokes', 'Vellum', 'Tech'],
  'pop-comic': ['Halftone Dots', 'Speech Bubble', 'Pow!', 'Vibrant Ink', 'Zoom Lines']
};

export const SUBJECT_KEYWORDS: Record<string, string[]> = {
  'product': ['Studio Lighting', 'Product Stand', '4k Resolution', 'Sharp Focus', 'Commercial'],
  'food': ['Steam', 'Fresh Ingredients', 'Water Droplets', 'Macro Shot', 'Appetizing'],
  'coffee': ['Roasted Beans', 'Steam Swirls', 'Morning Sun', 'Ceramic Cup', 'Cafe Vibe'],
  'fashion': ['Editorial Pose', 'Runway Lighting', 'Fabric Texture', 'Wind Blown', 'Stylish'],
  'car': ['Motion Blur', 'Asphalt', 'Reflections', 'Sunset Drive', 'Speed Lines'],
  'shoe': ['Floating', 'Dynamic Angle', 'Shoe Box', 'Streetwear', 'Laces'],
  'tech': ['Circuit Board', 'Glowing LED', 'Clean Desk', 'Futuristic', 'Metallic'],
  'drink': ['Ice Cubes', 'Condensation', 'Splash', 'Citrus Slice', 'Cold'],
  'perfume': ['Flower Petals', 'Glass Reflection', 'Silk Cloth', 'Elegant', 'Scent Trails']
};

// ... keep existing skeleton constants ...
export const LIMB_CONNECTIONS: [number, number, string][] = [
    [1, 0, '#ffffff'], // Neck to Nose
    [1, 2, '#ff5500'], [2, 3, '#ffaa00'], [3, 4, '#ffff00'], // R Arm
    [1, 5, '#00ff00'], [5, 6, '#00ff55'], [6, 7, '#00ffaa'], // L Arm
    [1, 8, '#ffffff'], // CENTER SPINE (Neck to Mid-Hip)
    [8, 9, '#00aaff'], [9, 10, '#0055ff'], [10, 11, '#0000ff'], // R Leg
    [8, 12, '#aa00ff'], [12, 13, '#ff00ff'], [13, 14, '#ff00aa'], // L Leg
    [11, 24, '#000088'], [11, 22, '#000088'], [22, 23, '#000088'], // R Foot (Ankle-Heel, Ankle-BigToe, Big-Small)
    [14, 21, '#880088'], [14, 19, '#880088'], [19, 20, '#880088'], // L Foot (Ankle-Heel, Ankle-BigToe, Big-Small)
];

// Default 32-node array for Body_25 + Biometric Head
export const POSE_COORDINATES: Record<string, { x: number; y: number }[]> = {
    't-pose': [
        {x:100,y:40}, {x:100,y:60}, 
        {x:70,y:60}, {x:40,y:60}, {x:20,y:60}, 
        {x:130,y:60}, {x:160,y:60}, {x:180,y:60},
        {x:100,y:110}, 
        {x:85,y:110}, {x:85,y:160}, {x:85,y:210}, 
        {x:115,y:110}, {x:115,y:160}, {x:115,y:210},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, // 15-18 placeholders
        {x:120,y:215}, {x:130,y:215}, {x:125,y:220}, // 19,20,21: L Foot
        {x:80,y:215}, {x:70,y:215}, {x:75,y:220}, // 22,23,24: R Foot
        ...Array.from({length: 7}, () => ({x:100, y:40})) // 25-31: Face biometric
    ],
    'standing': [
        {x:100,y:40}, {x:100,y:60}, 
        {x:75,y:65}, {x:65,y:100}, {x:60,y:135}, 
        {x:125,y:65}, {x:135,y:100}, {x:140,y:135},
        {x:100,y:115}, 
        {x:85,y:115}, {x:85,y:165}, {x:85,y:215}, 
        {x:115,y:115}, {x:115,y:165}, {x:115,y:215},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:125,y:220}, {x:135,y:220}, {x:130,y:230}, 
        {x:75,y:220}, {x:65,y:220}, {x:70,y:230},
        ...Array.from({length: 7}, () => ({x:100, y:40}))
    ],
    'walking': [
        {x:100,y:40}, {x:100,y:65}, 
        {x:70,y:65}, {x:60,y:100}, {x:70,y:135}, 
        {x:130,y:65}, {x:140,y:100}, {x:130,y:135},
        {x:100,y:115}, 
        {x:85,y:115}, {x:75,y:155}, {x:65,y:210}, 
        {x:115,y:115}, {x:135,y:155}, {x:145,y:210},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:155,y:215}, {x:165,y:215}, {x:160,y:225}, 
        {x:75,y:215}, {x:65,y:215}, {x:70,y:225},
        ...Array.from({length: 7}, () => ({x:100, y:40}))
    ],
    'sitting': [
        {x:100,y:60}, {x:100,y:80}, 
        {x:75,y:80}, {x:65,y:110}, {x:85,y:120}, 
        {x:125,y:80}, {x:135,y:110}, {x:115,y:120},
        {x:100,y:135}, 
        {x:85,y:135}, {x:70,y:160}, {x:70,y:210}, 
        {x:115,y:135}, {x:130,y:160}, {x:130,y:210},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:140,y:215}, {x:150,y:215}, {x:145,y:225}, 
        {x:60,y:215}, {x:50,y:215}, {x:55,y:225},
        ...Array.from({length: 7}, () => ({x:100, y:60}))
    ],
    'jumping': [
        {x:100,y:50}, {x:100,y:75}, 
        {x:70,y:75}, {x:50,y:60}, {x:40,y:40}, 
        {x:130,y:75}, {x:150,y:60}, {x:160,y:40},
        {x:100,y:120}, 
        {x:90,y:120}, {x:70,y:145}, {x:80,y:175}, 
        {x:110,y:120}, {x:130,y:145}, {x:120,y:175},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:130,y:180}, {x:140,y:180}, {x:135,y:190}, 
        {x:90,y:180}, {x:80,y:180}, {x:85,y:190},
        ...Array.from({length: 7}, () => ({x:100, y:50}))
    ],
    'selfie': [
        {x:100,y:50}, {x:100,y:75}, 
        {x:70,y:75}, {x:55,y:100}, {x:45,y:135}, 
        {x:130,y:75}, {x:160,y:65}, {x:150,y:45},
        {x:100,y:125}, 
        {x:90,y:125}, {x:85,y:175}, {x:80,y:225}, 
        {x:110,y:125}, {x:115,y:175}, {x:120,y:225},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:130,y:230}, {x:140,y:230}, {x:135,y:240}, 
        {x:70,y:230}, {x:60,y:230}, {x:65,y:240},
        ...Array.from({length: 7}, () => ({x:100, y:50}))
    ],
    'dancing': [
        {x:100,y:40}, {x:100,y:65}, 
        {x:70,y:65}, {x:55,y:45}, {x:45,y:25}, 
        {x:130,y:65}, {x:150,y:85}, {x:160,y:105},
        {x:100,y:115}, 
        {x:85,y:115}, {x:75,y:155}, {x:80,y:205}, 
        {x:115,y:115}, {x:140,y:145}, {x:135,y:185},
        {x:0,y:0}, {x:0,y:0}, {x:0,y:0}, {x:0,y:0},
        {x:145,y:190}, {x:155,y:190}, {x:150,y:200}, 
        {x:90,y:210}, {x:80,y:210}, {x:85,y:220},
        ...Array.from({length: 7}, () => ({x:100, y:40}))
    ]
};

export const POSE_PRESETS: PosePreset[] = [
    { id: 'standing', label: 'Neutral Stand', icon: '🧍', desc: 'Front facing, relaxed arms, symmetry.' },
    { id: 'walking', label: 'Catwalk', icon: '🚶', desc: 'Dynamic motion, long stride, fashion week energy.' },
    { id: 'sitting', label: 'Stool Sit', icon: '🪑', desc: 'Seated on high stool, legs crossed, elegant posture.' },
    { id: 'jumping', label: 'Dynamic Jump', icon: '🏃', desc: 'Mid-air action freeze, athletic energy.' },
    { id: 'selfie', label: 'Selfie Angle', icon: '🤳', desc: 'High angle, arm extended, close up face.' },
    { id: 'power-suit', label: 'Power Stride', icon: '💼', desc: 'Low angle, wide step, confident business look, jacket flowing.', textDescription: "Low angle shot from knee height. Model taking a confident wide stride forward towards camera. Shoulders back, head high. Coat or jacket flowing behind to suggest motion. Power pose." },
    { id: 'lookback', label: 'The Lookback', icon: '👀', desc: 'Walking away, turning head over shoulder to camera.', textDescription: "Model view from behind, walking away from camera but turning head back over the shoulder to make eye contact. Relaxed, candid street style vibe. Soft focus background." },
    { id: 'lean-wall', label: 'Wall Lean', icon: '🧱', desc: 'Casual lean against wall, one foot up.', textDescription: "Model leaning back against a textured wall. One leg bent with foot resting on wall. Hands in pockets or one hand touching hair. Relaxed, cool, urban attitude." },
    { id: 'jacket-drape', label: 'Jacket Drape', icon: '🧥', desc: 'Jacket over shoulder, hand on lapel.', textDescription: "Model standing 3/4 turn. Jacket draped loosely over one shoulder held by a finger. Other hand in pocket. High fashion editorial pose. Chin slightly lifted." },
    { id: 'crouch', label: 'Street Crouch', icon: '👟', desc: 'Low squat, elbows on knees, urban style.', textDescription: "Model crouching low to the ground, elbows resting on knees. Hands clasped or hanging loose. Intense gaze at camera. Sneakerhead / Streetwear aesthetic." },
    { id: 's-curve', label: 'The S-Curve', icon: '🩰', desc: 'Classic elegance, hip emphasis.', textDescription: "Model standing with weight shifted heavily to one hip, creating a sharp S-curve silhouette. One hand on hip, head tilted slightly back with a stoic expression. High-fashion couture vibe." },
    { id: 'floating-arch', label: 'Floating Arch', icon: '🧜‍♀️', desc: 'Weightless, avant-garde curve.', textDescription: "Model in an avant-garde editorial pose, back arched gracefully, body forming a curved line. Arms reaching elegantly away from the body. Weightless, ethereal energy, suspended in mid-air." },
    { id: 'the-shard', label: 'The Shard', icon: '💎', desc: 'Sharp geometric angles, limbs.', textDescription: "Avant-garde pose focused on sharp geometric angles. Model forming triangles with arms and legs. Limbs creating visible geometric shapes against a minimalist background architectural pose." },
    { id: 'regal-tilt', label: 'Regal Tilt', icon: '👑', desc: 'High society profile, long neck.', textDescription: "Elegant 3/4 turn profile. Model's head is tilted up at a 45-degree angle, chin high, emphasizing a long neck. Gaze directed away from the lens into the distance. Sophisticated and regal posture." },
    { id: 'vogue-lean', label: 'Vogue Lean', icon: '👠', desc: 'Extreme 90s editorial angle.', textDescription: "Extreme side-lean held by invisible force. One arm extended vertically towards the top corner, the other resting sharply on the waist. Classic 90s Harper's Bazaar editorial style." },
    { id: 'the-fold', label: 'The Fold', icon: '📦', desc: 'Compact structural sitting.', textDescription: "Compact editorial pose. Model sitting with limbs folded inward in a symmetrical, structural way. Focus on high-fashion silhouette and clothing texture. Hands grasping knees." },
    { id: 'kinetic-motion', label: 'Kinetic Motion', icon: '🌪️', desc: 'Frozen movement, dynamic flow.', textDescription: "High-speed photography feel. Model frozen mid-motion, hair and fabric flowing dynamically behind. One foot off the ground, arms in a balanced action pose. Powerful momentum and energy." },
    { id: 'the-perch', label: 'Minimalist Perch', icon: '🐦', desc: 'Edge of seat, long legs.', textDescription: "Model perched elegantly on the very edge of a tall stool or invisible surface. Toes pointed, legs elongated, back perfectly straight and elongated. Hands resting lightly on thighs." },
    { id: 'power-stance', label: 'Power Stance', icon: '⚡', desc: 'Dominant frontal commercial.', textDescription: "Frontal wide stance, legs shoulder-width apart. Hands at sides or slightly forward with open palms. Confident, dominant commercial look. Direct intense eye contact with the lens." },
    { id: 'soft-horizon', label: 'Soft Horizon', icon: '🛌', desc: 'Lying down, ethereal mood.', textDescription: "Model lying horizontally on a plush surface or the floor. Arms reaching lazily over the head. Dreamy, soft-focus editorial mood. Peaceful, closed-eye or soft-gaze expression." },
    { id: 'shadow-play', label: 'Shadow Play', icon: '👤', desc: 'Hands at face, beauty focus.', textDescription: "Model using hands to create artistic shadows on the face. One hand touching the temple, fingers spread elegantly. Close-up beauty shot focus with high-contrast lighting." },
    { id: 'the-twist', label: 'The Twist', icon: '🥨', desc: 'Tension and clothing flow.', textDescription: "Torso twisted 45 degrees relative to the hips. One arm reaching across the body to the opposite shoulder. Creates dynamic tension in the clothing. Fashion catalog standard for showing fit and flow." },
    { id: 'double-arm-cross', label: 'The Fierce Fold', icon: '✖️', desc: 'High cross, protective energy.', textDescription: "Arms crossed high on the chest, fists tucked under armpits. Chin tucked slightly with a piercing gaze upward. Protective but fierce editorial look. Strong shadows falling across the eyes." },
    { id: 'the-ballet', label: 'Ballet Poise', icon: '🦢', desc: 'Graceful extension, vertical.', textDescription: "Model standing on tip-toes, arms extended in a graceful upward arc. Body perfectly vertical and elongated. Ethereal, light energy, like a contemporary dancer." },
    { id: 'hands-free', label: 'Floating Stride', icon: '👟', desc: 'Zero-G walk, relaxed limbs.', textDescription: "A surreal 'walking' pose as if in zero gravity. Limbs are relaxed and drifting slightly. Clothing is floating in various directions. Ethereal and weightless commercial aesthetic." }
];

export const EXPRESSION_PRESETS: ExpressionPreset[] = [
    { id: 'neutral', label: 'Neutral', icon: '😐', desc: 'Neutral gaze, minimal muscle movement.', textDescription: 'Neutral facial expression, symmetrical features, high-fashion stoic gaze, no smile, relaxed lips.' },
    { id: 'joyful', label: 'Happy', icon: '😄', desc: 'Natural genuine joy and teeth.', textDescription: 'Candid laughing expression, genuine joy, showing teeth, eyes crinkling naturally, warm lifestyle energy.' },
    { id: 'fierce', label: 'Fierce', icon: '🔥', desc: 'Intense eye contact, sharp brow.', textDescription: 'Fierce and intense glare, direct eye contact, slightly furrowed sharp brows, powerful commercial energy.' },
    { id: 'shock', label: 'Surprised', icon: '😲', desc: 'Wide eyes, conceptual surprise.', textDescription: 'Wide-eyed conceptual shock, avant-garde surprise, high contrast facial features, editorial storytelling.' },
    { id: 'sad', label: 'Sad', icon: '😢', desc: 'Downturned lips, sorrowful gaze.', textDescription: 'Sorrowful expression, downturned eyes, sad gaze, minimal muscle tension, fragile atmosphere.' },
    { id: 'angry', label: 'Angry', icon: '😠', desc: 'Furrowed brow, intense glare.', textDescription: 'Intense anger, deeply furrowed brows, tense jaw, aggressive eye contact, powerful emotional impact.' },
    { id: 'smize', label: 'The Smize', icon: '👁️', desc: 'Smiling with eyes, editorial classic.', textDescription: 'Smiling with eyes (Smize), slightly narrowed lids, high intensity gaze, relaxed mouth, confident energy.' },
    { id: 'sultry', label: 'Sultry Pout', icon: '👄', desc: 'Parted lips, soft focus gaze.', textDescription: 'Sultry editorial expression, slightly parted lips, soft gaze directed away from lens, high glamour vibe.' }
];

export const FACE_EXPRESSIONS = [
    { id: 'neutral', label: 'Neutral', icon: '😐', offsets: { 25: {x: -5, y: -5}, 26: {x: 5, y: -5}, 27: {x: -12, y: 0}, 28: {x: 12, y: 0}, 29: {x: -4, y: 10}, 30: {x: 4, y: 10}, 31: {x: 0, y: 12} } },
    { id: 'happy', label: 'Happy', icon: '😊', offsets: { 25: {x: -5, y: -6}, 26: {x: 5, y: -6}, 27: {x: -12, y: -2}, 28: {x: 12, y: -2}, 29: {x: -5, y: 8}, 30: {x: 5, y: 8}, 31: {x: 0, y: 14} } },
    { id: 'surprised', label: 'Shocked', icon: '😲', offsets: { 25: {x: -5, y: -8}, 26: {x: 5, y: -8}, 27: {x: -12, y: 0}, 28: {x: 12, y: 0}, 29: {x: -3, y: 14}, 30: {x: 3, y: 14}, 31: {x: 0, y: 18} } },
    { id: 'angry', label: 'Angry', icon: '😠', offsets: { 25: {x: -4, y: -4}, 26: {x: 4, y: -4}, 27: {x: -12, y: 0}, 28: {x: 12, y: 0}, 29: {x: -4, y: 12}, 30: {x: 4, y: 12}, 31: {x: 0, y: 10} } }
];

export const HAND_CONNECTIONS: [number, number, string][] = [
    [0, 1, '#ff5500'], [1, 2, '#ffaa00'], [2, 3, '#ffff00'], [3, 4, '#ffffff'],
    [0, 5, '#00ff00'], [5, 6, '#00ff55'], [6, 7, '#00ffaa'], [7, 8, '#00ffff'],
    [0, 9, '#00aaff'], [9, 10, '#0055ff'], [10, 11, '#0000ff'], [11, 12, '#5500ff'],
    [0, 13, '#aa00ff'], [13, 14, '#ff00ff'], [14, 15, '#ff00aa'], [15, 16, '#ff0055'],
    [0, 17, '#ff0000'], [17, 18, '#cc0000'], [18, 19, '#990000'], [19, 20, '#660000'],
];

export const HAND_COORDINATES: Record<string, { x: number; y: number }[]> = {
    'open-palm': [
        {x:100,y:200}, {x:70,y:180}, {x:50,y:160}, {x:40,y:140}, {x:35,y:120},
        {x:85,y:140}, {x:80,y:100}, {x:75,y:70}, {x:70,y:40},
        {x:100,y:130}, {x:100,y:90}, {x:100,y:60}, {x:100,y:30},
        {x:115,y:140}, {x:120,y:100}, {x:125,y:70}, {x:130,y:45},
        {x:130,y:160}, {x:145,y:130}, {x:155,y:105}, {x:165,y:80}
    ],
    'peace': [
        {x:100,y:200},
        {x:110,y:180}, {x:120,y:170}, {x:130,y:175}, {x:140,y:180},
        {x:85,y:140}, {x:80,y:100}, {x:70,y:60}, {x:60,y:20},
        {x:105,y:140}, {x:110,y:100}, {x:120,y:60}, {x:130,y:20},
        {x:115,y:160}, {x:110,y:175}, {x:105,y:185}, {x:100,y:190},
        {x:130,y:165}, {x:125,y:175}, {x:120,y:185}, {x:115,y:190}
    ],
    'fist': [
        {x:100,y:200},
        {x:120,y:160}, {x:110,y:150}, {x:100,y:155}, {x:90,y:165},
        {x:80,y:170}, {x:85,y:160}, {x:90,y:170}, {x:85,y:180},
        {x:100,y:170}, {x:100,y:160}, {x:105,y:170}, {x:100,y:180},
        {x:120,y:170}, {x:115,y:160}, {x:110,y:170}, {x:115,y:180},
        {x:140,y:170}, {x:135,y:160}, {x:130,y:170}, {x:135,y:185}
    ]
};

export const ANGLE_PRESETS = [
  { id: 'eye-level', label: 'Eye Level', description: 'Neutral, direct connection', azimuth: 0, elevation: 0, roll: 0, zoom: 1 },
  { id: 'low-angle', label: 'Hero / Low', description: 'Empowering, grand stature', azimuth: 0, elevation: -30, roll: 0, zoom: 1 },
  { id: 'high-angle', label: 'High Angle', description: 'Overview, vulnerability', azimuth: 0, elevation: 45, roll: 0, zoom: 1.1 },
  { id: 'top-down', label: 'Flat Lay', description: 'Product grid, organized', azimuth: 0, elevation: 90, roll: 0, zoom: 0.9 },
  { id: 'dutch', label: 'Dutch Angle', description: 'Dynamic, uneasy, action', azimuth: 15, elevation: 10, roll: 15, zoom: 1.2 },
  { id: 'shoulder', label: 'Over Shoulder', description: 'Conversational, immersive', azimuth: 35, elevation: 5, roll: 0, zoom: 1.3 },
  { id: 'macro', label: 'Macro Detail', description: 'Texture focus, close-up', azimuth: 10, elevation: 10, roll: 0, zoom: 2.5 },
  { id: 'drone', label: 'Drone View', description: 'Wide context, establishing', azimuth: 45, elevation: 60, roll: 0, zoom: 0.6 }
];

export const MAGIC_TOOLS = [
  { id: 'liquify', label: 'Liquify / Flow', icon: '💧', prompt: 'Apply a fluid, liquify effect to distort and melt the shapes artistically.' },
  { id: 'relight', label: 'Studio Relight', icon: '💡', prompt: 'Completely overhaul the lighting. Use dramatic studio lighting with rim lights and high contrast.' },
  { id: 'color-grade', label: 'Cinematic Grade', icon: '🎨', prompt: 'Apply a cinematic color grade, teal and orange separation, moody atmosphere.' },
  { id: 'perspective', label: 'Warp Perspective', icon: '📐', prompt: 'Exaggerate the perspective warping to make the image look dynamic and wide-angle.' },
  { id: 'sharpen', label: 'Ultra Sharpen', icon: '✨', prompt: 'Enhance optical clarity, micro-contrast, and texture micro-details with clean edge acuity and zero compression noise.' }
];

export const MATERIALS = [
  { id: 'liquid-gold', label: 'Liquid Gold', texture: 'Molten metallic flow, highly reflective, fluid dynamics.', color: '#fbbf24', structuralPrompt: 'Made of flowing molten gold, dripping edges, fluid geometry.' },
  { id: 'citrus-pulp', label: 'Citrus Pulp', texture: 'Organic porous orange skin, juicy vesicles, translucent SSS.', color: '#f97316', structuralPrompt: 'Constructed entirely from compressed juicy orange pulp vesicles, organic uneven bubbly silhouette, translucent subsurface scattering (SSS), wet glossy surface.' },
  { id: 'ball-pit', label: 'Ball Pit', texture: 'Glossy plastic spheres, colorful assembly.', color: '#ec4899', structuralPrompt: 'Constructed entirely from thousands of small colorful glossy plastic balls, bumpy silhouette.' },
  { id: 'cracked-stone', label: 'Cracked Stone', texture: 'Weathered grey slate, deep fissures, raw rock.', color: '#57534e', structuralPrompt: 'Carved from raw weathered stone, jagged chipped edges, heavy weight, cracks penetrating the volume.' },
  { id: 'neon-slime', label: 'Neon Slime', texture: 'Glowing radioactive goo, dripping, subsurface scattering.', color: '#a3e635', structuralPrompt: 'Made of viscous radioactive slime, melting silhouette, dripping globs, glowing from within.' },
  { id: 'bubble-wrap', label: 'Bubble Wrap', texture: 'Translucent plastic air pockets, packaging material.', color: '#e2e8f0', structuralPrompt: 'Wrapped in layers of tight bubble wrap, distinct plastic air bubbles modifying the surface silhouette.' },
  { id: 'monster-fur', label: 'Monster Fur', texture: 'Shaggy purple faux fur, long strands, soft lighting.', color: '#8b5cf6', structuralPrompt: 'Covered in long shaggy purple fur, soft fuzzy silhouette, hair strands visible on edges.' },
  { id: 'chunky-knit', label: 'Chunky Knit', texture: 'Cozy woven wool, large yarn loops, soft fabric.', color: '#f43f5e', structuralPrompt: 'Knitted from giant wool yarn, large loops visible on the edges, soft cozy geometric displacement.' },
  { id: 'forged-carbon', label: 'Forged Carbon', texture: 'Chaotic marble carbon fiber, matte finish, high tech.', color: '#27272a', structuralPrompt: 'Machined from solid block of forged carbon fiber, sharp chamfered edges, matte light absorption.' },
  { id: 'holographic', label: 'Holographic', texture: 'Iridescent chrome, rainbow gradients, light dispersion.', color: '#22d3ee', structuralPrompt: 'Made of thin holographic foil, sharp crinkled edges, rainbow light refraction.' },
];
