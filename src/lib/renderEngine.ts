import type { PresetId } from '@/lib/presets';

const CANVAS_W = 640;
const CANVAS_H = 360;
const FPS = 60;
const DURATION_SEC = 5;

export interface RenderOptions {
  imageUrl?: string | null;
  presetId?: PresetId;
  prompt?: string;
  onProgress?: (pct: number) => void;
}

interface RGB { r: number; g: number; b: number; }

function hexToRgb(hex: string): RGB {
  const v = hex.replace('#', '');
  return { r: parseInt(v.slice(0, 2), 16), g: parseInt(v.slice(2, 4), 16), b: parseInt(v.slice(4, 6), 16) };
}

const PRESET_COLORS: Record<PresetId, { primary: RGB; accent: RGB; vignette: number }> = {
  'cinematic-3d': { primary: hexToRgb('ffaa6e'), accent: hexToRgb('f472b6'), vignette: 0.45 },
  'cyberpunk-drift': { primary: hexToRgb('ec4899'), accent: hexToRgb('00e5ff'), vignette: 0.6 },
  'liquid-chrome': { primary: hexToRgb('e8edf2'), accent: hexToRgb('8a9aae'), vignette: 0.35 },
  'anime-vfx': { primary: hexToRgb('f472b6'), accent: hexToRgb('ff1e38'), vignette: 0.3 },
};

export function isRenderSupported(): boolean {
  return typeof document !== 'undefined' && typeof MediaRecorder !== 'undefined' && pickMime() !== null;
}

function buildFilterFromPrompt(prompt: string, presetId: PresetId): string {
  const lower = prompt.toLowerCase();
  const filters: string[] = [];

  if (/\b(bright|kirkas|light|valois|glow|hehku)\b/.test(lower)) {
    filters.push('brightness(1.35) contrast(1.18) saturate(1.3)');
  }
  if (/\b(dark|tumma|noir|shadow|pime|night)\b/.test(lower)) {
    filters.push('brightness(0.75) contrast(1.45)');
  }
  if (/\b(bw|black and white|mustavalko|grayscale|greyscale)\b/.test(lower)) {
    filters.push('grayscale(1) contrast(1.6)');
  }
  if (/\b(cyberpunk|neon|pink|pinkki|purple|liila|synthwave)\b/.test(lower)) {
    filters.push('contrast(1.32) saturate(1.75) hue-rotate(-16deg) brightness(1.06)');
  }
  if (/\b(fire|tuli|lava|red|punainen|rage|hell|warm)\b/.test(lower)) {
    filters.push('contrast(1.35) saturate(1.85) sepia(0.25) hue-rotate(-25deg)');
  }
  if (/\b(matrix|toxic|green|vihre|alien|acid)\b/.test(lower)) {
    filters.push('contrast(1.35) saturate(1.8) hue-rotate(75deg)');
  }
  if (/\b(ice|jää|cold|kylmä|blue|sininen|frost|ocean)\b/.test(lower)) {
    filters.push('contrast(1.3) saturate(1.65) hue-rotate(140deg) brightness(1.06)');
  }
  if (/\b(gold|kulta|vintage|retro|sepia|warm)\b/.test(lower)) {
    filters.push('sepia(0.45) contrast(1.25) saturate(1.45) brightness(1.05)');
  }
  if (/\b(sharp|terävä|hdr|ultra|max|hyper|hd|4k)\b/.test(lower)) {
    filters.push('contrast(1.38) saturate(1.55) brightness(1.04)');
  }

  if (filters.length > 0) return filters.join(' ');
  if (presetId === 'cyberpunk-drift') return 'contrast(1.28) saturate(1.55) hue-rotate(-10deg)';
  if (presetId === 'anime-vfx') return 'contrast(1.24) saturate(1.48) brightness(1.05)';
  return 'contrast(1.18) saturate(1.35) brightness(1.03)';
}

