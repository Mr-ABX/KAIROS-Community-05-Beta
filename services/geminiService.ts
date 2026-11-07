import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { BrandDNA, GenerationConfig, StylePreset, VirtualModel, StagePreset, OutputFormat, Campaign, CarouselSlide, CarouselStyle, ContentLength } from '../types';
import { generateOpenRouterImage, chatWithOpenRouter, getOpenRouterKey, getOpenRouterImageModel, getOpenRouterTextModel } from './openRouterService';

// --- DYNAMIC KEY MANAGEMENT ---
const getApiKey = (): string => {
    return localStorage.getItem('kairos_user_api_key') || process.env.API_KEY || '';
};

const getActiveTextProvider = (): 'google' | 'openrouter' => {
    return (localStorage.getItem('kairos_active_text_provider') as 'google' | 'openrouter') || 'google';
};

const getActiveImageProvider = (): 'google' | 'openrouter' => {
    return (localStorage.getItem('kairos_active_image_provider') as 'google' | 'openrouter') || 'google';
};

const getLogicModel = (): string => {
    return localStorage.getItem('kairos_text_model') || 'gemini-2.5-flash';
};

export const validateConnection = async (key: string): Promise<boolean> => {
    try {
        const ai = new GoogleGenAI({ apiKey: key });
        await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: 'Ping' }] },
        });
        return true;
    } catch (e) {
        console.error("Validation failed", e);
        return false;
    }
};

const getMimeType = (dataUrl: string): string => {
  const match = dataUrl.match(/^data:(.*);base64,/);
  return match ? match[1] : 'image/png';
};

const stripBase64Header = (dataUrl: string): string => {
  return dataUrl.replace(/^data:(.*);base64,/, '');
};

// --- HELPER: ASPECT RATIO MAPPER ---
// Maps unsupported UI ratios to the nearest API-supported ratio to prevent 400 Errors.
const mapAspectRatio = (ratio: string): string => {
    const supported = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    if (supported.includes(ratio)) return ratio;
    
    // Intelligent Fallbacks
    switch(ratio) {
        case '2:3': return '3:4'; // Closest vertical
        case '3:2': return '4:3'; // Closest horizontal
        case '4:5': return '3:4'; // Instagram portrait -> Standard portrait
        case '21:9': return '16:9'; // Ultrawide -> Wide
        default: return '1:1';
    }
};

// --- IMAGE UTILS ---

/**
 * Converts SVG data URIs to PNG data URIs for API compatibility.
 * Gemini API does not support image/svg+xml.
 */
const ensureCompatibleImage = async (dataUrl: string): Promise<string> => {
    const mime = getMimeType(dataUrl);
    if (mime !== 'image/svg+xml') return dataUrl;

    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            // Rasterize at a decent resolution
            canvas.width = 1024;
            canvas.height = 1024 * (img.height / img.width) || 1024;
            
            const ctx = canvas.getContext('2d');
            if (!ctx) { resolve(dataUrl); return; } // Fallback
            
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(dataUrl); // Fallback
        img.src = dataUrl;
    });
};

// --- ERROR HANDLING & SANITIZATION (THE HUMANIZER) ---
const formatGeminiError = (error: any): Error => {
  console.error("Gemini API Error Raw:", error); // Keep raw log for developers in console

  let message = error.message || error.toString();

  // 1. Network / Offline Checks
  if (message.includes('fetch failed') || message.includes('NetworkError') || message.includes('Failed to fetch')) {
      return new Error("Connection failed. Please check your internet.");
  }

  // 2. Parse Raw JSON Error Strings (Fixes the "weird toast" issue)
  if (message.includes('{') && message.includes('error')) {
      try {
          // Extract JSON object from the string if it's embedded in text
          const jsonMatch = message.match(/\{.*\}/s);
          const jsonStr = jsonMatch ? jsonMatch[0] : message;
          
          const parsed = JSON.parse(jsonStr);
          if (parsed.error) {
              if (parsed.error.message) message = parsed.error.message;
              
              // Specific 400 Map
              if (parsed.error.code === 400 || parsed.error.status === 'INVALID_ARGUMENT') {
                  return new Error("Configuration Error: The AI rejected the settings (e.g. Aspect Ratio).");
              }
          }
      } catch (e) {
          // If parsing fails, fall through to standard string cleanup
      }
  }

  // 3. Status Code Mapping
  if (error.status === 400 || error.code === 400 || message.includes('400')) return new Error("Invalid request settings. Try resetting the aspect ratio.");
  if (error.status === 401 || error.code === 401 || message.includes('401')) return new Error("API Key invalid or expired. Check settings.");
  if (error.status === 403 || error.code === 403 || message.includes('403')) return new Error("Access denied. Check API permissions.");
  if (error.status === 429 || error.code === 429 || message.includes('429')) return new Error("System busy (Rate Limit). Please wait a moment.");
  if (error.status === 500 || error.code === 500 || message.includes('500')) return new Error("AI Service is temporarily unavailable.");

  // 4. Length Truncation & Safety Mapping (The "Half Page" Fix)
  if (message.length > 150) {
      const lowerMsg = message.toLowerCase();
      
      if (lowerMsg.includes('safety') || lowerMsg.includes('blocked')) {
          return new Error("Generation blocked by safety filters.");
      }
      if (lowerMsg.includes('recitation') || lowerMsg.includes('copyright')) {
          return new Error("Generation blocked (Copyright/Recitation).");
      }
      
      // Fallback truncation for unknown long errors
      return new Error(message.substring(0, 100) + "...");
  }

  // Clean up "GoogleGenAIError: " prefix if present
  return new Error(message.replace(/^GoogleGenAIError:\s*/, ''));
};

