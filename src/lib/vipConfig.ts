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
  url: `https://faithle3d.mysellauth.com/product/starter-pass-1-month`,

    features: [
      '8 Ultra AI Videos (Luma Ray2 • Wan 2.1 • Seedance)',
      'Unlimited 3D Motion & Instant Scene Renders',
      'Pro Studio Retouch & Color Grading • No Watermark',
    ],
  },
  {
    id: 'creator',
    name: 'Creator Pass',
    duration: '5 Months',
    price: 39.99,
    compareAt: 69.99,
    badge: 'Most Popular',
url: `https://faithle3d.mysellauth.com/product/creator-pass-5-months`,

    features: [
      '30 Ultra AI Videos (Real AI Image & Text-to-Video)',
      '35+ Pro Viral 3D Motion Presets + Studio Retouch',
      'Priority Queue & 4K Export • No Watermark',
    ],
  },
  {
    id: 'ultimate',
    name: 'Unlimited Pack',
    duration: '1 Year',
    price: 99.99,
    compareAt: 149.99,
    badge: 'Best Value',
url: `https://faithle3d.mysellauth.com/product/unlimited-pack-1-year`,

    features: [
      '250 Ultra AI Videos + Full VIP Studio Access',
      'All Future 3D & AI Video Models Unlocked',
      'Priority 4K Rendering + Full Commercial Rights',
    ],
  },
];
