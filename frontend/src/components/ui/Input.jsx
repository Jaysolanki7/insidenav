import React, { forwardRef } from 'react';
import { X } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon: LeftIcon,
    onClear,
    value,
    className = '',
    inputClassName = '',
    id,
    disabled = false,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`w-full text-left ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#17251F] mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {LeftIcon && (
          <div className="absolute left-3.5 pointer-events-none text-[#68766F] flex items-center justify-center">
            <LeftIcon className="w-4 h-4" aria-hidden="true" />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          value={value}
          disabled={disabled}
          className={`w-full bg-white text-[#17251F] placeholder-[#68766F] text-sm rounded-[12px] border border-[#E4EAE5] input-soft-focus py-2.5 ${
            LeftIcon ? 'pl-10' : 'pl-3.5'
          } ${onClear && value ? 'pr-10' : 'pr-3.5'} focus:outline-none focus:border-[#147D55] focus:ring-2 focus:ring-[#147D55]/20 disabled:bg-[#F5F7F5] disabled:text-[#68766F] disabled:cursor-not-allowed ${
            error ? 'border-[#C94B4B] focus:border-[#C94B4B] focus:ring-[#C94B4B]/20' : ''
          } ${inputClassName}`}
          {...props}
        />

        {onClear && value && !disabled && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 text-[#68766F] hover:text-[#17251F] p-1 rounded-lg hover:bg-[#F5F7F5] transition"
            aria-label="Clear input"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {error ? (
        <p className="mt-1 text-xs text-[#C94B4B] font-medium">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-[#68766F]">{helperText}</p>
      ) : null}
    </div>
  );
});

export default Input;
