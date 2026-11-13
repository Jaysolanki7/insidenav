import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bot,
  Building2,
  HelpCircle,
  Lock,
  Layers,
  ChevronDown,
  Compass,
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import AboutModal from './common/AboutModal';
import InsideNavLogo from './common/InsideNavLogo';

export default function Header() {
  const { setIsAiOpen, activeBuilding, setActiveBuilding, currentFloor, setCurrentFloor } = useNavigation();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const location = useLocation();

  const isMapRoute = location.pathname.startsWith('/map') || location.pathname.startsWith('/building');

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2.5 text-slate-900 flex items-center justify-between shadow-[0_1px_3px_0_rgba(15,23,42,0.03)] transition-all">
        {/* Left: Brand Identity & Building/Floor Context */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg p-0.5 btn-interactive"
            aria-label="InsideNav Home"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shadow-xs group-hover:bg-slate-800 transition-colors group-hover:scale-105 duration-200">
              <InsideNavLogo size={22} />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                Inside<span className="text-teal-600">Nav</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium hidden sm:inline leading-none">
                Smart Indoor Navigation
              </span>
            </div>
          </Link>

          {/* Building Selector */}
          <div className="hidden sm:flex items-center gap-2 pl-3 sm:pl-4 border-l border-slate-200 text-xs">
            <div className="relative flex items-center group">
              <Building2 className="w-3.5 h-3.5 text-teal-600 absolute left-2.5 pointer-events-none transition-transform duration-200 group-hover:scale-110 group-focus-within:scale-110" />
              <select
                value={activeBuilding}
                onChange={(e) => setActiveBuilding(e.target.value)}
                aria-label="Select Building"
                className="appearance-none bg-slate-50 hover:bg-slate-100/80 active:bg-slate-100 border border-slate-200 rounded-lg pl-7 pr-6 py-1 text-xs font-semibold text-slate-800 cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-600 focus:bg-white shadow-xs transition-all duration-200"
              >
                <option value="jit-college-main">J.I.T. College Main Building</option>
                <option value="symd-college">S.Y.M.D. College</option>
                <option value="jry-pharmacy-college">JRY Pharmacy College</option>
              </select>
              <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 pointer-events-none transition-transform duration-200 group-hover:translate-y-0.5 group-focus-within:rotate-180" />
            </div>

            {/* Floor Selector */}
            <div className="relative flex items-center group">
              <Layers className="w-3.5 h-3.5 text-teal-600 absolute left-2.5 pointer-events-none transition-transform duration-200 group-hover:scale-110 group-focus-within:scale-110" />
              <select
                value={currentFloor}
                onChange={(e) => setCurrentFloor(Number(e.target.value))}
                aria-label="Select Floor"
                className="appearance-none bg-teal-50/70 hover:bg-teal-50 active:bg-teal-100/70 border border-teal-200/80 rounded-lg pl-7 pr-6 py-1 text-xs font-semibold text-teal-800 cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-600 transition-all duration-200"
              >
                <option value={0}>Ground Floor (0)</option>
                <option value={1}>1st Floor (1)</option>
                <option value={2}>2nd Floor (2)</option>
              </select>
              <ChevronDown className="w-3 h-3 text-teal-500 absolute right-2 pointer-events-none transition-transform duration-200 group-hover:translate-y-0.5 group-focus-within:rotate-180" />
            </div>
          </div>
        </div>

        {/* Right: Actions - Ask AI, Explore Map, Staff Login, Help */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Ask Nav AI Assistant */}
          <button
            type="button"
            onClick={() => setIsAiOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100/80 active:bg-emerald-100 text-emerald-800 border border-emerald-200/80 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 btn-interactive"
            title="Open Nav AI Assistant"
            aria-label="Open Nav AI Assistant"
          >
            <Bot className="w-3.5 h-3.5 text-emerald-600 transition-transform duration-200 hover:rotate-12" />
            <span>Nav AI</span>
          </button>

          {/* Explore Map Link */}
          {!isMapRoute ? (
            <Link
              to="/map"
              className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 shadow-xs btn-interactive action-gradient group"
            >
              <Compass className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-45" />
              <span>Explore Map</span>
            </Link>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 btn-interactive"
            >
              <span>Home</span>
            </Link>
          )}

          {/* About / Help Modal */}
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            aria-label="About InsideNav and building details"
            title="Building information and architectural sources"
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all duration-200 btn-interactive cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Staff Login Link */}
          <Link
            to="/admin"
            title="Staff and administration login"
            className="flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent hover:border-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 btn-interactive"
          >
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline text-xs">Staff Login</span>
          </Link>
        </div>
      </header>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </>
  );
}