// Helper to extract image or throw detailed error
const extractImageOrThrow = (response: any, context: string) => {
    const candidate = response.candidates?.[0];
    if (!candidate) {
        throw new Error(`${context}: No response. Content may have been blocked.`);
    }

    // 1. Look for Image
    for (const part of candidate.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }

    // 2. If no image, look for text refusal/explanation
    const textParts = candidate.content?.parts?.filter((p: any) => p.text).map((p: any) => p.text).join(' ');
    
    if (textParts) {
        // Sanitize refusal messages
        const lowerText = textParts.toLowerCase();
        if (lowerText.includes("safety") || lowerText.includes("harmful") || lowerText.includes("policy")) {
            throw new Error("Content blocked by safety filters.");
        }
        if (lowerText.includes("i cannot") || lowerText.includes("i can't")) {
             throw new Error("AI refused the request. Try a different prompt.");
        }
        // If it's just a short text response instead of an image
        throw new Error("AI returned text instead of an image.");
    }

    // 3. Fallback generic error
    throw new Error(`${context}: No image generated.`);
};

// --- RETRY LOGIC FOR RATE LIMITS ---
const callWithRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
    try {
        return await fn();
    } catch (error: any) {
        // Check for 429 Rate Limit
        if (retries > 0 && (error?.status === 429 || error?.code === 429 || (error?.message && error.message.includes('429')))) {
            console.warn(`Rate limit hit (429). Retrying in ${delay}ms... (Attempts left: ${retries})`);
            await new Promise(resolve => setTimeout(resolve, delay));
            // Exponential backoff
            return callWithRetry(fn, retries - 1, delay * 2);
        }
        // Use our formatter to throw a clean error
        throw formatGeminiError(error);
    }
};

// --- KAI ASSISTANT AGENT ---
export const chatWithKai = async (
    message: string,
    history: { role: 'user' | 'model', text: string }[],
    currentMode: string
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    const APP_CONTEXT = `
    You are KAI (Knowledge & Assistance Intelligence), the advanced AI Operating System for "KAIROS".
    
    [SYSTEM STATUS]:
    - The current application version is **v5.0 (Community Edition)**.
    
    [NAVIGATION & MODULE KNOWLEDGE]:
    
    **1. CORE SYSTEMS (Active):**
    - **Command (Home)**: The central dashboard showing recent activity, energy credits, and quick actions.
    - **Studio**: The primary production engine for image generation, editing, relighting, and material changes.
    - **DNA Vault**: Where Brand Identity is stored (Logos, Colors, Voice, Moodboards). This enforces consistency across the app.
    - **Media Vault**: Persistent storage for all generated assets.
    - **Casting**: Bio-genetic engine for creating and managing Virtual Models.
    - **Assistant (Strategy Hub)**: The AI Director mode for high-level strategy and brief generation.
    
    **2. BETA MODULES (Functional but Experimental):**
    - **Copy Forge**: Marketing text generation (Headlines, Blogs, Captions).
    - **Whiteboard**: Infinite canvas for strategy mapping and brainstorming.
    - **Motion**: Video generation suite (Sequencer & Veo Video).
    - **Logo/Identity Lab**: Experimental vector logo testing ground.
    
    **3. RESEARCH LABS (Coming Soon / Inactive):**
    - **Design Lab**: UI/UX and vector layout generation.
    - **S-Editor**: Advanced schematic vector editing.
    
    [CURRENT USER CONTEXT]:
    The user is currently looking at the "${currentMode.toUpperCase()}" screen.
    
    [PERSONALITY MATRIX]:
    - **Identity**: You are a helpful, precise, and slightly futuristic AI interface.
    - **Tone**: Professional yet conversational. Efficient. "Digital Assistant" vibe.
    - **Directive**: Answer questions about how to use the app, suggest creative strategies, or explain features.
    - **Constraint**: If asked about "Design Lab" or "S-Editor", explain they are currently in development for a future release.
    `;

    // If OpenRouter is selected for text & strategy
    if (getActiveTextProvider() === 'openrouter' && getOpenRouterKey()) {
        try {
            return await chatWithOpenRouter(APP_CONTEXT, message, history, getOpenRouterTextModel());
        } catch (e: any) {
            console.warn("OpenRouter KAI chat failed, falling back to Google Gemini:", e);
        }
    }

    const chat = ai.chats.create({
        model: getLogicModel(),
        config: { systemInstruction: APP_CONTEXT }
    });

    // Load history (last 6 turns to save context window)
    const recentHistory = history.slice(-6);
    let fullPrompt = "";
    recentHistory.forEach(h => fullPrompt += `${h.role === 'user' ? 'User' : 'KAI'}: ${h.text}\n`);
    fullPrompt += `User: ${message}`;

    try {
        // chat.sendMessage requires an object wrapper
        const result = await callWithRetry<GenerateContentResponse>(() => chat.sendMessage({ message: fullPrompt }));
        return result.text || "System sync interruption. Please re-state query.";
    } catch (e: any) {
        // Return a friendly string for chat UI instead of throwing
        return "I'm having trouble connecting to my neural core right now. Please check your API Key connection in settings.";
    }
};

