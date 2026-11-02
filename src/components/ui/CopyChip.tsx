"use client";

import React, { useState } from "react";

interface CopyChipProps {
  textToCopy: string;
  label?: string;
  className?: string;
  title?: string;
}

export const CopyChip: React.FC<CopyChipProps> = ({
  textToCopy,
  label,
  className = "",
  title,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={title || `Click to copy "${textToCopy}"`}
      className={`relative inline-flex items-center gap-1 font-mono font-extrabold cursor-pointer active:scale-95 transition-transform duration-150 select-none ${className}`}
    >
      {/* Floating Micro-Pill Tooltip on Copy */}
      {copied && (
        <span
          className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#171717] text-white text-[10px] font-heading font-black tracking-wide shadow-md pointer-events-none z-50 whitespace-nowrap animate-float-copied flex items-center gap-1 border border-white/20"
        >
          <span className="text-[#FF6A00]">✓</span>
          <span>Copied!</span>
        </span>
      )}

      <span>{label || textToCopy}</span>
      <span className="text-[10px] opacity-70 hover:opacity-100 transition-opacity">
        {copied ? "✓" : "📋"}
      </span>
    </button>
  );
};
