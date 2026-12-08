import { Radio, ArrowUpRight } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '@/lib/presets';

interface LiveSidebarProps {
  onSelectExample: (item: ShowcaseItem) => void;
}

const LIVE_FEED: Array<ShowcaseItem & { user: string; timeAgo: string }> = [
  { ...SHOWCASE_ITEMS[0], user: '@lukas_3d', timeAgo: '2m ago' },
  { ...SHOWCASE_ITEMS[1], user: '@emma.vfx', timeAgo: '5m ago' },
  { ...SHOWCASE_ITEMS[2], user: '@kaito_ai', timeAgo: '11m ago' },
];

export function LiveSidebar({ onSelectExample }: LiveSidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-l border-ink-100 bg-white/80 p-4 xl:block">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-500">
          <Radio className="h-3.5 w-3.5 animate-pulse text-[#FF1E38]" />
          <span>Live Renders</span>
        </div>
        <span className="text-[10px] font-semibold text-ink-400">Studio Feed</span>
      </div>

      <div className="space-y-2.5">
        {LIVE_FEED.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            type="button"
            onClick={() => onSelectExample(item)}
            className="group flex w-full items-center gap-2.5 rounded-xl border border-ink-100 bg-white p-2 text-left transition-all hover:border-pink-300 hover:shadow-sm"
          >
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#09090B]">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[11px] font-bold text-ink-900">{item.title}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0 text-ink-300 group-hover:text-[#FF1E38]" />
              </div>
              <p className="truncate text-[10px] text-ink-400">
                {item.user} · {item.timeAgo}
              </p>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