export async function generate3DVideo(
  canvas: HTMLCanvasElement,
  imageUrlOrOptions: string | RenderOptions,
  presetIdArg?: PresetId,
  onProgressArg?: (pct: number) => void,
): Promise<{ videoUrl: string; imageUrl?: string; blob?: Blob } | Blob | null> {
  const isObj = typeof imageUrlOrOptions === 'object' && imageUrlOrOptions !== null;
  const rawImageUrl = isObj ? imageUrlOrOptions.imageUrl : imageUrlOrOptions;
  const presetId: PresetId = (isObj ? imageUrlOrOptions.presetId : presetIdArg) ?? 'cinematic-3d';
  const onProgress = (isObj ? imageUrlOrOptions.onProgress : onProgressArg) ?? (() => {});
  const userPrompt = isObj && typeof imageUrlOrOptions.prompt === 'string' ? imageUrlOrOptions.prompt.trim() : '';

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let img: HTMLImageElement;
  if (resolvedSrc) {
    onProgress(25);
    img = await loadImage(resolvedSrc);
  } else {
    onProgress(20);
    const seed = Math.floor(Math.random() * 999999);
    const aiPrompt = userPrompt || 'cinematic 3D neon aesthetic masterpiece, ultra detailed, 8k, studio lighting';
    const enriched = `${aiPrompt}, 3d octane render, volumetric lighting, ultra detailed, 8k`;
    const workers = [
      'https://workers.dev',
      'https://workers.dev',
    ];
    const workerBase = workers[seed % workers.length];
    const primaryUrl = workerBase + encodeURIComponent(enriched) + '&seed=' + seed;

    img = await loadImage(primaryUrl);
    resolvedSrc = primaryUrl;
  }


  const filterCss = buildFilterFromPrompt(userPrompt, presetId);
  const wantsOnlyImage = /\b(only image|static image|pelkkä kuva|vain kuva|still)\b/i.test(userPrompt);

  if (isObj && wantsOnlyImage) {
    onProgress(75);
    try {
      const outCanvas = document.createElement('canvas');
      outCanvas.width = img.naturalWidth || 1024;
      outCanvas.height = img.naturalHeight || 576;
      const outCtx = outCanvas.getContext('2d');
      if (outCtx) {
        outCtx.filter = filterCss;
        outCtx.drawImage(img, 0, 0, outCanvas.width, outCanvas.height);
        const editedDataUrl = outCanvas.toDataURL('image/png');
        onProgress(100);
        return { videoUrl: '', imageUrl: editedDataUrl };
      }
    } catch {
      // Fallback to direct URL if canvas export is tainted
    }
    onProgress(100);
    return { videoUrl: '', imageUrl: resolvedSrc };
  }

  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const colors = PRESET_COLORS[presetId] ?? PRESET_COLORS['cinematic-3d'];

  const stream = canvas.captureStream(FPS);
  const mimeType = pickMime();
  if (!mimeType) return null;

  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

  const done = new Promise<Blob | null>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      resolve(blob.size > 0 ? blob : null);
    };
  });

  recorder.start();
  const totalFrames = DURATION_SEC * FPS;
  const frameDelay = 1000 / FPS;

  for (let frame = 0; frame < totalFrames; frame++) {
    if (frame % 2 === 0) onProgress(40 + (frame / totalFrames) * 60);
    const t = frame / totalFrames;
    renderFrame(ctx, img, t, presetId, colors, filterCss);
    await sleep(frameDelay);
  }

  onProgress(100);
  recorder.stop();
  const blob = await done;
  if (!blob) return null;

  if (isObj) {
    return { videoUrl: URL.createObjectURL(blob), imageUrl: resolvedSrc, blob };
  }
  return blob;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pickMime(): string | null {
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const t of types) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t;
  }
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => {
      const plain = new Image();
      plain.onload = () => resolve(plain);
      plain.onerror = () => reject(new Error('Failed to load image for rendering.'));
      plain.src = src;
    };
    image.src = src;
  });
}

function renderFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  t: number,
  presetId: PresetId,
  colors: { primary: RGB; accent: RGB; vignette: number },
  filterCss: string,
): void {
  const w = CANVAS_W;
  const h = CANVAS_H;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, w, h);

  const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * 1.08;
  const drawW = img.naturalWidth * baseScale;
  const drawH = img.naturalHeight * baseScale;

  const isMagic = presetId === 'anime-vfx';
  const orbitX = Math.sin(t * Math.PI * 2) * (isMagic ? 16 : 11);
  const orbitY = Math.cos(t * Math.PI * 2) * (isMagic ? 10 : 7);
  const zoom = 1.04 + Math.sin(t * Math.PI * 2) * 0.045;
  const tilt = Math.sin(t * Math.PI * 2) * (isMagic ? 0.015 : 0.008);

  ctx.save();
  ctx.translate(w / 2 + orbitX, h / 2 + orbitY);
  ctx.rotate(tilt);
  ctx.scale(zoom, zoom);
  ctx.filter = filterCss;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.filter = 'none';
  ctx.restore();

  const glow = ctx.createRadialGradient(
    w * (0.5 + Math.sin(t * Math.PI * 2) * 0.2),
    h * 0.45,
    10,
    w * 0.5,
    h * 0.5,
    w * 0.7,
  );
  glow.addColorStop(0, `rgba(${colors.primary.r}, ${colors.primary.g}, ${colors.primary.b}, 0.14)`);
  glow.addColorStop(0.55, `rgba(${colors.accent.r}, ${colors.accent.g}, ${colors.accent.b}, 0.06)`);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.75);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, `rgba(0, 0, 0, ${colors.vignette})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}