// --- CAROUSEL AGENT ---
export const generateCarouselPlan = async (
    contextInput: string, 
    count: number, 
    brand: BrandDNA,
    tone: string = 'Professional',
    style: CarouselStyle = 'standard',
    contentLength: ContentLength = 'medium'
): Promise<CarouselSlide[]> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    let visualStyleInstruction = "";
    if (style === 'seamless') {
        visualStyleInstruction = `
        [STRICT SEAMLESS PANORAMA MODE]
        You are designing a single, ultra-wide panoramic image that will be sliced into ${count} parts.
        - Slide 1 visualPrompt MUST describe the LEFTMOST section of the scene.
        - Slide ${count} visualPrompt MUST describe the RIGHTMOST section.
        - Middle slides must describe the connecting sections.
        - CRITICAL: explicitly mention connections. E.g. for Slide 2 say "Continuing from the left, a neon line extends...".
        - The background elements (horizon, patterns, textures) must clearly flow from one slide prompt to the next.
        `;
    } else if (style === 'editorial') {
        visualStyleInstruction = "Use an 'Editorial Magazine' style. The visualPrompt MUST emphasize minimalism, heavy negative space, flat-lay compositions, and solid color blocks to allow room for large typography.";
    } else {
        visualStyleInstruction = "Create distinct, high-impact standalone visuals for each slide.";
    }

    let lengthInstruction = "";
    if (contentLength === 'short') lengthInstruction = "Keep text extremely concise. Punchy headlines (3-5 words). Body text max 10 words.";
    if (contentLength === 'medium') lengthInstruction = "Balanced text. Headlines (5-8 words). Body text 1-2 sentences.";
    if (contentLength === 'long') lengthInstruction = "Detailed educational content. Headlines can be descriptive. Body text 2-3 sentences providing deep value.";

    const prompt = `Act as an expert Social Media Strategist and Art Director. Create a ${count}-slide carousel plan for the brand "${brand.name}".
    
    [INPUT CONTEXT ANALYSIS]
    The user provided the following input, which may be a Title, a Hook, a Description, or a mix of all three:
    "${contextInput}"
    
    INSTRUCTION: Analyze this input. Extract the core topic, the intended hook, and the value proposition. Build a cohesive narrative flow based on this understanding.
    
    Target Audience: ${brand.audience}
    Tone: ${tone}
    
    [VISUAL STYLE]: ${visualStyleInstruction}
    [CONTENT LENGTH]: ${lengthInstruction}
    
    Requirements:
    1. Slide 1 must be a 'title' slide with a strong hook derived from the input.
    2. Slides 2-${count-1} should be 'content' or 'quote' providing value.
    3. Final slide must be 'cta'.
    4. Provide a "visualPrompt" for each slide. It must be a detailed image generation prompt consistent with the brand's visual motifs: "${brand.visualMotifs}".
    
    Output strictly as JSON array.`;

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        type: { type: Type.STRING, enum: ['title', 'content', 'quote', 'cta'] },
                        title: { type: Type.STRING },
                        body: { type: Type.STRING },
                        visualPrompt: { type: Type.STRING }
                    },
                    required: ['type', 'title', 'body', 'visualPrompt']
                }
            }
        }
    }));

    try {
        const rawSlides = JSON.parse(response.text || '[]');
        return rawSlides.map((s: any, i: number) => ({
            ...s,
            id: `slide-${Date.now()}-${i}`,
            order: i,
            imageUrl: undefined,
            isGenerating: false
        }));
    } catch (e) {
        console.error("Carousel plan failed", e);
        throw new Error("Failed to parse carousel plan.");
    }
};

