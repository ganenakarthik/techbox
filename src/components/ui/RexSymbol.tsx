"use client";

import React from "react";

export type RexSymbolState = "idle" | "listening" | "thinking" | "responding";

export interface RexSymbolProps {
  /** Operational state of REX AI */
  state?: RexSymbolState;
  /** Backwards compatibility with legacy CuteRexMascot mood */
  mood?: "idle" | "happy" | "thinking" | "waving" | "excited";
  /** Size variant */
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "hero";
  /** Custom CSS classes */
  className?: string;
  /** Show subtle atmospheric glow halo behind the orb */
  glow?: boolean;
  /** Color theme */
  theme?: "brand" | "monochrome" | "light";
  /** Interactive hover state */
  interactive?: boolean;
}

const sizeClasses: Record<string, { container: string; px: number }> = {
  xs: { container: "w-4 h-4", px: 16 },
  sm: { container: "w-6 h-6", px: 24 },
  md: { container: "w-8 h-8", px: 32 },
  lg: { container: "w-12 h-12", px: 48 },
  xl: { container: "w-16 h-16", px: 64 },
  hero: { container: "w-28 h-28", px: 112 },
};

/**
 * REX AI — The Living Aura Orb (Definitive Brand Symbol)
 * 
 * An authoritative, conscious optical entity:
 * - Concentrated molten amber-orange core with realistic 3D volumetric depth.
 * - Dynamic atmospheric aura field that expands, contracts, and pulses.
 * - Intelligent living specular gaze (no cartoon eyes, no childish tropes).
 * - Full 4-state state machine: Idle, Listening, Thinking, Responding.
 */
