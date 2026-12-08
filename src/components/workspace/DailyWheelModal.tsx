import { useEffect, useState } from 'react';
import { Gift, X } from 'lucide-react';
import LuckyWheel from '@/components/workspace/LuckyWheel';
import { canSpinDailyWheel } from '@/lib/freeRenders';

const DISMISSED_KEY = 'faithle3d.dailyWheelDismissed';

export default function DailyWheelModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let dismissedToday = false;
    try {
      const today = new Date().toISOString().slice(0, 10);
      dismissedToday = window.localStorage.getItem(DISMISSED_KEY) === today;
    } catch {
      dismissedToday = false;
    }
    if (dismissedToday || !canSpinDailyWheel()) return;

    const timer = window.setTimeout(() => setOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(DISMISSED_KEY, new Date().toISOString().slice(0, 10));
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/75" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Daily Lucky Wheel"
        className="relative w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-xl"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FF1E38]">
          <Gift className="h-3.5 w-3.5" />
          Daily Free Spin
        </span>

        <h2 className="mt-2.5 text-2xl font-black tracking-tight text-zinc-900">
          Spin for Free Credits
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          1 free spin every 24 hours — win credits or <strong>ULTIMATE ★</strong> VIP.
        </p>

        <div className="mt-4 flex justify-center">
          <LuckyWheel size={290} />
        </div>

        <button
          type="button"
          onClick={close}
          className="mt-4 text-xs font-bold text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline"
        >
          Continue to Studio
        </button>
      </div>
    </div>
  );
}
