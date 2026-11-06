import React from "react";

interface PartslyLogoProps {
  className?: string;
  markOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Pure Vector SVG Partsly Monogram Mark
 * Razor-sharp at any retina resolution, zero gray compression artifacts, true transparent canvas.
 */
export const PartslyLogoMark: React.FC<{ className?: string; size?: number }> = ({
  className = "w-6 h-6",
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Precision Dark Silicon Semiconductor Chip */}
      <rect x="4" y="4" width="92" height="92" rx="22" fill="#171717" />
      {/* Bold, Clean Upright P Monogram */}
      <path
        d="M32 26H56C66.5 26 73 32.5 73 43C73 53.5 66.5 60 56 60H45V74H32V26ZM45 37.5V48.5H55C59 48.5 61.5 46.5 61.5 43C61.5 39.5 59 37.5 55 37.5H45Z"
        fill="white"
      />
      {/* Electric Orange Circuit Node Accent */}
      <circle cx="70" cy="22" r="7" fill="#FF6A00" />
      <path d="M70 22L56 22" stroke="#FF6A00" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Complete Canonical Partsly Brand Lockup
 */
export const PartslyLogo: React.FC<PartslyLogoProps> = ({
  className = "",
  markOnly = false,
  size = "md",
}) => {
  const markSizeClasses = {
    sm: "w-5 h-5 sm:w-6 sm:h-6",
    md: "w-7 h-7 sm:w-8 sm:h-8",
    lg: "w-9 h-9 sm:w-10 sm:h-10",
  };

  const textClasses = {
    sm: "text-lg tracking-tight",
    md: "text-2xl sm:text-[26px] tracking-tight",
    lg: "text-3xl sm:text-4xl tracking-tight",
  };

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 flex-shrink-0 select-none group cursor-pointer ${className}`}>
      {/* Pure Vector SVG Monogram - Seamlessly integrated with wordmark (no dividing circle/box border) */}
      <PartslyLogoMark
        className={`${markSizeClasses[size]} flex-shrink-0 object-contain transition-transform duration-200 group-hover:scale-105`}
      />

      {!markOnly && (
        <div className="flex items-baseline leading-none">
          <span
            className={`font-heading ${textClasses[size]} font-black text-[#171717] leading-none tracking-tight group-hover:text-[#FF6A00] transition-colors`}
          >
            Partsly
          </span>
          <span className={`text-[#FF6A00] font-heading font-black ${textClasses[size]} leading-none`}>
            .
          </span>
        </div>
      )}
    </div>
  );
};

export default PartslyLogo;
