import React from 'react';
import { Compass } from 'lucide-react';

export default function InsideNavLogo({ size = 24, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg bg-[#147D55] text-white p-1.5 shadow-xs ${className}`}
      style={{ width: size + 12, height: size + 12 }}
    >
      <Compass size={size} strokeWidth={2.2} />
    </span>
  );
}