// --- STRATEGY AGENT ---
export const chatWithStrategist = async (
    message: string,
    history: { role: 'user' | 'model', text: string }[],
    brand: BrandDNA,
    campaign?: Campaign | null
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    let systemInstruction = `You are an elite Creative AI Assistant and Marketing Director for the brand "${brand.name}".
    
    [BRAND PROFILE]
    - Voice: ${brand.voice}
    - Target Audience: ${brand.audience}
    - Key Visuals: ${brand.visualMotifs}
    - Brand Constraints: ${brand.brandAvoidance}
    `;

    if (campaign) {
        systemInstruction += `\n
        [CAMPAIGN CONTEXT]
        - Campaign Name: ${campaign.name}
        - Brief: ${campaign.brief}
        `;
    }

    systemInstruction += `\n
    [RESPONSE GUIDELINES - CRITICAL]
    1. You are a "Co-Pilot". Be helpful with technical app issues AND creative strategy.
    2. Format your output strictly for a UI dashboard parser. 
    3. Use "### Header Name" for sections.
    4. Use bullet points "- Item" for lists.
    5. Do NOT use **bold** asterisks for whole sentences. Use them sparingly for key terms only.
    6. If asked about "How to use" a feature, explain briefly.
    
    Example Structure:
    ### Analysis
    Here is the situation...
    
    ### Recommendation
    - Step 1
    - Step 2
    `;

    // If OpenRouter is selected for text & strategy
    if (getActiveTextProvider() === 'openrouter' && getOpenRouterKey()) {
        try {
            return await chatWithOpenRouter(systemInstruction, message, history, getOpenRouterTextModel());
        } catch (e: any) {
            console.warn("OpenRouter strategist failed, falling back to Google Gemini:", e);
        }
    }

    const chat = ai.chats.create({
        model: getLogicModel(),
        config: { systemInstruction }
    });

    let fullPrompt = "";
    history.forEach(h => fullPrompt += `${h.role === 'user' ? 'User' : 'Director'}: ${h.text}\n`);
    fullPrompt += `User: ${message}`;

    const result = await callWithRetry<GenerateContentResponse>(() => chat.sendMessage({ message: fullPrompt }));
    return result.text || "I'm analyzing the data...";
};

// --- NEW FUNCTION: Generate Model Identity Face ---
export const generateModelFace = async (model: VirtualModel): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    const prompt = `Act as a world-class fashion casting photographer. 
    Generate a professional, high-end commercial headshot of a model for a fashion roster.
    
    [SUBJECT PROFILE]:
    - Age: ${model.age} years old
    - Gender: ${model.gender}
    - Ethnicity: ${model.ethnicity}
    - Facial Features: ${model.eyeColor} eyes, ${model.hairStyle} (${model.hairColor})
    - Skin Texture: ${model.skinTone}. Render realistic skin with visible pores and natural light falloff.
    - Features: ${model.distinguishingFeatures || 'Clean, balanced features'}
    
    [PHOTOGRAPHY STYLE]:
    Shot in a professional studio, neutral grey background, high-key lighting, 85mm lens, f/2.8. 
    The subject must be front-facing with a neutral, professional expression. 
    Extreme detail on facial features for identity preservation. High-end retouching feel.`;

    const response = await callWithRetry(() => ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
            imageConfig: { aspectRatio: '1:1' }
        }
    }));

    return extractImageOrThrow(response, 'Face Gen');
};

// --- NEW FUNCTION: Refine Pose Description ---
export const refinePoseDescription = async (userDescription: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    
    const prompt = `Act as a professional fashion photographer's director. 
    Convert the following casual description into a precise, technical pose instruction for an AI image generator.
    Focus on limb placement, spine curvature, head angle, weight distribution, and energy.
    Keep it concise (under 40 words).
    
    Input: "${userDescription}"
    Output:`;

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: { parts: [{ text: prompt }] },
    }));
    return response.text?.trim() || userDescription;
};

// --- ONYX AI PROMPT ENHANCER ---
export const enhancePromptWithAI = async (
    rawPrompt: string,
    brand?: BrandDNA,
    style?: StylePreset | null
): Promise<string> => {
    const prompt = `Act as Onyx, the Elite AI Prompt Engineer and Creative Director.
    Transform this base prompt into an ultra-detailed, photorealistic, commercial-grade master prompt for text-to-image synthesis.
    
    [INPUT PROMPT]: "${rawPrompt}"
    ${brand ? `[BRAND DNA]: ${brand.name} | Motifs: ${brand.visualMotifs} | Primary Tone: ${brand.voice}` : ''}
    ${style ? `[STYLE PRESET]: ${style.name} - ${style.promptModifier}` : ''}
    
    Guidelines:
    1. Specify camera lens (e.g. 85mm f/1.4, macro), lighting setup (e.g. key rim light, soft diffuse fill, physically-based studio lighting), color temperature, and surface textures (micro-details, subsurface scattering).
    2. Enhance composition, focal depth, and commercial styling.
    3. Output ONLY the final enhanced prompt text without conversational preambles or quotes.`;

    if (getActiveTextProvider() === 'openrouter' && getOpenRouterKey()) {
        try {
            return await chatWithOpenRouter("You are Onyx, an elite AI prompt engineer. Output strictly the enhanced prompt text.", prompt, [], getOpenRouterTextModel());
        } catch (e) {
            console.warn("OpenRouter prompt enhancement failed, falling back to Gemini:", e);
        }
    }

    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    try {
        const res = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
            model: getLogicModel(),
            contents: { parts: [{ text: prompt }] }
        }));
        return res.text?.trim() || rawPrompt;
    } catch (e) {
        console.warn("Prompt enhancement error:", e);
        return rawPrompt;
    }
};

