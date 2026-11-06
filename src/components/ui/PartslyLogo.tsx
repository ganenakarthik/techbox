import React from "react";

interface PartslyLogoProps {
  className?: string;
  markOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Canonical Partsly Monogram Mark
 * Directly renders the official brand emblem mark.
 */
export const PartslyLogoMark: React.FC<{ className?: string; size?: number }> = ({
  className = "w-6 h-6",
}) => {
  return (
    <img
      src="/brand/partsly-logo.png"
      alt="Partsly"
      width={128}
      height={128}
      className={`${className} object-contain rounded-[4px] select-none`}
      loading="eager"
    />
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
