"use client";

import React from "react";
import Link from "next/link";
import { ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
import { decodeHtmlEntities } from "@/lib/sanitize";
import {
  X,
  ShoppingCart,
  Check,
  ShieldCheck,
  Truck,
  FileText,
  Zap,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface QuickViewModalProps {
  product: ComponentItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const [justAdded, setJustAdded] = React.useState(false);

  // All Hooks must run on every render before any conditional returns
  React.useEffect(() => {
    if (!isOpen || !product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, product, onClose]);

  if (!isOpen || !product) return null;

  const isSaved = wishlist.includes(product.id);
  const isLowStock = product.inStockCount !== undefined && product.inStockCount > 0 && product.inStockCount <= 10;
  const isOutOfStock = product.stock === "Out of Stock";

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      specs: product.specs,
      quantity: 1,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 select-none overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] bg-white rounded-t-[28px] sm:rounded-3xl border border-[#171717]/10 shadow-[0_24px_60px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-250 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0"
      >
        {/* Sticky Header with Category & Unobscured Close Button */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 border-b border-[#171717]/8 bg-white/95 backdrop-blur-sm sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#FF6A00] bg-[#FFF0E4] px-2 py-0.5 rounded-md border border-[#FF6A00]/20 shrink-0">
              {product.sku || "GENUINE SKU"}
            </span>
            <span className="text-xs text-[#737373] hidden sm:inline">&bull;</span>
            <span className="text-xs text-[#737373] font-heading font-medium truncate max-w-[180px] sm:max-w-none">
              {product.category}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#171717]/5 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#525252] flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Product Image Stage */}
            <div className="relative bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] p-4 sm:p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#171717]/8">
              {/* Stock Status Pill */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-heading font-extrabold shadow-2xs">
                {isOutOfStock ? (
                  <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded-full">
                    Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="bg-amber-50 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    <span>Only {product.inStockCount} left!</span>
                  </span>
                ) : (
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>In Stock ({product.inStockCount ?? "Ready"} units)</span>
                  </span>
                )}
              </div>

              <FavoriteHeartButton
                isSaved={isSaved}
                onToggle={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10"
              />

              <div className="w-full h-44 sm:h-60 flex items-center justify-center p-2">
                <img
                  src={product.image || "/products/items/prt-001-arduino-uno-r3.jpg"}
                  alt={product.name || "Electronic component"}
                  width={240}
                  height={240}
                  loading="eager"
                  decoding="async"
                  className="max-h-full max-w-full object-contain mix-blend-multiply drop-shadow-sm"
                />
              </div>
            </div>

            {/* Right: Product Details */}
            <div className="p-4 sm:p-6 flex flex-col justify-between space-y-3.5">
              <div>
                {/* Manufacturer */}
                <div className="text-[10.5px] font-mono font-bold text-[#737373] uppercase tracking-wider">
                  {product.manufacturer}
                </div>

                {/* Title */}
                <h2 className="font-heading text-base sm:text-xl font-black text-[#171717] mt-1 leading-snug">
                  {decodeHtmlEntities(product.name)}
                </h2>

                {/* Price Row: Per Unit Transparency */}
                <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
                  <span className="font-heading text-xl sm:text-2xl font-black text-[#FF6A00] tracking-tight tabular-nums">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[11px] text-[#737373] font-heading font-medium">
                    / unit (incl. 18% GST)
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-[11px] text-[#71717A] line-through font-mono">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  {discountPercent && (
                    <span className="text-[9.5px] font-heading font-extrabold text-white bg-emerald-700 px-2 py-0.5 rounded-full">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>

                {/* Technical Specifications Matrix */}
                <div className="mt-3 p-3 rounded-xl bg-[#FAF8F5] border border-[#171717]/8 space-y-1.5 text-xs">
                  <div className="font-heading font-extrabold text-[#171717] flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider">
                    <Zap className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>Hardware Specifications</span>
                  </div>
                  <p className="text-[#525252] font-sans leading-relaxed text-[11px]">
                    {decodeHtmlEntities(product.specs || product.description)}
                  </p>
                  {product.techSpecs && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#171717]/6 text-[10px]">
                      {Object.entries(product.techSpecs).slice(0, 4).map(([k, v]) => (
                        <div key={k} className="truncate">
                          <span className="text-[#737373] font-medium">{k}:</span>{" "}
                          <strong className="text-[#171717] font-bold">{v}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Key Trust Highlights */}
                <div className="mt-2.5 flex items-center gap-3 text-[10.5px] text-[#525252] font-heading font-semibold">
                  <span className="flex items-center gap-1 text-[#171717]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" />
                    <span>Tested Silicon</span>
                  </span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1 text-[#525252]">
                    <Truck className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>{!isOutOfStock ? "In-Stock & Ready" : "Restocking Soon"}</span>
                  </span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="space-y-2 pt-2 border-t border-[#171717]/8">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full py-3 px-4 rounded-xl font-heading text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] ${
                    justAdded
                      ? "bg-emerald-600 text-white"
                      : "bg-[#171717] hover:bg-[#FF6A00] text-white"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/product/${product.id}`}
                  onClick={onClose}
                  className="w-full py-2 px-3 rounded-lg text-center text-xs font-heading font-bold text-[#525252] hover:text-[#FF6A00] hover:bg-[#FFF0E4] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>View Full Datasheet &amp; Pinout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
