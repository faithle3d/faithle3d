import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { canSpinDailyWheel, claimDailyWheelReward } from '@/lib/freeRenders';

export interface WheelSegment {
  label: string;
  wheelText: string;
  value: number;
  jackpot?: boolean;
  fill: string;
  textColor: string;
}

export const WHEEL_SEGMENTS: WheelSegment[] = [
  { label: 'ULTIMATE FAITHLE', wheelText: 'ULTIMATE ★', value: 0, jackpot: true, fill: '#F59E0B', textColor: '#111827' },
  { label: '+0.05 Cr', wheelText: '+0.05 Cr', value: 0.05, fill: '#FF1E38', textColor: '#FFFFFF' },
  { label: '+0.10 Cr', wheelText: '+0.10 Cr', value: 0.1, fill: '#18181B', textColor: '#FFFFFF' },
  { label: '+0.25 Cr', wheelText: '+0.25 Cr', value: 0.25, fill: '#E11D48', textColor: '#FFFFFF' },
  { label: '+0.50 Cr', wheelText: '+0.50 Cr', value: 0.5, fill: '#111827', textColor: '#FDE68A' },
  { label: '+0.15 Cr', wheelText: '+0.15 Cr', value: 0.15, fill: '#FF1E38', textColor: '#FFFFFF' },
  { label: '+0.05 Cr', wheelText: '+0.05 Cr', value: 0.05, fill: '#27272A', textColor: '#F9A8D4' },
];

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 0 0 ${e.x} ${e.y} Z`;
}

export default function LuckyWheel({ size = 290 }: { size?: number; showDetails?: boolean }) {
  const wheelSize = Math.min(Math.max(size, 260), 300);
  const [canSpin, setCanSpin] = useState(() => canSpinDailyWheel());
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<number | null>(null);

  const count = WHEEL_SEGMENTS.length;
  const seg = 360 / count;

  const handleSpin = () => {
    if (!canSpin || spinning) return;
    setSpinning(true);
    setPrize(null);
    const winIndex = 1 + Math.floor(Math.random() * (count - 1));
    const jitter = (Math.random() - 0.5) * (seg * 0.5);
    const target = (360 - (winIndex * seg + seg / 2) + jitter + 3600) % 360;
    const current = ((rotation % 360) + 360) % 360;
    setRotation(rotation + 1440 + (((target - current) % 360) + 360) % 360);

    window.setTimeout(() => {
      const won = WHEEL_SEGMENTS[winIndex];
      claimDailyWheelReward(won.value);
      setPrize(won.value);
      setCanSpin(false);
      setSpinning(false);
    }, 2600);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center" style={{ width: wheelSize + 16, height: wheelSize + 16 }}>
        <div className="absolute -top-0.5 z-20 flex flex-col items-center">
          <div className="h-3 w-3 rounded-full border-2 border-white bg-zinc-900" />
          <div className="-mt-1 h-0 w-0 border-x-[10px] border-t-[18px] border-x-transparent border-t-[#FF1E38]" />
        </div>
        <div
          style={{
            width: wheelSize,
            height: wheelSize,
            transform: `translateZ(0) rotate(${rotation}deg)`,
            transition: spinning ? 'transform 2.5s cubic-bezier(0.15, 0.85, 0.25, 1)' : 'none',
            willChange: 'transform',
          }}
          className="relative rounded-full border-4 border-amber-400 bg-zinc-900"
        >
          <svg viewBox="0 0 300 300" className="h-full w-full">
            {WHEEL_SEGMENTS.map((s, idx) => {
              const mid = idx * seg + seg / 2;
              const tp = polar(150, 150, 95, mid);
              const textAngle = mid > 180 ? mid + 90 : mid - 90;
              return (
                <g key={idx}>
                  <path d={slicePath(150, 150, 146, idx * seg, (idx + 1) * seg)} fill={s.fill} stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={tp.x}
                    y={tp.y}
                    fill={s.textColor}
                    fontSize={s.jackpot ? '11' : '13'}
                    fontWeight="900"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textAngle}, ${tp.x}, ${tp.y})`}
                  >
                    {s.wheelText}
                  </text>
                </g>
              );
            })}
          </svg>
          <button
            type="button"
            onClick={handleSpin}
            disabled={!canSpin || spinning}
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-amber-400 bg-zinc-900 text-xs font-black text-white"
          >
            SPIN
          </button>
        </div>
      </div>

      {prize !== null && (
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          You won +{prize.toFixed(2)} Credits!
        </div>
      )}

      {canSpin ? (
        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF1E38] px-7 py-3 text-sm font-black uppercase tracking-wide text-white hover:bg-rose-600 disabled:opacity-75"
        >
          <Sparkles className="h-4 w-4 text-amber-200" />
          {spinning ? 'Spinning...' : 'Spin Free Wheel'}
        </button>
      ) : (
        <div className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-zinc-200">
          <CheckCircle2 className="h-4 w-4 text-amber-400" />
          Spun Today • Come Back Tomorrow
        </div>
      )}
    </div>
  );
}
