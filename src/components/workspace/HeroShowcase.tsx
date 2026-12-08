import { useEffect, useState } from 'react';
import { ArrowRight, Clapperboard, Flame, Sparkles, Wand2 } from 'lucide-react';
import { SHOWCASE_ITEMS } from '@/lib/presets';
import { generateSceneVideoUrl } from '@/lib/apiKeys';

interface HeroShowcaseProps {
  onTryNow: () => void;
  onSelectShowcase: (item: typeof SHOWCASE_ITEMS[number]) => void;
}

export default function HeroShowcase({ onTryNow, onSelectShowcase }: HeroShowcaseProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [sceneDemoUrl, setSceneDemoUrl] = useState<string | null>(null);
  const [glowDemoUrl, setGlowDemoUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    generateSceneVideoUrl('full moon clouds night sky')
      .then((url) => {
        if (active && url) setSceneDemoUrl(url);
      })
      .catch(() => {});

    generateSceneVideoUrl('golden neon light particles abstract')
      .then((url) => {
        if (active && url) setGlowDemoUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const triggerPreset = (index: number) => {
    const item = SHOWCASE_ITEMS.at(index) ?? SHOWCASE_ITEMS.at(0);
    if (item) {
      onSelectShowcase(item);
    } else {
      onTryNow();
    }
  };

  return (
    <div className="grid gap-3.5 md:grid-cols-3">
      <article className="flex flex-col overflow-hidden rounded-2xl border border-pink-400/25 bg-gradient-to-br from-white via-white to-pink-50/50 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative overflow-hidden bg-[#09090B]">
          {!videoFailed ? (
            <video
              src="/mascot-demo.mp4"
              poster="/image_a5ea0215.jpg"
              autoPlay
              loop
              muted
              playsInline
              onError={() => setVideoFailed(true)}
              className="block w-full object-cover"
              style={{ aspectRatio: '16 / 9' }}
            />
          ) : (
            <img
              src="/image_a5ea0215.jpg"
              alt="Faithle3D Motion Preview"
              className="block w-full object-cover"
              style={{ aspectRatio: '16 / 9' }}
            />
          )}
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-pink-500" />
            Ultra AI Demo
          </span>
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-amber-100/95 px-2 py-0.5 text-[9px] font-bold text-amber-900">
            <Flame className="h-2.5 w-2.5 text-amber-600" />
            Luma • Wan 2.5
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 py-2.5">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-pink-600">
            <Sparkles className="h-3 w-3" />
            2D Photo → 3D Motion
          </p>
          <h2 className="mt-0.5 text-[13px] font-bold leading-snug text-ink-900">
            Animate any character photo into 3D video
          </h2>
          <p className="mt-0.5 flex-1 text-[11px] leading-snug text-ink-500">
            Upload your image or prompt for studio camera orbit and smooth 3D motion.
          </p>
          <button
            type="button"
            onClick={onTryNow}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-500 active:scale-95"
          >
            Try Studio Free
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>

      <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-gradient-to-br from-white via-white to-slate-50 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#311042]" style={{ aspectRatio: '16 / 9' }}>
          {sceneDemoUrl ? (
            <video
              src={sceneDemoUrl}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setSceneDemoUrl(null)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(236,72,153,0.35),transparent_55%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/30" />
          <div className="relative flex flex-col items-center px-4 text-center text-white">
            <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-pink-200 backdrop-blur-sm">
              “Full moon moving across Arctic night sky”
            </span>
            <p className="mt-1.5 text-xs font-semibold text-white/95 drop-shadow">Text-to-Video Engine • 0.00 Cr</p>
          </div>
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 backdrop-blur-sm">
            <Clapperboard className="h-3 w-3" />
            Instant Scene
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 py-2.5">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600">
            <Clapperboard className="h-3 w-3" />
            Prompt → HD Clip
          </p>
          <h2 className="mt-0.5 text-[13px] font-bold leading-snug text-ink-900">
            Describe any scene &amp; render in seconds
          </h2>
          <p className="mt-0.5 flex-1 text-[11px] leading-snug text-ink-500">
            Type any idea in plain words and get an instant HD video clip right away.
          </p>
          <button
            type="button"
            onClick={() => triggerPreset(0)}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink-900 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-black active:scale-95"
          >
            Load Scene Prompt
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>

      <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-br from-white via-white to-amber-50/40 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#1f1209] via-[#451a03] to-[#78350f]" style={{ aspectRatio: '16 / 9' }}>
          {glowDemoUrl ? (
            <video
              src={glowDemoUrl}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setGlowDemoUrl(null)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(251,191,36,0.4),transparent_60%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/30" />
          <div className="relative flex flex-col items-center px-4 text-center text-white">
            <span className="rounded-full border border-amber-300/35 bg-black/45 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-sm">
              “AI Art + 3D Camera Orbit &amp; Glow”
            </span>
            <p className="mt-1.5 text-xs font-semibold text-amber-100 drop-shadow">Text or Photo → 60 FPS 3D Motion</p>
          </div>
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-sm">
            <Wand2 className="h-3 w-3" />
            FineTouch AI
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 py-2.5">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
            <Wand2 className="h-3 w-3" />
            AI Image + 3D Retouch
          </p>
          <h2 className="mt-0.5 text-[13px] font-bold leading-snug text-ink-900">
            Generate AI art or retouch photos in 3D
          </h2>
          <p className="mt-0.5 flex-1 text-[11px] leading-snug text-ink-500">
            Create new AI visuals from text or enhance uploaded photos with 3D orbit &amp; glow.
          </p>
          <button
            type="button"
            onClick={() => triggerPreset(1)}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-900 shadow-sm transition hover:border-pink-300 hover:bg-pink-50/40 active:scale-95"
          >
            Try FineTouch 3D
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>
    </div>
  );
}
