import React from 'react';
import {
  Loader2,
  SearchX,
  AlertTriangle,
  WifiOff,
  ShieldAlert,
  QrCode,
  MapPinOff,
  CheckCircle2,
  Inbox,
} from 'lucide-react';
import Button from './Button';

const STATE_CONFIGS = {
  loading: {
    icon: Loader2,
    iconColor: 'text-[#147D55]',
    iconBg: 'bg-[#E8F3ED]',
    isSpinning: true,
    defaultTitle: 'Loading...',
    defaultDescription: 'Please wait a moment while we retrieve verified building information.',
  },
  empty: {
    icon: Inbox,
    iconColor: 'text-[#68766F]',
    iconBg: 'bg-[#F5F7F5]',
    defaultTitle: 'No items found',
    defaultDescription: 'There is nothing to display here yet.',
  },
  'no-results': {
    icon: SearchX,
    iconColor: 'text-[#68766F]',
    iconBg: 'bg-[#F5F7F5]',
    defaultTitle: 'No matching rooms found',
    defaultDescription: 'Try another room number, department, or laboratory name.',
  },
  'network-error': {
    icon: WifiOff,
    iconColor: 'text-[#C94B4B]',
    iconBg: 'bg-[#FEF2F2]',
    defaultTitle: 'Connection unavailable',
    defaultDescription: 'Unable to reach the server. Verified offline blueprints remain accessible.',
  },
  'permission-denied': {
    icon: ShieldAlert,
    iconColor: 'text-[#D99A32]',
    iconBg: 'bg-[#FFF7ED]',
    defaultTitle: 'Camera permission required',
    defaultDescription: 'Allow camera access to scan physical QR codes, or choose your entrance manually.',
  },
  'invalid-qr': {
    icon: QrCode,
    iconColor: 'text-[#C94B4B]',
    iconBg: 'bg-[#FEF2F2]',
    defaultTitle: 'Unrecognized QR code',
    defaultDescription: 'This QR code is not registered with InsideNav. Please scan a verified door placard.',
  },
  'route-unavailable': {
    icon: MapPinOff,
    iconColor: 'text-[#D99A32]',
    iconBg: 'bg-[#FFF7ED]',
    defaultTitle: 'Route unavailable',
    defaultDescription: 'No verified indoor corridor connection exists between these points.',
  },
  success: {
    icon: CheckCircle2,
    iconColor: 'text-[#147D55]',
    iconBg: 'bg-[#E8F3ED]',
    defaultTitle: 'Operation successful',
    defaultDescription: 'Your changes have been saved to the building database.',
  },
};

export default function StatusState({
  type = 'empty',
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  className = '',
  children,
}) {
  const config = STATE_CONFIGS[type] || STATE_CONFIGS.empty;
  const IconComponent = config.icon;

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-6 sm:p-8 rounded-[14px] bg-white border border-[#E4EAE5] ${className}`}
    >
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center mb-3.5 ${config.iconBg}`}
      >
        <IconComponent
          className={`w-6 h-6 ${config.iconColor} ${config.isSpinning ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
      </div>

      <h4 className="text-base font-bold text-[#17251F] tracking-tight">
        {title || config.defaultTitle}
      </h4>

      <p className="text-xs sm:text-sm text-[#68766F] mt-1 max-w-sm leading-relaxed">
        {description || config.defaultDescription}
      </p>

      {children && <div className="mt-4">{children}</div>}

      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant={actionVariant} size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
