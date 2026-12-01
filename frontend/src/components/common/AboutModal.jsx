import React from 'react';
import { X, ShieldCheck, Map, Compass, QrCode, Building2, ExternalLink } from 'lucide-react';
import { Button, Badge } from '../ui';
import InsideNavLogo from './InsideNavLogo';
import ModalPortal from './ModalPortal';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="fixed inset-0 z-50 bg-[#17251F]/40 backdrop-blur-xs flex items-start justify-center p-4 pt-10 sm:pt-16 overflow-y-auto modal-backdrop"
        onClick={onClose}
      >
      <div
        className="w-full max-w-lg bg-white rounded-[16px] border border-[#E4EAE5] shadow-[0_12px_28px_-4px_rgba(16,59,46,0.12)] p-6 sm:p-7 space-y-5 relative panel-enter-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 text-[#68766F] hover:text-[#17251F] p-1.5 rounded-lg hover:bg-[#F5F7F5] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[12px] bg-slate-900 text-white flex items-center justify-center border border-slate-800">
            <InsideNavLogo size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 id="about-modal-title" className="text-lg font-bold text-[#17251F] tracking-tight">
                About InsideNav
              </h3>
              <Badge variant="emerald" size="xs">
                v2.0 Architectural
              </Badge>
            </div>
            <p className="text-xs text-[#68766F]">
              Smart Indoor Navigation Platform
            </p>
          </div>
        </div>

        {/* Mission / Tagline */}
        <div className="p-3.5 rounded-[12px] bg-[#F5F7F5] border border-[#E4EAE5] text-xs leading-relaxed text-[#17251F]">
          <strong className="text-[#103B2E] font-semibold">
            Find Your Destination. Navigate with Confidence.
          </strong>
          <p className="mt-1 text-[#68766F]">
            InsideNav provides students, visitors, and faculty with verified, zero-drift indoor routes across complex academic campuses using exact architectural drawings.
          </p>
        </div>

        {/* Blueprint Verification Details */}
        <div className="space-y-2.5 text-xs">
          <h4 className="font-semibold text-[#17251F] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#147D55]" />
            Verified Architectural Source
          </h4>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-[10px] border border-[#E4EAE5] bg-white">
              <span className="text-[#68766F] block">Building</span>
              <span className="font-bold text-[#17251F]">J.I.T. College Building</span>
            </div>
            <div className="p-2.5 rounded-[10px] border border-[#E4EAE5] bg-white">
              <span className="text-[#68766F] block">Architectural Drawing</span>
              <span className="font-bold text-[#17251F]">Drawing No. JIT/P/2</span>
            </div>
            <div className="p-2.5 rounded-[10px] border border-[#E4EAE5] bg-white">
              <span className="text-[#68766F] block">Architects</span>
              <span className="font-bold text-[#17251F]">Lawkesh Tiwari Architects</span>
            </div>
            <div className="p-2.5 rounded-[10px] border border-[#E4EAE5] bg-white">
              <span className="text-[#68766F] block">Built-up Area</span>
              <span className="font-bold text-[#17251F]">4,406 Sq. Meters</span>
            </div>
          </div>
        </div>

        {/* How Navigation Works */}
        <div className="space-y-2 text-xs">
          <h4 className="font-semibold text-[#17251F] flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-[#147D55]" />
            Zero GPS Lag Technology
          </h4>
          <p className="text-[#68766F] leading-relaxed text-[11px]">
            Unlike traditional outdoor GPS which fails indoors, InsideNav anchors your position to verified entrance QR markers and computes deterministic corridor routes using graph theory.
          </p>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-[#E4EAE5] flex items-center justify-between">
          <span className="text-[11px] text-[#68766F]">
            © InsideNav • Designed for University Use
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}
