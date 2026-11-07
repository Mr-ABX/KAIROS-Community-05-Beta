
import { ANGLE_PRESETS, INFOGRAPHIC_LAYOUTS, INFOGRAPHIC_ELEMENTS, MATERIALS, POSE_PRESETS, EXPRESSION_PRESETS, MANNEQUIN_STYLES, MANNEQUIN_BUILDS, MANNEQUIN_FRAMING, CREATOR_PLATFORMS, CREATOR_EMOTIONS, IDENTITY_STYLES, AD_OBJECTIVES } from '../constants';
import { TonePreset, OutputFormat, StagePreset, VirtualModel, GenerationConfig, PosePreset, ExpressionPreset, StudioTask, StylePreset } from '../types';

interface PromptInjectionParams {
    activeTab: string;
    prompt: string;
    selectedAngle: string;
    customAngleDescription: string;
    strictConsistency: boolean;
    camera: { azimuth: number, elevation: number, roll: number, zoom: number };
    upscaleFactor: string;
    outpaintDirection: string;
    relightConfig: { azimuth: number, elevation: number, intensity: number, lightSize?: number, rimLight?: boolean };
    materialMode: string;
    selectedMaterial: typeof MATERIALS[0];
    materialRoughness: number;
    materialDetail: number;
    selectedTone: TonePreset | null;
    selectedOutputFormat: OutputFormat | null;
    selectedProps: string[];
    selectedPose: string | null; 
    selectedExpression: string | null; 
    selectedStage: StagePreset | null;
    infographicConfig: { layout: string, elements: string[], contentStrategy?: string };
    mannequinConfig?: { style: string; build: string; framing: string }; 
    creatorConfig?: { platform: string; emotion: string; textSpace: boolean };
    identityConfig?: { style: string; complexity: string; background: string };
    adConfig?: { objective: string };
    useFormatTools: boolean;
    isUltraReal?: boolean;
    availablePoses?: PosePreset[]; 
    availableExpressions?: ExpressionPreset[]; 
    activeTasks?: StudioTask[];
    config?: GenerationConfig; 
    selectedStyle?: StylePreset | null;
    dnaLocked?: boolean;
    // New Param for Angle Strength
    angleStrength?: number; 
}

/**
 * Translates 3D orbit camera values (azimuth, elevation, roll, zoom)
 * into rich, natural-language cinematographic and optical framing directions
 * that modern image models (Gemini 3.1, FLUX, Imagen 3) adhere to with high fidelity.
 */
