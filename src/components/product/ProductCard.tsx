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

function getFallbackSku(product: ComponentItem): string {
  const rawSku = (product.sku || "").trim();
  if (rawSku) return rawSku.toUpperCase();
  const prefixMatch = product.id.match(/^[a-z]+-\d+/i);
  if (prefixMatch) return prefixMatch[0].toUpperCase();
  return product.id.slice(0, 8).toUpperCase();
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
  const skuLabel = getFallbackSku(product);
  const techSubtitle = formatTechnicalSubtitle(product);

  const isOutOfStock =
    product.stock?.toLowerCase().includes("out of stock") ||
    product.inStockCount === 0;
  const isInStock = !isOutOfStock;

  const imageSrc = product.image
    ? product.image.replace(/\?v=\d+/, "")
    : "/products/items/prt-001-arduino-uno-r3.jpg";

  return (
    <article
      className="group relative h-full flex flex-col bg-white rounded-xl border border-neutral-200 transition-all duration-300 ease-out transform will-change-transform hover:scale-[1.02] hover:-translate-y-0.5 hover:border-[#FF5500] hover:shadow-md hover:z-10 select-none"
    >
      {/* Top Metadata Row */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-neutral-500 tracking-wider uppercase truncate">
          {skuLabel}
        </span>

        {isInStock ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-600 uppercase shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>IN STOCK</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-neutral-400 uppercase shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
            <span>OUT OF STOCK</span>
          </span>
        )}
      </div>

      {/* Image Container & Minimal Outline Wishlist Heart */}
      <div className="px-4">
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
              className="absolute top-3 right-3 z-10 p-0 bg-transparent border-0 cursor-pointer transition-colors"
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

      {/* Typography, Specs & Single-Row Footer */}
      <div className="px-4 pt-4 pb-4 flex-1 flex flex-col">
        <Link href={`/product/${product.id}`} className="block">
          <h3 className="font-semibold text-neutral-900 text-[15px] leading-snug line-clamp-2 min-h-[42px]">
            {cleanTitle}
          </h3>
        </Link>

        <p
          className="font-mono text-xs text-neutral-500 mt-1.5 truncate"
          title={techSubtitle}
        >
          {techSubtitle}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-neutral-100">
            <div className="flex items-baseline flex-wrap min-w-0 font-mono tabular-nums">
              <span className="text-base font-bold text-neutral-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-neutral-400 line-through ml-2">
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
              className={`rounded-md text-white font-mono text-xs font-semibold px-3.5 py-2 uppercase tracking-wider shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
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
