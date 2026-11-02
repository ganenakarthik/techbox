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
      viewBox="0 0 230 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Charcoal Monogram Blocks (P & A with Continuous, Flawless Chevron Geometry) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 6H104L146 62L104 117H38V213H4V6ZM38 37H88L107 62L88 86H38V37ZM226 6H191V138H118L77 213H115L140 171H191V213H226V6Z"
        fill="#171717"
      />
      {/* Electric Orange PCB Circuit Routing Trace */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M178 6H148L135 20L158 62L112 127H152L178 101V6ZM110 129H66L50 145V213H62L110 129Z"
        fill="#FF6A00"
      />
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
