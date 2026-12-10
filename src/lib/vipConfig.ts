export interface SellAuthPlan {
  id: 'starter' | 'creator' | 'ultimate';
  name: string;
  duration: string;
  price: number;
  compareAt: number;
  badge?: string;
  url: string;
  features: string[];
}

const SHOP_BASE = 'https://KIRJOITA_TÄHÄN/checkout-link?';

export const SELLAUTH_PLANS: SellAuthPlan[] = [
  {
    id: 'starter',
    name: 'Starter Pass',
    duration: '1 Month',
    price: 14.99,
    compareAt: 24.99,
    url: SHOP_BASE + 'cart[0][productId]=995905&cart[0][variantId]=2091251&cart[0][quantity]=1',
    features: [
      '8 Ultra AI Videos (Luma Ray2 • Wan 2.1 • Seedance)',
      'Unlimited 3D Motion & Instant Scene Renders',
      'Pro Studio Retouch & Color Grading • No Watermark',
    ],
  },
  {
    id: 'creator',
    name: 'Ultra Creator Pack',
    duration: '3 Months',
    price: 39.99,
    compareAt: 69.99,
    badge: 'Most Popular',
    url: SHOP_BASE + 'cart[0][productId]=995906&cart[0][variantId]=2091252&cart[0][quantity]=1',
    features: [
      '30 Ultra AI Videos (Real AI Image & Text-to-Video)',
      '35+ Pro Viral 3D Motion Presets + Studio Retouch',
      'Priority Queue & 4K Export',
    ],
  },
  {
    id: 'ultimate',
    name: 'Ultimate VIP Pass',
    duration: 'Lifetime',
    price: 99.99,
    compareAt: 167.00,
    badge: 'Ultimate',
    url: SHOP_BASE + 'cart[0][productId]=995909&cart[0][variantId]=2091257&cart[0][quantity]=1',
    features: [
      '250 Ultra AI Videos + Lifetime VIP Studio Access',
      'All Future 3D & AI Video Models Unlocked Forever',
      'Priority 4K Rendering + Full Commercial Rights',
    ],
  },
];
