"use client";

import React from "react";
import { RexSymbol, RexSymbolProps, RexSymbolState } from "./RexSymbol";

interface CuteRexMascotProps {
  mood?: "idle" | "happy" | "thinking" | "waving" | "excited";
  state?: RexSymbolState;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showSpeech?: string;
}

/**
 * CuteRexMascot (Legacy Adapter)
 * 
 * Automatically upgrades all legacy mascot call sites across Partsly
 * to the new professional Precision Silicon Iris (RexSymbol).
 */
export const CuteRexMascot: React.FC<CuteRexMascotProps> = ({
  mood = "idle",
  state,
  size = "md",
  className = "",
  showSpeech,
}) => {
  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Optional Speech Bubble above Rex */}
      {showSpeech && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#16191E] border border-[#FF6B00]/40 shadow-lg text-[10px] font-mono font-bold text-white z-20 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-ping" />
          <span>{showSpeech}</span>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#16191E] border-r border-b border-[#FF6B00]/40 rotate-45" />
        </div>
      )}

      {/* Production Precision Silicon Iris Symbol */}
      <RexSymbol mood={mood} state={state} size={size} glow={true} interactive={true} />
    </div>
  );
};

export default CuteRexMascot;
