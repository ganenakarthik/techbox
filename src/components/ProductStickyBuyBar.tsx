"use client";

import React from "react";
import Image from "next/image";
import { ShoppingCart, Check, Cpu } from "lucide-react";
import { getDisplayManufacturer, type ComponentItem } from "@/lib/catalogTypes";
import { RollingNumber } from "@/components/ui/RollingNumber";

interface ProductStickyBuyBarProps {
  product: ComponentItem;
  qty: number;
  onQtyChange: (newQty: number) => void;
  onAddToCart: () => void;
  isAdded: boolean;
  isVisible: boolean;
}

export const ProductStickyBuyBar: React.FC<ProductStickyBuyBarProps> = ({
  product,
  qty,
  onQtyChange,
  onAddToCart,
  isAdded,
  isVisible,
}) => {
  const isInStock =
    (product.inStockCount ?? 1) > 0 &&
    !product.stock?.toLowerCase().includes("out of stock");
  const maxQty = Math.min(99, product.inStockCount || 99);

  return (
    <aside
      data-testid="product-sticky-buy-bar"
      aria-label="Sticky product buy bar"
      aria-hidden={!isVisible}
      className={`fixed z-30 md:z-40 transition-all duration-300 ease-out select-none ${
        isVisible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      } bottom-[calc(var(--mobile-dock-total-height)+0.75rem)] md:bottom-0 left-3 right-3 md:left-0 md:right-0 rounded-2xl md:rounded-none bg-white/98 backdrop-blur-md border border-[#FF6A00]/25 md:border-x-0 md:border-b-0 md:border-t md:border-[#171717]/10 shadow-[0_8px_30px_rgba(0,0,0,0.14)] md:shadow-[0_-6px_28px_rgba(0,0,0,0.08)]`}
    >
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-6">
        {/* Left: Thumbnail + Title + Brand/Stock */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          {/* Product Thumbnail */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 min-w-[40px] min-h-[40px] sm:min-w-[48px] sm:min-h-[48px] rounded-[16px] bg-white border border-[#171717]/10 p-1 flex items-center justify-center flex-shrink-0 shadow-2xs overflow-hidden">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                width={48}
                height={48}
                className="w-full h-full object-contain"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <Cpu className="w-5 h-5 text-[#94A3B8]" />
            )}
          </div>

          {/* Product Name & Brand/Stock Badges */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5">
              <span className="text-[9px] sm:text-[10px] font-sans font-extrabold uppercase tracking-wider text-[#FF6B35] bg-[#FFF0E4] px-1.5 py-0.5 rounded border border-[#FF6B35]/20 flex-shrink-0 truncate max-w-[120px] sm:max-w-none">
                {getDisplayManufacturer(product)}
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-mono font-medium text-[#737373]">
                {product.sku || `PRT-${product.id.slice(0, 8).toUpperCase()}`}
              </span>
            </div>

            <h3 className="text-xs sm:text-sm font-sans font-bold text-[#171717] truncate leading-tight">
              {product.name}
            </h3>

            <div className="flex items-center gap-2 text-[10px] font-sans font-bold mt-0.5">
              {isInStock ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  <span>In Stock</span>
                </span>
              ) : (
                <span className="text-amber-600 font-bold">Backorder</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Price + Shipping Note + Quantity Stepper + Add to Cart CTA */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          {/* Price & Free Shipping Note */}
          <div className="text-right">
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="font-sans font-black text-sm sm:text-lg md:text-xl text-[#FF6B35] tabular-nums leading-none">
                ₹{(product.price * qty).toLocaleString("en-IN")}
              </span>
              <span className="hidden sm:inline text-[11px] text-neutral-500 font-sans">
                &bull; {product.price * qty >= 999 ? "Free shipping" : "Free shipping over ₹999"}
              </span>
            </div>
            <div className="text-[9px] sm:text-[10px] text-[#737373] font-mono mt-0.5">
              {qty > 1 ? `₹${product.price.toLocaleString("en-IN")} ea` : (product.price * qty >= 999 ? "Free shipping unlocked" : "Free shipping over ₹999")}
            </div>
          </div>

          {/* Compact Quantity Stepper */}
          <div className="flex items-center bg-[#FAF8F5] rounded-[16px] border border-[#171717]/10 p-0.5 sm:p-1 shadow-inner">
            <button
              type="button"
              onClick={() => onQtyChange(Math.max(1, qty - 1))}
              disabled={!isInStock || qty <= 1}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-xl bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6B35] disabled:opacity-40 font-sans font-extrabold text-xs flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-90"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-6 sm:w-8 text-center font-sans font-bold text-xs sm:text-sm text-[#171717] tabular-nums inline-flex items-center justify-center">
              <RollingNumber value={qty} />
            </span>
            <button
              type="button"
              onClick={() => onQtyChange(Math.min(maxQty, qty + 1))}
              disabled={!isInStock || qty >= maxQty}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-xl bg-white text-[#171717] hover:bg-[#FFF0E4] hover:text-[#FF6B35] disabled:opacity-40 font-sans font-extrabold text-xs flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-90"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          {/* Add to Cart CTA Button */}
          <button
            type="button"
            data-testid="sticky-add-to-cart"
            onClick={onAddToCart}
            disabled={!isInStock}
            className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-[16px] font-sans text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 ${
              isAdded
                ? "bg-emerald-600 text-white shadow-emerald-500/30 animate-btn-success"
                : isInStock
                ? "bg-[#FF6B35] hover:bg-[#E55A27] text-white shadow-[0_4px_16px_rgba(255,107,53,0.3)] hover:shadow-[0_6px_20px_rgba(255,107,53,0.4)]"
                : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
            }`}
            title={isInStock ? `Add ${qty} × ${product.name} to cart` : "Out of stock"}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Add to Cart</span>
                <span className="xs:hidden">Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default ProductStickyBuyBar;
