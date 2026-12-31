"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import type { ComponentItem } from "@/lib/catalogTypes";
import { decodeHtmlEntities } from "@/lib/sanitize";

interface ProductCardProps {
  product: ComponentItem;
  isAdded?: boolean;
  onAddToCart: (product: ComponentItem) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  priorityImage?: boolean;
  imageSizes?: string;
}

function formatTechnicalSubtitle(product: ComponentItem): string {
  const rawSpecs = decodeHtmlEntities(product.specs || "").trim();
  if (rawSpecs) {
    const parts = rawSpecs
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 1) {
      return parts.slice(0, 3).join(" / ");
    }
    return rawSpecs;
  }
  return product.category || "Hardware Component";
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isAdded = false,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
  priorityImage = false,
  imageSizes = "(max-width: 640px) 180px, (max-width: 1024px) 240px, 280px",
}) => {
  const cleanTitle = decodeHtmlEntities(product.name);
  const techSubtitle = formatTechnicalSubtitle(product);

  const imageSrc = product.image
    ? product.image.replace(/\?v=\d+/, "")
    : "/products/items/prt-001-arduino-uno-r3.jpg";

  return (
    <article
      className="group relative h-full flex flex-col bg-white rounded-xl border border-neutral-200 transition-all duration-300 ease-out transform hover:scale-[1.02] hover:-translate-y-0.5 hover:border-[#FF5500] hover:shadow-md hover:z-10 select-none"
    >
      {/* Image Container & Minimal Outline Wishlist Heart */}
      <div className="p-4 pb-0">
        <div className="relative w-full aspect-[4/3] bg-[#F4F5F6] rounded-lg p-5 flex items-center justify-center overflow-hidden">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleWishlist(product.id);
              }}
              aria-label={
                isWishlisted
                  ? `Remove ${cleanTitle} from wishlist`
                  : `Save ${cleanTitle} to wishlist`
              }
              aria-pressed={isWishlisted}
              className="absolute top-1 right-1 z-10 w-11 h-11 flex items-center justify-center bg-transparent border-0 cursor-pointer transition-colors"
            >
              <Heart
                strokeWidth={1.6}
                className={`w-5 h-5 transition-colors ${
                  isWishlisted
                    ? "fill-[#FF5500] text-[#FF5500]"
                    : "text-neutral-500 hover:text-[#FF5500]"
                }`}
              />
            </button>
          )}

          <Link
            href={`/product/${product.id}`}
            className="w-full h-full flex items-center justify-center"
          >
            <Image
              src={imageSrc}
              alt={cleanTitle}
              width={240}
              height={180}
              sizes={imageSizes}
              priority={priorityImage}
              loading={priorityImage ? undefined : "lazy"}
              decoding="async"
              className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105"
            />
          </Link>
        </div>
      </div>

      {/* Typography, Specs & Responsive Footer */}
      <div className="px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-4 flex-1 flex flex-col">
        <Link href={`/product/${product.id}`} className="block">
          <h3 className="font-semibold text-neutral-900 text-xs sm:text-[15px] leading-snug line-clamp-2 min-h-[34px] sm:min-h-[42px]">
            {cleanTitle}
          </h3>
        </Link>

        <p
          className="font-mono text-[10.5px] sm:text-xs text-neutral-500 mt-1 sm:mt-1.5 truncate"
          title={techSubtitle}
        >
          {techSubtitle}
        </p>

        <div className="mt-auto pt-3 sm:pt-4">
          <div className="flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between gap-2 pt-2.5 sm:pt-3 border-t border-neutral-100">
            <div className="flex items-baseline flex-wrap gap-x-1.5 min-w-0 font-mono tabular-nums">
              <span className="text-sm sm:text-base font-bold text-neutral-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[11px] sm:text-xs text-neutral-400 line-through">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onAddToCart(product)}
              aria-label={
                isAdded
                  ? `Added to cart: ${cleanTitle}`
                  : `Add to cart: ${cleanTitle}`
              }
              className={`w-full sm:w-auto min-h-[36px] sm:min-h-[40px] rounded-md text-white font-mono text-[11px] sm:text-xs font-semibold px-3 sm:px-3.5 py-1.5 sm:py-2 uppercase tracking-wider shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                isAdded
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#FF5500] hover:bg-[#E54D00]"
              }`}
            >
              {isAdded ? "ADDED" : "+ ADD"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
