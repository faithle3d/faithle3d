interface LogoProps {
  className?: string;
  withWings?: boolean;
}

export default function Logo({ className = 'h-8 w-8', withWings = true }: LogoProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="mascot-sphere" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="50%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#DB2777" />
        </radialGradient>
        <radialGradient id="mascot-highlight" cx="35%" cy="25%" r="30%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wing-pink" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#FBCFE8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="wing-pink-r" x1="1" y1="0" x2="0" y2="0.5">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#FBCFE8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0.3" />
        </linearGradient>
        <filter id="mascot-glow-filter" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {withWings && (
        <>
          {/* Left wing */}
          <g filter="url(#mascot-glow-filter)">
            <path
              d="M28 30 C18 22, 8 20, 2 24 C6 26, 10 28, 14 30 C8 30, 4 32, 2 36 C8 34, 14 33, 20 34 C14 36, 10 39, 8 43 C14 39, 20 37, 26 37 Z"
              fill="url(#wing-pink)"
              opacity="0.85"
            />
          </g>
          {/* Right wing */}
          <g filter="url(#mascot-glow-filter)">
            <path
              d="M36 30 C46 22, 56 20, 62 24 C58 26, 54 28, 50 30 C56 30, 60 32, 62 36 C56 34, 50 33, 44 34 C50 36, 54 39, 56 43 C50 39, 44 37, 38 37 Z"
              fill="url(#wing-pink-r)"
              opacity="0.85"
            />
          </g>
        </>
      )}

      {/* Sphere body */}
      <circle cx="32" cy="32" r="14" fill="url(#mascot-sphere)" />
      <circle cx="32" cy="32" r="14" fill="url(#mascot-highlight)" />

      {/* Glowing curved eyes */}
      <g filter="url(#mascot-glow-filter)">
        <path d="M26 30 C25 27, 23 27, 22 30 C23 32, 25 32, 26 30 Z" fill="#FFFFFF" />
        <path d="M42 30 C41 27, 39 27, 38 30 C39 32, 41 32, 42 30 Z" fill="#FFFFFF" />
      </g>

      {/* Subtle smile */}
      <path d="M29 36 C30 38, 34 38, 35 36" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" fill="none" />
    </svg>
  );
}
