export type LegalDocId = 'help' | 'terms' | 'privacy' | 'refund';

export interface LegalDoc {
  id: LegalDocId;
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
}

export const LEGAL_DOCS: Record<LegalDocId, LegalDoc> = {
  help: {
    id: 'help',
    title: 'Help Center',
    subtitle: 'Everything you need to create with Faithle3D',
    sections: [
      {
        heading: 'Getting Started',
        body: 'Faithle3D turns a single 2D photo into an animated 3D motion video right in your browser. Open the AI Workspace, click the image button next to the prompt bar, upload your character photo, type a motion prompt (optional), pick a style preset, and hit send. Your 3D video is generated and played directly in the chat stream. No software installation or external accounts are required.',
      },
      {
        heading: 'Free Renders',
        body: 'Every new visitor receives free trial renders automatically. A counter in the sidebar shows how many credits or free renders you have left. Once your free renders are used up, the Studio Plan modal opens automatically when you try to generate another video. You can purchase a pass, spin the Daily Lucky Wheel, or redeem a promo code for additional free renders.',
      },
      {
        heading: 'VIP & Serial Keys Delivery Time',
        body: 'After purchasing any Studio Plan or Ultimate VIP Pass, your serial key is delivered typically within a few seconds to 15 minutes (and up to 24 hours maximum depending on payment network confirmation). Enter it in the "Redeem a code or serial key" box inside the Studio Plan modal to unlock unlimited renders and zero watermarks.',
      },
      {
        heading: 'Downloading Your Video',
        body: 'When a render completes, a playable video or high-resolution image appears in the chat stream. Use the Download button under the output to save it to your device. Finished renders are also saved to the Gallery tab, where you can revisit and reuse their prompts.',
      },
      {
        heading: 'Creator Community & Clippers Clan',
        body: 'Want to earn free VIP keys or share your renders with other creators? Join our official community server at https://discord.gg and tag your TikTok or YouTube Shorts clips with #Faithle3D to qualify for monthly creator rewards.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms of Service',
    subtitle: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: 'By accessing or using Faithle3D ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service. Faithle3D is operated as a digital goods platform providing browser-based AI 3D video and image generation.',
      },
      {
        heading: '2. Digital Goods & Delivery Timeframe',
        body: 'All products sold through Faithle3D — including Starter Pass, Creator Pass, and Ultimate VIP Pack — are digital goods delivered electronically. Upon payment confirmation, your serial key is typically delivered within a few seconds to 15 minutes (and in rare cases up to 24 hours depending on payment processing). No physical items are shipped.',
      },
      {
        heading: '3. License & Usage Rights',
        body: 'Free trial renders and redeemed promo codes are licensed for personal, non-commercial use only and include a Faithle3D watermark. Active VIP plans remove all watermarks and grant full commercial usage rights for your generated renders.',
      },
      {
        heading: '4. Serial Keys & Codes',
        body: 'Serial keys and promo codes are validated locally in your browser. Sharing, reselling, or distributing keys outside of authorized purchases is prohibited. Faithle3D reserves the right to revoke keys obtained through fraudulent means or chargebacks.',
      },
      {
        heading: '5. Acceptable Use',
        body: 'You agree not to upload or generate content that is illegal, infringing, harassing, or otherwise harmful. You must not attempt to tamper with, reverse engineer, or bypass the credit limit, VIP system, or code validation mechanism.',
      },
      {
        heading: '6. Disclaimers & Limitation of Liability',
        body: 'The Service is provided "as is" without warranties of any kind. Render quality may vary based on input image and browser capabilities. Maximum liability is limited to the amount paid for the purchased plan.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'Faithle3D is designed to minimize data collection. Your uploaded images are processed locally in your browser and are never stored permanently on our servers. Credit balances, VIP status, and redeemed codes are stored in your browser\'s local storage. Payments are processed securely through our payment providers — we never store your payment card or wallet credentials.',
      },
      {
        heading: '2. Gallery & Render Storage',
        body: 'Finished render thumbnails and prompts may be saved so they can be displayed in the public Gallery. This data includes the prompt text and a preview image without personal identity attached.',
      },
      {
        heading: '3. AI Generation Service',
        body: 'When you use the AI chat or image/video generation features, your text prompts are sent to third-party AI inference endpoints to generate your output. We do not sell or share your prompts with advertisers.',
      },
      {
        heading: '4. Local Storage & Security',
        body: 'We use browser local storage to remember your credits, VIP status, and sidebar preferences. Serial key validation uses cryptographic hashing so secret keys are never exposed in plain text.',
      },
      {
        heading: '5. Contact & Support',
        body: 'For privacy questions, support, or data removal requests, reach out through our official Discord server at https://discord.gg.',
      },
    ],
  },
  refund: {
    id: 'refund',
    title: 'Refund Policy',
    subtitle: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Digital Goods & Delivery Window',
        body: 'All Faithle3D plans, credit packs, and Ultimate VIP keys are digital products delivered electronically. Delivery typically takes from a few seconds up to 15 minutes after payment confirmation (and up to 24 hours maximum during peak network delays). Because access and serial keys are digital goods that cannot be returned once issued, all purchases are final and non-refundable.',
      },
      {
        heading: '2. Eligible Exceptions',
        body: 'We will gladly issue a full refund or replacement key if: (a) you were charged twice due to a technical payment error, or (b) more than 24 hours have passed since payment confirmation without key delivery and our support team is unable to resolve the issue.',
      },
      {
        heading: '3. Free Trial Before Purchase',
        body: 'Every user is provided with free credits and daily wheel spins to test Faithle3D\'s rendering speed, quality, and features before purchasing a VIP pass. Refunds are not granted for dissatisfaction with AI output styles after credits or VIP access have been used.',
      },
      {
        heading: '4. Chargebacks & Disputes',
        body: 'Filing an unauthorized chargeback or payment dispute after receiving a valid VIP key will result in immediate revocation of the key and permanent restriction from Faithle3D services. Please contact our support team first if you encounter any issue.',
      },
      {
        heading: '5. How to Request Support',
        body: 'If you experienced a billing error or have not received your key after 15 minutes (or up to 24 hours), open a support ticket in our official Discord server at https://discord.gg with your order ID and transaction email.',
      },
    ],
  },
};
