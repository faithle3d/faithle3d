export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
}

const WORKER_URLS = [
  'https://flat-queen-4e0d.bobzombi67.workers.dev',
  'https://morning-feather-48c2.faithle3d.workers.dev',
];



let workerCounter = 0;

function getOrderedWorkers(): string[] {
  const start = workerCounter % WORKER_URLS.length;
  workerCounter += 1;
  return [
    WORKER_URLS[start],
    ...WORKER_URLS.filter((_, idx) => idx !== start),
  ];
}

function smartReply(rawInput: string): string {
  const q = rawInput.trim();
  const lower = q.toLowerCase();
  const isFi =
    /[äöå]/i.test(rawInput) ||
    /\b(moi|hei|terve|tervetuloa|mitä|mikä|miten|miksi|kuka|oletko|apua|vinkki|ideoita|kiitos|kuuluu|voiko|onko|haluan|vip|hinta|maksa)\b/i.test(
      lower,
    );

  if (lower.includes('vip') || lower.includes('price') || lower.includes('pay') || lower.includes('hinta') || lower.includes('maksa')) {
    return isFi
      ? 'VIP-avaimella saat rajattomat renderöinnit, Ultra AI -videomallit ja 0 vesileimaa. Klikkaa ylhäältä "Unlock VIP" — maksutapoina käyvät PayPal F&F ja Krypto, ja VIP-avain toimitetaan heti!'
      : 'With a VIP Key you unlock unlimited renders, Ultra AI video models (Luma Ray2 & Wan 2.1), and zero watermarks. Click "Unlock VIP" to get instant delivery via PayPal F&F or Crypto!';
  }

  if (lower.includes('prompt') || lower.includes('idea') || lower.includes('vinkki')) {
    return isFi
      ? 'Kokeile näitä 3D-prompteja: 1) "Cyberpunk Lamborghini drifting through neon Swiss Alps at night, 8k" 2) "Anime character walking in glowing Tokyo rain, cinematic camera" 3) "Cute 3D crystal mascot floating in pink volumetric light".'
      : 'Try these viral prompts: 1) "Cyberpunk Lamborghini drifting through neon Swiss Alps at night, 8k" 2) "Anime character walking in glowing Tokyo rain, cinematic camera" 3) "Cute 3D crystal mascot floating in pink volumetric light".';
  }

  if (/^(hi|hello|hey|yo|moi|hei|terve|morjes|sup)\b/i.test(lower)) {
    return isFi
      ? 'Moikka! Tervetuloa Faithle3D Studioon ✨ Kirjoita kuvaus alareunaan (tai liitä oma kuva muokattavaksi) ja paina Generate — tai pyöräytä Daily Lucky Wheeliä ilmaiskrediitteihin!'
      : 'Hey! Welcome to Faithle3D Studio ✨ Type a scene description below (or attach an image to animate) and hit Generate — or spin the Daily Lucky Wheel for free credits!';
  }

  return isFi
    ? 'Kirjoita haluamasi kohtaus tai 3D-animaatio alareunan kenttään ja paina Generate. Jos haluat ilmaisia lisäkrediittejä, kokeile Daily Lucky Wheeliä!'
    : 'Type your scene or 3D animation idea in the box below and click Generate. Need extra credits? Spin the Daily Lucky Wheel!';
}

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  const lastMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || 'Hello';
  return smartReply(lastMsg);
}

export async function classifyUserIntent(text: string, hasImage: boolean): Promise<'chat' | 'video'> {
  if (hasImage) return 'video';
  const clean = text.trim();
  if (!clean) return 'chat';
  if (
    clean.endsWith('?') ||
    /^(hi|hello|hey|yo|sup|moi|hei|terve|morjes|how|what|why|who|where|when|can|could|would|do|does|is|are|tell me|explain|miten|mikä|mitä|miksi|kuka|voiko|onko|kerro)\b/i.test(
      clean,
    )
  ) {
    return 'chat';
  }
  return 'video';
}

function resizeImageTo512DataUrl(sourceDataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, 512, 512);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

function fallbackColorFilter(sourceDataUrl: string, prompt: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1024;
      canvas.height = img.naturalHeight || 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      const lower = prompt.toLowerCase();
      let filter = 'contrast(1.16) saturate(1.28)';
      if (/pink|magenta|rose|pinkki|vaaleanpunainen/i.test(lower)) {
        filter = 'sepia(0.65) hue-rotate(290deg) saturate(2.5) contrast(1.16)';
      } else if (/blue|cyan|ice|cold|sininen|jää|kylmä/i.test(lower)) {
        filter = 'sepia(0.6) hue-rotate(175deg) saturate(2.3) contrast(1.16)';
      } else if (/cyberpunk|neon/i.test(lower)) {
        filter = 'hue-rotate(280deg) saturate(2.5) contrast(1.28) brightness(1.05)';
      }
      ctx.filter = filter;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function editUploadedImageByPrompt(sourceDataUrl: string, prompt: string): Promise<string> {
  const resizedDataUrl = await resizeImageTo512DataUrl(sourceDataUrl);
  const cleanPrompt = prompt.trim() || '3D Pixar style render, high detail';

  for (const workerUrl of getOrderedWorkers()) {
    try {
      const res = await fetchWithTimeout(
        workerUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: cleanPrompt,
            image: resizedDataUrl,
          }),
        },
        25000,
      );

      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 1500) {
          return URL.createObjectURL(blob);
        }
      }
    } catch {
      /* fallback below */
    }
  }

  const encoded = encodeURIComponent(cleanPrompt + ', 3D Pixar studio render, masterpiece');
  const seed = Math.floor(Math.random() * 999999999);
  for (const workerUrl of getOrderedWorkers()) {
    try {
      const res = await fetchWithTimeout(
        workerUrl + '/?prompt=' + encoded + '&seed=' + seed,
        { method: 'GET' },
        20000,
      );
      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 1500) {
          return URL.createObjectURL(blob);
        }
      }
    } catch {
      /* next worker */
    }
  }

  return fallbackColorFilter(sourceDataUrl, prompt);
}


export async function generateOrEditPollinationsImage(
  prompt: string,
  sourceImageUrl?: string | null,
): Promise<string> {
  if (sourceImageUrl) {
    return editUploadedImageByPrompt(sourceImageUrl, prompt);
  }


  const basePrompt = prompt.trim() || 'futuristic 3D studio render';
  const encoded = encodeURIComponent(basePrompt);
  const seed = Math.floor(Math.random() * 999999999);

  for (const workerUrl of getOrderedWorkers()) {
    try {
      const res = await fetchWithTimeout(
        workerUrl + '/?prompt=' + encoded + '&seed=' + seed,
        { method: 'GET' },
        15000,
      );
      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 1500) {
          return URL.createObjectURL(blob);
        }
      }
    } catch {
      /* try next worker */
    }
  }

  return WORKER_URLS[0] + '/?prompt=' + encoded + '&seed=' + seed;
}
