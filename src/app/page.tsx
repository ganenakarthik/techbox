"use client";

import React, { useState } from "react";
import Link from "next/link";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

const categories = [
  { id: "Electronics", name: "Electronics", count: "120+ products", icon: "⚡" },
  { id: "Microcontrollers", name: "Microcontrollers", count: "230+ products", icon: "🎛️" },
  { id: "Sensors", name: "Sensors", count: "180+ products", icon: "📡" },
  { id: "Modules", name: "Modules", count: "140+ products", icon: "🧩" },
  { id: "Connectors", name: "Connectors", count: "180+ products", icon: "🔌" },
  { id: "ICs", name: "ICs & Chips", count: "530+ products", icon: "💾" },
  { id: "Power", name: "Power & Batts", count: "230+ products", icon: "🔋" },
  { id: "Tools", name: "Tools & Fab", count: "120+ products", icon: "🛠️" },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [sourcingPart, setSourcingPart] = useState("");
  const [sourcingQty, setSourcingQty] = useState("");
  const [sourcingDesc, setSourcingDesc] = useState("");
  const [sourcingSent, setSourcingSent] = useState(false);

  // Dynamic filter logic
  const filteredProducts = COMPONENTS_CATALOG.filter((item) => {
    if (selectedFilter === "All") return true;
    if (selectedFilter === "Microcontrollers") {
      return item.category === "Microcontrollers" || item.category === "Development Boards";
    }
    if (selectedFilter === "Sensors") {
      return item.category === "Sensors";
    }
    if (selectedFilter === "Motors") {
      return item.category === "Motors";
    }
    if (selectedFilter === "PCB Fab") {
      return item.category === "Passives & Connectors";
    }
    if (selectedFilter === "3D Printing") {
      return item.category === "3D Printing";
    }
    return true;
  });

  const handleSourcingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSourcingSent(true);
    setTimeout(() => {
      setSourcingPart("");
      setSourcingQty("");
      setSourcingDesc("");
      setSourcingSent(false);
    }, 4000);
  };

  return (
    <div className="space-y-10 sm:space-y-16 pb-20 sm:pb-16 pt-2 sm:pt-4">
      {/* 1. Hero Section (Matches Reference media_1791349848075.jpg) */}
      <section className="wrap">
        <div className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-br from-neutral-50 via-white to-orange-50/40 p-6 sm:p-10 lg:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 text-[var(--accent)] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <span>Engineering Hardware Store</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-neutral-900 leading-[1.08]">
                Everything for <br className="hidden sm:inline" />
                your <span className="text-[var(--accent)]">project.</span>
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 max-w-lg leading-relaxed">
                Find the exact parts, components and hardware you need. Build, repair, innovate &mdash; with Partsly.
              </p>

              {/* Quick Search Input */}
              <div className="pt-2 max-w-lg">
                <Link
                  href="/catalog"
                  className="flex items-center justify-between gap-3 rounded-full border border-neutral-300 bg-white px-4 sm:px-5 py-3 text-xs sm:text-sm text-neutral-500 shadow-sm hover:border-[var(--accent)] hover:shadow transition-all group"
                >
                  <div className="flex items-center gap-3 truncate">
                    <svg className="w-4 h-4 text-neutral-400 group-hover:text-[var(--accent)] transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                    </svg>
                    <span className="truncate">Search components, modules, ICs, tools...</span>
                  </div>
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--accent)] text-white shrink-0 group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </span>
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Same-Day Dispatch Across India
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  100% Genuine Certified Stock
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  GST Invoicing for Startups
                </span>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden border border-neutral-200/80 shadow-md bg-white">
                <img
                  src="/hero-team.jpg"
                  alt="Partsly Hardware Engineering Lab"
                  className="w-full h-64 sm:h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                  <div className="text-white">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Robotics &amp; IoT Lab</div>
                    <div className="text-sm font-semibold">Four engineers building with genuine Partsly components</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Categories Row (Panel 1 in Reference media_1791349848075.jpg) */}
      <section className="wrap">
        <div className="flex items-center justify-between pb-3 sm:pb-4">
          <h2 className="text-lg sm:text-xl font-bold text-neutral-900">Explore by Category</h2>
          <Link href="/catalog" className="text-xs font-bold text-[var(--accent)] hover:underline">
            All categories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog?category=${encodeURIComponent(cat.id)}`}
              className="flex flex-col items-center justify-center text-center p-3 sm:p-4 rounded-2xl border border-neutral-200/80 bg-white hover:border-[var(--accent)] hover:shadow-sm transition-all group"
            >
              <span className="text-2xl sm:text-3xl mb-1.5 transition-transform group-hover:scale-110">
                {cat.icon}
              </span>
              <span className="text-xs font-bold text-neutral-900 group-hover:text-[var(--accent)] transition-colors truncate w-full">
                {cat.name}
              </span>
              <span className="text-[10px] text-neutral-500 mt-0.5">
                {cat.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Popular Components Product Grid (Panel 1 & 2 in Reference media_1791349848075.jpg) */}
      <section className="wrap space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">Popular Components</h2>
            <p className="text-xs text-neutral-500">In-stock hardware ready for instant dispatch</p>
          </div>
          <Link href="/catalog" className="text-xs font-bold text-[var(--accent)] hover:underline">
            View all ({COMPONENTS_CATALOG.length}) &rarr;
          </Link>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          {["All", "Microcontrollers", "Sensors", "Motors", "PCB Fab", "3D Printing"].map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full font-bold transition-all text-xs border ${
                selectedFilter === filter
                  ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm"
                  : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* 2-Column on Mobile, 4-Column on Desktop Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => {
            const isFav = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
                className="rounded-2xl border border-neutral-200/80 bg-white p-3 sm:p-4 flex flex-col justify-between hover:shadow-md hover:border-neutral-300 transition-all relative group"
              >
                {/* Top: Wishlist + Badge */}
                <div className="flex items-center justify-between mb-2">
                  <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5">
                    {product.stock}
                  </span>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="p-1 rounded-full text-neutral-400 hover:text-red-500 transition-colors"
                    aria-label="Wishlist"
                  >
                    <svg className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : "fill-none stroke-current stroke-2"}`} viewBox="0 0 24 24">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </div>

                {/* Center Image */}
                <Link href={`/product/${product.id}`} className="block my-2 overflow-hidden rounded-xl bg-neutral-50 h-32 sm:h-44 flex items-center justify-center p-2">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                {/* Info */}
                <div className="space-y-1 pt-1">
                  <div className="text-[10px] text-neutral-500 font-semibold uppercase tracking-wider truncate">
                    {product.manufacturer}
                  </div>
                  <Link href={`/product/${product.id}`}>
                    <h3 className="text-xs sm:text-sm font-bold text-neutral-900 line-clamp-2 hover:text-[var(--accent)] transition-colors leading-snug">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-1 text-[11px] text-amber-500 font-semibold pt-0.5">
                    <span>★</span>
                    <span>{product.rating}</span>
                    <span className="text-neutral-400">({product.reviewCount})</span>
                  </div>
                </div>

                {/* Bottom: Price + Quick Add Button */}
                <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-100">
                  <div>
                    <div className="text-base sm:text-lg font-black text-neutral-900">
                      ₹{product.price}
                    </div>
                    {product.originalPrice && (
                      <div className="text-[10px] text-neutral-400 line-through">
                        ₹{product.originalPrice}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        specs: product.specs,
                        image: product.image,
                      })
                    }
                    className="w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center hover:bg-[var(--accent-hover)] active:scale-95 transition-all shadow-sm"
                    aria-label={`Add ${product.name} to cart`}
                  >
                    <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Our Services (Panel 5 in Reference media_1791349848075.jpg) */}
      <section className="wrap space-y-4 sm:space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">Our Services</h2>
          <p className="text-xs sm:text-sm text-neutral-500">More than just components. We help you build.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* PCB Card */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6 space-y-4 hover:shadow-md transition-all">
            <div className="h-36 rounded-xl overflow-hidden bg-neutral-100">
              <img src="/products/pcb-fab.jpg" alt="PCB Manufacturing" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-neutral-900">PCB Manufacturing</h3>
              <p className="text-xs text-neutral-500">
                From prototype to production. Instant Gerber file upload, 2-layer &amp; 4-layer FR-4 circuit boards with electrical flying probe test.
              </p>
            </div>
            <Link
              href="/pcb"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
            >
              <span>Get Quote</span>
              <span>&rarr;</span>
            </Link>
          </div>

          {/* 3D Printing Card */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6 space-y-4 hover:shadow-md transition-all">
            <div className="h-36 rounded-xl overflow-hidden bg-neutral-100">
              <img src="/products/petg-filament.jpg" alt="3D Printing & Enclosures" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-neutral-900">3D Printing</h3>
              <p className="text-xs text-neutral-500">
                Custom parts &amp; enclosures. Precision SLA tough resin, PETG, PLA and engineering filaments for drone brackets and IoT sensor cases.
              </p>
            </div>
            <Link
              href="/3d-printing"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
            >
              <span>Get Quote</span>
              <span>&rarr;</span>
            </Link>
          </div>

          {/* Sourcing Card */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6 space-y-4 hover:shadow-md transition-all">
            <div className="h-36 rounded-xl overflow-hidden bg-neutral-100">
              <img src="/hero-components.png" alt="BOM Sourcing" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-neutral-900">Project Sourcing &amp; BOM</h3>
              <p className="text-xs text-neutral-500">
                Rare parts &amp; bulk orders. Upload your spreadsheet Bill of Materials (BOM) to leverage our authorized distributor network with GST invoicing.
              </p>
            </div>
            <Link
              href="/sourcing"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
            >
              <span>Request</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Can't Find What You Need? Sourcing Form (Panel 7 in Reference media_1791349848075.jpg) */}
      <section className="wrap">
        <div className="rounded-3xl border border-neutral-200/80 bg-gradient-to-br from-neutral-50 via-white to-orange-50/30 p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-xl sm:text-3xl font-black text-neutral-900">Can&apos;t find what you need?</h2>
            <p className="text-xs sm:text-sm text-neutral-600">
              Tell us what you&apos;re looking for. We&apos;ll check our factory supplier network and get back to you with competitive pricing in 24 hours.
            </p>

            {sourcingSent ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800">
                ✓ Sourcing request submitted! Our procurement engineering desk will contact you shortly.
              </div>
            ) : (
              <form onSubmit={handleSourcingSubmit} className="pt-2 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Part Number / Component Name
                    </label>
                    <input
                      type="text"
                      value={sourcingPart}
                      onChange={(e) => setSourcingPart(e.target.value)}
                      placeholder="e.g. STM32F401RET6 or ESP32-S3-WROOM"
                      required
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-neutral-900 focus:border-[var(--accent)] focus:outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Required Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={sourcingQty}
                      onChange={(e) => setSourcingQty(e.target.value)}
                      placeholder="e.g. 50"
                      required
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-neutral-900 focus:border-[var(--accent)] focus:outline-none shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Description &amp; Specifications (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={sourcingDesc}
                    onChange={(e) => setSourcingDesc(e.target.value)}
                    placeholder="Package footprint (QFP64), target budget, or required lead time..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs text-neutral-900 focus:border-[var(--accent)] focus:outline-none shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)] transition-all shadow-sm"
                >
                  Request Sourcing &rarr;
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
