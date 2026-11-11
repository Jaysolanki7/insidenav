import React from 'react';

/**
 * InsideNav Minimal Brand Logo
 * Geometric design combining:
 * 1. Building structure (subtle isometric / grid frame)
 * 2. Location pin with anchor dot
 * 3. Directional navigation arrow / corridor line
 */
export default function InsideNavLogo({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Building outline: modern clean geometric structure */}
      <rect
        x="4"
        y="7"
        width="24"
        height="20"
        rx="3"
        fill="#0F172A"
        fillOpacity="0.04"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      {/* Subtle floor division lines representing multi-level structure */}
      <line x1="4" y1="14" x2="28" y2="14" stroke="#0F172A" strokeWidth="1" strokeOpacity="0.15" />
      <line x1="4" y1="20" x2="28" y2="20" stroke="#0F172A" strokeWidth="1" strokeOpacity="0.15" />
      {/* Central corridor / vertical axis */}
      <line x1="16" y1="7" x2="16" y2="27" stroke="#0F172A" strokeWidth="1" strokeOpacity="0.15" />

      {/* Modern location pin with teal/emerald gradient look */}
      <path
        d="M16 3C13.24 3 11 5.24 11 8C11 11.5 16 16 16 16C16 16 21 11.5 21 8C21 5.24 18.76 3 16 3Z"
        fill="#0D9488"
      />
      {/* Pin center core */}
      <circle cx="16" cy="8" r="2.2" fill="#FFFFFF" />

      {/* Navigation direction indicator: a clean arrow accent */}
      <path
        d="M20 22L24 24.5L20 27"
        stroke="#0D9488"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="12" y1="24.5" x2="23" y2="24.5" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

