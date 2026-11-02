"use client";

import React from "react";

interface CuteRexMascotProps {
  mood?: "idle" | "happy" | "thinking" | "waving" | "excited";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showSpeech?: string;
}

export const CuteRexMascot: React.FC<CuteRexMascotProps> = ({
  mood = "idle",
  size = "md",
  className = "",
  showSpeech,
}) => {
  const sizeMap = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Optional Speech Bubble above Rex */}
      {showSpeech && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-white border border-[#FF6A00]/30 shadow-md text-[10px] font-heading font-extrabold text-[#171717] animate-bounce z-20 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-ping" />
          <span>{showSpeech}</span>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border-r border-b border-[#FF6A00]/30 rotate-45" />
        </div>
      )}

      {/* Main SVG Vector Rex */}
      <div className={`${sizeMap[size]} relative transition-transform duration-300 hover:scale-110 cursor-pointer`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_4px_12px_rgba(255,106,0,0.25)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle Ambient Glow behind Rex */}
          <circle cx="50" cy="50" r="42" fill="url(#rex-glow)" opacity="0.6" />

          {/* Tiny Glowing Antenna with Pulse Ring */}
          <g className="animate-pulse">
            <line x1="50" y1="18" x2="50" y2="9" stroke="#FF6A00" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="50" cy="8" r="4" fill="#FF6A00" />
            <circle cx="50" cy="8" r="6" stroke="#FFA24C" strokeWidth="1" opacity="0.8" />
          </g>

          {/* Cute Dinosaur Tail with Orange Spikes */}
          <path
            d="M26 68 C16 70, 8 62, 10 52 C12 44, 20 48, 26 56"
            fill="#F8F9FA"
            stroke="#171717"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Tail Spikes */}
          <polygon points="12,50 16,44 18,51" fill="#FF6A00" />
          <polygon points="17,54 22,48 24,56" fill="#FF8A24" />

          {/* Rex Body (Chubby Cute Ceramic Torso) */}
          <ellipse
            cx="50"
            cy="65"
            rx="28"
            ry="24"
            fill="url(#rex-body-gradient)"
            stroke="#171717"
            strokeWidth="2.5"
          />

          {/* Rex Belly Plate (Soft Warm Ivory with PCB Circuit Traces) */}
          <path
            d="M38 56 Q50 50 62 56 Q66 75 50 82 Q34 75 38 56 Z"
            fill="#FFFBF8"
            stroke="#FF6A00"
            strokeWidth="1.5"
            strokeDasharray="2 1"
          />
          {/* Micro PCB Core Dot on Chest */}
          <circle cx="50" cy="67" r="3" fill="#FF6A00" />
          <line x1="50" y1="70" x2="50" y2="76" stroke="#FF6A00" strokeWidth="1.5" />
          <circle cx="50" cy="76" r="1.5" fill="#171717" />

          {/* Cute Little Feet */}
          <ellipse cx="36" cy="88" rx="8" ry="5" fill="#171717" />
          <ellipse cx="64" cy="88" rx="8" ry="5" fill="#171717" />
          {/* Tiny Cute Orange Toes */}
          <circle cx="33" cy="89" r="1.5" fill="#FF6A00" />
          <circle cx="36" cy="90" r="1.5" fill="#FF6A00" />
          <circle cx="39" cy="89" r="1.5" fill="#FF6A00" />
          <circle cx="61" cy="89" r="1.5" fill="#FF6A00" />
          <circle cx="64" cy="90" r="1.5" fill="#FF6A00" />
          <circle cx="67" cy="89" r="1.5" fill="#FF6A00" />

          {/* Rex Big Chubby Head */}
          <rect
            x="24"
            y="20"
            width="52"
            height="40"
            rx="18"
            fill="url(#rex-head-gradient)"
            stroke="#171717"
            strokeWidth="2.5"
          />

          {/* Cute Cyber Ear Fin Left & Right */}
          <path d="M22 32 C18 30, 18 24, 25 24 Z" fill="#FF6A00" stroke="#171717" strokeWidth="1.5" />
          <path d="M78 32 C82 30, 82 24, 75 24 Z" fill="#FF6A00" stroke="#171717" strokeWidth="1.5" />

          {/* Glossy Black Visor (Display Screen) */}
          <rect
            x="30"
            y="27"
            width="40"
            height="22"
            rx="10"
            fill="#0F1014"
            stroke="#171717"
            strokeWidth="1.5"
          />

          {/* Expressive Visor Eyes depending on mood */}
          {mood === "idle" && (
            <g className="animate-rex-blink" style={{ transformOrigin: "50px 38px" }}>
              {/* Friendly Big Glowing Cyan/Blue Eyes with White Specular Dot */}
              <ellipse cx="41" cy="38" rx="4.5" ry="5.5" fill="#38BDF8" />
              <circle cx="42.5" cy="36" r="2" fill="white" />
              <ellipse cx="59" cy="38" rx="4.5" ry="5.5" fill="#38BDF8" />
              <circle cx="60.5" cy="36" r="2" fill="white" />
            </g>
          )}

          {mood === "happy" && (
            <g stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {/* Super Happy Eyes: ^ ^ */}
              <path d="M37 40 Q41 33 45 40" />
              <path d="M55 40 Q59 33 63 40" />
              {/* Cute Blushing Cheeks */}
              <ellipse cx="33" cy="43" rx="2" ry="1.2" fill="#FF6A00" opacity="0.8" />
              <ellipse cx="67" cy="43" rx="2" ry="1.2" fill="#FF6A00" opacity="0.8" />
            </g>
          )}

          {mood === "thinking" && (
            <g>
              {/* Curious Questioning Eyes: • ? */}
              <circle cx="41" cy="38" r="4" fill="#FFA24C" />
              <circle cx="42" cy="37" r="1.5" fill="white" />
              {/* Squint / analyzing right eye */}
              <line x1="56" y1="38" x2="63" y2="38" stroke="#FFA24C" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {mood === "waving" && (
            <g stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {/* Winking Left Eye + Happy Right Eye */}
              <line x1="37" y1="38" x2="44" y2="38" />
              <path d="M55 40 Q59 33 63 40" />
              <ellipse cx="33" cy="43" rx="2" ry="1.2" fill="#FF6A00" opacity="0.8" />
              <ellipse cx="67" cy="43" rx="2" ry="1.2" fill="#FF6A00" opacity="0.8" />
            </g>
          )}

          {mood === "excited" && (
            <g stroke="#FF6A00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {/* Star / Sparkle Excited Eyes */}
              <path d="M38 34 L44 42 M38 42 L44 34" />
              <path d="M56 34 L62 42 M56 42 L62 34" />
            </g>
          )}

          {/* Cute Tiny Ceramic Paws */}
          {mood === "waving" ? (
            <g>
              {/* Left hand holding body */}
              <ellipse cx="30" cy="62" rx="4.5" ry="3.5" fill="#FFFBF8" stroke="#171717" strokeWidth="2" />
              {/* Right hand waving up high */}
              <g className="origin-[70px_55px] animate-bounce">
                <ellipse cx="74" cy="44" rx="4.5" ry="4" fill="#FFFBF8" stroke="#171717" strokeWidth="2" />
                <circle cx="74" cy="44" r="1.5" fill="#FF6A00" />
              </g>
            </g>
          ) : (
            <g>
              {/* Cute Little Resting Paws holding a tiny glowing resistor */}
              <ellipse cx="34" cy="63" rx="4.5" ry="3.5" fill="#FFFBF8" stroke="#171717" strokeWidth="2" />
              <ellipse cx="66" cy="63" rx="4.5" ry="3.5" fill="#FFFBF8" stroke="#171717" strokeWidth="2" />
              {/* Tiny Electronics Resistor in hands */}
              <rect x="42" y="61" width="16" height="4" rx="2" fill="#FFE0B2" stroke="#171717" strokeWidth="1" />
              <line x1="46" y1="61" x2="46" y2="65" stroke="#FF6A00" strokeWidth="1.5" />
              <line x1="50" y1="61" x2="50" y2="65" stroke="#171717" strokeWidth="1.5" />
              <line x1="54" y1="61" x2="54" y2="65" stroke="#FF6A00" strokeWidth="1.5" />
            </g>
          )}

          {/* Gradients */}
          <defs>
            <radialGradient id="rex-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF6A00" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rex-head-gradient" x1="50" y1="20" x2="50" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F3F5" />
            </linearGradient>
            <linearGradient id="rex-body-gradient" x1="50" y1="45" x2="50" y2="85" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E9ECEF" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};