export const RexSymbol: React.FC<RexSymbolProps> = ({
  state,
  mood = "idle",
  size = "md",
  className = "",
  glow = true,
  theme = "brand",
  interactive = false,
}) => {
  // Map legacy mood to state if state is not explicitly provided
  const activeState: RexSymbolState = state || (() => {
    switch (mood) {
      case "thinking":
        return "thinking";
      case "excited":
        return "responding";
      case "waving":
      case "happy":
      default:
        return "idle";
    }
  })();

  const { container, px } = sizeClasses[size] || sizeClasses.md;
  const isCompact = px <= 24;

  const stateClass = `rex-state-${activeState}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none flex-shrink-0 ${container} ${
        interactive ? "cursor-pointer transition-transform duration-200 hover:scale-105" : ""
      } ${className}`}
      data-rex-state={activeState}
      role="img"
      aria-label={`REX AI Aura Orb (${activeState})`}
    >
      {/* Layer 1: Atmospheric Outer Glow (CSS hardware-accelerated blur) */}
      {glow && theme === "brand" && (
        <div
          className={`absolute inset-[-25%] rounded-full bg-[#FF6B00] pointer-events-none transition-all duration-500 ease-out ${
            activeState === "thinking"
              ? "opacity-75 blur-[12px] scale-115"
              : activeState === "listening"
              ? "opacity-85 blur-[8px] scale-95"
              : activeState === "responding"
              ? "opacity-95 blur-[16px] scale-130"
              : "opacity-40 blur-[9px] scale-100"
          }`}
          style={{ transform: "translateZ(0)" }}
        />
      )}

      {/* Layer 2: Precision Multi-Stop Vector SVG Aura Orb */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full relative z-10 ${stateClass}`}
      >
        <defs>
          {/* Molten Amber Sphere Core Gradient */}
          <radialGradient id="rex-molten-core" cx="38%" cy="34%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="14%" stopColor="#FFE1B3" />
            <stop offset="34%" stopColor="#FF8533" />
            <stop offset="64%" stopColor="#E04800" />
            <stop offset="86%" stopColor="#942600" />
            <stop offset="100%" stopColor="#3D0E00" />
          </radialGradient>

          {/* Atmospheric Plasma Corona Radial Gradient */}
          <radialGradient id="rex-plasma-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFB300" stopOpacity="0.8" />
            <stop offset="42%" stopColor="#FF6B00" stopOpacity="0.45" />
            <stop offset="78%" stopColor="#FF3B00" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#FF3B00" stopOpacity="0" />
          </radialGradient>

          {/* High-Reflectance Caustic Highlight Gradient */}
          <radialGradient id="rex-caustic-glint" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="80%" stopColor="#FFD199" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FF8533" stopOpacity="0" />
          </radialGradient>

          {/* Monochrome Titanium Core Gradient */}
          <radialGradient id="rex-mono-core" cx="38%" cy="34%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="20%" stopColor="#E2E5E9" />
            <stop offset="55%" stopColor="#8A92A0" />
            <stop offset="85%" stopColor="#363A42" />
            <stop offset="100%" stopColor="#141619" />
          </radialGradient>
        </defs>

        {/* Master Scalable Orb Group */}
        <g className="rex-master-orb origin-center">
          {/* Atmospheric Plasma Corona Ring */}
          <circle
            cx="50"
            cy="50"
            r="48"
            fill={theme === "brand" ? "url(#rex-plasma-corona)" : "none"}
            className="rex-corona-field"
          />

          {/* Harmonic Wave Ripple (Rendered on md+ sizes for crisp elegance) */}
          {!isCompact && (
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke={theme === "brand" ? "rgba(255, 179, 0, 0.4)" : "rgba(255, 255, 255, 0.2)"}
              strokeWidth="1.2"
              fill="none"
              className="rex-harmonic-wave"
            />
          )}

          {/* High-Density Molten Core Sphere */}
          <circle
            cx="50"
            cy="50"
            r={isCompact ? 36 : 34}
            fill={theme === "brand" ? "url(#rex-molten-core)" : "url(#rex-mono-core)"}
            className="rex-core-sphere"
          />

          {/* Inner Specular Rim Contour (Shadow Crease for Physical Tactile Depth) */}
          <circle
            cx="50"
            cy="50"
            r={isCompact ? 35 : 33}
            stroke={theme === "brand" ? "rgba(60, 10, 0, 0.55)" : "rgba(0, 0, 0, 0.45)"}
            strokeWidth="1.5"
            fill="none"
          />

          {/* The Living Optical Gaze: Pure Specular Intelligence Glint (No Cartoon Eyes) */}
          <circle
            cx="40"
            cy="36"
            r={isCompact ? 10 : 9}
            fill="url(#rex-caustic-glint)"
            className="rex-living-gaze"
          />

          {/* Micro Apex Sparkle */}
          <circle
            cx="44"
            cy="32"
            r={isCompact ? 2.5 : 2}
            fill="#FFFFFF"
            opacity="0.95"
            className="rex-apex-sparkle"
          />
        </g>
      </svg>

      {/* Embedded CSS Physics Engine for Living Behaviors */}
      <style jsx>{`
        .origin-center {
          transform-origin: 50px 50px;
        }

        /* 01: IDLE STATE — Calm Organic Breathing (3.6s cycle) */
        .rex-state-idle .rex-corona-field {
          animation: rex-idle-corona 3.6s ease-in-out infinite alternate;
          transform-origin: 50px 50px;
        }
        .rex-state-idle .rex-core-sphere {
          animation: rex-idle-float 3.6s ease-in-out infinite alternate;
          transform-origin: 50px 50px;
        }
        .rex-state-idle .rex-living-gaze {
          animation: rex-idle-gaze 5s ease-in-out infinite alternate;
          transform-origin: 40px 36px;
        }

        @keyframes rex-idle-corona {
          0% {
            transform: scale(0.92);
            opacity: 0.65;
          }
          100% {
            transform: scale(1.08);
            opacity: 0.95;
          }
        }
        @keyframes rex-idle-float {
          0% {
            transform: scale(1);
          }
          100% {
            transform: scale(1.02);
          }
        }
        @keyframes rex-idle-gaze {
          0% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(1.5px, -1px);
          }
          100% {
            transform: translate(-1px, 1px);
          }
        }

        /* 02: LISTENING STATE — Sharp Inward Concentration Lock */
        .rex-state-listening .rex-master-orb {
          transform: scale(0.94);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .rex-state-listening .rex-corona-field {
          transform: scale(0.85);
          opacity: 0.95;
        }
        .rex-state-listening .rex-living-gaze {
          transform: scale(1.25);
          filter: drop-shadow(0 0 4px #ffffff);
        }

        /* 03: THINKING STATE — Orbiting Harmonic Plasma Precession */
        .rex-state-thinking .rex-harmonic-wave {
          animation: rex-thinking-ripple 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: 50px 50px;
        }
        .rex-state-thinking .rex-corona-field {
          animation: rex-thinking-orbit 2.2s linear infinite;
          transform-origin: 50px 50px;
        }
        .rex-state-thinking .rex-core-sphere {
          animation: rex-thinking-pulse 1s ease-in-out infinite alternate;
          transform-origin: 50px 50px;
        }

        @keyframes rex-thinking-ripple {
          0% {
            transform: scale(0.9) rotate(0deg);
            opacity: 0.3;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            transform: scale(1.25) rotate(180deg);
            opacity: 0;
          }
        }
        @keyframes rex-thinking-orbit {
          0% {
            transform: rotate(0deg) scale(1.02);
          }
          50% {
            transform: rotate(180deg) scale(1.1);
          }
          100% {
            transform: rotate(360deg) scale(1.02);
          }
        }
        @keyframes rex-thinking-pulse {
          0% {
            transform: scale(0.98);
          }
          100% {
            transform: scale(1.03);
          }
        }

        /* 04: RESPONDING STATE — Radiant Outward Harmonic Bloom */
        .rex-state-responding .rex-master-orb {
          animation: rex-responding-bloom 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite;
          transform-origin: 50px 50px;
        }

        @keyframes rex-responding-bloom {
          0% {
            transform: scale(0.94);
          }
          32% {
            transform: scale(1.1);
          }
          70% {
            transform: scale(0.99);
          }
          100% {
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default RexSymbol;
