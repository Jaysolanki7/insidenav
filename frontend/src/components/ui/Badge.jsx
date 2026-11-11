import React from 'react';

const VARIANTS = {
  emerald: 'bg-[#E8F3ED] text-[#147D55] border-[#C7E3D4]',
  forest: 'bg-[#103B2E] text-white border-[#103B2E]',
  neutral: 'bg-[#F5F7F5] text-[#68766F] border-[#E4EAE5]',
  warning: 'bg-[#FFF7ED] text-[#D99A32] border-[#FED7AA]',
  info: 'bg-[#EFF6FF] text-[#2878D0] border-[#BFDBFE]',
  error: 'bg-[#FEF2F2] text-[#C94B4B] border-[#FECACA]',
  outline: 'bg-white text-[#17251F] border-[#E4EAE5]',
};

export default function Badge({
  children,
  variant = 'emerald',
  size = 'sm',
  icon: Icon,
  className = '',
  ...props
}) {
  const variantStyles = VARIANTS[variant] || VARIANTS.emerald;
  const sizeStyles =
    size === 'xs'
      ? 'px-2 py-0.5 text-[10px] gap-1 font-medium'
      : 'px-2.5 py-1 text-xs gap-1.5 font-semibold';

  return (
    <span
      className={`inline-flex items-center rounded-full border transition-colors ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
