"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProductById, calculateTierPrice } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const product = getProductById(resolvedParams.id);
  const router = useRouter();
  const { addToCart, pincode, setPincode, wishlist, toggleWishlist } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [localPincode, setLocalPincode] = useState(pincode);
  const [deliveryStatus, setDeliveryStatus] = useState("Estimated delivery in 24-48 hours via Express Courier");
  const [addedToast, setAddedToast] = useState(false);

  if (!product) {
    return (
      <div className="wrap py-20 text-center rounded-2xl border border-neutral-200 bg-white p-8 space-y-4">
        <h2 className="text-xl font-bold text-neutral-900">Component Not Found</h2>
        <p className="text-xs text-neutral-500">The product ID &quot;{resolvedParams.id}&quot; does not exist in our catalog.</p>
        <Link href="/catalog" className="inline-block rounded-xl bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)]">
          Return to Hardware Catalog &rarr;
        </Link>
      </div>
    );
  }

  const isFav = wishlist.includes(product.id);
  const unitPrice = calculateTierPrice(product, quantity);
  const totalPrice = unitPrice * quantity;

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (localPincode.length === 6) {
      setPincode(localPincode);
      setDeliveryStatus(`Express Delivery confirmed to Pincode ${localPincode} (Same-day dispatch)`);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: unitPrice,
      specs: product.specs,
      image: product.image,
      quantity,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: unitPrice,
      specs: product.specs,
      image: product.image,
      quantity,
    });
    router.push("/cart");
  };

  return (
    <div className="wrap py-6 sm:py-8 space-y-6 sm:space-y-8 pb-20 sm:pb-16">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-neutral-500">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link href="/catalog" className="hover:underline">Catalog</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="font-semibold text-neutral-900">{product.sku}</span>
      </div>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 rounded-3xl border border-neutral-200/80 bg-white p-6 sm:p-8 shadow-sm">
        {/* Product Image Viewer */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-6 flex items-center justify-center relative group">
            <img
              src={product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105 duration-300"
            />
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-4 right-4 h-9 w-9 rounded-full border border-neutral-200 bg-white text-xs flex items-center justify-center transition-all shadow-sm ${
                isFav ? "text-red-500" : "text-neutral-400 hover:text-red-500"
              }`}
              aria-label="Wishlist"
            >
              <svg className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : "fill-none stroke-current stroke-2"}`} viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
            {product.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-[var(--accent)] px-3 py-0.5 text-[11px] font-bold text-white shadow-sm">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* Product Meta & Pricing Panel */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-700 uppercase">
                {product.manufacturer} &bull; SKU: {product.sku}
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-500">
                ★ {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 leading-snug">
              {product.name}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Volume Tier Discount Table */}
          {product.volumeTiers && (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">Volume Tier Pricing</h4>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">Automatic Volume Discount</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {product.volumeTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2.5 transition-all ${
                      quantity >= tier.minQty && (tier.maxQty === null || quantity <= tier.maxQty)
                        ? "border-[var(--accent)] bg-orange-50 font-bold text-[var(--accent)] shadow-sm"
                        : "border-neutral-200 bg-white text-neutral-800"
                    }`}
                  >
                    <div className="text-[10px] text-neutral-500">
                      {tier.maxQty ? `${tier.minQty}-${tier.maxQty} pcs` : `${tier.minQty}+ pcs`}
                    </div>
                    <div className="text-sm font-bold font-mono mt-0.5">₹{tier.pricePerUnit}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Pincode Estimator */}
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-neutral-800">Check Delivery Pincode</span>
              <span className="text-emerald-700 font-bold text-[11px]">✓ In Stock ({product.inStockCount} units)</span>
            </div>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={localPincode}
                onChange={(e) => setLocalPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit pincode"
                className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 font-mono font-bold focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-white border border-neutral-300 px-4 py-2 text-xs font-bold text-neutral-800 hover:border-[var(--accent)]"
              >
                Check
              </button>
            </form>
            <p className="text-[11px] text-neutral-500">{deliveryStatus}</p>
          </div>

          {/* Pricing & CTA */}
          <div className="border-t border-neutral-200 pt-4 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-neutral-900 font-mono">₹{unitPrice}</span>
                  {product.originalPrice && (
                    <span className="text-sm text-neutral-400 line-through">₹{product.originalPrice}</span>
                  )}
                  <span className="text-xs font-bold text-emerald-600">Includes 18% GST</span>
                </div>
                <div className="text-xs text-neutral-500 font-mono mt-0.5">
                  Total for {quantity} pcs: <strong className="text-neutral-900">₹{totalPrice.toLocaleString()}</strong>
                </div>
              </div>

              {/* Quantity Counter */}
              <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-100 p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-lg bg-white text-xs font-bold text-neutral-800 hover:bg-neutral-200"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-bold font-mono text-neutral-900">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="h-8 w-8 rounded-lg bg-white text-xs font-bold text-neutral-800 hover:bg-neutral-200"
                >
                  +
                </button>
              </div>
            </div>

            {/* Added Toast */}
            {addedToast && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800 font-bold text-center animate-fadeIn">
                ✓ Added {quantity} pcs to your cart!
              </div>
            )}

            {/* CTA Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleAddToCart}
                className="w-full rounded-2xl border-2 border-[var(--accent)] bg-transparent py-3 text-xs font-bold text-[var(--accent)] hover:bg-orange-50 transition-all active:scale-98"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="w-full rounded-2xl bg-[var(--accent)] py-3 text-xs font-bold text-white shadow-md hover:bg-[var(--accent-hover)] transition-all active:scale-98"
              >
                Buy Now &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Package Contents & Compatibility */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {product.whatsIncluded && product.whatsIncluded.length > 0 && (
          <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              What&apos;s Included in the Box
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              {product.whatsIncluded.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {product.compatibleWith && product.compatibleWith.length > 0 && (
          <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Compatible Hardware &amp; Environments
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.compatibleWith.map((mod, idx) => (
                <span
                  key={idx}
                  className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-mono text-neutral-800"
                >
                  {mod}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Datasheet & Tech Specs Table */}
      <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-neutral-900">Technical Specifications</h3>
            <p className="text-xs text-neutral-500">Official manufacturer datasheet parameters.</p>
          </div>

          {product.datasheetUrl && (
            <a
              href={product.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-bold text-neutral-800 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
            >
              Download PDF Datasheet &rarr;
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries(product.techSpecs).map(([key, val]) => (
            <div key={key} className="flex justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs">
              <span className="font-bold text-neutral-700 capitalize">{key.replace(/([A-Z])/g, " $1")}:</span>
              <span className="text-neutral-900 font-mono">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
