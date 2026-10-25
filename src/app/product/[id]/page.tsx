"use client";

import React, { use, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  ShoppingCart,
  Share2,
  CheckCircle2,
  ArrowRight,
  FileText,
  Cpu,
  Layers,
  Sparkles,
  Maximize2,
  Compass,
  Zap,
} from "lucide-react";
import { getProductById, COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const product = getProductById(resolvedParams.id);
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();

  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "pinout" | "datasheet" | "reviews">("overview");
  const [is3DMode, setIs3DMode] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState(false);

  if (!product) {
    return (
      <div className="wrap py-24 text-center space-y-4">
        <h2 className="text-2xl font-black text-[#101010]">Component Not Found</h2>
        <p className="text-sm text-neutral-500">The component ID &quot;{resolvedParams.id}&quot; does not exist in our catalog.</p>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6A00] px-6 py-3 text-xs font-bold text-white hover:bg-[#E55F00]"
        >
          Return to Components Catalog →
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const displayImage = selectedImage || product.image;

  // Alternate angles / thumbnails
  const thumbnails = [
    product.image,
    "/products/esp32-devkit.jpg",
    "/products/esp32-wroom.jpg",
    "/products/arduino-uno.jpg",
  ];

  // 360° Drag Rotation logic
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
      quantity: 1,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setIsCartOpen(true);
  };

  // Related Products
  const relatedProducts = COMPONENTS_CATALOG.filter((p) => p.id !== product.id).slice(0, 4);

  // Discount percentage
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 43;

  return (
    <div className="min-h-screen bg-white text-[#101010] pb-24">
      {/* Breadcrumbs (Matches Reference Image) */}
      <div className="wrap py-4 border-b border-[#E7E9ED]">
        <nav className="flex items-center gap-2 text-xs text-neutral-500">
          <Link href="/" className="hover:text-[#101010]">Home</Link>
          <span>&gt;</span>
          <Link href={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#101010]">
            {product.category}
          </Link>
          <span>&gt;</span>
          <span className="font-bold text-[#101010] truncate max-w-xs">{product.name}</span>
        </nav>
      </div>

      <div className="wrap py-8 sm:py-12 space-y-14">
        {/* Top Product Showcase (Gallery + Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left: Gallery & 360 Interactive View (col-span-6) */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4 items-start">
            {/* Thumbnail vertical rail */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto no-scrollbar shrink-0">
              {thumbnails.map((imgSrc, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedImage(imgSrc);
                    setIs3DMode(false);
                  }}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border p-1 bg-[#F8F9FA] transition-all overflow-hidden ${
                    displayImage === imgSrc && !is3DMode
                      ? "border-[#FF6A00] ring-2 ring-[#FF6A00]/20 shadow-sm"
                      : "border-[#E7E9ED] hover:border-neutral-400"
                  }`}
                >
                  <img src={imgSrc} alt={`Angle ${idx + 1}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>

            {/* Main Image Stage */}
            <div className="relative flex-1 w-full aspect-square rounded-3xl bg-[#F8F9FA] border border-[#E7E9ED] p-8 flex items-center justify-center overflow-hidden">
              {/* Wishlist Top Right */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white shadow-sm border border-[#E7E9ED] transition-colors ${
                  isWishlisted ? "text-red-500" : "text-neutral-400 hover:text-red-500"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-red-500" : ""}`} />
              </button>

              {/* 360° Mode or Normal Image */}
              {is3DMode ? (
                <div
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className="w-full h-full flex flex-col items-center justify-center cursor-ew-resize select-none"
                >
                  <div
                    className="w-full h-full flex items-center justify-center transition-transform"
                    style={{ transform: `rotateY(${rotationDeg}deg)` }}
                  >
                    <img
                      src={displayImage}
                      alt={product.name}
                      className="w-full h-full object-contain filter drop-shadow-xl pointer-events-none"
                    />
                  </div>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 text-white text-[11px] font-bold px-3 py-1 rounded-full backdrop-blur-md">
                    ⇄ Drag horizontally to rotate 360°
                  </div>
                </div>
              ) : (
                <img
                  src={displayImage}
                  alt={product.name}
                  className="w-full h-full object-contain filter drop-shadow-md transition-transform duration-300 hover:scale-105"
                />
              )}

              {/* 360° 3D View Toggle Button (Matches Reference Mockup) */}
              <button
                onClick={() => setIs3DMode(!is3DMode)}
                className={`absolute bottom-4 right-4 z-20 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm border ${
                  is3DMode
                    ? "bg-[#FF6A00] text-white border-[#FF6A00]"
                    : "bg-white text-neutral-800 border-[#E7E9ED] hover:border-[#FF6A00]"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>360° 3D View</span>
              </button>
            </div>
          </div>

          {/* Right: Product Details & Buying Actions (col-span-6) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-black text-[#101010] tracking-tight leading-tight">
                {product.name}
              </h1>
              <p className="text-sm font-semibold text-neutral-500">{product.specs.split(",")[0]}</p>

              {/* Rating & Badge */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-1 text-amber-500 text-xs font-black">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    ))}
                  </div>
                  <span className="ml-1 text-neutral-800 font-bold">{product.rating}</span>
                  <span className="text-neutral-400 font-normal">({product.reviewCount || 2400} reviews)</span>
                </div>

                <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                  {product.badge || "Bestseller"}
                </span>
              </div>
            </div>

            {/* Price Lockup */}
            <div className="flex items-baseline gap-3 pt-1 border-t border-[#E7E9ED]">
              <span className="text-3xl font-black text-[#101010] font-mono">
                ₹{product.price}
              </span>
              {product.originalPrice && (
                <span className="text-base text-neutral-400 line-through font-mono">
                  ₹{product.originalPrice}
                </span>
              )}
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                {discountPercent}% OFF
              </span>
            </div>

            {/* Description Paragraph */}
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {product.description}
            </p>

            {/* Tech Feature Pills (Matches Reference Mockup) */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E7E9ED]">
                <Cpu className="w-4 h-4 text-[#FF6A00]" />
                <span className="font-semibold text-neutral-800 truncate">Dual Core 240MHz</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E7E9ED]">
                <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                <span className="font-semibold text-neutral-800 truncate">Wi-Fi + Bluetooth</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E7E9ED]">
                <Zap className="w-4 h-4 text-[#FF6A00]" />
                <span className="font-semibold text-neutral-800 truncate">Low Power Sleep</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E7E9ED]">
                <Layers className="w-4 h-4 text-[#FF6A00]" />
                <span className="font-semibold text-neutral-800 truncate">38 Multi-Function GPIO</span>
              </div>
            </div>

            {/* Buying Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#FF6A00] py-4 text-sm font-bold text-white hover:bg-[#E55F00] transition-colors shadow-md hover:shadow-lg"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="w-full rounded-2xl border-2 border-[#FF6A00] bg-white py-3.5 text-sm font-bold text-[#FF6A00] hover:bg-[#FF6A00]/5 transition-colors"
              >
                Buy Now
              </button>
            </div>

            {/* In-Stock & Dispatch Line */}
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>In Stock • Ships in 24 hrs across India</span>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E7E9ED] text-[11px] text-neutral-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Genuine</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6A00]" />
                <span>Secure Payment</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
                <span>7-Day DOA Return</span>
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* TABS SECTION (Overview, Specifications, Pinout, Datasheet, Reviews)   */}
        {/* ===================================================================== */}
        <div className="border-t border-[#E7E9ED] pt-8 space-y-6">
          <div className="flex items-center gap-6 border-b border-[#E7E9ED] overflow-x-auto no-scrollbar pb-1 text-xs sm:text-sm font-bold">
            {(["overview", "specs", "pinout", "datasheet", "reviews"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`capitalize pb-3 relative transition-colors ${
                  activeTab === tab ? "text-[#FF6A00]" : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                <span>{tab}</span>
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF6A00] rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Overview Tab Content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs sm:text-sm leading-relaxed">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#101010]">Key Features</h3>
                <ul className="space-y-2 text-neutral-600">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6A00] font-bold">•</span>
                    <span>Dual-core Xtensa 32-bit LX6 processor running up to 240 MHz.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6A00] font-bold">•</span>
                    <span>Integrated 802.11 b/g/n Wi-Fi transceiver (up to 150 Mbps).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6A00] font-bold">•</span>
                    <span>Bluetooth v4.2 BR/EDR and Bluetooth Low Energy (BLE) specification.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6A00] font-bold">•</span>
                    <span>On-board CP2102 / CH340 USB-UART bridge with micro-USB interface.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6A00] font-bold">•</span>
                    <span>Breadboard-ready dual in-line 38-pin pinout configuration.</span>
                  </li>
                </ul>
              </div>

              {/* Specifications Table */}
              <div className="rounded-2xl border border-[#E7E9ED] bg-[#F8F9FA] p-5 space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#101010]">Technical Specs</h3>
                <div className="space-y-2 divide-y divide-[#E7E9ED] text-xs">
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Processor</span>
                    <span className="font-semibold text-neutral-900">ESP32-D0WDQ6 Dual-Core</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Clock Speed</span>
                    <span className="font-semibold text-neutral-900">240 MHz</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Wi-Fi</span>
                    <span className="font-semibold text-neutral-900">802.11 b/g/n</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Bluetooth</span>
                    <span className="font-semibold text-neutral-900">v4.2 / BLE</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Operating Voltage</span>
                    <span className="font-semibold text-neutral-900">3.0V &ndash; 3.6V (5V USB)</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500">Flash Memory</span>
                    <span className="font-semibold text-neutral-900">4MB SPI Flash</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="rounded-2xl border border-[#E7E9ED] p-6 bg-[#F8F9FA] space-y-4 text-xs sm:text-sm">
              <h3 className="font-bold text-[#101010]">Complete Silicon Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(product.techSpecs || {}).map(([k, v]) => (
                  <div key={k} className="p-3 bg-white rounded-xl border border-[#E7E9ED]">
                    <div className="text-[11px] font-bold text-neutral-400 uppercase">{k}</div>
                    <div className="text-xs font-semibold text-neutral-900 mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "pinout" && (
            <div className="rounded-2xl border border-[#E7E9ED] p-6 bg-[#F8F9FA] space-y-4 text-xs sm:text-sm">
              <h3 className="font-bold text-[#101010]">ESP32 NodeMCU-32S Header Pinout</h3>
              <p className="text-neutral-600">
                The board exposes 38 GPIO pins arranged in two 19-pin rails. All logic levels operate at 3.3V. ADC channels are on GPIO32-39.
              </p>
              <div className="p-4 bg-white rounded-xl border border-[#E7E9ED] font-mono text-xs space-y-1 text-neutral-700">
                <div>▸ Left Rail: 3V3, EN, VP (GPIO36), VN (GPIO39), D34, D35, D32, D33, D25, D26, D27, D14, D12, GND, D13, D9, D10, D11, 5V (VIN)</div>
                <div>▸ Right Rail: GND, D23 (MOSI), D22 (SCL), TX0, RX0, D21 (SDA), D19 (MISO), D18 (SCK), D5, D17, D16, D4, D0, D2, D15, D8, D7, D6, CLK</div>
              </div>
            </div>
          )}

          {activeTab === "datasheet" && (
            <div className="rounded-2xl border border-[#E7E9ED] p-6 bg-[#F8F9FA] space-y-4 text-xs sm:text-sm">
              <h3 className="font-bold text-[#101010]">Verified Manufacturer Technical Datasheet</h3>
              <p className="text-neutral-600">Official technical documentation from Espressif Systems.</p>
              <a
                href={product.datasheetUrl || "https://www.espressif.com"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6A00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E55F00]"
              >
                <FileText className="w-4 h-4" />
                <span>Open PDF Technical Datasheet &rarr;</span>
              </a>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="rounded-2xl border border-[#E7E9ED] p-6 bg-[#F8F9FA] space-y-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#101010]">Customer Verification Reviews</h3>
                <span className="text-amber-500 font-bold">★ 4.8 / 5.0 (2,400+ Verified Buyers)</span>
              </div>
              <div className="space-y-3">
                <div className="p-4 bg-white rounded-xl border border-[#E7E9ED] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-900">Arjun Sharma (IIT Madras)</span>
                    <span className="text-amber-500 text-xs">★★★★★</span>
                  </div>
                  <p className="text-neutral-600 text-xs">
                    Genuine CP2102 chip, flashed with ESP-IDF without any bootloader issues. Wi-Fi range is phenomenal.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* "YOU MAY ALSO LIKE" RELATED COMPONENTS (Matches Reference Mockup)     */}
        {/* ===================================================================== */}
        <div className="space-y-6 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-black text-[#101010]">You may also like</h3>
            <Link href="/catalog" className="text-xs font-bold text-[#FF6A00] hover:text-[#E55F00] flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/product/${rel.id}`}
                className="rounded-2xl border border-[#E7E9ED] bg-white p-4 shadow-sm hover:border-[#FF6A00]/50 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-full aspect-square rounded-xl bg-[#F8F9FA] p-3 flex items-center justify-center">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-[#101010] line-clamp-1 group-hover:text-[#FF6A00] transition-colors">
                      {rel.name}
                    </h4>
                    <div className="text-xs font-mono font-bold text-[#101010]">₹{rel.price}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Added Toast */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-[#101010] text-white px-5 py-3 shadow-2xl flex items-center gap-2 border border-white/10 animate-in slide-in-from-bottom duration-200">
          <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
          <span className="text-xs font-medium">Added to cart: <strong className="font-bold text-white">{product.name}</strong></span>
        </div>
      )}
    </div>
  );
}
