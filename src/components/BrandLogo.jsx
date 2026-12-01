import React from 'react';

export default function BrandLogo({ size = 46, showText = true }) {
  const handleHomeClick = (e) => {
    if (window.location.hash || window.location.pathname !== '/') {
      e.preventDefault();
      window.history.replaceState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <a
      href="/"
      onClick={handleHomeClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="16"
          fill="#2F3A33"
          stroke="#8BA888"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <rect x="15" y="14" width="9.5" height="36" rx="4.75" fill="#FFF5CF" />
        <rect x="27.5" y="33" width="9.5" height="17" rx="4.75" fill="#8BA888" />
        <rect x="40" y="39" width="9.5" height="11" rx="4.75" fill="#FFF5CF" />
        <path
          d="M44.5 15L46.1 19.4L50.5 21L46.1 22.6L44.5 27L42.9 22.6L38.5 21L42.9 19.4L44.5 15Z"
          fill="#D4AF4A"
        />
      </svg>
      {showText && (
        <span style={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1 }}>
          L.e.v.e.l
        </span>
      )}
    </a>
  );
}