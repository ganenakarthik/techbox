"use client";

import React from "react";
import Link from "next/link";
import { ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";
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
  const isOutOfStock = product.inStockCount !== undefined && product.inStockCount <= 0;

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
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-md animate-in fade-in duration-200 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#171717]/10 shadow-[0_24px_60px_rgba(0,0,0,0.2)] overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-[#FFF0E4] hover:text-[#FF6A00] text-[#525252] border border-[#171717]/10 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image Stage */}
          <div className="relative bg-gradient-to-b from-[#FBFBFC] via-[#F8F8FA] to-[#F3F4F6] p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#171717]/8">
            {/* Low Stock or In Stock Badge */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-heading font-extrabold shadow-2xs">
              {isOutOfStock ? (
                <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded-full">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="bg-amber-50 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Only {product.inStockCount} left in stock!</span>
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
              className="absolute top-4 right-4 md:right-auto md:left-auto md:top-4 md:right-4 z-10 hidden md:flex"
            />

            <img
              src={product.image}
              alt={product.name}
              className="max-h-56 sm:max-h-64 max-w-full object-contain mix-blend-multiply drop-shadow-md"
            />
          </div>

          {/* Right: Product Details */}
          <div className="p-6 sm:p-7 flex flex-col justify-between space-y-4">
            <div>
              {/* Category & Manufacturer */}
              <div className="flex items-center justify-between text-xs font-heading font-bold text-[#525252]">
                <span className="text-[#FF6A00] uppercase tracking-wider">{product.category}</span>
                <span className="font-mono text-[#525252]">{product.manufacturer}</span>
              </div>

              {/* Title */}
              <h2 className="font-heading text-lg sm:text-xl font-black text-[#171717] mt-1.5 leading-snug">
                {product.name}
              </h2>

              {/* Price Row: Per Unit Transparency */}
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="font-heading text-2xl sm:text-3xl font-black text-[#FF6A00] tracking-tight tabular-nums">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-[#525252] font-heading font-bold">
                  / unit (incl. 18% GST)
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-[#71717A] line-through font-mono">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                {discountPercent && (
                  <span className="text-[10px] font-heading font-extrabold text-white bg-emerald-600 px-2 py-0.5 rounded-full">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Technical Specifications Matrix */}
              <div className="mt-4 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#171717]/8 space-y-2 text-xs">
                <div className="font-heading font-extrabold text-[#171717] flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Hardware Specifications</span>
                </div>
                <p className="text-[#525252] font-sans leading-relaxed text-[11px]">
                  {product.specs}
                </p>
                {product.techSpecs && (
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#171717]/6 text-[10px]">
                    {Object.entries(product.techSpecs).slice(0, 4).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-[#737373] font-medium">{k}:</span>{" "}
                        <strong className="text-[#171717] font-bold">{v}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Key Trust Highlights */}
              <div className="mt-3 flex items-center gap-3 text-[11px] text-[#525252] font-heading font-semibold">
                <span className="flex items-center gap-1 text-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tested Silicon</span>
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-[#525252]">
                  <Truck className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Same-Day Dispatch</span>
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`w-full py-3.5 px-4 rounded-2xl font-heading text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-98 ${
                  justAdded
                    ? "bg-emerald-600 text-white"
                    : "bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white hover:shadow-[0_8px_24px_rgba(255,106,0,0.35)]"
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
                className="w-full py-2.5 px-4 rounded-xl text-center text-xs font-heading font-bold text-[#525252] hover:text-[#FF6A00] hover:bg-[#FFF0E4] transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>View Full Datasheet &amp; Pinout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