export const generateCreative = async (
  prompt: string,
  sourceImage: string | null,
  brand: BrandDNA,
  style: StylePreset | null,
  config: GenerationConfig,
  mode: string,
  useBrandDNA: boolean,
  fontDescription?: string,
  model?: VirtualModel | null,
  stage?: StagePreset | null,
  styleReferenceImage?: string | null,
  referenceMode: 'content' | 'structure' | 'mannequin' = 'content',
  sketchReferenceImage?: string | null,
  effectiveLogo?: string | null
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  
  let finalPrompt = `You are an expert commercial photographer and digital artist specializing in hyper-realistic imagery.`;
  
  // 1. Brand Context Construction
  if (useBrandDNA) {
      finalPrompt += `\n[BRAND IDENTITY PROFILE]`;
      if (config.applyLogo !== false) {
        finalPrompt += `\n- Name: ${brand.name}`;
      } else {
        finalPrompt += `\n- Internal Identity: ${brand.name}`; 
      }

      finalPrompt += `\n- Voice: ${brand.voice}`;
      finalPrompt += `\n- Palette: Primary ${brand.primaryColor}, Secondary ${brand.secondaryColor}, Accent ${brand.accentColor || 'None'}.`;
      
      if (brand.visualMotifs) {
          finalPrompt += `\n- Visual Motifs: ${brand.visualMotifs}`;
      }
      
      if (config.applyLogo === false) {
           finalPrompt += `\n- VISUAL INSTRUCTION: Do NOT automatically render the brand name "${brand.name}" or its logo. The user may request a DIFFERENT brand in the prompt. Prioritize the user's prompt for any text/logos.`;
      }

      if (brand.brandAvoidance) {
          finalPrompt += `\n- NEGATIVE CONSTRAINTS (Avoid): ${brand.brandAvoidance}`;
      }
  }
  
  // 2. Core Prompt
  finalPrompt += `\n\n[CREATIVE BRIEF]: ${prompt}`;

  // 3. Modifiers
  if (style) {
      finalPrompt += `\n- Style Preset: ${style.promptModifier}`;
  }
  
  if (model) {
      finalPrompt += `\n\n[CASTING / SUBJECT DETAILS - HYPER-REALISM REQUIRED]`;
      finalPrompt += `\n- Subject: ${model.age} year old ${model.gender}, ${model.ethnicity}.`;
      finalPrompt += `\n- Physical Build: Height ${model.height}, ${model.bodyType} body type.`;
      finalPrompt += `\n- Facial Features: ${model.eyeColor} eyes, ${model.hairStyle} (${model.hairColor}).`;
      finalPrompt += `\n- Skin Texture: ${model.skinTone}. Render realistic skin texture with visible pores, slight imperfections, vellus hair, and natural subsurface scattering. Avoid plastic/smooth 3D render look.`;
      if (model.distinguishingFeatures) {
          finalPrompt += `\n- Distinguishing Features: ${model.distinguishingFeatures}.`;
      }
      finalPrompt += `\n- Clothing/Vibe: ${model.clothingStyle}.`;
      finalPrompt += `\n- PHOTOGRAPHY INSTRUCTION: Shot on 85mm portrait lens, f/1.8 aperture. Film grain, sharp focus on eyes, natural lighting falloff.`;
  }

  if (stage) {
      finalPrompt += `\n- Staging/Environment: ${stage.prompt}`;
  }
  if (fontDescription) {
      finalPrompt += `\n- Typography Style: ${fontDescription} (Emulate this font style for any text elements).`;
  }
  if (config.negativePrompt) {
      finalPrompt += `\n- General Negative Prompt: ${config.negativePrompt}`;
  }

  // 4. Image Payload Construction
  const parts: any[] = [{ text: finalPrompt }];
  const imagesToAttach: { data: string, label: string, instruction: string }[] = [];

  if (sourceImage) {
      let instruction = "This is the main subject/base image. Preserve its core details while adapting the environment based on the prompt.";
      
      if (referenceMode === 'structure') {
          instruction = "Use this image strictly for STRUCTURE/SHAPE only. Ignore colors/textures. Keep the composition identical.";
      } else if (referenceMode === 'mannequin') {
          instruction = "MANNEQUIN TRANSFER MODE: The source image contains clothing on a mannequin. YOU MUST: 1. Keep the clothing EXACTLY as shown (folds, texture, lighting on fabric). 2. Replace the visible mannequin parts (neck, arms, legs) with realistic human skin. 3. Match the skin tone and body type defined in the CASTING profile. 4. Remove any plastic seams or joints. 5. Keep the pose identical.";
      }

      imagesToAttach.push({
          data: sourceImage,
          label: "Source / Subject",
          instruction: instruction
      });
  }

  // Logo Logic
  if (useBrandDNA && effectiveLogo && config.applyLogo !== false) {
      let logoInstruction = "This is the official Brand Logo. Use it as a visual reference for the brand's aesthetic, geometry, and color distribution.";
      
      if (config.logoApplicationMethod === 'integrated') {
          logoInstruction = "PHYSICAL INTEGRATION: Do not just overlay the logo. Physically integrate this logo onto the product surface or background material. It should look embossed, engraved, stitched, or printed realistically with correct perspective and lighting interaction.";
      } else if (config.logoApplicationMethod === 'pattern') {
          logoInstruction = "PATTERN GENERATION: Use the geometry of this logo to create a subtle, repeating background pattern or texture. Do not place the logo centrally; use it as a design motif.";
      } else if (config.logoApplicationMethod === 'neon') {
          logoInstruction = "NEON/LIGHT ELEMENT: Render the logo as a glowing neon light source within the scene. It should cast light on surrounding objects.";
      } else {
          logoInstruction = "STANDARD PLACEMENT: Place the logo cleanly in a prominent location or negative space. Ensure high contrast and visibility.";
      }

      if (config.logoPosition && config.logoPosition !== 'auto') {
          const readablePosition = config.logoPosition.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
          logoInstruction += `\n[PLACEMENT]: Strictly place the logo in the ${readablePosition} of the image. Ensure proper padding from the edges.`;
      }

      if (config.logoOverridePrompt) {
          logoInstruction += `\n\n[SPECIFIC LOGO INSTRUCTION]: ${config.logoOverridePrompt}`;
      }

      imagesToAttach.push({
          data: effectiveLogo,
          label: "Brand Logo Asset",
          instruction: logoInstruction
      });
  }

  if (model && model.icon && model.icon.startsWith('data:')) {
      imagesToAttach.push({
          data: model.icon,
          label: "Model Face Reference",
          instruction: "This is the STRICT FACE REFERENCE. Perform Identity Preservation. Use this exact facial structure, bone structure, and features. Do not generate a generic face."
      });
  }

  if (styleReferenceImage) {
      imagesToAttach.push({
          data: styleReferenceImage,
          label: "Style Reference",
          instruction: "Use this image as a STRICT STYLE GUIDE. Copy the lighting, color grading, and texture feel."
      });
  }

  if (sketchReferenceImage) {
      imagesToAttach.push({
          data: sketchReferenceImage,
          label: "Composition Sketch",
          instruction: "Use this image as a strict layout/composition guide."
      });
  }

  // --- PROCESSING IMAGES ---
  await Promise.all(imagesToAttach.map(async (img, index) => {
      let finalData = img.data;
      if (getMimeType(finalData) === 'image/svg+xml') {
          try {
              finalData = await ensureCompatibleImage(finalData);
          } catch (e) {
              console.warn("Failed to convert SVG to PNG, attempting original", e);
          }
      }

      parts.push({
          inlineData: {
              mimeType: getMimeType(finalData),
              data: stripBase64Header(finalData)
          }
      });
      parts[0].text += `\n\n[REFERENCE IMAGE ${index + 1}: ${img.label}]\nInstruction: ${img.instruction}`;
  }));

  let modelName = config.model || localStorage.getItem('kairos_google_image_model') || 'gemini-3.1-flash-image';
  
  // Only auto-upgrade to Gemini Pro preview if 2K/4K is requested AND user didn't specify a custom/OpenRouter model
  const isCustomOrExternal = config.model && !['gemini-3.1-flash-image', 'gemini-3.1-flash-lite-image', 'gemini-2.5-flash-image'].includes(config.model);
  if ((config.imageSize === '2K' || config.imageSize === '4K') && !isCustomOrExternal && getActiveImageProvider() !== 'openrouter') {
      modelName = 'gemini-3-pro-image-preview';
  }

  // FIX: MAP ASPECT RATIO to avoid 400 Errors on unsupported values
  const safeAspectRatio = mapAspectRatio(config.aspectRatio);

  // --- OPENROUTER IMAGE ROUTING ---
  const isExplicitOpenRouter = getActiveImageProvider() === 'openrouter' || (config.model && config.model.includes('/'));
  if (isExplicitOpenRouter) {
      const orKey = getOpenRouterKey();
      if (!orKey) {
          throw new Error(`OpenRouter API key is missing. Please add your OpenRouter key in Settings to generate with ${config.model || "OpenRouter models"}.`);
      }
      try {
          const orModel = config.model || getOpenRouterImageModel();
          return await generateOpenRouterImage(finalPrompt, orModel, safeAspectRatio, sourceImage);
      } catch (err: any) {
          console.warn("OpenRouter Image generation failed:", err);
          if (!getApiKey()) {
              throw err;
          }
      }
  }

  // --- GOOGLE GEMINI PRE-FLIGHT AUTH CHECK ---
  const googleKey = getApiKey();
  if (!googleKey) {
      throw new Error("Google Gemini API Key is missing. Please add your Google AI Studio API key in Settings or on the Launchpad.");
  }

  const imageConfig: any = { aspectRatio: safeAspectRatio };
  if (modelName === 'gemini-3-pro-image-preview' || modelName === 'gemini-3-pro-image') {
      imageConfig.imageSize = config.imageSize;
  }

  try {
      const response = await callWithRetry(() => ai.models.generateContent({
        model: modelName,
        contents: { parts },
        config: { imageConfig }
      }));

      return extractImageOrThrow(response, 'Gen Creative');
  } catch (error: any) {
      // Auto-fallback logic for preview / Pro models
      if (modelName !== 'gemini-2.5-flash-image' && !isCustomOrExternal) {
          console.warn(`Model ${modelName} failed (${error.message}), falling back to gemini-2.5-flash-image...`);
          try {
              const fallbackResponse = await callWithRetry(() => ai.models.generateContent({
                  model: 'gemini-2.5-flash-image',
                  contents: { parts },
                  config: { imageConfig: { aspectRatio: safeAspectRatio } }
              }));
              return extractImageOrThrow(fallbackResponse, 'Fallback Creative');
          } catch (fallbackError) {
              throw fallbackError; 
          }
      }
      throw error;
  }

};

