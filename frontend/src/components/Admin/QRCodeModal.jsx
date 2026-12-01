import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Download, Copy, X, Check, Building2, MapPin, Sparkles } from 'lucide-react';
import ModalPortal from '../common/ModalPortal';

export default function QRCodeModal({ isOpen, onClose }) {
  const [selectedBuilding, setSelectedBuilding] = useState('jit-college-main');
  const [selectedEntrance, setSelectedEntrance] = useState('NODE_MAIN_ENTRANCE');
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  if (!isOpen) return null;

  const buildings = [
    { code: 'jit-college-main', name: 'J.I.T. (COLLEGE BUILDING)', defaultFloor: 0 },
    { code: 'symd-college', name: 'S.Y.M.D. COLLEGE', defaultFloor: 0 },
    { code: 'jry-pharmacy-college', name: 'JRY PHARMACY COLLEGE', defaultFloor: 0 },
  ];

  const entrances = [
    { id: 'NODE_MAIN_ENTRANCE', name: 'Main Entrance Porch (5.90M)', floor: 0 },
    { id: 'NODE_ENT_FOYER', name: 'Entrance Foyer & Reception', floor: 0 },
    { id: 'NODE_ATRIUM', name: 'Central Enatrium (11.20M Dia)', floor: 0 },
  ];

  // Full visitor scanner URL for app-less browser navigation
  const baseUrl = window.location.origin;
  const qrTargetUrl = `${baseUrl}/building/${selectedBuilding}?entrance=${selectedEntrance}&floor=0`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(qrTargetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    const svgElement = qrRef.current?.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 400, 400);
        ctx.drawImage(img, 50, 50, 300, 300);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `InsideNav_QR_${selectedBuilding}_${selectedEntrance}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4 pt-8 sm:pt-14 overflow-y-auto modal-backdrop"
        onClick={onClose}
      >
        <div
          className="w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 shadow-2xl space-y-5 relative max-h-[calc(100dvh-4rem)] overflow-y-auto panel-enter-scale"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white rounded-2xl shadow-lg">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
              <span>Admin QR Code Generator</span>
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-400">Generate physical entrance QR codes for instant visitor access</p>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 text-xs text-slate-300">
          <div>
            <label className="block font-bold text-slate-300 mb-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Select Building</span>
            </label>
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-semibold focus:outline-none focus:border-indigo-500"
            >
              {buildings.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name} (/building/{b.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Select Entrance Location</span>
            </label>
            <select
              value={selectedEntrance}
              onChange={(e) => setSelectedEntrance(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs font-semibold focus:outline-none focus:border-indigo-500"
            >
              {entrances.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live QR Preview Display Card */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-3">
          <div ref={qrRef} className="p-4 bg-white rounded-2xl shadow-xl inline-block border-4 border-indigo-500/30">
            <QRCodeSVG value={qrTargetUrl} size={180} level="H" includeMargin={true} />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 inline-block">
              {buildings.find((b) => b.code === selectedBuilding)?.name}
            </span>
            <p className="text-xs font-mono text-slate-400 break-all px-4 pt-1">{qrTargetUrl}</p>
          </div>
        </div>

        {/* Download & Copy Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleDownloadPng}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition text-xs shadow-lg shadow-indigo-950/60"
          >
            <Download className="w-4 h-4" />
            <span>Download QR Image (PNG)</span>
          </button>

          <button
            onClick={handleCopyUrl}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition text-xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}
