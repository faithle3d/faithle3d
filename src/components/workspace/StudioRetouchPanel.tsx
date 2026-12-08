import { useState } from 'react';
import { RotateCcw, SlidersHorizontal, Wand2 } from 'lucide-react';

export interface RetouchSettings {
  preset: 'original' | 'cinema' | 'vivid' | 'warm' | 'mono';
  brightness: number;
  contrast: number;
  saturate: number;
  speed: number;
}

export const DEFAULT_RETOUCH: RetouchSettings = {
  preset: 'original',
  brightness: 100,
  contrast: 100,
  saturate: 100,
  speed: 1,
};

interface StudioRetouchPanelProps {
  value: RetouchSettings;
  onChange: (next: RetouchSettings) => void;
  onRemix?: (instruction: string) => void;
}

const LOOKS: { id: RetouchSettings['preset']; label: string; values: Partial<RetouchSettings> }[] = [
  { id: 'original', label: 'Original', values: { brightness: 100, contrast: 100, saturate: 100 } },
  { id: 'cinema', label: 'Cinema', values: { brightness: 94, contrast: 126, saturate: 112 } },
  { id: 'vivid', label: 'Vivid', values: { brightness: 105, contrast: 118, saturate: 145 } },
  { id: 'warm', label: 'Warm', values: { brightness: 106, contrast: 112, saturate: 128 } },
  { id: 'mono', label: 'B&W', values: { brightness: 95, contrast: 135, saturate: 0 } },
];

export function buildCssFilter(s: RetouchSettings): string {
  return `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturate}%)`;
}

export default function StudioRetouchPanel({ value, onChange, onRemix }: StudioRetouchPanelProps) {
  const [open, setOpen] = useState(false);
  const [remixText, setRemixText] = useState('');

  const applyLook = (l: typeof LOOKS[number]) => {
    onChange({ ...value, preset: l.id, ...l.values });
  };

  return (
    <div className="mt-2 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink-800 shadow-2xs transition-colors hover:border-neutral-300 hover:bg-neutral-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff1e56]" />
            <span>{open ? 'Hide Retouch' : 'Retouch & Color'}</span>
          </button>

          {open && LOOKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => applyLook(l)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-all ${
                value.preset === l.id
                  ? 'bg-ink-900 text-white'
                  : 'bg-neutral-100 text-ink-700 hover:bg-neutral-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {open && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_RETOUCH)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-ink-500 hover:bg-neutral-100 hover:text-ink-800"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {open && (
        <div className="mt-2 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/90 p-2.5">
          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-ink-600">
                <span>Exposure</span>
                <span className="tabular-nums font-semibold text-ink-900">{value.brightness}%</span>
              </div>
              <input
                type="range"
                min={55}
                max={150}
                value={value.brightness}
                onChange={(e) => onChange({ ...value, preset: 'original', brightness: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-[#ff1e56]"
              />
            </label>

            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-ink-600">
                <span>Contrast</span>
                <span className="tabular-nums font-semibold text-ink-900">{value.contrast}%</span>
              </div>
              <input
                type="range"
                min={65}
                max={165}
                value={value.contrast}
                onChange={(e) => onChange({ ...value, preset: 'original', contrast: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-[#ff1e56]"
              />
            </label>

            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-ink-600">
                <span>Saturation</span>
                <span className="tabular-nums font-semibold text-ink-900">{value.saturate}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={185}
                value={value.saturate}
                onChange={(e) => onChange({ ...value, preset: 'original', saturate: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer accent-[#ff1e56]"
              />
            </label>
          </div>

          {onRemix && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!remixText.trim()) return;
                onRemix(remixText.trim());
                setRemixText('');
              }}
              className="flex gap-1.5 border-t border-neutral-200/80 pt-2"
            >
              <input
                type="text"
                value={remixText}
                onChange={(e) => setRemixText(e.target.value)}
                placeholder="Edit prompt (e.g. sunset, night rain)..."
                className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs text-ink-900 placeholder:text-ink-400 focus:border-[#ff1e56] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#ff1e56] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#e0184b]"
              >
                <Wand2 className="h-3 w-3" />
                Remix
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
