"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { COMPONENTS_CATALOG, filterProducts, ComponentItem } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";

const CATEGORIES_LIST = [
  "All Categories",
  "Development Boards",
  "Sensors",
  "Modules",
  "Microcontrollers",
  "Motors",
  "Displays",
  "Passives & Connectors",
];

const BRANDS_LIST = [
  "Espressif Systems",
  "Arduino",
  "Raspberry Pi",
  "STMicroelectronics",
  "Bosch Sensortec",
  "InvenSense",
  "Ai-Thinker",
  "Aosong Electronics",
];

export default function CatalogPage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [productsList, setProductsList] = useState<ComponentItem[]>(COMPONENTS_CATALOG);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(3000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleAddToCart = (product: ComponentItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setToastMessage(`Added ${product.name} to Cart`);
    setTimeout(() => setToastMessage(null), 2500);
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

  if (selectedBrands.length > 0) {
    filtered = filtered.filter((p) => selectedBrands.includes(p.manufacturer));
  }

  return (
    <div className="w-full bg-[#FFFFFF] min-h-screen text-[#101010] antialiased pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#101010] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom duration-300">
          <span className="material-symbols-outlined text-[#ff6a00]">check_circle</span>
          <span className="text-xs font-['Space_Grotesk'] font-bold">{toastMessage}</span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="text-[11px] text-[#ff6a00] font-bold underline ml-2"
          >
            Open Cart
          </button>
        </div>
      )}

      {/* Top Breadcrumb & Status Ribbon */}
      <div className="border-b border-[#e7e9ed] bg-[#f8f9fb] py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex items-center justify-between text-xs font-['Space_Grotesk'] text-[#5e5e64]">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-[#ff6a00]">Home</Link>
            <span>&gt;</span>
            <span className="text-[#101010] font-bold">{selectedCategory}</span>
            <span className="hidden sm:inline">({filtered.length} components available)</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Express Bangalore Dispatch Active</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ========================================================================= */}
          {/* LEFT SIDEBAR: AMAZON / FLIPKART STYLE FACETED FILTERS                     */}
          {/* ========================================================================= */}
          <aside className="lg:col-span-3 hidden lg:flex flex-col gap-6 sticky top-24 pr-4 border-r border-[#e7e9ed]">
            {/* Filter Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#e7e9ed]">
              <div className="flex items-center gap-2 font-['Space_Grotesk'] font-bold text-sm text-[#101010]">
                <span className="material-symbols-outlined text-[#ff6a00] text-lg">tune</span>
                <span>Filters</span>
              </div>
              <button
                onClick={() => {
                  setSelectedCategory("All Categories");
                  setSelectedBrands([]);
                  setMinPrice(0);
                  setMaxPrice(3000);
                  setInStockOnly(false);
                  setMinRating(0);
                }}
                className="text-[11px] font-['Space_Grotesk'] text-[#ff6a00] hover:underline font-semibold"
              >
                Clear All
              </button>
            </div>

            {/* Department / Category Tree */}
            <div className="space-y-2">
              <h4 className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#101010]">
                Department
              </h4>
              <div className="space-y-1 text-xs">
                {CATEGORIES_LIST.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-['Space_Grotesk'] transition-colors flex items-center justify-between ${
                      selectedCategory === cat
                        ? "bg-[#ff6a00]/10 text-[#a14000] font-bold"
                        : "text-[#5e5e64] hover:text-[#101010] hover:bg-[#f8f9fb]"
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <span className="text-xs">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter Slider */}
            <div className="space-y-2 pt-3 border-t border-[#e7e9ed]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#101010]">
                  Price (₹)
                </h4>
                <span className="text-xs font-mono font-bold text-[#101010]">₹{minPrice} - ₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min="0"
                max="3000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#ff6a00] cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] text-[#5e5e64] font-mono">
                <span>₹0</span>
                <span>₹1,500</span>
                <span>₹3,000+</span>
              </div>
            </div>

            {/* In-Stock Only Toggle */}
            <div className="pt-3 border-t border-[#e7e9ed]">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-['Space_Grotesk'] font-semibold text-[#101010]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded accent-[#ff6a00] w-4 h-4 cursor-pointer"
                />
                <span>Include In-Stock Only</span>
              </label>
            </div>

            {/* Customer Rating Filter */}
            <div className="space-y-2 pt-3 border-t border-[#e7e9ed]">
              <h4 className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#101010]">
                Customer Review
              </h4>
              <div className="space-y-1.5 text-xs font-['Space_Grotesk']">
                {[4, 3].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                    className={`flex items-center gap-2 w-full text-left py-1 px-2 rounded-lg transition-colors ${
                      minRating === stars ? "bg-[#ff6a00]/10 font-bold" : "hover:bg-[#f8f9fb]"
                    }`}
                  >
                    <span className="text-amber-500 font-bold">
                      {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                    </span>
                    <span className="text-xs text-[#5e5e64]">&amp; Up</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Manufacturer / Silicon Brand Checkboxes */}
            <div className="space-y-2 pt-3 border-t border-[#e7e9ed]">
              <h4 className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#101010]">
                Silicon Brand
              </h4>
              <div className="space-y-1.5 text-xs font-['Space_Grotesk'] max-h-48 overflow-y-auto">
                {BRANDS_LIST.map((brand) => (
                  <label key={brand} className="flex items-center gap-2 cursor-pointer text-[#5e5e64] hover:text-[#101010]">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded accent-[#ff6a00] w-3.5 h-3.5 cursor-pointer"
                    />
                    <span className="truncate">{brand}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* ========================================================================= */}
          {/* RIGHT PRODUCT RESULTS GRID: HIGH COMMERCIAL DENSITY                       */}
          {/* ========================================================================= */}
          <main className="lg:col-span-9 flex flex-col gap-6">
            {/* Top Toolbar: Search Bar, Results Count, Sorting & View Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#f8f9fb] border border-[#e7e9ed]">
              <div>
                <span className="text-xs font-['Space_Grotesk'] text-[#5e5e64]">
                  Showing <strong className="text-[#101010]">{filtered.length}</strong> matching hardware items
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Mobile Filter Trigger */}
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="lg:hidden flex items-center gap-1 px-3 py-1.5 bg-white border border-[#e7e9ed] rounded-xl text-xs font-['Space_Grotesk'] font-bold"
                >
                  <span className="material-symbols-outlined text-sm">tune</span>
                  <span>Filters</span>
                </button>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-2 text-xs font-['Space_Grotesk']">
                  <span className="text-[#5e5e64]">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-[#e7e9ed] rounded-xl px-3 py-1.5 text-xs text-[#101010] font-semibold focus:outline-none focus:border-[#ff6a00] cursor-pointer"
                  >
                    <option value="popular">Featured / Most Popular</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Customer Rating</option>
                  </select>
                </div>

                {/* Grid / List Mode */}
                <div className="hidden sm:flex items-center bg-white rounded-xl border border-[#e7e9ed] p-0.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === "grid" ? "bg-[#101010] text-white" : "text-[#5e5e64] hover:text-[#101010]"
                    }`}
                    title="Grid View"
                  >
                    <span className="material-symbols-outlined text-base">grid_view</span>
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === "list" ? "bg-[#101010] text-white" : "text-[#5e5e64] hover:text-[#101010]"
                    }`}
                    title="List View"
                  >
                    <span className="material-symbols-outlined text-base">view_list</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Filter Panel */}
            {showMobileFilters && (
              <div className="lg:hidden p-4 bg-[#f8f9fb] rounded-2xl border border-[#e7e9ed] space-y-4 animate-in fade-in duration-200">
                <div className="flex justify-between items-center pb-2 border-b border-[#e7e9ed]">
                  <span className="font-['Space_Grotesk'] font-bold text-sm">Filter Catalog</span>
                  <button onClick={() => setShowMobileFilters(false)} className="text-xs text-[#ff6a00] font-bold">
                    Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {CATEGORIES_LIST.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-['Space_Grotesk'] ${
                        selectedCategory === cat
                          ? "bg-[#ff6a00] text-white border-transparent"
                          : "bg-white border-[#e7e9ed] text-[#5e5e64]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filtered.length === 0 ? (
              <div className="p-12 text-center bg-[#f8f9fb] rounded-3xl border border-[#e7e9ed] space-y-3">
                <span className="material-symbols-outlined text-4xl text-[#ff6a00]">search_off</span>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#101010]">No Components Found</h3>
                <p className="text-xs text-[#5e5e64] max-w-sm mx-auto">
                  Try adjusting your price range or clearing brand filters to see more silicon inventory.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory("All Categories");
                    setSelectedBrands([]);
                    setMinPrice(0);
                    setMaxPrice(3000);
                  }}
                  className="px-4 py-2 bg-[#ff6a00] text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold shadow"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              /* Commercial Grid: 3 Columns */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-white rounded-2xl p-4 border border-[#e7e9ed] shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
                  >
                    {/* Wishlist Button */}
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors z-10 ${
                        wishlist.includes(item.id)
                          ? "text-red-500 bg-red-50"
                          : "text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100"
                      }`}
                      title="Save to Wishlist"
                    >
                      <span className="material-symbols-outlined text-lg">
                        {wishlist.includes(item.id) ? "favorite" : "favorite_border"}
                      </span>
                    </button>

                    {/* Image Area */}
                    <Link
                      href={`/product/${item.id}`}
                      className="w-full h-44 flex items-center justify-center p-3 mb-3 bg-[#f8f9fb] rounded-xl overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    {/* Meta & Pricing */}
                    <div className="space-y-1 mb-3">
                      <div className="text-[10px] font-['Space_Grotesk'] text-[#5e5e64] uppercase tracking-wider">
                        {item.manufacturer}
                      </div>
                      <Link href={`/product/${item.id}`}>
                        <h3 className="font-['Space_Grotesk'] text-sm font-bold text-[#101010] line-clamp-1 group-hover:text-[#ff6a00] transition-colors">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#5e5e64] line-clamp-1">{item.specs}</p>

                      {/* Ratings & Price */}
                      <div className="pt-1.5 flex items-baseline justify-between">
                        <div>
                          <span className="font-['Space_Grotesk'] text-lg font-bold text-[#101010] font-mono">
                            ₹{item.price}
                          </span>
                          <span className="text-xs text-neutral-400 line-through font-mono ml-1.5">
                            ₹{item.price * 2 - 99}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-[#5e5e64]">
                          <span className="text-amber-500 font-bold">★</span>
                          <span className="font-bold text-[#101010] font-['Space_Grotesk']">{item.rating || 4.7}</span>
                          <span>({(item as any).reviews || "1.2k"})</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 pt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>FREE Delivery Tomorrow by 5 PM</span>
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="w-full py-2.5 px-3 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all active:scale-95 shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">shopping_cart</span>
                      <span>Add to Cart</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              /* Commercial List View */
              <div className="flex flex-col gap-3">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-white rounded-2xl p-4 border border-[#e7e9ed] shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <Link
                        href={`/product/${item.id}`}
                        className="w-24 h-24 rounded-xl bg-[#f8f9fb] p-2 flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#e7e9ed]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                        />
                      </Link>
                      <div className="min-w-0 space-y-1">
                        <span className="text-[10px] font-['Space_Grotesk'] text-[#5e5e64] uppercase tracking-wider">
                          {item.manufacturer}
                        </span>
                        <Link href={`/product/${item.id}`}>
                          <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#101010] group-hover:text-[#ff6a00] transition-colors truncate">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-[#5e5e64] line-clamp-1">{item.specs}</p>
                        <div className="text-[11px] text-emerald-700 font-semibold">
                          FREE Express Delivery Available
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                      <div className="text-right">
                        <div className="font-['Space_Grotesk'] text-lg font-bold text-[#101010] font-mono">
                          ₹{item.price}
                        </div>
                        <div className="text-xs text-neutral-400 line-through font-mono">₹{item.price * 2 - 99}</div>
                      </div>

                      <button
                        onClick={() => handleAddToCart(item)}
                        className="px-4 py-2.5 bg-[#ff6a00] hover:bg-[#ff7b1a] text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all active:scale-95 shadow-sm flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-sm">shopping_cart</span>
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
