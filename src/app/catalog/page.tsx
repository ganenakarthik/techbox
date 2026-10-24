"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { COMPONENTS_CATALOG, filterProducts, ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

const categoriesList = [
  "All Categories",
  "Microcontrollers",
  "Development Boards",
  "Sensors",
  "Motors",
  "3D Printing",
  "Passives & Connectors",
];

const manufacturerList = [
  "Espressif Systems",
  "Arduino",
  "Raspberry Pi",
  "STMicroelectronics",
  "InvenSense",
  "Bosch Sensortec",
  "TowerPro",
  "StepperOnline",
  "Ai-Thinker",
  "Aosong Electronics",
  "Partsly Materials",
  "Partsly Fab Labs",
];

export default function CatalogPage() {
  const { addToCart, wishlist, toggleWishlist, pincode } = useCart();
  const [productsList, setProductsList] = useState<ComponentItem[]>(COMPONENTS_CATALOG);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedMfrs, setSelectedMfrs] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    fetch(`/api/products${selectedCategory !== "All Categories" ? `?category=${encodeURIComponent(selectedCategory)}` : ""}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          setProductsList(data.products);
        }
      })
      .catch(() => setProductsList(COMPONENTS_CATALOG));
  }, [selectedCategory]);

  const toggleMfr = (mfr: string) => {
    setSelectedMfrs((prev) =>
      prev.includes(mfr) ? prev.filter((m) => m !== mfr) : [...prev, mfr]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setSelectedMfrs([]);
    setMinPrice(0);
    setMaxPrice(5000);
    setInStockOnly(false);
    setMinRating(0);
    setSortBy("popular");
  };

  let filtered = filterProducts(
    productsList,
    searchQuery,
    selectedCategory,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    sortBy
  );

  if (selectedMfrs.length > 0) {
    filtered = filtered.filter((p) => selectedMfrs.includes(p.manufacturer));
  }

  return (
    <div className="wrap py-6 sm:py-8 space-y-6 pb-20 sm:pb-16">
      {/* Page Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold">
              Delivering to {pincode} India
            </span>
            <span className="text-xs text-neutral-500 hidden sm:inline">&bull; Same-Day Dispatch Available</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 mt-1">
            Hardware Components Catalog
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500">
            100% genuine ICs, Microcontrollers, Sensors, Motors &amp; Prototyping Hardware.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Grid/List View Toggle */}
          <div className="flex rounded-xl border border-neutral-200 bg-neutral-100 p-1 text-xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                viewMode === "grid" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                viewMode === "list" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              List
            </button>
          </div>

          <div className="text-xs font-semibold text-neutral-500">
            Showing <span className="text-[var(--accent)] font-bold">{filtered.length}</span> of {COMPONENTS_CATALOG.length}
          </div>
        </div>
      </div>

      {/* Main Catalog Layout (Sidebar Filters + Catalog Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar Filter Panel */}
        <aside className={`${showMobileFilters ? "block" : "hidden lg:block"} space-y-6 rounded-2xl border border-neutral-200/80 bg-white p-5 h-fit shadow-sm`}>
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Filters</h3>
            <button onClick={resetFilters} className="text-[11px] font-bold text-[var(--accent)] hover:underline">
              Reset All
            </button>
          </div>

          {/* Search Box */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-neutral-600 uppercase">Search</label>
            <input
              type="text"
              placeholder="Name, SKU, IC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-900 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {/* Category Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-neutral-600 uppercase">Category</label>
            <div className="space-y-1">
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-all flex justify-between items-center ${
                    selectedCategory === cat
                      ? "bg-[var(--accent)] text-white font-bold"
                      : "text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  <span>{cat}</span>
                  {selectedCategory === cat && <span>✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-2 border-t border-neutral-100 pt-4">
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-neutral-600 uppercase">Max Price</span>
              <span className="text-[var(--accent)] font-mono">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          {/* Stock Filter Toggle */}
          <div className="border-t border-neutral-100 pt-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-800">In-Stock Only</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)] cursor-pointer"
            />
          </div>

          {/* Manufacturer Filter Checkboxes */}
          <div className="space-y-2 border-t border-neutral-100 pt-4">
            <label className="text-[11px] font-bold text-neutral-600 uppercase">Brand</label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {manufacturerList.map((mfr) => {
                const isSelected = selectedMfrs.includes(mfr);
                return (
                  <label key={mfr} className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleMfr(mfr)}
                      className="accent-[var(--accent)]"
                    />
                    <span>{mfr}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Product Grid */}
        <main className="lg:col-span-3 space-y-4 sm:space-y-6">
          {/* Top Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3 sm:p-4 shadow-sm">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-bold text-neutral-800"
            >
              <span>{showMobileFilters ? "Hide Filters" : "Filters"}</span>
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-neutral-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-800 cursor-pointer focus:outline-none"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">In Stock Qty</option>
              </select>
            </div>
          </div>

          {/* Products Display */}
          {filtered.length === 0 ? (
            <div className="py-16 text-center rounded-2xl border border-neutral-200 bg-white p-8 space-y-3">
              <h3 className="text-base font-bold text-neutral-800">No components match your filter criteria</h3>
              <p className="text-xs text-neutral-500">Try adjusting your price slider or search query.</p>
              <button
                onClick={resetFilters}
                className="mt-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-xs font-bold text-white shadow"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {filtered.map((product) => {
                const isFav = wishlist.includes(product.id);
                return (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-neutral-200/80 bg-white p-3 sm:p-4 flex flex-col justify-between hover:shadow-md hover:border-neutral-300 transition-all relative group"
                  >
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

                    <Link href={`/product/${product.id}`} className="block my-2 overflow-hidden rounded-xl bg-neutral-50 h-32 sm:h-40 flex items-center justify-center p-2">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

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
          ) : (
            <div className="space-y-3">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-sm hover:border-neutral-300 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-xl bg-neutral-50 p-2 border border-neutral-200 flex items-center justify-center shrink-0">
                      <img src={product.image} alt={product.name} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-neutral-500 uppercase">{product.manufacturer} &bull; SKU: {product.sku}</span>
                      <h4 className="text-sm font-bold text-neutral-900 hover:text-[var(--accent)]">
                        <Link href={`/product/${product.id}`}>{product.name}</Link>
                      </h4>
                      <p className="text-xs text-neutral-500 line-clamp-1">{product.specs}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-lg font-black text-neutral-900">₹{product.price}</div>
                      <div className="text-[10px] text-emerald-600 font-bold">In Stock ({product.inStockCount} Pcs)</div>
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
                      className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent-hover)] shadow-sm"
                    >
                      + Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
