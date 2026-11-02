import React from "react";

/**
 * Partsly Signature Light Ribbon
 * A vibrant orange flowing light ribbon designed for hero and promotional visuals.
 */
export const LightRibbon: React.FC<{
  className?: string;
  intensity?: "normal" | "vibrant";
}> = ({ className = "", intensity = "normal" }) => {
  return (
    <div
      className={`pointer-events-none select-none absolute overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Ribbon Gradient: Electric Orange to Amber Glow */}
          <linearGradient id="partslyRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF6A00" stopOpacity="0" />
            <stop offset="25%" stopColor="#FF6A00" stopOpacity={intensity === "vibrant" ? "0.45" : "0.3"} />
            <stop offset="50%" stopColor="#FFA24C" stopOpacity={intensity === "vibrant" ? "0.75" : "0.55"} />
            <stop offset="75%" stopColor="#FF6A00" stopOpacity={intensity === "vibrant" ? "0.4" : "0.25"} />
            <stop offset="100%" stopColor="#FF8A24" stopOpacity="0" />
          </linearGradient>

          {/* Core High-Energy Specular Beam */}
          <linearGradient id="partslyCoreBeam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="10%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="55%" stopColor="#FFF4ED" stopOpacity="0.9" />
            <stop offset="90%" stopColor="#FFA24C" stopOpacity="0" />
          </linearGradient>

          {/* Ambient Glow Filter */}
          <filter id="ribbonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="16" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Warm Ambient Aura */}
        <path
          d="M-50,220 C280,110 520,380 840,190 C1020,80 1140,260 1250,210"
          stroke="#FF6A00"
          strokeWidth="64"
          strokeLinecap="round"
          opacity="0.18"
          filter="url(#ribbonGlow)"
        />

        {/* Main Fluid Light Ribbon Band */}
        <path
          d="M-50,220 C280,110 520,380 840,190 C1020,80 1140,260 1250,210"
          stroke="url(#partslyRibbonGrad)"
          strokeWidth="32"
          strokeLinecap="round"
        />

        {/* Core Electric Light Stream */}
        <path
          d="M-50,220 C280,110 520,380 840,190 C1020,80 1140,260 1250,210"
          stroke="url(#partslyCoreBeam)"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.95"
        />
      </svg>
    </div>
  );
};

/**
 * Partsly Circuit Trace Accent
 * Subtle, purposeful PCB trace lines with micro-vias for electronic credibility.
 */
export const CircuitTraceAccent: React.FC<{
  className?: string;
  variant?: "horizontal" | "corner" | "vertical";
}> = ({ className = "", variant = "horizontal" }) => {
  return (
    <div
      className={`pointer-events-none select-none absolute text-[#FF6A00]/25 ${className}`}
      aria-hidden="true"
    >
      {variant === "horizontal" && (
        <svg width="220" height="48" viewBox="0 0 220 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Main Trace Line with 45-degree dog-leg */}
          <path
            d="M0 24H120L144 44H200"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Secondary Parallel Trace */}
          <path
            d="M20 12H110L130 28H180"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.6"
          />
          {/* Micro-Via Pads */}
          <circle cx="200" cy="44" r="3.5" stroke="currentColor" strokeWidth="1.5" fill="#FFFFFF" />
          <circle cx="200" cy="44" r="1.5" fill="#FF6A00" />

          <circle cx="180" cy="28" r="3" stroke="currentColor" strokeWidth="1" fill="#FFFFFF" />
          <circle cx="180" cy="28" r="1" fill="#FF6A00" opacity="0.8" />
        </svg>
      )}

      {variant === "corner" && (
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 20H50L80 50V120"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M10 10H56L90 44V110"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
          <circle cx="80" cy="116" r="3.5" stroke="currentColor" strokeWidth="1.5" fill="#FFFFFF" />
          <circle cx="80" cy="116" r="1.5" fill="#FF6A00" />
        </svg>
      )}

      {variant === "vertical" && (
        <svg width="48" height="160" viewBox="0 0 48 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M24 0V80L40 96V150"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="150" r="3.5" stroke="currentColor" strokeWidth="1.5" fill="#FFFFFF" />
          <circle cx="40" cy="150" r="1.5" fill="#FF6A00" />
        </svg>
      )}
    </div>
  );
};
