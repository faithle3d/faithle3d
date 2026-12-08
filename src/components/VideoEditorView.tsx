import { Sparkles } from 'lucide-react';
import LuckyWheel from '@/components/workspace/LuckyWheel';

export function VideoEditorView() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8">
      <div className="rounded-3xl border border-pink-100 bg-white p-8 text-center shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-[11px] font-black uppercase text-[#FF1E38]">
          <Sparkles className="h-3.5 w-3.5" /> Daily Lucky Wheel
        </span>
        <h1 className="mt-3 text-2xl font-black text-ink-900">Spin for Free Studio Credits</h1>
        <p className="mt-1 text-sm text-ink-500">
          Come back every day for a free spin and use your credits in the AI Video Studio.
        </p>
        <div className="mt-6 flex justify-center">
          <LuckyWheel size={360} showDetails={true} />
        </div>
      </div>
    </div>
  );
}
