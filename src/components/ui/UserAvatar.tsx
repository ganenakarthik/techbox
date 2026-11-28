"use client";

import React, { useState } from "react";
import { DEFAULT_AVATAR_SRC } from "@/data/avatars";

interface UserAvatarProps {
  src?: string | null;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  priority?: boolean;
  ring?: boolean;
}

const SIZE_MAP = {
  xs: { box: "w-6 h-6", px: 24, text: "text-[10px]" },
  sm: { box: "w-7 h-7 sm:w-8 sm:h-8", px: 32, text: "text-xs" },
  md: { box: "w-10 h-10", px: 40, text: "text-sm" },
  lg: { box: "w-14 h-14 sm:w-16 sm:h-16", px: 64, text: "text-base font-bold" },
  xl: { box: "w-16 h-16 sm:w-20 sm:h-20", px: 80, text: "text-xl font-black" },
  "2xl": { box: "w-24 h-24 sm:w-28 sm:h-28", px: 112, text: "text-3xl font-black" },
};

export function UserAvatar({
  src,
  name,
  size = "sm",
  className = "",
  ring = true,
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const sizeConfig = SIZE_MAP[size] || SIZE_MAP.sm;
  const avatarSrc = src || DEFAULT_AVATAR_SRC;
  const initial = name?.trim()?.[0]?.toUpperCase() || "M";

  return (
    <div
      className={`relative rounded-full overflow-hidden flex-shrink-0 select-none bg-gradient-to-tr from-[#FF6A00]/10 to-[#FF8A24]/20 transition-all duration-300 ${
        ring ? "ring-2 ring-[#FF6A00]/40 shadow-xs group-hover:ring-[#FF6A00]" : ""
      } ${sizeConfig.box} ${className}`}
    >
      {!imageFailed ? (
        <img
          src={avatarSrc}
          alt={name ? `${name}'s profile avatar` : "Partsly Maker Avatar"}
          width={sizeConfig.px}
          height={sizeConfig.px}
          onError={() => setImageFailed(true)}
          className="w-full h-full object-cover rounded-full transition-all duration-300 group-hover:scale-105 block"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className={`w-full h-full flex items-center justify-center font-heading font-black text-white bg-gradient-to-br from-[#FF6A00] to-[#FF8A24] ${sizeConfig.text}`}>
          {initial}
        </div>
      )}
    </div>
  );
}
