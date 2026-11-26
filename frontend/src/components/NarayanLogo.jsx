import React from 'react';

export default function NarayanLogo({ size = 'md', showText = true, showTagline = true, className = '' }) {
  const sizeMap = {
    sm: { icon: 26, text: 'text-sm', tag: 'text-[9px]' },
    md: { icon: 36, text: 'text-base', tag: 'text-[10px]' },
    lg: { icon: 48, text: 'text-xl', tag: 'text-xs' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Abstract Geometric N Symbol */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          width={currentSize.icon}
          height={currentSize.icon}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="filter drop-shadow-[0_0_12px_rgba(100,124,255,0.45)]"
        >
          <defs>
            <linearGradient id="narayanGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#647CFF" />
              <stop offset="50%" stopColor="#16C9E8" />
              <stop offset="100%" stopColor="#9B72FF" />
            </linearGradient>
            <linearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#16C9E8" />
              <stop offset="100%" stopColor="#647CFF" />
            </linearGradient>
          </defs>

          {/* Outer Chamfered Container */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="10"
            fill="#0D1220"
            stroke="#263149"
            strokeWidth="1.5"
          />

          {/* Connected Inventory Flux Data Path (N) */}
          <path
            d="M11 29V11L29 29V11"
            stroke="url(#narayanGradient)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Origin Store Node (Top Left) */}
          <circle cx="11" cy="11" r="3" fill="#16C9E8" />
          <circle cx="11" cy="11" r="5" stroke="#16C9E8" strokeWidth="1" strokeOpacity="0.4" />

          {/* Center Intersection Pulse */}
          <circle cx="20" cy="20" r="2" fill="#647CFF" />

          {/* Destination Store Node (Bottom Right) */}
          <circle cx="29" cy="29" r="3" fill="#9B72FF" />
          <circle cx="29" cy="29" r="5" stroke="#9B72FF" strokeWidth="1" strokeOpacity="0.4" />
        </svg>
      </div>

      {/* Brand Wordmark & Tagline */}
      {showText && (
        <div className="leading-tight">
          <div className={`font-display font-bold tracking-tight text-white flex items-center gap-1.5 ${currentSize.text}`}>
            NARAYAN <span className="text-narayan-accent font-medium">INVENTORY</span>
          </div>
          {showTagline && (
            <div className={`font-mono text-narayan-textMuted tracking-wider uppercase font-medium ${currentSize.tag}`}>
              See Demand Before It Happens
            </div>
          )}
        </div>
      )}
    </div>
  );
}