export const describeCameraCinematography = (camera: { azimuth: number; elevation: number; roll: number; zoom: number }): string => {
    const { azimuth, elevation, roll, zoom } = camera;
    
    // 1. Horizontal viewpoint / Orbit
    let orbitDesc = "";
    const absAz = Math.abs(azimuth);
    if (absAz <= 15) {
        orbitDesc = "Direct frontal commercial viewpoint (0° dead-center eye-to-eye angle).";
    } else if (absAz <= 40) {
        orbitDesc = `Slight three-quarter perspective (${azimuth > 0 ? 'right' : 'left'} orbit at ${absAz}°), showcasing both front face and subtle side depth.`;
    } else if (absAz <= 75) {
        orbitDesc = `Dynamic three-quarter angle (${azimuth > 0 ? 'right' : 'left'} orbit at ${absAz}°), strongly revealing volumetric side contours.`;
    } else if (absAz <= 110) {
        orbitDesc = `Strict 90-degree lateral side profile view (${azimuth > 0 ? 'right' : 'left'} side). The front surface is completely foreshortened or hidden.`;
    } else if (absAz <= 160) {
        orbitDesc = `Rear three-quarter perspective (${azimuth > 0 ? 'right' : 'left'} rear orbit at ${absAz}°), emphasizing dorsal contours and back silhouette.`;
    } else {
        orbitDesc = "Direct rear view (180° back angle), viewing the subject completely from behind.";
    }

    // 2. Vertical elevation / Camera height
    let heightDesc = "";
    if (elevation >= 75) {
        heightDesc = "Perpendicular top-down flat-lay overhead view (bird's-eye perspective). The top surface is fully presented while vertical sides are orthogonal.";
    } else if (elevation >= 35) {
        heightDesc = `High-angle plunge view (${elevation}° elevation). Camera looking down diagonally over the top surfaces and upper contours.`;
    } else if (elevation >= 10) {
        heightDesc = `Slight elevated commercial angle (${elevation}° elevation), providing natural tabletop overview and depth.`;
    } else if (elevation >= -10) {
        heightDesc = "Neutral eye-level horizon (0° elevation). Straight-on planar optical alignment.";
    } else if (elevation >= -45) {
        heightDesc = `Low-angle hero perspective (${Math.abs(elevation)}° upward tilt). Camera positioned below eye-line looking up, conveying grandeur and stature.`;
    } else {
        heightDesc = `Extreme worm's-eye view (${Math.abs(elevation)}° steep upward tilt from ground plane). Dramatic monumental foreshortening.`;
    }

    // 3. Roll / Dutch angle
    let rollDesc = "";
    if (Math.abs(roll) >= 12) {
        rollDesc = `Dutch canted angle (${roll > 0 ? 'clockwise' : 'counter-clockwise'} roll of ${Math.abs(roll)}°), introducing dynamic diagonal tension into the frame.`;
    } else {
        rollDesc = "Level, horizon-stabilized framing with squared vertical axes.";
    }

    // 4. Focal length & framing (Zoom)
    let lensDesc = "";
    if (zoom >= 2.2) {
        lensDesc = "Macro telephoto close-up (105mm prime lens equivalent), focusing intensely on surface micro-textures with tight subject framing and creamy optical depth-of-field.";
    } else if (zoom >= 1.4) {
        lensDesc = "Medium portrait framing (85mm prime lens equivalent), flattering focal compression, subject fills the frame cleanly.";
    } else if (zoom >= 0.85) {
        lensDesc = "Standard commercial studio lens (50mm prime equivalent), true-to-life perspective matching natural human optical perception.";
    } else {
        lensDesc = "Environmental wide-angle perspective (28mm equivalent), wider establishing field of view showing surrounding space and context.";
    }

    return `\n\n[CINEMATOGRAPHIC CAMERA RIG & FRAMING]:
- Horizontal Viewpoint: ${orbitDesc}
- Vertical Height: ${heightDesc}
- Horizon & Roll: ${rollDesc}
- Optical Lens & Distance: ${lensDesc}
- Camera Rig Coordinates: Azimuth: ${azimuth}°, Elevation: ${elevation}°, Roll: ${roll}°, Zoom: ${zoom}x
- Camera Framing Integrity: Horizon level, subject centered in frame with balanced margin padding, zero barrel distortion.`;
};

