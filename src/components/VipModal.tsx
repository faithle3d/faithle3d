import { useEffect, useState } from 'react';
import { Bitcoin, Check, Crown, ExternalLink, Film, KeyRound, ShieldCheck, Sparkles, Tag, X } from 'lucide-react';
import { SELLAUTH_PLANS } from '@/lib/vipConfig';
import { formatVipExpiry, redeemCode, readEntitlements, type Entitlements, type RedeemResult } from '@/lib/freeRenders';

const DISCORD_CLIPPER_CLAN_URL = 'https://discord.gg';

interface VipModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason: 'limit' | 'upgrade';
  freeRendersLeft: number;
  totalFreeLimit: number;
  isVip: boolean;
  onEntitlementsChanged: (entitlements: Entitlements) => void;
}

export default function VipModal({
  isOpen,
  onClose,
  reason,
  freeRendersLeft,
  totalFreeLimit,
  isVip,
  onEntitlementsChanged,
}: VipModalProps) {
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState<{ tone: 'success' | 'info' | 'error'; text: string } | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const currentEntitlements = readEntitlements();

  useEffect(() => {
    if (!isOpen) {
      setNotice(null);
      setCode('');
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRedeem = async () => {
    setIsRedeeming(true);
    const res: RedeemResult = await redeemCode(code);
    setNotice({ tone: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) {
      setCode('');
      onEntitlementsChanged(readEntitlements());
    }
    setIsRedeeming(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div className="fixed inset-0 bg-ink-900/55 backdrop-blur-xs" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[94dvh] w-[calc(100vw-1.25rem)] max-w-6xl flex-col overflow-hidden rounded-2xl border border-rose-200/80 bg-white shadow-xl"
      >
        {/* Kiinteä yläpalkki */}
        <div className="shrink-0 border-b border-rose-100 bg-gradient-to-r from-rose-50 via-pink-50/80 to-amber-50/40 px-4 py-3.5 sm:px-8 sm:py-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-xs sm:h-11 sm:w-11">
                <Crown className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-rose-600 sm:text-[11px]">
                  {reason === 'limit' ? 'Unlock Unlimited Studio' : 'Faithle3D Store & VIP'}
                </span>
                <h2 className="text-base font-bold text-ink-900 sm:text-xl">Choose Your Studio Plan</h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full bg-white/80 p-1.5 text-ink-600 shadow-2xs transition hover:bg-rose-100 hover:text-ink-900 sm:p-2"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold sm:text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-amber-800">
              <Bitcoin className="h-3 w-3 text-amber-500" /> Bitcoin &amp; Crypto
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-sky-800">
              PayPal F&amp;F Instant
            </span>
            <span
              className={`ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                isVip ? 'bg-emerald-100 text-emerald-800' : 'border border-rose-100 bg-white text-ink-700'
              }`}
            >
              <ShieldCheck className="h-3 w-3 text-rose-500" />
              {isVip
                ? `VIP Active · Expires: ${formatVipExpiry(currentEntitlements.expiresAt)}`
                : `${freeRendersLeft}/${totalFreeLimit} free left`}
            </span>
          </div>
        </div>

        {/* Rullattava sisältöosa */}
        <div className="overflow-y-auto p-3.5 sm:px-8 sm:py-8">
          {/* Clipper Clan -banneri */}
          <div className="mb-5 flex flex-col justify-between gap-2.5 rounded-xl border border-rose-100 bg-rose-50/50 p-3 sm:flex-row sm:items-center sm:p-4">
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <Film className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                    <Sparkles className="h-2.5 w-2.5" /> Clipper Clan
                  </span>
                  <span className="text-[11px] font-semibold text-rose-600">Free Lifetime VIP</span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-ink-800">
                  Post TikTok / Shorts clips of Faithle3D → Get Free Lifetime VIP
                </p>
              </div>
            </div>
            <a
              href={DISCORD_CLIPPER_CLAN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
            >
              Join Discord <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* 3 pakettia */}
          <div className="grid gap-3 md:grid-cols-3 md:gap-5">
            {SELLAUTH_PLANS.map((plan) => {
              const discount = Math.round((1 - plan.price / plan.compareAt) * 100);
              const isPopular = plan.badge === 'Most Popular';
              const isUltimate = plan.id === 'ultimate';
              return (
                <article
                  key={plan.id}
                  className={`relative flex flex-col rounded-xl border p-3.5 sm:p-7 ${
                    isPopular
                      ? 'border-rose-300 bg-rose-50/25 shadow-xs'
                      : isUltimate
                        ? 'border-amber-200 bg-amber-50/20'
                        : 'border-neutral-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-ink-900 sm:text-base">{plan.name}</h3>
                      {plan.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                            isUltimate ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-medium uppercase text-ink-400">{plan.duration}</span>
                  </div>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-ink-900 sm:text-3xl">${plan.price.toFixed(2)}</span>
                    <span className="text-xs text-ink-400 line-through">${plan.compareAt.toFixed(2)}</span>
                    <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                      <Tag className="h-2.5 w-2.5" />-{discount}%
                    </span>
                  </div>

                  <ul className="mt-3 flex-1 space-y-2 sm:mt-4 sm:space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[11px] leading-snug text-ink-600 sm:text-xs">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={plan.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition sm:mt-6 sm:py-2.5 sm:text-sm ${
                      isPopular || isUltimate
                        ? 'bg-rose-500 text-white hover:bg-rose-600'
                        : 'border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    Get {plan.name} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </article>
              );
            })}
          </div>

          {/* VIP-avaimen syöttö */}
          <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 sm:p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-800 sm:text-sm">
                <KeyRound className="h-4 w-4 text-rose-500" /> Have a VIP Key?
              </div>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="FAITHLE-XXXX-XXXX"
                className="w-full flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-ink-900 outline-none focus:border-rose-400 sm:py-2 sm:text-sm"
              />
              <button
                type="button"
                disabled={isRedeeming || !code.trim()}
                onClick={() => void handleRedeem()}
                className="w-full rounded-lg bg-ink-900 px-5 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-800 disabled:opacity-40 sm:w-auto sm:py-2 sm:text-sm"
              >
                {isRedeeming ? 'Activating...' : 'Activate Key'}
              </button>
            </div>
            {notice && (
              <p
                className={`mt-2 text-xs font-medium ${
                  notice.tone === 'success' ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                {notice.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
