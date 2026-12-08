/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FFF1F3',
          100: '#FFE0E5',
          200: '#FFC2CC',
          300: '#FF8C9B',
          400: '#FF5469',
          500: '#FF1E38',
          600: '#E6132D',
          700: '#B80F24',
          800: '#8C0C1C',
          900: '#5E0812',
        },
        mascot: {
          50: '#FDF2F8',
          100: '#FCE7F3',
          200: '#FBCFE8',
          300: '#F9A8D4',
          400: '#F472B6',
          500: '#EC4899',
          600: '#DB2777',
          700: '#BE185D',
          800: '#9D174D',
          900: '#831843',
        },
        ink: {
          50: '#F5F5F6',
          100: '#E4E4E7',
          200: '#C4C4CA',
          300: '#8E8E98',
          400: '#5E5E68',
          500: '#3A3A42',
          600: '#26262C',
          700: '#1A1A1F',
          800: '#141417',
          900: '#0F0F12',
          950: '#09090B',
          980: '#121216',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(244,114,182,0.25), 0 12px 40px -12px rgba(244,114,182,0.45)',
        'glow-primary': '0 0 0 1px rgba(255,30,56,0.25), 0 12px 40px -12px rgba(255,30,56,0.45)',
        lift: '0 24px 48px -20px rgba(0,0,0,0.55)',
        'card': '0 8px 32px -12px rgba(0,0,0,0.4)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'typing-dot': {
          '0%, 80%, 100%': { opacity: '0.25', transform: 'translateY(0)' },
          '40%': { opacity: '1', transform: 'translateY(-3px)' },
        },
        'mascot-float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'mascot-glow': {
          '0%, 100%': { filter: 'drop-shadow(0 0 6px rgba(244,114,182,0.6))' },
          '50%': { filter: 'drop-shadow(0 0 12px rgba(244,114,182,0.9))' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.2s ease-out both',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.22,1,0.36,1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        'typing-dot': 'typing-dot 1.2s ease-in-out infinite',
        'mascot-float': 'mascot-float 3s ease-in-out infinite',
        'mascot-glow': 'mascot-glow 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
