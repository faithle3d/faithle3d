import { Film, Wand2, Gift, Sparkles, Crown, Heart, ShieldCheck } from 'lucide-react';

const INFO_ITEMS = [
  {
    icon: Film,
    title: 'Instant Scene HD',
    body: 'Describe any vibe — neon Tokyo streets, glowing 3D characters, or aesthetic loops — and get a matching HD video clip in seconds.',
    accent: 'text-[#FF1E38] bg-pink-50 border-pink-200',
  },
  {
    icon: Wand2,
    title: 'FineTouch 3D Motion',
    body: 'Upload your own character or photo and add smooth 3D camera movement, glow effects, and custom color grading.',
    accent: 'text-pink-600 bg-rose-50 border-rose-200',
  },
  {
    icon: Gift,
    title: '2 Free Renders + Daily Wheel',
    body: 'Start right away with 2 free studio renders. Spin the Daily Lucky Wheel every 24 hours for extra free credits (+0.05 to +0.50 Cr).',
    accent: 'text-[#FF1E38] bg-pink-50 border-pink-200',
  },
  {
    icon: Crown,
    title: 'Ultra AI & VIP Access',
    body: 'Unlock Luma Ray2, Wan 2.1, and 4K no-watermark exports. Instant VIP Key delivery via PayPal F&F or Crypto.',
    accent: 'text-pink-600 bg-rose-50 border-rose-200',
  },
  {
    icon: ShieldCheck,
    title: 'Fast & Private Studio',
    body: 'No complicated setup or waiting lists. Your renders, credits, and VIP status stay saved directly in your studio.',
    accent: 'text-[#FF1E38] bg-pink-50 border-pink-200',
  },
];

export default function InfoSection({ onOpenVip }: { onOpenVip?: () => void }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-pink-100 bg-gradient-to-b from-white to-pink-50/40 p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF1E38] to-pink-500 text-white shadow-sm">
            <Heart className="h-4 w-4 fill-current" />
          </div>
          <div>
            <h2 className="text-sm font-black text-ink-900">Faithle3D Studio Guide</h2>
            <p className="text-xs text-ink-500">Create 3D motion videos, spin for free credits, and unlock VIP perks.</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-pink-200 bg-white px-3 py-1 text-[11px] font-extrabold text-[#FF1E38]">
          <Sparkles className="h-3 w-3" /> v2.0 Live Studio
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {INFO_ITEMS.map(({ icon: Icon, title, body, accent }) => (
          <article
            key={title}
            className="rounded-2xl border border-pink-100 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-300 hover:shadow-md"
          >
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${accent}`}>
              <Icon className="h-4 w-4" />
            </div>
            <h3 className="mt-2.5 text-xs font-black text-ink-900">{title}</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-600">{body}</p>
          </article>
        ))}

        <article className="flex flex-col justify-between rounded-2xl border-2 border-pink-200 bg-gradient-to-br from-[#FF1E38] to-pink-500 p-4 text-white shadow-sm">
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white">
              <Crown className="h-4 w-4" />
            </div>
            <h3 className="mt-2.5 text-xs font-black">Go Unlimited with VIP</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-pink-50">
              Unlock all Ultra AI video models, zero watermarks, and unlimited renders in seconds.
            </p>
          </div>
          {onOpenVip && (
            <button
              type="button"
              onClick={onOpenVip}
              className="mt-3 w-full rounded-xl bg-white py-2 text-xs font-black text-[#FF1E38] shadow-sm transition hover:bg-pink-50"
            >
              Get VIP Pass →
            </button>
          )}
        </article>
      </div>
    </section>
  );
}