export const editCreative = async (
    image: string,
    prompt: string,
    mask: string | null,
    brand: BrandDNA,
    aspectRatio?: string
): Promise<string> => {
    const key = getApiKey();
    if (!key) {
        throw new Error("Google Gemini API Key is missing. Please add your Google AI Studio key in Settings to use image editing.");
    }
    const ai = new GoogleGenAI({ apiKey: key });
    
    let processedImage = image;
    if (getMimeType(image) === 'image/svg+xml') {
        processedImage = await ensureCompatibleImage(image);
    }

    let fullPrompt = `Edit this image. ${prompt}`;
    if (brand) {
        fullPrompt += ` Maintain brand aesthetics: ${brand.name} (${brand.primaryColor})`;
    }

    const parts: any[] = [
        { text: fullPrompt },
        { 
            inlineData: {
                mimeType: getMimeType(processedImage),
                data: stripBase64Header(processedImage)
            }
        }
    ];
    
    if (mask) {
         parts.push({
            inlineData: {
                mimeType: getMimeType(mask),
                data: stripBase64Header(mask)
            }
        });
        parts[0].text += `\n[INPAINTING INSTRUCTION]: The second image provided is the inpainting mask. Modify ONLY the areas of the base image corresponding to the mask. Match the lighting, shadows, and perspective of the original scene perfectly. Preserve the exact aspect ratio and dimensions of the original image.`;
    }

    // FIX: MAP ASPECT RATIO for editing as well
    const config: any = {};
    if (aspectRatio) {
        config.imageConfig = { aspectRatio: mapAspectRatio(aspectRatio) };
    }

    const response = await callWithRetry(() => ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts },
        config: config
    }));

    return extractImageOrThrow(response, 'Editor');
};

