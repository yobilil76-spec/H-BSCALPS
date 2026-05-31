import React from 'react';

/**
 * Premium Futuristic Trading App Branding Component library
 * Built with pristine vector SVGs, realistic metallic silver and electric blue linear gradients,
 * high-tech glow filters, and responsive styling.
 */

// 1. REUSABLE GLOW FILTER & GRADIENT DEFINITIONS
export function SVGDefinitions() {
  return (
    <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true" id="hbx_svg_definitions">
      <defs>
        {/* Glow Filters */}
        <filter id="electric-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="intense-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" result="blur1" />
          <feGaussianBlur stdDeviation="3" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Metallic Chrome Gradient */}
        <linearGradient id="silver-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor="#CBD5E1" />
          <stop offset="50%" stopColor="#64748B" />
          <stop offset="75%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        <linearGradient id="silver-text" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#E2E8F0" />
          <stop offset="70%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Electric Blue Gradient */}
        <linearGradient id="electric-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>

        {/* Deep Ocean Blue Gradient */}
        <linearGradient id="ocean-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B2545" />
          <stop offset="50%" stopColor="#134074" />
          <stop offset="100%" stopColor="#020813" />
        </linearGradient>

        {/* Trading Red Accent Gradient */}
        <linearGradient id="trading-red" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>

        {/* Light Mode Ocean Blue (Navy) */}
        <linearGradient id="ocean-navy" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0A3060" />
          <stop offset="50%" stopColor="#0B4F9C" />
          <stop offset="100%" stopColor="#031E3D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// 2. PRIMARY MAIN APP DASHBOARD BRANDING (LARGE HERO DISPLAY LOGO & BRANDING ELEMENT)
export function HBXMainLogo({ className = 'w-full max-w-sm', showDetails = true }: { className?: string, showDetails?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center p-6 text-center ${className}`} id="hbx_main_hero_logo">
      {/* Dynamic Emblem */}
      <div className="relative w-36 h-36 mb-4 select-none filter drop-shadow-[0_4px_16px_rgba(3,105,161,0.25)]">
        {/* Soft Background Blue Pulse Target Glow */}
        <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-2xl animate-pulse pointer-events-none"></div>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Main Geometric "X" Backbone */}
          {/* Leg 1: Silver Chrome Metallic */}
          <path 
            d="M 45,55 L 75,45 L 155,145 L 125,155 Z" 
            fill="url(#silver-chrome)" 
            stroke="#1E2937" 
            strokeWidth="1.5"
          />
          {/* Leg 2: Darkened Slate Accent backing */}
          <path 
            d="M 125,45 L 155,55 L 75,155 L 45,145 Z" 
            fill="url(#trading-red)" 
            opacity="0.85"
            stroke="#EF4444" 
            strokeWidth="1"
          />

          {/* Electric Blue Trending Curve / Arrow slicing diagonally */}
          <path
            d="M 25,145 L 85,115 L 105,140 L 175,35"
            fill="none"
            stroke="url(#electric-blue)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#electric-glow)"
          />
          {/* Arrow Tip for Electric Blue */}
          <polygon 
            points="175,35 150,32 178,15 182,44" 
            fill="url(#electric-blue)" 
            filter="url(#electric-glow)"
          />

          {/* Red Scalper Arrow intersecting */}
          <path
            d="M 60,60 L 135,120 L 155,100"
            fill="none"
            stroke="url(#trading-red)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon 
            points="155,100 135,95 165,95 155,115"
            fill="url(#trading-red)"
          />

          {/* Core Central Power Node indicator / High tech circuit block */}
          <circle cx="100" cy="100" r="10" fill="#00d2ff" filter="url(#intense-glow)" />
          <circle cx="100" cy="100" r="4" fill="#FFFFFF" />

          {/* Background circuit grids for details */}
          <line x1="100" y1="100" x2="60" y2="100" stroke="#00d2ff" strokeWidth="1" opacity="0.6" strokeDasharray="2,2" />
          <line x1="100" y1="100" x2="120" y2="70" stroke="#00d2ff" strokeWidth="1" opacity="0.6" strokeDasharray="2,2" />
        </svg>
      </div>

      {/* Typography Styling */}
      <h2 className="text-3xl font-extrabold tracking-tight text-white uppercase" id="hbx_metal_brand_title">
        <span className="bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow">HBX</span>
        <span className="text-sky-400"> SCALPER</span>
        <span className="text-red-500 font-black relative drop-shadow"> X</span>
      </h2>
      
      {showDetails && (
        <div className="mt-2.5 space-y-1">
          <p className="text-[11px] uppercase font-mono tracking-widest text-sky-450/80 font-bold">
            ⚡ QUANT CORE GATEWAY ⚡
          </p>
          <p className="text-[10px] text-slate-400 font-sans max-w-xs leading-relaxed">
            Scalper cross-over telemetry network synced for high frequency execution
          </p>
        </div>
      )}
    </div>
  );
}

// 3. HORIZONTAL LOGO SPECIFIC FOR LIGHT MODE HEADERS
export function HBXLightModeHorizontal({ className = 'h-8' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="hbx_light_horizontal_logo">
      {/* Compact Emblem Optimized for Light Background */}
      <div className="w-8 h-8 relative shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Geometrical X base */}
          <path d="M15,20 L30,12 L85,80 L70,88 Z" fill="url(#ocean-navy)" />
          <path d="M70,12 L85,20 L30,88 L15,80 Z" fill="#EF4444" opacity="0.9" />
          
          {/* Trading Arrow slicing */}
          <path 
            d="M 10,75 L 45,60 L 55,75 L 90,25" 
            fill="none" 
            stroke="url(#ocean-navy)" 
            strokeWidth="9" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <polygon points="90,25 72,24 92,12 94,30" fill="url(#ocean-navy)" />
        </svg>
      </div>

      {/* Modern High Readability Typography */}
      <div className="flex flex-col">
        <span className="font-extrabold text-[#031E3D] text-[13px] tracking-tight leading-none uppercase">
          HBX <span className="text-[#0B4F9C]">SCALPER</span>
        </span>
        <span className="text-[9px] text-[#EF4444] font-bold font-mono tracking-wider leading-none mt-0.5">
          QUANTUM EDITION
        </span>
      </div>
    </div>
  );
}

// 4. HORIZONTAL LOGO SPECIFIC FOR DARK MODE HEADERS
export function HBXDarkModeHorizontal({ className = 'h-8' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="hbx_dark_horizontal_logo">
      {/* Classic X and arrow element */}
      <div className="w-8 h-8 relative shrink-0 filter drop-shadow-[0_2px_8px_rgba(3,105,161,0.3)]">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M15,20 L30,12 L85,80 L70,88 Z" fill="url(#silver-chrome)" />
          <path d="M70,12 L85,20 L30,88 L15,80 Z" fill="url(#trading-red)" opacity="0.85" />
          
          {/* Neon pointer */}
          <path 
            d="M 10,75 L 45,60 L 55,75 L 90,25" 
            fill="none" 
            stroke="url(#electric-blue)" 
            strokeWidth="8" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            filter="url(#electric-glow)"
          />
          <polygon points="90,25 72,24 92,12 94,30" fill="url(#electric-blue)" filter="url(#electric-glow)" />
        </svg>
      </div>

      {/* Modern High Readability Typography */}
      <div className="flex flex-col">
        <span className="font-extrabold text-white text-[13px] tracking-tight leading-none uppercase">
          <span className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">HBX</span> 
          <span className="text-sky-400"> SCALPER</span>
          <span className="text-red-500 font-black"> X</span>
        </span>
        <span className="text-[8px] text-sky-305 font-mono tracking-widest leading-none mt-0.5 font-bold uppercase">
          INTELLIGENT EDGE
        </span>
      </div>
    </div>
  );
}

// 5. DARK MODE SUITE FAVICON / LOGO APP ICON (SQUARE ICON)
export function HBXAppIcon({ className = 'w-16 h-16', glow = true }: { className?: string, glow?: boolean }) {
  return (
    <div className={`relative ${className} select-none shrink-0`} id="hbx_app_icon">
      {/* Square Background block with rounded corners */}
      <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#020c1e] via-[#04142d] to-[#01060f] border border-sky-950/70 p-1.5 flex items-center justify-center shadow-lg relative overflow-hidden group">
        {glow && (
          <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/15 transition-all"></div>
        )}
        
        <svg viewBox="0 0 100 100" className="w-full h-full relative z-10">
          {/* Geometric "X" Backbone in Silver + Red */}
          <path d="M 25,25 L 40,20 L 80,75 L 65,80" fill="url(#silver-chrome)" />
          <path d="M 65,20 L 80,25 L 40,80 L 25,75" fill="url(#trading-red)" opacity="0.8" />
          
          {/* Tracking line arrow intersecting */}
          <path
            d="M 15,75 L 45,55 L 55,68 L 82,23"
            fill="none"
            stroke="url(#electric-blue)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#electric-glow)"
          />
          <polygon points="82,23 68,22 84,13 86,27" fill="url(#electric-blue)" filter="url(#electric-glow)" />

          {/* Spark Core */}
          <circle cx="50" cy="50" r="4.5" fill="#FFFFFF" filter="url(#intense-glow)" />
        </svg>
      </div>
    </div>
  );
}
