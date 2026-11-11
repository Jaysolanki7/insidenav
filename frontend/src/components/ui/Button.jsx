import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#147D55] text-white hover:bg-[#106B48] active:bg-[#0E563B] shadow-sm focus-visible:ring-[#147D55]',
  forest:
    'bg-[#103B2E] text-white hover:bg-[#0B2920] active:bg-[#081F18] shadow-sm focus-visible:ring-[#103B2E]',
  secondary:
    'bg-[#E8F3ED] text-[#147D55] hover:bg-[#D7EAE0] active:bg-[#C5E1D1] border border-[#C7E3D4] focus-visible:ring-[#147D55]',
  outline:
    'bg-white text-[#17251F] hover:bg-[#F5F7F5] active:bg-[#EAEFEA] border border-[#E4EAE5] shadow-xs focus-visible:ring-[#147D55]',
  ghost:
    'bg-transparent text-[#68766F] hover:text-[#147D55] hover:bg-[#E8F3ED] active:bg-[#D7EAE0] focus-visible:ring-[#147D55]',
  info:
    'bg-[#2878D0] text-white hover:bg-[#2063AC] active:bg-[#1A508D] shadow-sm focus-visible:ring-[#2878D0]',
  danger:
    'bg-[#C94B4B] text-white hover:bg-[#B33D3D] active:bg-[#9D3232] shadow-sm focus-visible:ring-[#C94B4B]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-[10px] gap-1.5 font-medium',
  md: 'px-4 py-2.5 text-sm rounded-[12px] gap-2 font-semibold',
  lg: 'px-5 py-3 text-base rounded-[14px] gap-2.5 font-bold',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  type = 'button',
  ...props
}) {
  const variantStyles = VARIANTS[variant] || VARIANTS.primary;
  const sizeStyles = SIZES[size] || SIZES.md;
  // Primary actions get the animated gradient ring on hover/focus only.
  const gradientBorder = variant === 'primary' ? 'action-gradient' : '';

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center transition-all duration-200 select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] ${gradientBorder} ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {!isLoading && RightIcon ? (
        <RightIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
    </button>
  );
}
