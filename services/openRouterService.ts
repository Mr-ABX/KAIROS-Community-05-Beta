// OpenRouter Client Service for KAIROS
// Supports Text completions (Claude 3.7, GPT-4o, DeepSeek R1) & Image generation (FLUX, Recraft, DALL-E)

export const getOpenRouterKey = (): string => {
    return localStorage.getItem('kairos_openrouter_api_key') || '';
};

export const getActiveProvider = (): 'google' | 'openrouter' => {
    return (localStorage.getItem('kairos_active_provider') as 'google' | 'openrouter') || 'google';
};

export const getOpenRouterImageModel = (): string => {
    return localStorage.getItem('kairos_openrouter_image_model') || 'black-forest-labs/flux-1.1-pro';
};

export const getOpenRouterTextModel = (): string => {
    return localStorage.getItem('kairos_openrouter_text_model') || 'anthropic/claude-3.7-sonnet';
};

export const validateOpenRouterConnection = async (key: string): Promise<boolean> => {
    if (!key.trim()) return false;
    try {
        const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${key.trim()}`,
                'HTTP-Referer': 'https://kairos.creative',
                'X-Title': 'KAIROS Creative Cockpit'
            }
        });
        return res.ok;
    } catch (e) {
        console.error("OpenRouter auth check failed:", e);
        return false;
    }
};

/**
 * OpenRouter Image Generation API
 * Supports Dedicated /api/v1/images endpoint with fallback to /api/v1/chat/completions
 */
export const generateOpenRouterImage = async (
    prompt: string,
    model: string = getOpenRouterImageModel(),
    aspectRatio: string = '1:1',
    sourceImage?: string | null
): Promise<string> => {
    const key = getOpenRouterKey();
    if (!key) {
        throw new Error("OpenRouter API Key not configured. Please add your OpenRouter key in Control Center.");
    }

    // Determine dimensions from aspect ratio
    let width = 1024;
    let height = 1024;
    switch (aspectRatio) {
        case '16:9': width = 1344; height = 768; break;
        case '9:16': width = 768; height = 1344; break;
        case '4:3': width = 1152; height = 864; break;
        case '3:4': width = 864; height = 1152; break;
        case '21:9': width = 1536; height = 640; break;
        default: width = 1024; height = 1024; break;
    }

    // Try Unified Images API endpoint first
    try {
        const payload: any = {
            model: model,
            prompt: prompt,
            n: 1,
            size: `${width}x${height}`
        };

        if (sourceImage) {
            payload.image = sourceImage;
        }

        const res = await fetch('https://openrouter.ai/api/v1/images', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${key.trim()}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://kairos.creative',
                'X-Title': 'KAIROS Creative Cockpit'
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const data = await res.json();
            if (data.data && data.data[0]) {
                const item = data.data[0];
                if (item.b64_json) {
                    return `data:image/png;base64,${item.b64_json}`;
                }
                if (item.url) {
                    return item.url;
                }
            }
        }
    } catch (err) {
        console.warn("Images endpoint failed, falling back to chat completions image modality:", err);
    }

    // Fallback: Chat Completions Image Generation Modality
    const chatPayload: any = {
        model: model,
        messages: [
            {
                role: 'user',
                content: sourceImage ? [
                    { type: 'text', text: prompt },
                    { type: 'image_url', image_url: { url: sourceImage } }
                ] : prompt
            }
        ],
        modalities: ["image"]
    };

    const chatRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${key.trim()}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://kairos.creative',
            'X-Title': 'KAIROS Creative Cockpit'
        },
        body: JSON.stringify(chatPayload)
    });

    if (!chatRes.ok) {
        const errText = await chatRes.text();
        throw new Error(`OpenRouter Error (${chatRes.status}): ${errText}`);
    }

    const chatData = await chatRes.json();
    const message = chatData.choices?.[0]?.message;

    // Check for images in choice
    if (message?.images?.[0]?.url) {
        return message.images[0].url;
    }
    if (message?.content && typeof message.content === 'string' && message.content.startsWith('data:image')) {
        return message.content;
    }

    throw new Error("No image data returned from OpenRouter model.");
};

/**
 * OpenRouter Text & Strategy Completion API
 * (Claude 3.7 Sonnet, GPT-4o, DeepSeek R1, Llama 3.3)
 */
export const chatWithOpenRouter = async (
    systemPrompt: string,
    userPrompt: string,
    history: { role: 'user' | 'model' | 'assistant', text: string }[] = [],
    model: string = getOpenRouterTextModel()
): Promise<string> => {
    const key = getOpenRouterKey();
    if (!key) {
        throw new Error("OpenRouter API Key not configured. Please add your OpenRouter key in Control Center.");
    }

    const messages: any[] = [
        { role: 'system', content: systemPrompt }
    ];

    history.forEach(h => {
        messages.push({
            role: h.role === 'model' ? 'assistant' : 'user',
            content: h.text
        });
    });

    messages.push({ role: 'user', content: userPrompt });

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${key.trim()}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://kairos.creative',
            'X-Title': 'KAIROS Creative Cockpit'
        },
        body: JSON.stringify({
            model: model,
            messages: messages,
            temperature: 0.7
        })
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`OpenRouter (${res.status}): ${errText}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "No response received from OpenRouter.";
};
