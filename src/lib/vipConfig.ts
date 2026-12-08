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

export const SELLAUTH_PLANS: SellAuthPlan[] = [
  {
    id: 'starter',
    name: 'Starter Pass',
    duration: '1 Month',
    price: 14.99,
    compareAt: 24.99,
    url: 'https://faithle3d.mysellauth.com/checkout/a87072eb3a80d-0000018063163',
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
    url: 'https://faithle3d.mysellauth.com/checkout/ef9a9069ac9c4-0000018063010',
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
    url: 'https://faithle3d.mysellauth.com/checkout/7beebce786a8d-0000018063025',
    features: [
      '250 Ultra AI Videos + Lifetime VIP Studio Access',
      'All Future 3D & AI Video Models Unlocked Forever',
      'Priority 4K Rendering + Full Commercial Rights',
    ],
  },
];
