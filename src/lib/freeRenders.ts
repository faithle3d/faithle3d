export interface Entitlements {
  isVip: boolean;
  totalFreeLimit: number;
  vipCode?: string;
  planLabel?: string;
  expiresAt?: string | null;
}

export interface RedeemResult {
  ok: boolean;
  message: string;
  entitlements?: Entitlements;
}

const CREDITS_STORAGE_KEY = 'faithle3d.creditsBalance';
const FREE_SCENES_KEY = 'faithle_free_scenes';
const PROMO_CLAIMED_KEY = 'faithle3d.claimedPromos';

export const FREE_SCENES_LIMIT = 3;

export function readFreeScenesUsed(): number {
  try {
    const raw = Number(window.localStorage.getItem(FREE_SCENES_KEY) || '0');
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function incrementFreeScenesUsed(): number {
  const next = readFreeScenesUsed() + 1;
  try {
    window.localStorage.setItem(FREE_SCENES_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}
const GAME_EARNED_TODAY_KEY = 'faithle3d.gameEarnedToday';
const GAME_EARNED_DATE_KEY = 'faithle3d.gameEarnedDate';
const WHEEL_SPIN_DATE_KEY = 'faithle3d.wheelSpinDate';
const VIP_STORAGE_KEY = 'faithle3d.entitlements';

const INITIAL_CREDITS = 3.0;
const MAX_DAILY_GAME_CREDITS = 0.5;

export function getCreditsBalance(): number {
  try {
    const raw = window.localStorage.getItem(CREDITS_STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(CREDITS_STORAGE_KEY, INITIAL_CREDITS.toFixed(2));
      return INITIAL_CREDITS;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Number(parsed.toFixed(2)) : INITIAL_CREDITS;
  } catch {
    return INITIAL_CREDITS;
  }
}

export function setCreditsBalance(amount: number): number {
  const safe = Math.max(0, Number(amount.toFixed(2)));
  try {
    window.localStorage.setItem(CREDITS_STORAGE_KEY, safe.toFixed(2));
    window.dispatchEvent(new Event('faithle3d-credits-updated'));
  } catch {
    // ignore
  }
  return safe;
}

export function spendCredits(cost = 1.0): boolean {
  const current = getCreditsBalance();
  if (current < cost) return false;
  setCreditsBalance(current - cost);
  return true;
}

export function addCredits(amount: number): number {
  const current = getCreditsBalance();
  return setCreditsBalance(current + amount);
}

export function awardMiniGameCredits(rawReward: number): { awarded: number; dailyRemaining: number } {
  const today = new Date().toISOString().slice(0, 10);
  let earnedToday = 0;
  try {
    const savedDate = window.localStorage.getItem(GAME_EARNED_DATE_KEY);
    if (savedDate === today) {
      earnedToday = Number(window.localStorage.getItem(GAME_EARNED_TODAY_KEY) || '0') || 0;
    } else {
      window.localStorage.setItem(GAME_EARNED_DATE_KEY, today);
      window.localStorage.setItem(GAME_EARNED_TODAY_KEY, '0');
    }
  } catch {
    // ignore
  }

  const remainingCap = Math.max(0, Number((MAX_DAILY_GAME_CREDITS - earnedToday).toFixed(2)));
  const awarded = Math.min(remainingCap, Number(rawReward.toFixed(2)));

  if (awarded > 0) {
    addCredits(awarded);
    try {
      window.localStorage.setItem(GAME_EARNED_TODAY_KEY, (earnedToday + awarded).toFixed(2));
    } catch {
      // ignore
    }
  }

  return {
    awarded,
    dailyRemaining: Math.max(0, Number((remainingCap - awarded).toFixed(2))),
  };
}

export function canSpinDailyWheel(): boolean {
  try {
    const today = new Date().toISOString().slice(0, 10);
    return window.localStorage.getItem(WHEEL_SPIN_DATE_KEY) !== today;
  } catch {
    return true;
  }
}

export function claimDailyWheelReward(amount: number): boolean {
  if (!canSpinDailyWheel()) return false;
  try {
    const today = new Date().toISOString().slice(0, 10);
    window.localStorage.setItem(WHEEL_SPIN_DATE_KEY, today);
  } catch {
    // ignore
  }
  if (amount > 0) {
    addCredits(amount);
  }
  return true;
}

export function readFreeRendersUsed(): number {
  return Math.max(0, Math.round(INITIAL_CREDITS - getCreditsBalance()));
}

export function writeFreeRendersUsed(used: number): void {
  setCreditsBalance(Math.max(0, INITIAL_CREDITS - used));
}

export function formatVipExpiry(expiresAt?: string | null): string {
  if (!expiresAt) return 'Lifetime (Never expires)';
  const d = new Date(expiresAt);
  if (Number.isNaN(d.getTime())) return 'Lifetime (Never expires)';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function readEntitlements(): Entitlements {
  try {
    const raw = window.localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return { isVip: false, totalFreeLimit: 3 };
    const parsed = JSON.parse(raw) as Partial<Entitlements>;

    if (parsed.isVip && parsed.expiresAt) {
      const expTime = new Date(parsed.expiresAt).getTime();
      if (!Number.isNaN(expTime) && Date.now() > expTime) {
        const expiredState: Entitlements = { isVip: false, totalFreeLimit: 3 };
        window.localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(expiredState));
        return expiredState;
      }
    }

    return {
      isVip: Boolean(parsed.isVip),
      totalFreeLimit: typeof parsed.totalFreeLimit === 'number' ? parsed.totalFreeLimit : 3,
      vipCode: parsed.vipCode,
      planLabel: parsed.planLabel,
      expiresAt: parsed.expiresAt ?? null,
    };
  } catch {
    return { isVip: false, totalFreeLimit: 3 };
  }
}

function hasClaimedPromo(promoCode: string): boolean {
  try {
    const raw = window.localStorage.getItem(PROMO_CLAIMED_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(list) && list.includes(promoCode);
  } catch {
    return false;
  }
}

function markPromoClaimed(promoCode: string): void {
  try {
    const raw = window.localStorage.getItem(PROMO_CLAIMED_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    const next = Array.isArray(list) ? Array.from(new Set([...list, promoCode])) : [promoCode];
    window.localStorage.setItem(PROMO_CLAIMED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function redeemCode(rawCode: string): RedeemResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: 'Please enter a valid VIP or promo key.' };
  }

  // TikTok promo code: +3 bonus free renders (one-time per device)
  if (code === 'TIKTOK3') {
    if (hasClaimedPromo('TIKTOK3')) {
      return { ok: false, message: 'Promo code TIKTOK3 has already been claimed on this device.' };
    }
    markPromoClaimed('TIKTOK3');
    addCredits(3);

    const current = readEntitlements();
    const next: Entitlements = {
      ...current,
      totalFreeLimit: current.totalFreeLimit + 3,
    };

    try {
      window.localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    return {
      ok: true,
      message: '+3 Free Bonus Renders added! Enjoy creating in Faithle3D.',
      entitlements: next,
    };
  }

  // Official VIP keys (must start with FAITHLE- or FAITHLEINF)
 if (code === 'FAITHLEINF' || ((code.startsWith('FAITHLE-') || code.startsWith('F3D-')) && code.length >= 9)) {

    let days: number | null = null;
    let planLabel = 'Ultimate VIP Pass';

    if (/(STARTER|1M|30D)/.test(code)) {
      days = 30;
      planLabel = 'Starter Pass (1 Month)';
    } else if (/(CREATOR|ULTRA|3M|90D)/.test(code)) {
      days = 90;
      planLabel = 'Ultra Creator Pack (3 Months)';
    }

    const expiresAt = days ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null;
    const expiryText = formatVipExpiry(expiresAt);

    const next: Entitlements = {
      isVip: true,
      totalFreeLimit: 999999,
      vipCode: code,
      planLabel,
      expiresAt,
    };

    try {
      window.localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    return {
      ok: true,
      message: `${planLabel} activated! Valid until: ${expiryText}`,
      entitlements: next,
    };
  }

  return { ok: false, message: 'Invalid VIP or promo code.' };
}

export function initIntegrityCheck(): void {}

export async function verifyIntegrity(): Promise<boolean> {
  return true;
}