export const constructFinalPrompt = (params: PromptInjectionParams): string => {
    let finalUserPrompt = params.prompt;

    // --- SAFETY & CATEGORY INJECTION ---
    if (params.config?.productCategory === 'intimates') {
        finalUserPrompt = `[PROFESSIONAL CATALOG PHOTOGRAPHY]
        Subject Context: High-end fashion editorial. Technical product showcase.
        Lighting: Commercial studio lighting, soft fill, neutral background.
        
        ${finalUserPrompt}
        
        [STRICT SAFETY COMPLIANCE]:
        - Pose must be elegant, non-suggestive, and professional.
        - Focus purely on fabric texture, fit, and design details.
        - Style: Vogue / Harper's Bazaar aesthetic.
        - Avoid: Explicit content, suggestive angles, nudity (unrelated to swimwear context).`;
    } else if (params.config?.productCategory === 'food') {
        finalUserPrompt += `\n[FOOD PHOTOGRAPHY CONTEXT]: Ensure appetizing presentation, macro details on texture, steam/freshness cues, and professional plating.`;
    } else if (params.config?.productCategory === 'automotive') {
        finalUserPrompt += `\n[AUTOMOTIVE CONTEXT]: Focus on sleek lines, reflections, speed motion blur (if moving), and asphalt/environment textures.`;
    }

    // WORKFLOW STACK INJECTION (Priority Modifiers)
    if (params.activeTasks && params.activeTasks.length > 0) {
        const activeModifiers = params.activeTasks
            .filter(t => t.isActive)
            .map(t => t.label)
            .join(', ');
        
        if (activeModifiers) {
            finalUserPrompt += `\n\n[WORKFLOW MODIFIERS - CRITICAL]:\nThe following specific adjustments MUST be applied to the generation:\n- ${activeModifiers}`;
        }
    }

    // --- ANGLE INJECTION (ENHANCED LOGIC) ---
    if (params.activeTab === 'angles') {
        const angle = ANGLE_PRESETS.find(a => a.id === params.selectedAngle);
        
        // 1. Core Instruction: Novel View Synthesis
        finalUserPrompt += `\n\n[TASK: NOVEL VIEW SYNTHESIS - ROTATION REQUIRED]`;
        finalUserPrompt += `\nTARGET ANGLE: "${angle?.label}" (${angle?.description}).`;
        
        // 2. Override Source Image Composition
        // This is crucial. We tell the model the input image is for IDENTITY, not GEOMETRY.
        finalUserPrompt += `\n\n[SOURCE IMAGE HANDLING RULES]:
        1. IDENTITY PRESERVATION: Keep the subject's textures, colors, logos, and features exactly as they appear in the source image.
        2. GEOMETRY OVERRIDE: **COMPLETELY IGNORE** the original camera angle/perspective of the source image. You must mentally rotate the 3D object.
        3. BACKGROUND: Re-render the background to match the new perspective.`;

        if (params.customAngleDescription) {
            finalUserPrompt += `\n[CUSTOM ANGLE MODIFIER]: ${params.customAngleDescription}`;
        }

        // 3. Strictness Logic
        if (params.strictConsistency) {
            finalUserPrompt += `\n[MODE: HARD ROTATION]
            - Do not hallucinates new features. 
            - If the rotation reveals the back/side of the object, extrapolate logically based on the visible front structure.
            - Maintain scale and aspect ratio.`;
        } else {
            finalUserPrompt += `\n[MODE: CREATIVE RESHOOT]
            - You have freedom to adjust the subject's pose slightly to make the new angle look more dynamic.
            - Enhance lighting to suit the new angle.`;
        }

        // 4. Cinematographic Natural-Language Camera Mapping
        finalUserPrompt += describeCameraCinematography(params.camera);
    }

    // Upscale Injection
    if (params.activeTab === 'upscale') {
        finalUserPrompt = `[UPSCALE REQUEST]: Enhance this image to ${params.upscaleFactor} resolution. 
        - Denoise and sharpen all details.
        - Increase microscopic texture fidelity, crisp edge micro-contrast, resolving fine surface fibers and pores with optical clarity.
        - Correct any compression artifacts.
        - Maintain original composition and identity 100%.`;
    }

    // Outpaint Injection
    if (params.activeTab === 'outpaint') {
        finalUserPrompt = `[OUTPAINTING REQUEST]: Expand the canvas in the following direction: ${params.outpaintDirection.toUpperCase()}.
        - Seamlessly extend the environment/background.
        - Maintain perfect lighting and perspective continuity.
        - Do not alter the original center subject.`;
    }

    // Relight Injection
    if (params.activeTab === 'relight') {
        let lightDesc = '';
        const { azimuth, elevation, intensity, lightSize, rimLight } = params.relightConfig;

        if (elevation < -10) {
            lightDesc = "DRAMATIC UP-LIGHTING (Horror/Mystery). Strong light coming from below.";
        } else if (elevation > 60) {
            lightDesc = "OVERHEAD / TOP-DOWN LIGHTING. Light coming directly from above, casting shadows downward.";
        } else if (Math.abs(azimuth) > 135) {
            lightDesc = "BACKLIGHT / RIM LIGHT. Source behind subject, creating a halo/rim effect on edges. Face in shadow.";
        } else if (Math.abs(azimuth) > 45 && Math.abs(azimuth) < 135) {
            lightDesc = azimuth > 0
                ? "SPLIT / SIDE LIGHTING (Right). Strong contrast, half face in shadow."
                : "SPLIT / SIDE LIGHTING (Left). Strong contrast, half face in shadow.";
        } else if (Math.abs(azimuth) > 15 && elevation > 15) {
            lightDesc = "REMBRANDT LIGHTING. Cinematic, 45-degree angle light casting a triangle on the cheek.";
        } else {
            lightDesc = "BUTTERFLY / LOOP LIGHTING. Frontal, slightly elevated light. Flattering and beauty-focused.";
        }

        // Hard vs Soft Light
        const softness = (lightSize !== undefined && lightSize > 60) ? "SOFTBOX / DIFFUSED LIGHT (Soft Shadows)" : 
                         (lightSize !== undefined && lightSize < 30) ? "HARD LIGHT / SPOTLIGHT (Sharp Shadows)" : 
                         "BALANCED STUDIO LIGHT";

        finalUserPrompt = `[RELIGHTING REQUEST]: Completely relight this scene.
        - KEY LIGHT POSITION: Azimuth ${azimuth}°, Elevation ${elevation}°.
        - TECHNIQUE: ${lightDesc}
        - QUALITY: ${softness}
        - INTENSITY: ${intensity}% power.
        ${rimLight ? "- SECONDARY LIGHT: Add a strong RIM LIGHT / KICKER from the back to separate the subject from the background." : ""}
        - INSTRUCTION: Analyze the geometry and cast physically accurate shadows based on these settings. Replace the old lighting environment entirely.
        - Maintain photorealism.`;
    }

    // Texture / Material Injection
    if (params.activeTab === 'material') {
        const isStructural = params.materialMode === 'structure';
        
        finalUserPrompt = `[MATERIAL TRANSFORMATION ENGINE]:
        
        TARGET MATERIAL: ${params.selectedMaterial.label}
        VISUAL DESCRIPTION: ${params.selectedMaterial.texture}
        
        MODE: ${isStructural ? "DEEP STRUCTURAL TRANSMUTATION (High Impact)" : "SURFACE TEXTURING (Low Impact)"}
        
        [INSTRUCTIONS]:
        ${isStructural 
            ? `1. VOLUMETRIC RECONSTRUCTION: The subject is NO LONGER made of its original material. It is now PHYSICALLY COMPOSED entirely of [${params.selectedMaterial.label}].
               2. DISPLACEMENT & SILHOUETTE: You MUST modify the edges and volume of the object. For example, if the material is pulp, the surface must be bumpy, organic, and uneven. If balls, it must look like a pile of spheres.
               3. IGNORE ORIGINAL TEXTURE: Do not preserve the original fabric, leather, or smooth surface. Use the input image ONLY as a 3D volume/shape guide.
               4. MATERIAL PHYSICS: ${params.selectedMaterial.structuralPrompt}
               5. OPTICAL RENDERING: Physically-based rendering (PBR) with optical subsurface scattering (SSS), accurate raytraced caustics, and ambient occlusion. The material must look tangible, tactile, and physically authentic.`
            : `1. SURFACE WRAP: Apply the texture of ${params.selectedMaterial.label} like a skin or wrap.
               2. PRESERVE GEOMETRY: Do NOT change the silhouette or shape of the object.
               3. MAPPING: Ensure UV mapping flows correctly over the existing curves.`
        }
        
        [PROPERTIES]:
        - Roughness/Matte: ${params.materialRoughness}%
        - Displacement Strength: ${params.materialDetail}% (How much the geometry should deform)
        
        [USER NOTES]: ${params.prompt}
        `;
    }

    // Live Injection
    if (params.activeTab === 'live') {
        finalUserPrompt = `[LIVE SKETCH-TO-IMAGE]: Use the provided sketch as a strong structural base. 
        - Render a photorealistic version of the sketch in real-time.
        - If no specific prompt is given, infer the subject from the sketch lines.`;
    }

    // Tone Injection
    if (params.selectedTone) {
        finalUserPrompt += `\n[TONE MODIFIER]: Apply a "${params.selectedTone.label}" mood (${params.selectedTone.desc}). Adjust lighting, color grading, and atmosphere to match this vibe strongly.`;
    }

    // --- STYLE LOGIC (DNA vs PRESET) ---
    if (params.dnaLocked) {
         finalUserPrompt += `\n[STYLE PROTOCOL: DNA LOCKED]
        - STRICT VISUAL COMPLIANCE: Use ONLY the [BRAND IDENTITY PROFILE] visual motifs, colors, and aesthetics defined above.
        - OVERRIDE: Ignore any external or generic style presets. The Brand DNA is the sole source of truth for the visual style.
        - The output must look exactly like an official asset from this brand's media library.`;
    } else if (params.selectedStyle) {
        finalUserPrompt += `\n- Style Preset: ${params.selectedStyle.promptModifier}`;
    }

    // Format Injection
    if (params.selectedOutputFormat) {
        finalUserPrompt += `\n[OUTPUT FORMAT & LAYOUT]: ${params.selectedOutputFormat.prompt}`;
        
        // SPECIAL: Infographic Tools
        if (params.useFormatTools && params.selectedOutputFormat.id === 'infographic') {
            const layout = INFOGRAPHIC_LAYOUTS.find(l => l.id === params.infographicConfig.layout);
            if (layout) {
                finalUserPrompt += `\n[INFOGRAPHIC STRUCTURE]: ${layout.prompt}`;
            }
            
            // Content Strategy Logic
            if (params.infographicConfig.contentStrategy === 'layout') {
                finalUserPrompt += `\n[CONTENT STRATEGY: LAYOUT ONLY]: Do NOT generate legible text. Instead, render empty visual containers (glass panels, text bubbles, white space areas) where text will be overlayed later. Focus on clean composition and negative space.`;
            } else if (params.infographicConfig.contentStrategy === 'text') {
                finalUserPrompt += `\n[CONTENT STRATEGY: FULL GENERATION]: Generate realistic, legible text labels, headlines, and data values appropriate for the subject. Ensure typography is clean and modern.`;
            }
            
            if (params.infographicConfig.elements.length > 0) {
                const elementPrompts = params.infographicConfig.elements.map(id => {
                    const preset = INFOGRAPHIC_ELEMENTS.find(e => e.id === id);
                    return preset ? preset.prompt : `Include ${id} visual element.`;
                }).filter(Boolean);
                finalUserPrompt += `\n[DATA VISUALIZATION COMPONENTS]: ${elementPrompts.join(' ')}`;
            }
        }

        // SPECIAL: Mannequin Tools
        if (params.useFormatTools && params.selectedOutputFormat.id === 'mannequin' && params.mannequinConfig) {
            const style = MANNEQUIN_STYLES.find(s => s.id === params.mannequinConfig?.style);
            const build = MANNEQUIN_BUILDS.find(b => b.id === params.mannequinConfig?.build);
            const framing = MANNEQUIN_FRAMING.find(f => f.id === params.mannequinConfig?.framing);

            finalUserPrompt += `\n[MANNEQUIN SPECIFICATIONS]:
            - STYLE: ${style ? style.prompt : 'Standard mannequin'}
            - PHYSIQUE: ${build ? build.label : 'Standard'} Build
            - FRAMING: ${framing ? framing.label : 'Standard'} View
            
            INSTRUCTION: Ensure the clothing fits perfectly on this specific mannequin form. 
            ${style?.id === 'ghost' ? 'The mannequin body must be INVISIBLE. Show the 3D form of the clothes only.' : ''}`;
        }

        // SPECIAL: Creator Mode Tools
        if (params.useFormatTools && params.selectedOutputFormat.id === 'creator-mode' && params.creatorConfig) {
            const platform = CREATOR_PLATFORMS.find(p => p.id === params.creatorConfig?.platform);
            const emotion = CREATOR_EMOTIONS.find(e => e.id === params.creatorConfig?.emotion);
            
            finalUserPrompt += `\n[CREATOR MODE SPECIFICATIONS]:
            - PLATFORM OPTIMIZATION: ${platform ? platform.label : 'General Social Media'}.
            - KEY EMOTION: ${emotion ? emotion.label : 'Engaging'}. Focus on facial expression (if applicable) and dynamic energy.
            - COMPOSITION: High contrast, vibrant colors, clear focal point.
            ${params.creatorConfig.textSpace ? '- NEGATIVE SPACE: Leave clean, high-contrast areas in the composition suitable for overlaying big, bold text headlines.' : ''}`;
        }

        // SPECIAL: Identity Lab Tools
        if (params.useFormatTools && params.selectedOutputFormat.id === 'identity-lab' && params.identityConfig) {
            const style = IDENTITY_STYLES.find(s => s.id === params.identityConfig?.style);
            
            finalUserPrompt += `\n[IDENTITY LAB / LOGO SPECIFICATIONS]:
            - STYLE: ${style ? style.label : 'Minimalist'}.
            - COMPLEXITY: ${params.identityConfig.complexity || 'Simple'}.
            - BACKGROUND: ${params.identityConfig.background === 'transparent' ? 'Solid white or black background for easy removal.' : 'Contextual real-world mockup environment.'}
            
            INSTRUCTION: Create a high-quality vector-style graphic. Ensure clean lines, balanced geometry, and scalability. Avoid photographic noise or complex shading unless requested.`;
        }

        // SPECIAL: Ad Creative Tools
        if (params.useFormatTools && params.selectedOutputFormat.id === 'ad-creative' && params.adConfig) {
            const objective = AD_OBJECTIVES.find(o => o.id === params.adConfig?.objective);
            
            finalUserPrompt += `\n[AD CAMPAIGN OBJECTIVE: ${objective?.label || 'General'}]:
            ${objective ? objective.prompt : ''}
            
            INSTRUCTION: Ensure the composition directly supports this marketing goal.
            - If Engagement: Prioritize stopping power.
            - If Conversion: Prioritize product clarity and CTA space.
            - If Trust: Prioritize professional finish.
            - If Tech: Prioritize detail.`;
        }
    }

    if (params.selectedProps.length > 0) {
        finalUserPrompt += `\n[CREATIVE ELEMENTS TO INCLUDE]: ${params.selectedProps.join(', ')}. Ensure these elements are integrated naturally into the composition.`;
    }

    // --- POSE LOGIC ---
    if (params.selectedPose) {
        const poseObj = params.availablePoses?.find(p => p.id === params.selectedPose);
        if (poseObj) {
            if (poseObj.textDescription) {
                // Text-Based Pose Injection
                finalUserPrompt += `\n[POSE / BODY LANGUAGE]: ${poseObj.textDescription}. \nEnsure the subject follows this pose strictly.`;
            } else {
                // Skeleton-Based Pose Injection
                finalUserPrompt += `\n[POSE MATCHING INSTRUCTION]: 
                - A strict POSE SKELETON is provided as a structural reference.
                - The subject MUST perfectly match the limb positions and body language of the skeleton.
                - Ignore the black background of the skeleton image.`;
            }
        }
    }

    // --- EXPRESSION LOGIC ---
    if (params.selectedExpression) {
        const expObj = params.availableExpressions?.find(e => e.id === params.selectedExpression);
        if (expObj) {
            finalUserPrompt += `\n[FACIAL EXPRESSION]: ${expObj.label} - ${expObj.textDescription || expObj.desc}. \nEnsure the model's facial features strictly reflect this emotional state.`;
        }
    }

    // --- ULTRA-REALISM ENGINE ---
    if (params.isUltraReal) {
        finalUserPrompt += `\n
        [RENDER ENGINE: ULTRA-REALISM MODE ACTIVATED]
        - PHOTOGRAPHY: Shot on analog 35mm film, Fujifilm Superia 400 emulation.
        - DETAILS: Render specific skin texture, visible pores, peach fuzz (vellus hair), micro-imperfections, and natural subsurface scattering.
        - LIGHTING: Physical light falloff, complex reflections, no artificial rim lights unless specified.
        - FOCUS: Shallow depth of field (f/1.8), sharp focus on eyes, natural bokeh.
        - NEGATIVE PROMPT INJECTION: (Avoid these traits) plastic skin, 3D render, smooth airbrushed look, doll-like, octane render, cartoon, illustration, low poly, blur, oversaturated.
        `;
    }

    return finalUserPrompt;
};

