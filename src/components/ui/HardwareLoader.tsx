"use client";

import React from "react";
import { Cpu, Zap } from "lucide-react";

interface HardwareLoaderProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
}

export const HardwareLoader: React.FC<HardwareLoaderProps> = ({
  size = "md",
  label = "Routing hardware signals...",
  sublabel,
  fullScreen = false,
  className = "",
}) => {
  const dimensions = {
    sm: {
      container: "w-10 h-10",
      outerRing: "w-10 h-10",
      innerChip: "w-6 h-6 rounded-md",
      iconSize: 12,
      textSize: "text-[10px]",
    },
    md: {
      container: "w-16 h-16",
      outerRing: "w-16 h-16",
      innerChip: "w-9 h-9 rounded-xl",
      iconSize: 18,
      textSize: "text-xs",
    },
    lg: {
      container: "w-24 h-24",
      outerRing: "w-24 h-24",
      innerChip: "w-14 h-14 rounded-2xl",
      iconSize: 26,
      textSize: "text-sm",
    },
  }[size];

  const content = (
    <div className={`flex flex-col items-center justify-center gap-3.5 select-none ${className}`}>
      {/* Hardware Quantum Core Ring System */}
      <div className={`relative flex items-center justify-center ${dimensions.container}`}>
        {/* Soft Ambient Radial Core Glow */}
        <div className="absolute inset-0 bg-[#FF6A00]/15 rounded-full blur-md animate-pulse pointer-events-none" />

        {/* Outer Layer: Precision Dashed Radar Ring (Slow Clockwise Orbit) */}
        <div
          className={`absolute ${dimensions.outerRing} rounded-full border border-dashed border-[#FF6A00]/40 animate-[spin_10s_linear_infinite]`}
        />

        {/* Mid Layer: High-Speed Dual Energy Tracer Arc */}
        <div
          className={`absolute ${dimensions.outerRing} rounded-full border-2 border-transparent border-t-[#FF6A00] border-b-[#FF8A24] animate-[spin_1.2s_cubic-bezier(0.4,0,0.2,1)_infinite] shadow-[0_0_12px_rgba(255,106,0,0.3)]`}
        />

        {/* Counter-Rotating Orbital Data Particle */}
        <div
          className={`absolute ${dimensions.outerRing} rounded-full animate-[spin_3s_linear_infinite_reverse] pointer-events-none`}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] shadow-[0_0_8px_#FF6A00] absolute -top-0.5 left-1/2 -translate-x-1/2" />
        </div>

        {/* Center Silicon Die / Microchip Module */}
        <div
          className={`relative z-10 ${dimensions.innerChip} bg-[#111827] border border-[#FF6A00]/50 shadow-md flex items-center justify-center text-[#FF6A00] overflow-hidden`}
        >
          {/* Subtle IC Pin Accents on 4 Corners */}
          <div className="absolute top-0.5 left-0.5 w-1 h-0.5 bg-[#FF6A00]/60 rounded-xs" />
          <div className="absolute top-0.5 right-0.5 w-1 h-0.5 bg-[#FF6A00]/60 rounded-xs" />
          <div className="absolute bottom-0.5 left-0.5 w-1 h-0.5 bg-[#FF6A00]/60 rounded-xs" />
          <div className="absolute bottom-0.5 right-0.5 w-1 h-0.5 bg-[#FF6A00]/60 rounded-xs" />

          {/* Glowing IC Silicon Icon */}
          <Cpu
            size={dimensions.iconSize}
            className="text-[#FF6A00] animate-pulse drop-shadow-[0_0_6px_rgba(255,106,0,0.8)]"
          />

          {/* Scanline Light Sheen Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FF6A00]/15 to-transparent -translate-y-full animate-[shimmerWave_2s_infinite]" />
        </div>
      </div>

      {/* Hardware Telemetry Monospace Status */}
      {label && (
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-ping" />
            <span
              className={`font-['Space_Grotesk'] font-bold tracking-tight text-[#111827] ${dimensions.textSize}`}
            >
              {label}
            </span>
          </div>
          {sublabel && (
            <p className="text-[11px] font-mono text-[#737373] tracking-wide">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return content;
};

export default HardwareLoader;
