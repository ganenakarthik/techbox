"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";

interface FavoriteHeartButtonProps {
  isSaved: boolean;
  onToggle: () => void;
  title?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

// 6 Particle vectors in 60-degree increments
const SPARKLE_OFFSETS = [
  { tx: "0px", ty: "-16px", color: "#FF6A00", size: 4 },
  { tx: "14px", ty: "-9px", color: "#EF4444", size: 3.5 },
  { tx: "14px", ty: "9px", color: "#FF8A24", size: 4 },
  { tx: "0px", ty: "16px", color: "#EF4444", size: 3 },
  { tx: "-14px", ty: "9px", color: "#FF6A00", size: 4 },
  { tx: "-14px", ty: "-9px", color: "#FF8A24", size: 3.5 },
];

export const FavoriteHeartButton: React.FC<FavoriteHeartButtonProps> = ({
  isSaved,
  onToggle,
  title,
  size = "md",
  className = "",
}) => {
  const [isPopping, setIsPopping] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSaved) {
      // Trigger burst on saving
      setIsPopping(true);
      setShowSparkles(true);

      setTimeout(() => setIsPopping(false), 460);
      setTimeout(() => setShowSparkles(false), 480);
    } else {
      // Gentle deflate
      setIsPopping(true);
      setTimeout(() => setIsPopping(false), 200);
    }

    onToggle();
  };

  const sizeClasses = {
    sm: "w-7 h-7",
    md: "w-8 h-8 sm:w-8.5 sm:h-8.5",
    lg: "w-9 h-9 sm:w-10 sm:h-10",
  }[size];

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-4.5 h-4.5",
  }[size];

  return (
    <button
      type="button"
      onClick={handleClick}
      title={title || (isSaved ? "Saved to Wishlist" : "Save to Wishlist")}
      aria-label={title || (isSaved ? "Saved to Wishlist" : "Save to Wishlist")}
      className={`relative rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs backdrop-blur-md select-none group/heart ${sizeClasses} ${
        isSaved
          ? "bg-red-50/95 text-red-500 border border-red-200/90 hover:bg-red-100/90 active:scale-90"
          : "bg-white/90 hover:bg-white text-[#71717A] hover:text-[#FF6A00] border border-white/80 active:scale-90"
      } ${className}`}
    >
      {/* 6 Radiating Micro-Sparkle Particles on favorite burst */}
      {showSparkles && (
        <span className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-20">
          {SPARKLE_OFFSETS.map((sparkle, idx) => (
            <span
              key={idx}
              className="absolute rounded-full animate-sparkle"
              style={
                {
                  "--tx": sparkle.tx,
                  "--ty": sparkle.ty,
                  width: `${sparkle.size}px`,
                  height: `${sparkle.size}px`,
                  backgroundColor: sparkle.color,
                  boxShadow: `0 0 6px ${sparkle.color}`,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}

      {/* SVG Heart Icon with elastic spring bounce */}
      <span className={`inline-flex items-center justify-center ${isPopping ? "animate-heart-pop" : ""}`}>
        <Heart
          className={`${iconSizes} transition-colors duration-200 ${
            isSaved
              ? "fill-red-500 text-red-500"
              : "text-[#71717A] group-hover/heart:text-[#FF6A00]"
          }`}
        />
      </span>
    </button>
  );
};
