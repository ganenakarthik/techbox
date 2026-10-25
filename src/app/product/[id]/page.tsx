"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { getProductById, COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const product = getProductById(resolvedParams.id);
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();

  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "pinout" | "datasheet" | "reviews">("overview");
  const [viewerMode, setViewerMode] = useState<"photo" | "360" | "pinout">("photo");
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [qty, setQty] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  if (!product) {
    return (
      <div className="wrap py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#101010]">Product Not Found</h2>
        <Link href="/catalog" className="text-xs text-[#FF6A00] font-bold underline">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  const thumbnails = [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCyccDM0IpMv2dhiReiduCCT-9bSJePii6Q9FB7AXgImdl-tQNWFJ21Q4vbXQ1rY7z2YdiBkP8v-eMBsn_UFgL9pdaPpursMvOCMd963KK93Upq21TyD16eGaCa2RMQreFEVy64dEW54IVRaX3LkQsUjoGYMfu4u1ol8iMJr7cX5ioFQtifoj3MlMr-e3S26A0tqjAXudRdAqCTLdAxrsbY-M_qWvHMJ4XDCyUAdNQeCLuZsrGmlgaV",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuC1M2gfJmvWePpJwZ1thavOORmL1oBOnSmYcCiR7bRdLiU209wgps0efHzGJWxiiJIuajLS6R4hscyS127qnx2PIY8iIa1MZzQSCBuZBInewpc_-TnCBOWZ-GgWjtTyh0YWrQaW8E0UUs9yj_EZXEO34dtoSmPwIZ6QdJq29NGE2KtlImqS1G2frC0exdtBskrcEzCfsD218NTvFiLRZHM-V82gUeD7e76a2absA3RAff_Ox92kMOOR",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuB2Ht1P5c3rjzPuh2iVi6ZtbGhNwudAV3ZMNc7gNxNlKCZK6YSALUELOcA6TFyVEfDTREwL6cpsCGELCJlTv8w7rIkZ5hGG4V4JEMyeDuhJ2pdAI-6Yq8TT3lW4OQLTH0iLh1_gqCRwNVgI2tU4CPX_OlAYtOpC9GycIWp5ObbkJ8WaIe3az2GN5NP7qTJ7yLfkroYnUZ6QGr0Fnrzj0ndQiOAU-UsMx91ND6CB5o46C1WatLywdo5a",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAB-LGsWYXl6HHnal-RsgwTwtbuLT_ot41AdrSeaqHRG_vI4GN-HmQxbMVmF0LanFhggqt-y7-rFIFZ5Dyqc243AjU7dCRaDUr8FNL5wLDop8xv_gxrLCgpmOUkQNuPiJFxOVsGHN5lW2RV5rhwHvbGb4EdFNMgrBIQjMQYPLH0JO5-MiTZMclT94oShiX4vjPrKQl6FM6J7T5Nm5uQCSlsilgHzmSVJprXQqOrFsrOmrKtkhi_y7I9",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDQP5r6IB39HvyOeEaR4a4itWx-QJnatYSo9hvi7c-nbS8TVfDJTuv6Ax97Bn4ohsOTaMwRlgyVfByWZnyqEziaJrg0MkFMkgE1pVYgxl_N9T6kK0Hk8OWI4eI5gbxQ79IsUgPkTG-YW9vqt516Jl1-WBqRZwfxqLT83JwZYml4dM9avOEJCxtiLhxha2Q4m5zRXcCccwmB-fCvDZZ7rpzPei-SrN9LWS3Axo5qC2LxlHn2FBnEkT6J",
  ];

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - startX;
    setRotationDeg((prev) => prev + delta * 0.8);
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: qty,
    });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2400);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: qty,
    });
    setIsCartOpen(true);
  };

  // Related products
  const relatedProducts = COMPONENTS_CATALOG.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="flex flex-col w-full min-h-screen bg-background pt-24 pb-20">
      {/* Floating Added to Cart Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-space-md bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-xl animate-in slide-in-from-bottom duration-300">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              check
            </span>
          </div>
          <div>
            <p className="font-label-md text-label-md font-bold">Added to Cart!</p>
            <p className="font-body-sm text-body-sm text-surface-variant">
              {product.name} (x{qty})
            </p>
          </div>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-margin w-full">
        {/* Breadcrumb Hierarchy */}
        <nav aria-label="Breadcrumb" className="py-space-md flex items-center gap-space-xs font-label-md text-label-md text-secondary">
          <Link className="hover:text-primary transition-colors flex items-center gap-1" href="/">
            <span className="material-symbols-outlined text-base">home</span>
            <span>Home</span>
          </Link>
          <span className="material-symbols-outlined text-sm text-tertiary">chevron_right</span>
          <Link className="hover:text-primary transition-colors" href={`/catalog?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>
          <span className="material-symbols-outlined text-sm text-tertiary">chevron_right</span>
          <span className="text-on-surface font-semibold">{product.name}</span>
        </nav>

        {/* Top Showcase: Two Column Technical Command Center */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start pb-space-xl">
          {/* Left Column: Precision Hardware Viewport & Gallery (7 cols) */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-space-md">
            {/* Vertical Thumbnails Track */}
            <div className="flex md:flex-col gap-space-sm overflow-x-auto md:overflow-visible pb-2 md:pb-0 shrink-0">
              {thumbnails.map((src, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedThumb(idx);
                    setViewerMode("photo");
                  }}
                  className={`w-16 h-16 rounded-lg bg-surface-container-lowest p-1.5 flex items-center justify-center shadow-sm transition-all focus:outline-none ${
                    selectedThumb === idx && viewerMode === "photo"
                      ? "ring-2 ring-primary-container bg-surface-container"
                      : "hover:bg-surface-container-low"
                  }`}
                >
                  <img className="w-full h-full object-contain rounded" src={src} alt={`Angle ${idx + 1}`} />
                </button>
              ))}
            </div>

            {/* Main Recessed Viewport Frame */}
            <div className="relative flex-1 bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm flex flex-col items-center justify-center p-space-lg group min-h-[460px] md:min-h-[520px]">
              <div className="absolute inset-0 bg-gradient-to-b from-surface-container-low/40 via-surface-container-lowest to-surface-container-low/20 pointer-events-none" />
              <div className="absolute w-72 h-72 rounded-full bg-primary-container/10 filter blur-3xl -top-10 -right-10 pointer-events-none" />

              {/* Top Interactive Pill Controls */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-1.5 bg-surface-container-lowest/90 backdrop-blur-md px-space-xs py-1 rounded-full shadow-sm">
                  <button
                    onClick={() => setViewerMode("photo")}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider transition-all ${
                      viewerMode === "photo"
                        ? "text-on-surface bg-surface-container font-bold"
                        : "text-secondary hover:text-on-surface"
                    }`}
                  >
                    2D Spec
                  </button>
                  <button
                    onClick={() => setViewerMode("360")}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider transition-all flex items-center gap-1 ${
                      viewerMode === "360"
                        ? "text-on-surface bg-surface-container font-bold"
                        : "text-secondary hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">360</span>
                    <span>360° Spin</span>
                  </button>
                  <button
                    onClick={() => setViewerMode("pinout")}
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm uppercase tracking-wider transition-all flex items-center gap-1 ${
                      viewerMode === "pinout"
                        ? "text-on-surface bg-surface-container font-bold"
                        : "text-secondary hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">memory</span>
                    <span>Pin Map</span>
                  </button>
                </div>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="w-9 h-9 rounded-full bg-surface-container-lowest shadow-sm flex items-center justify-center text-secondary hover:text-primary transition-colors"
                >
                  <span
                    className={`material-symbols-outlined text-lg ${isWishlisted ? "text-error" : ""}`}
                    style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    favorite
                  </span>
                </button>
              </div>

              {/* Center Stage Component Canvas */}
              <div
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="relative z-0 w-full h-full flex items-center justify-center transition-transform duration-300 cursor-grab active:cursor-grabbing select-none"
              >
                {viewerMode === "pinout" ? (
                  /* SVG Pinout Connector Wire Map */
                  <div className="relative w-full h-full max-w-md max-h-80 flex items-center justify-center p-4">
                    <svg className="w-full h-full pointer-events-none drop-shadow-md" viewBox="0 0 400 320">
                      <rect fill="#1b1c1e" height="240" opacity="0.9" rx="8" width="140" x="130" y="40" />
                      <rect fill="#5e5e64" height="110" rx="4" width="100" x="150" y="80" />
                      <text fill="#ffdbcc" fontFamily="Space Grotesk" fontSize="12" fontWeight="bold" textAnchor="middle" x="200" y="140">
                        ESP-WROOM-32
                      </text>
                      {/* Left Pins */}
                      <g fill="#ff6a00">
                        <circle cx="120" cy="60" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="60" y2="60" />
                        <circle cx="120" cy="90" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="90" y2="90" />
                        <circle cx="120" cy="120" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="120" y2="120" />
                        <circle cx="120" cy="150" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="150" y2="150" />
                        <circle cx="120" cy="180" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="180" y2="180" />
                        <circle cx="120" cy="210" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="210" y2="210" />
                        <circle cx="120" cy="240" r="4" /><line stroke="#ff6a00" strokeWidth="1.5" x1="120" x2="70" y1="240" y2="240" />
                      </g>
                      {/* Right Pins */}
                      <g fill="#5e5e64">
                        <circle cx="280" cy="60" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="60" y2="60" />
                        <circle cx="280" cy="90" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="90" y2="90" />
                        <circle cx="280" cy="120" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="120" y2="120" />
                        <circle cx="280" cy="150" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="150" y2="150" />
                        <circle cx="280" cy="180" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="180" y2="180" />
                        <circle cx="280" cy="210" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="210" y2="210" />
                        <circle cx="280" cy="240" r="4" /><line stroke="#8e7164" strokeWidth="1.5" x1="280" x2="330" y1="240" y2="240" />
                      </g>
                      {/* Labels */}
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="63">3V3 POWER</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="93">EN (RESET)</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="123">VP / GPIO36</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="153">VN / GPIO39</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="183">D34 / ADC1_6</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="213">D35 / ADC1_7</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="end" x="65" y="243">GND</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="start" x="335" y="63">VIN (5V INPUT)</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="start" x="335" y="93">GND GROUND</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="start" x="335" y="123">D13 / SPID</text>
                      <text fill="#161c27" fontFamily="Space Grotesk" fontSize="9" fontWeight="600" textAnchor="start" x="335" y="153">D12 / SPICLK</text>
                    </svg>
                  </div>
                ) : (
                  <img
                    style={viewerMode === "360" ? { transform: `rotateY(${rotationDeg}deg)` } : undefined}
                    className="max-h-[380px] w-auto object-contain transition-all duration-300 drop-shadow-2xl pointer-events-none"
                    src={thumbnails[selectedThumb]}
                    alt={product.name}
                  />
                )}
              </div>

              {viewerMode === "360" && (
                <div className="absolute bottom-4 bg-surface-container-lowest/80 backdrop-blur-md px-space-sm py-1 rounded-full shadow-sm flex items-center gap-1.5 pointer-events-none">
                  <span className="material-symbols-outlined text-sm text-primary animate-spin">sync</span>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">
                    Drag horizontally to rotate 360°
                  </span>
                </div>
              )}

              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface-variant font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                  38 Pin ESP-WROOM-32
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Buy Box & Engineering Specs (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-primary-container/15 text-primary font-label-sm text-label-sm uppercase tracking-wider font-bold">
                    {product.badge || "Bestseller"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface font-label-sm text-label-sm uppercase tracking-wider font-bold">
                    NodeMCU Series
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-tertiary">SKU: {product.sku}</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-1">
                {product.name}
              </h1>
              <p className="font-body-md text-body-md text-secondary">
                {product.specs}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-space-sm py-1">
              <div className="flex items-center text-primary-container">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                    star
                  </span>
                ))}
              </div>
              <span className="font-label-md text-label-md font-bold text-on-surface">{product.rating}</span>
              <span className="text-tertiary font-body-sm text-body-sm">· ({product.reviewCount || 2418} verified maker reviews)</span>
            </div>

            {/* Pricing Block */}
            <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-baseline gap-space-sm">
                <span className="font-headline-xl text-headline-xl text-on-surface tracking-tight font-bold">₹{product.price}</span>
                {product.originalPrice && (
                  <span className="font-headline-sm text-headline-sm text-tertiary line-through">₹{product.originalPrice}</span>
                )}
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-fixed font-label-sm text-label-sm uppercase tracking-wider font-bold">
                  43% OFF
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-secondary">
                Taxes included. Bulk tier discounts available for universities &amp; lab setups.
              </p>
            </div>

            {/* Micro Tech Specification Pill Matrix */}
            <div className="grid grid-cols-2 gap-space-xs">
              <div className="p-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-xl">speed</span>
                <div>
                  <div className="font-label-sm text-label-sm uppercase text-secondary">Core Clock</div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Dual 240MHz</div>
                </div>
              </div>
              <div className="p-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-xl">wifi</span>
                <div>
                  <div className="font-label-sm text-label-sm uppercase text-secondary">Wireless</div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">Wi-Fi + BLE 4.2</div>
                </div>
              </div>
              <div className="p-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-xl">power</span>
                <div>
                  <div className="font-label-sm text-label-sm uppercase text-secondary">Standby</div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">5μA Deep Sleep</div>
                </div>
              </div>
              <div className="p-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-xl">account_tree</span>
                <div>
                  <div className="font-label-sm text-label-sm uppercase text-secondary">Form Factor</div>
                  <div className="font-label-md text-label-md text-on-surface font-bold">38 GPIO Pins</div>
                </div>
              </div>
            </div>

            {/* Quantity & Procurement Actions */}
            <div className="flex flex-col gap-space-sm mt-space-xs">
              <div className="flex items-center gap-space-sm">
                <div className="flex items-center bg-surface-container rounded-lg p-1">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-md bg-surface-container-lowest shadow-sm flex items-center justify-center text-on-surface hover:text-primary transition-all active:scale-95"
                  >
                    <span className="material-symbols-outlined text-base">remove</span>
                  </button>
                  <input
                    className="w-12 text-center bg-transparent font-label-lg text-label-lg font-bold text-on-surface select-none"
                    readOnly
                    type="text"
                    value={qty}
                  />
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-md bg-surface-container-lowest shadow-sm flex items-center justify-center text-on-surface hover:text-primary transition-all active:scale-95"
                  >
                    <span className="material-symbols-outlined text-base">add</span>
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-primary-container text-on-primary-fixed py-3.5 px-space-md rounded-lg font-label-lg text-label-lg font-bold flex items-center justify-center gap-space-xs shadow-[0_0_28px_-4px_rgba(255,106,0,0.35)] hover:shadow-[0_0_36px_-2px_rgba(255,106,0,0.5)] transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-xl">shopping_bag</span>
                  <span>Add To Cart</span>
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                className="w-full bg-surface-container-lowest hover:bg-surface-container-low text-on-surface py-3 px-space-md rounded-lg font-label-lg text-label-lg font-bold transition-all active:scale-[0.98] shadow-sm flex items-center justify-center gap-space-xs"
              >
                <span className="material-symbols-outlined text-xl text-primary">bolt</span>
                <span>Instant Buy Now</span>
              </button>
            </div>

            {/* Inventory Status */}
            <div className="flex items-center gap-space-sm py-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-container opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-container" />
              </span>
              <span className="font-label-md text-label-md text-on-surface font-bold">
                In Stock &bull; Ships within 24 hrs from Bangalore Hub
              </span>
            </div>
          </div>
        </section>

        {/* Deep Dive Engineering Tabs */}
        <section className="w-full bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm mb-space-xl">
          <div className="flex items-center gap-space-md border-b border-surface-container pb-space-sm overflow-x-auto">
            {(["overview", "specs", "pinout", "datasheet", "reviews"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`font-label-lg text-label-lg pb-space-xs border-b-2 capitalize transition-colors font-bold ${
                  activeTab === tab
                    ? "text-primary border-primary"
                    : "text-secondary hover:text-on-surface border-transparent"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="py-space-lg">
            {activeTab === "overview" && (
              <div className="space-y-4 max-w-3xl">
                <h3 className="font-headline-sm text-lg font-bold text-on-surface">Product Overview</h3>
                <p className="font-body-md text-sm text-secondary leading-relaxed">{product.description}</p>
                <div className="space-y-2 pt-2">
                  <h4 className="font-label-md text-xs uppercase tracking-wider text-primary font-bold">What&apos;s Included</h4>
                  <ul className="list-disc list-inside space-y-1 text-xs text-secondary">
                    {product.whatsIncluded?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
                {Object.entries(product.techSpecs || {}).map(([key, val]) => (
                  <div key={key} className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-xs">
                    <span className="font-bold text-secondary uppercase">{key}</span>
                    <span className="font-bold text-on-surface">{val}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "pinout" && (
              <div className="space-y-4">
                <h3 className="font-headline-sm text-lg font-bold text-on-surface">Pin Configuration Map</h3>
                <p className="text-xs text-secondary">All GPIO pins support PWM, ADC, SPI, and I2C hardware peripherals.</p>
                <div className="p-4 bg-surface-container-low rounded-xl overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-surface-container">
                        <th className="py-2">Pin #</th>
                        <th className="py-2">Pin Name</th>
                        <th className="py-2">Type</th>
                        <th className="py-2">Primary Functions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container text-secondary">
                      <tr><td className="py-2">1</td><td>3V3</td><td>Power</td><td>3.3V Output from LDO Regulator</td></tr>
                      <tr><td className="py-2">2</td><td>EN</td><td>Input</td><td>Chip Enable / Reset Switch</td></tr>
                      <tr><td className="py-2">3</td><td>VP / GPIO36</td><td>Input Only</td><td>ADC1_CH0, RTC GPIO 0</td></tr>
                      <tr><td className="py-2">4</td><td>VN / GPIO39</td><td>Input Only</td><td>ADC1_CH3, RTC GPIO 3</td></tr>
                      <tr><td className="py-2">5</td><td>GPIO34</td><td>Input Only</td><td>ADC1_CH6</td></tr>
                      <tr><td className="py-2">6</td><td>GND</td><td>Power</td><td>Ground Reference</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "datasheet" && (
              <div className="p-6 bg-surface-container-low rounded-xl space-y-3 max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-3xl text-primary">picture_as_pdf</span>
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">Official Manufacturer Datasheet (PDF)</h4>
                    <p className="text-xs text-secondary">Espressif Systems Technical Reference Manual v4.2</p>
                  </div>
                </div>
                {product.datasheetUrl && (
                  <a
                    href={product.datasheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container text-on-primary-fixed rounded-lg text-xs font-bold shadow-sm"
                  >
                    <span>Download Datasheet PDF</span>
                    <span className="material-symbols-outlined text-sm">download</span>
                  </a>
                )}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-4 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold font-headline-md">{product.rating}</span>
                  <div className="text-xs text-secondary">
                    Based on {product.reviewCount || 2400} verified engineering customer purchases.
                  </div>
                </div>
                <div className="space-y-3 divide-y divide-surface-container text-xs">
                  <div className="pt-3">
                    <div className="flex items-center justify-between font-bold text-on-surface">
                      <span>Ananya Sharma (Robotics Lab Lead)</span>
                      <span className="text-emerald-600">✓ Verified Buyer</span>
                    </div>
                    <p className="text-secondary mt-1">
                      Tested all 30 pin headers with oscilloscope and logic analyzer. CP2102 chip initialized instantly on Ubuntu and macOS without any driver headaches.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* You May Also Like Section */}
        <section className="space-y-4">
          <h2 className="font-headline-md text-xl font-bold text-on-surface">You May Also Need</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/product/${rel.id}`}
                className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-all group block"
              >
                <div className="w-full aspect-square bg-surface-container-low rounded-lg p-3 flex items-center justify-center mb-2">
                  <img src={rel.image} alt={rel.name} className="max-h-full max-w-full object-contain" />
                </div>
                <h4 className="font-bold text-xs text-on-surface truncate group-hover:text-primary transition-colors">
                  {rel.name}
                </h4>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-sm text-on-surface">₹{rel.price}</span>
                  <span className="text-[10px] text-primary font-bold">View Specs &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