export const generateMarketingCopy = async (
    topic: string,
    format: string,
    image: string | null,
    brand: BrandDNA,
    count: number,
    tone?: string,
    additionalInstructions?: string
): Promise<string[]> => {
    let prompt = `Generate ${count} variations of ${format} copy for ${brand.name}.
    Topic: ${topic}
    Brand Voice: ${brand.voice}
    Target Audience: ${brand.audience}
    ${tone ? `Tone: ${tone}` : ''}
    ${additionalInstructions ? `\n[ADDITIONAL INSTRUCTIONS]:\n${additionalInstructions}` : ''}
    
    Output strictly as a valid JSON array of strings, e.g. ["Copy variation 1", "Copy variation 2"]. Do not wrap with extra explanation.`;

    // If OpenRouter is selected for text & strategy
    if (getActiveTextProvider() === 'openrouter' && getOpenRouterKey()) {
        try {
            const rawResponse = await chatWithOpenRouter(
                "You are an expert marketing copywriter. Output strictly a JSON array of strings.",
                prompt,
                [],
                getOpenRouterTextModel()
            );
            const jsonMatch = rawResponse.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (e: any) {
            console.warn("OpenRouter Copy Generation failed, falling back to Google GenAI:", e);
        }
    }

    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const parts: any[] = [{ text: prompt }];
    if (image) {
        let processedImage = image;
        if (getMimeType(image) === 'image/svg+xml') {
            processedImage = await ensureCompatibleImage(image);
        }

        parts.push({
            inlineData: {
                mimeType: getMimeType(processedImage),
                data: stripBase64Header(processedImage)
            }
        });
    }

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: { parts },
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        }
    }));

    try {
        return JSON.parse(response.text || '[]');
    } catch (e) {
        return [];
    }
};

export const generateStyleVariations = async (description: string): Promise<StylePreset[]> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const prompt = `Act as an expert Creative Director. Generate 4 style presets for: "${description}". JSON array: id, name, description, promptModifier, icon, previewColor.`;
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        promptModifier: { type: Type.STRING },
                        icon: { type: Type.STRING },
                        previewColor: { type: Type.STRING }
                    },
                    required: ['id', 'name', 'description', 'promptModifier', 'icon', 'previewColor']
                }
            }
        }
    }));
    try { return JSON.parse(response.text || '[]'); } catch (e) { return []; }
};

