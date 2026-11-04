"use client";

import React, { useState, useEffect } from "react";
import { Cpu } from "lucide-react";
import RotatingGearLoader from "./RotatingGearLoader";

export interface HardwareLoaderProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
  variant?: "gear" | "chip";
}

export const HardwareLoader: React.FC<HardwareLoaderProps> = ({
  size = "md",
  label = "Routing hardware signals...",
  sublabel,
  fullScreen = false,
  className = "",
  variant = "gear",
}) => {
  // If variant is "gear", delegate to the Precision Rotating Gear Loader
  if (variant === "gear") {
    return (
      <RotatingGearLoader
        size={size}
        label={label}
        sublabel={sublabel}
        fullScreen={fullScreen}
        className={className}
      />
    );
  }

  // Silicon Chip Mode Fallback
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
      <div className={`relative flex items-center justify-center ${dimensions.container}`}>
        <div className="absolute inset-0 bg-[#FF6A00]/15 rounded-full blur-md animate-pulse pointer-events-none" />
        <div
          className={`absolute ${dimensions.outerRing} rounded-full border border-dashed border-[#FF6A00]/40 animate-[spin_10s_linear_infinite]`}
        />
        <div
          className={`absolute ${dimensions.outerRing} rounded-full border-2 border-transparent border-t-[#FF6A00] border-b-[#FF8A24] animate-[spin_1.2s_cubic-bezier(0.4,0,0.2,1)_infinite] shadow-[0_0_12px_rgba(255,106,0,0.3)]`}
        />
        <div
          className={`relative z-10 ${dimensions.innerChip} bg-[#111827] border border-[#FF6A00]/50 shadow-md flex items-center justify-center text-[#FF6A00] overflow-hidden`}
        >
          <Cpu
            size={dimensions.iconSize}
            className="text-[#FF6A00] animate-pulse drop-shadow-[0_0_6px_rgba(255,106,0,0.8)]"
          />
        </div>
      </div>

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
