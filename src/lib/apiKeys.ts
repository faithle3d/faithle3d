export const PEXELS_API_KEYS: string[] = [];
export const PIXABAY_API_KEYS: string[] = ['58740618-498dbc7c524bd736e9206e670'];
export const NASA_API_KEY = 'DEMO_KEY';
export const NANOGPT_API_KEYS: string[] = [''];
export const LUMA_AI_KEYS: string[] = [];
export const FAL_AI_KEYS: string[] = [];

const FREE_ULTRA_USED_KEY = 'faithle3d.freeUltraUsed';

const NON_STOCK_TERMS = new Set([
  '3d', 'abstract', 'scifi', 'sci', 'fi', 'render', 'cgi', 'blender', 'unreal',
  'anime', 'cartoon', 'avatar', 'mascot', 'character', 'portal', 'hologram',
  'cyborg', 'alien', 'monster', 'dragon', 'magic', 'spell', 'superhero',
  'voxel', 'lowpoly', 'isometric', 'surreal',
]);

const STOP_WORDS = new Set([
  'cyberpunk', 'futuristic',
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'under', 'near', 'middle', 'midle', 'where', 'through',
  'make', 'create', 'generate', 'show', 'video', 'clip', 'scene', 'animation', 'animated', 'creating', 'truly',
  'cute', 'cool', 'epic', 'amazing', 'beautiful', 'realistic', 'cinematic', 'hyper', 'ultra', 'endless', 'expanse',
  'pink', 'red', 'blue', 'green', 'yellow', 'purple', 'black', 'white', 'neon', 'dark', 'glowing', 'golden', 'lush',
  'driving', 'walking', 'running', 'flying', 'floating', 'drifting', 'moving', 'standing', 'sitting', 'sweeps', 'pierce',
  'camera', 'shot', 'angle', 'zoom', 'pan', 'light', 'lighting', 'sunbeams', 'morning', 'mist', 'landscape', 'ancient',
  'here', 'main', 'subject', 'search', 'term', 'output', 'only', 'word', 'words', 'stock', 'noun', 'nouns',
]);

export function hasUsedFreeUltraTrial(): boolean {
  try {
    return window.localStorage.getItem(FREE_ULTRA_USED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markFreeUltraTrialUsed(): void {
  try {
    window.localStorage.setItem(FREE_ULTRA_USED_KEY, 'true');
  } catch {
    /* ignore */
  }
}

function hasNonStockIntent(raw: string): boolean {
  const words = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.some((w) => NON_STOCK_TERMS.has(w));
}

function extractCoreKeywords(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function hitMatchesAllTokens(tags: string | undefined, tokens: string[]): boolean {
  const tagText = (tags ?? '').toLowerCase();
  if (!tagText || tokens.length === 0) return false;
  return tokens.every((token) => {
    const singular = token.replace(/ies$/, 'y').replace(/s$/, '');
    const regex = new RegExp('\\b(' + token + '|' + singular + '(s|es|ies)?)\\b', 'i');
    return regex.test(tagText);
  });
}

export async function generateSceneVideoUrl(prompt: string): Promise<string | null> {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) return null;

  if (hasNonStockIntent(cleanPrompt)) {
    return null;
  }

  const normalized = cleanPrompt
    .toLowerCase()
    .replace(/\bgottace\b/g, 'cottage')
    .replace(/\bporche\b/g, 'porsche')
    .replace(/\blambrovhini\b/g, 'lamborghini');

  const coreWords = Array.from(new Set(extractCoreKeywords(normalized)));
  if (coreWords.length === 0) return null;

  const apiKey = (PIXABAY_API_KEYS.at(0) ?? '').trim();
  if (apiKey.length <= 5) return null;

  const searchAttempts: string[][] = [];
  if (coreWords.length >= 2) {
    searchAttempts.push(coreWords.slice(0, 2));
  }
  for (const word of coreWords) {
    if (word !== 'night' && word !== 'life' && word !== 'time') {
      searchAttempts.push([word]);
    }
  }

  for (const tokens of searchAttempts) {
    const queryText = tokens.join(' ') === 'sport car' ? 'sports car' : tokens.join(' ');
    try {
      const endpoint =
        ['https://pixabay.com', 'api', 'videos', ''].join('/') +
        '?key=' +
        apiKey +
        '&q=' +
        encodeURIComponent(queryText) +
        '&per_page=20&order=popular';
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = (await res.json()) as {
          hits?: Array<{
            tags?: string;
            videos?: { medium?: { url?: string }; large?: { url?: string } };
          }>;
        };
        const allHits = data.hits ?? [];
        const strictHits = allHits.filter((h) => hitMatchesAllTokens(h.tags, tokens));
        if (strictHits.length > 0) {
          const pick = strictHits[Math.floor(Math.random() * Math.min(3, strictHits.length))];
          const hitUrl = pick?.videos?.large?.url || pick?.videos?.medium?.url;
          if (hitUrl) return hitUrl;
        }
      }
    } catch {
      /* ignore */
    }
  }

  return null;
}

export type UltraModelId = 'luma-ray2' | 'wan-2.5' | 'seedance-2.5';

export async function generateUltraAiVideo(
  prompt: string,
  imageUrl?: string | null,
  modelId: UltraModelId = 'luma-ray2',
): Promise<string> {
  const nanoKey = (NANOGPT_API_KEYS.at(0) ?? '').trim();
  if (nanoKey.length <= 5) {
    throw new Error('Ultra AI API key not configured yet — add your NanoGPT API key in apiKeys.ts when ready.');
  }
  const modelMap: Record<UltraModelId, string> = {
    'luma-ray2': 'luma-ray-2',
    'wan-2.5': 'wan-2.1',
    'seedance-2.5': 'seedance-v1',
  };
  const payload: Record<string, unknown> = {
    model: modelMap[modelId] ?? 'wan-2.1',
    prompt: prompt || 'Cinematic 3D motion, 4k',
  };
  if (imageUrl) payload.image_url = imageUrl;

  const res = await fetch('https://nano-gpt.com', {
    method: 'POST',
    headers: { 'x-api-key': nanoKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Ultra AI generation failed — check NanoGPT balance or key.');
  const data = (await res.json()) as { videoUrl?: string; url?: string; data?: Array<{ url?: string }> };
  const resultUrl = data.videoUrl ?? data.url ?? data.data?.at(0)?.url;
  if (!resultUrl) throw new Error('Ultra AI did not return a video URL.');
  return resultUrl;
}