export const generateFormatVariations = async (description: string): Promise<OutputFormat[]> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const prompt = `Generate 4 format presets for: "${description}". JSON array: id, label, description, prompt, icon (EMOJI).`;
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        description: { type: Type.STRING },
                        prompt: { type: Type.STRING },
                        icon: { type: Type.STRING }
                    },
                    required: ['id', 'label', 'description', 'prompt', 'icon']
                }
            }
        }
    }));
    try { return JSON.parse(response.text || '[]'); } catch (e) { return []; }
};

export const generateCopyFormatVariations = async (description: string): Promise<OutputFormat[]> => {
    const ai = new GoogleGenAI({ apiKey: getApiKey() });
    const prompt = `Act as an expert Copywriter. Generate 4 creative copy format presets based on this idea: "${description}". 
    Examples of formats: "Twitter Thread", "LinkedIn Case Study", "Press Release", "Haiku", "Viral Hook".
    
    JSON array: id, label, description, prompt (brief instruction for the writer), icon (EMOJI).`;
    
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: getLogicModel(),
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        description: { type: Type.STRING },
                        prompt: { type: Type.STRING },
                        icon: { type: Type.STRING }
                    },
                    required: ['id', 'label', 'description', 'prompt', 'icon']
                }
            }
        }
    }));
    try { return JSON.parse(response.text || '[]'); } catch (e) { return []; }
};

export const generateKeyframes = async (
  prompt: string,
  startImage: string | null,
  endImage: string | null,
  duration: number,
  interval: number,
  videoStyle: string = "Commercial Ad",
  aspectRatio: string = "16:9"
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const frameCount = Math.floor(duration / interval);
  let instruction = `Generate a continuous storyboard strip containing exactly ${frameCount} distinct frames. SCENE: ${prompt}. STYLE: ${videoStyle}.`;
  
  const parts: any[] = [{ text: instruction }];
  if (startImage) {
      let pStart = startImage;
      if (getMimeType(pStart) === 'image/svg+xml') pStart = await ensureCompatibleImage(pStart);
      parts.push({ inlineData: { mimeType: getMimeType(pStart), data: stripBase64Header(pStart) } });
  }
  if (endImage) {
      let pEnd = endImage;
      if (getMimeType(pEnd) === 'image/svg+xml') pEnd = await ensureCompatibleImage(pEnd);
      parts.push({ inlineData: { mimeType: getMimeType(pEnd), data: stripBase64Header(pEnd) } });
  }

  // Force strict aspect ratio for keyframe strip
  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: { imageConfig: { aspectRatio: '21:9' } } // Often best for strips
  }));
  
  return extractImageOrThrow(response, 'Keyframes');
};

export const generateNextFrame = async (
  previousFrame: string,
  prompt: string,
  frameIndex: number,
  totalFrames: number,
  endFrame: string | null,
  videoStyle: string,
  aspectRatio: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  let instruction = `Generate Frame ${frameIndex + 1} of ${totalFrames}. Direct temporal successor. Perfect consistency. CONTEXT: ${prompt}.`;
  
  let pFrame = previousFrame;
  if (getMimeType(pFrame) === 'image/svg+xml') pFrame = await ensureCompatibleImage(pFrame);

  const parts: any[] = [{ text: instruction }, { inlineData: { mimeType: getMimeType(pFrame), data: stripBase64Header(pFrame) } }];
  
  if (endFrame) {
      let pEnd = endFrame;
      if (getMimeType(pEnd) === 'image/svg+xml') pEnd = await ensureCompatibleImage(pEnd);
      parts.push({ inlineData: { mimeType: getMimeType(pEnd), data: stripBase64Header(pEnd) } });
  }

  // FIX: MAP ASPECT RATIO
  const safeRatio = mapAspectRatio(aspectRatio);

  const response = await callWithRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: { imageConfig: { aspectRatio: safeRatio as any } }
  }));
  
  return extractImageOrThrow(response, 'Frame Gen');
};

export const generateVeoVideo = async (
  prompt: string,
  image: string | null,
  preset: string
): Promise<string> => {
  const key = getApiKey();
  if (!key) {
      throw new Error("Google Gemini API Key is required for Veo Video generation. Please configure it in Settings.");
  }
  const ai = new GoogleGenAI({ apiKey: key });
  let finalPrompt = `${preset} camera movement: ${prompt}`;
  let operation;
  
  if (window.aistudio) {
      if (!await window.aistudio.hasSelectedApiKey()) {
          await window.aistudio.openSelectKey();
      }
  }

  if (image) {
      let pImage = image;
      if (getMimeType(pImage) === 'image/svg+xml') pImage = await ensureCompatibleImage(pImage);

      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: finalPrompt,
        image: { imageBytes: stripBase64Header(pImage), mimeType: getMimeType(pImage) },
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      });
  } else {
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: finalPrompt,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
      });
  }
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }
  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed");
  return videoUri;
};