export const constructEditPrompt = (editPrompt: string, selectedProps: string[], selectedTone: TonePreset | null, activeTab: string): string => {
    let finalEditPrompt = editPrompt;
    if (selectedProps.length > 0) {
        finalEditPrompt += `\n[ADDITIONAL ELEMENTS]: ${selectedProps.join(', ')}.`;
    }

    // Tone Injection for Edit
    if (selectedTone) {
        finalEditPrompt += `\n[TONE ADJUSTMENT]: Shift the mood to be more "${selectedTone.label}".`;
    }

    // If Edit Mode, prepend "Magic" instructions if needed
    if (activeTab === 'edit') {
        finalEditPrompt = `[GLOBAL MANIPULATION]: ${finalEditPrompt}`;
    }
    
    // Inpaint Mode Specific Injection for seamlessness
    if (activeTab === 'inpaint') {
        finalEditPrompt += `\n[INPAINTING PROTOCOL]: 
        - CRITICAL: Modify ONLY the masked area. The unmasked area must remain pixel-perfectly identical.
        - BLENDING: Seamlessly blend the new generated content with the existing surroundings. Match lighting direction, color temperature, white balance, shadows, and noise/grain of the original image exactly.
        - CONTEXT AWARENESS: Understand the depth and perspective of the original scene. Place the new object or change at the correct depth plane.
        - If adding an object, ensure it casts correct shadows on the ground/surroundings consistent with the scene's light source.`;
    }
    
    return finalEditPrompt;
};
