import React, { useId } from 'react';

export default function BrandLogo({ size = 36, showWordmark = true }) {
  const uid = useId().replace(/:/g, '');

  return (
    <span
      className="brand-logo-lockup"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.6rem',
        userSelect: 'none'
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{
          flexShrink: 0,
          borderRadius: '10px',
          boxShadow: '0 4px 12px rgba(47, 58, 51, 0.22)',
          transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38463D" />
            <stop offset="100%" stopColor="#222B25" />
          </linearGradient>
          <linearGradient id={`cream-${uid}`} x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF9DF" />
            <stop offset="100%" stopColor="#F2E2A8" />
          </linearGradient>
          <linearGradient id={`sage-${uid}`} x1="28" y1="22" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A3C4A0" />
            <stop offset="100%" stopColor="#6F8F6C" />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="38" y1="14" x2="50" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F6DC88" />
            <stop offset="100%" stopColor="#D4AF4A" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="62" height="62" rx="16" fill={`url(#bg-${uid})`} stroke="#8BA888" strokeOpacity="0.4" strokeWidth="1.5" />
        <rect x="15" y="14" width="9.5" height="36" rx="4.75" fill={`url(#cream-${uid})`} />
        <rect x="27.5" y="33" width="9.5" height="17" rx="4.75" fill={`url(#sage-${uid})`} />
        <rect x="40" y="39" width="9.5" height="11" rx="4.75" fill={`url(#cream-${uid})`} />
        <path d="M44.5 15L46.1 19.4L50.5 21L46.1 22.6L44.5 27L42.9 22.6L38.5 21L42.9 19.4L44.5 15Z" fill={`url(#gold-${uid})`} />
      </svg>

      {showWordmark && (
        <span
          style={{
            fontWeight: 800,
            fontSize: '1.35rem',
            letterSpacing: '-0.02em',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'baseline'
          }}
        >
          <span>L</span>
          <span style={{ color: '#8BA888' }}>.</span>
          <span>e</span>
          <span style={{ color: '#8BA888' }}>.</span>
          <span>v</span>
          <span style={{ color: '#8BA888' }}>.</span>
          <span>e</span>
          <span style={{ color: '#D4AF4A' }}>.</span>
          <span>l</span>
        </span>
      )}
    </span>
  );
}