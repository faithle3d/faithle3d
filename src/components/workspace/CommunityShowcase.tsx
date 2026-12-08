import { Sparkles, Play, ArrowUpRight } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '@/lib/presets';

interface CommunityShowcaseProps {
  onSelectExample: (item: ShowcaseItem) => void;
}

const EXAMPLE_CARDS: Array<ShowcaseItem & { author: string; modeLabel: string }> = [
  {
    ...SHOWCASE_ITEMS[0],
    author: '@faithle_studio',
    modeLabel: 'AI Motion Generator',
  },
  {
    ...SHOWCASE_ITEMS[1],
    author: '@3d_creator',
    modeLabel: 'AI Motion Generator',
  },
  {
    ...SHOWCASE_ITEMS[2],
    author: '@neon_vfx',
    modeLabel: 'Magic Shimmer & Glow',
  },
];

export function CommunityShowcase({ onSelectExample }: CommunityShowcaseProps) {
  return (
    <div className="mt-6 text-left">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">
          <Sparkles className="h-3.5 w-3.5 text-pink-500" />
          <span>Recent Creations &amp; Examples</span>
        </div>
        <span className="rounded-full bg-pink-50 px-2.5 py-0.5 text-[10px] font-bold text-pink-600">
          Live 3D Previews
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {EXAMPLE_CARDS.map((item) => (
          <div
            key={item.id}
            className="group overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-pink-300 hover:shadow-md"
          >
            <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#09090B]">
              <img
                src={item.imageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-xl"
              />
              <img
                src={item.imageUrl}
                alt={item.title}
                className="relative z-10 h-28 w-28 animate-pulse object-contain drop-shadow-[0_10px_20px_rgba(244,114,182,0.45)] transition-transform duration-700 group-hover:scale-110"
              />
              <span className="absolute left-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-semibold text-pink-300 backdrop-blur-sm">
                <Play className="h-2.5 w-2.5 fill-current" />
                {item.modeLabel}
              </span>
            </div>

            <div className="p-3">
              <div className="flex items-center justify-between gap-1">
                <p className="truncate text-xs font-extrabold text-ink-900">{item.title}</p>
                <span className="text-[10px] text-ink-400">{item.author}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-500">
                "{item.prompt}"
              </p>
              <button
                type="button"
                onClick={() => onSelectExample(item)}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-ink-900 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#FF1E38]"
              >
                <span>Try This Style</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
