"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { ComponentItem } from "@/lib/catalogTypes";
import { decodeHtmlEntities } from "@/lib/sanitize";

interface ProductCardProps {
  product: ComponentItem;
  isAdded?: boolean;
  onAddToCart: (product: ComponentItem) => void;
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
  priorityImage = false,
  imageSizes = "(max-width: 640px) 180px, (max-width: 1024px) 240px, 280px",
}) => {
  const cleanTitle = decodeHtmlEntities(product.name);
  const skuLabel = getFallbackSku(product);
  const brandLabel = (product.manufacturer || "Partsly").trim();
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
      className="group relative h-full flex flex-col bg-white rounded-none border border-[#E0E0E0] shadow-none transition-all duration-300 ease-out transform will-change-transform hover:-translate-y-1 hover:scale-[1.02] hover:border-[#FF5500] hover:shadow-md hover:z-10 select-none"
    >
      {/* Top Metadata Row */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-2 bg-white">
        <span className="font-mono text-[11px] text-neutral-500 tracking-wider uppercase truncate">
          {skuLabel}
        </span>

        {isInStock ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-600 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span>IN STOCK</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-400 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
            <span>OUT OF STOCK</span>
          </span>
        )}
      </div>

      {/* Product Image Container: Flat Off-White Canvas with Zero Floating Badges */}
      <Link
        href={`/product/${product.id}`}
        className="relative w-full aspect-[4/3] bg-[#F4F4F4] rounded-none border-b border-neutral-200 p-6 sm:p-7 flex items-center justify-center overflow-hidden"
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

      {/* Typography, Title & Bottom Price/CTA Row */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-widest truncate block">
          {brandLabel}
        </span>

        <Link href={`/product/${product.id}`} className="mt-1 block">
          <h3 className="font-bold text-neutral-900 text-sm leading-tight line-clamp-2 min-h-[40px]">
            {cleanTitle}
          </h3>
        </Link>

        <p
          className="font-mono text-xs text-neutral-500 mt-1 truncate"
          title={techSubtitle}
        >
          {techSubtitle}
        </p>

        {/* Price & Button Row (Single Bottom Line) */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-neutral-100">
          <div className="flex items-baseline flex-wrap min-w-0">
            <span className="font-mono text-base font-bold text-neutral-900 tabular-nums">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="font-mono text-neutral-400 line-through text-xs ml-2 tabular-nums">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            aria-label={
              isAdded ? `Added to cart: ${cleanTitle}` : `Add to cart: ${cleanTitle}`
            }
            className={`rounded-none text-white text-xs font-bold font-mono px-3.5 py-1.5 uppercase tracking-wider shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
              isAdded
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-[#FF5500] hover:bg-[#E04B00]"
            }`}
          >
            {isAdded ? "ADDED" : "+ ADD"}
          </button>
        </div>
      </div>
    </article>
  );
};
