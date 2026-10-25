"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  "Power",
  "Tools & Accessories",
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
  "TowerPro",
  "StepperOnline",
  "Texas Instruments",
  "Maxim Integrated",
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [productsList, setProductsList] = useState<ComponentItem[]>(COMPONENTS_CATALOG);

  // Initialize from searchParams if present
  const initialCategory = searchParams.get("category") || "All Categories";
  const initialQuery = searchParams.get("q") || "";
  const isWishlistOnly = searchParams.get("wishlist") === "true";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync with searchParams if URL changes
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== selectedCategory) {
      setSelectedCategory(cat);
    }
    const q = searchParams.get("q");
    if (q !== null && q !== searchQuery) {
      setSearchQuery(q);
    }
  }, [searchParams]);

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
    setToastMessage(`Added "${product.name}" to cart!`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleBuyNow = (product: ComponentItem) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    window.location.href = "/cart";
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

  if (isWishlistOnly) {
    filtered = filtered.filter((p) => wishlist.includes(p.id));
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
            <span className="text-[#101010] font-bold">
              {isWishlistOnly ? "My Wishlist" : selectedCategory}
            </span>
            <span className="hidden sm:inline">({filtered.length} components available)</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Express Pan-India Dispatch Active</span>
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
                  setSearchQuery("");
                  setSelectedBrands([]);
                  setMinPrice(0);
                  setMaxPrice(10000);
                  setInStockOnly(false);
                  setMinRating(0);
                }}
                className="text-[11px] font-['Space_Grotesk'] text-[#ff6a00] hover:underline font-semibold cursor-pointer"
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
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-['Space_Grotesk'] transition-colors flex items-center justify-between cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#ff6a00]/10 text-[#a14000] font-bold"
                        : "text-[#5e5e64] hover:text-[#101010] hover:bg-[#f8f9fb]"
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <span className="text-xs font-bold text-[#ff6a00]">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter Slider */}
            <div className="space-y-2 pt-3 border-t border-[#e7e9ed]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-['Space_Grotesk'] font-bold uppercase tracking-wider text-[#101010]">
                  Price Range (₹)
                </h4>
                <span className="text-xs font-mono font-bold text-[#101010]">₹{minPrice} - ₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#ff6a00] cursor-pointer"
              />
              {/* Quick Price Range Brackets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: "Under ₹200", min: 0, max: 200 },
                  { label: "₹200 - ₹500", min: 200, max: 500 },
                  { label: "₹500 - ₹1,500", min: 500, max: 1500 },
                  { label: "Over ₹1,500", min: 1500, max: 10000 },
                ].map((range) => (
                  <button
                    key={range.label}
                    onClick={() => {
                      setMinPrice(range.min);
                      setMaxPrice(range.max);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                      minPrice === range.min && maxPrice === range.max
                        ? "bg-[#ff6a00] text-white border-[#ff6a00]"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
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
                    className={`flex items-center gap-2 w-full text-left py-1 px-2 rounded-lg transition-colors cursor-pointer ${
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
              <div className="space-y-1.5 text-xs font-['Space_Grotesk'] max-h-56 overflow-y-auto">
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
          {/* MAIN RESULTS AREA (AMAZON / FLIPKART STYLE PRODUCT GRID & TOOLBAR)        */}
          {/* ========================================================================= */}
          <main className="lg:col-span-9 w-full">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-[#e7e9ed]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="lg:hidden px-3 py-1.5 border border-[#e7e9ed] rounded-xl text-xs font-['Space_Grotesk'] font-bold flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base">tune</span>
                  <span>Filters</span>
                </button>
                <div className="text-xs font-['Space_Grotesk'] text-[#5e5e64]">
                  Showing <strong className="text-[#101010]">{filtered.length}</strong> of{" "}
                  <strong className="text-[#101010]">{productsList.length}</strong> components
                  {searchQuery && (
                    <span> for &quot;<strong className="text-[#101010]">{searchQuery}</strong>&quot;</span>
                  )}
                </div>
              </div>

              {/* Sort Dropdown & View Mode */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-['Space_Grotesk']">
                  <span className="text-[#5e5e64] hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-[#e7e9ed] rounded-xl px-3 py-1.5 text-xs font-['Space_Grotesk'] font-semibold text-[#101010] bg-white focus:outline-none focus:border-[#ff6a00] cursor-pointer"
                  >
                    <option value="popular">Featured / Most Popular</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Customer Rating</option>
                  </select>
                </div>

                {/* View Mode Toggle */}
                <div className="hidden sm:flex items-center border border-[#e7e9ed] rounded-xl overflow-hidden p-0.5 bg-[#f8f9fb]">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "grid" ? "bg-white shadow-2xs text-[#ff6a00]" : "text-[#5e5e64]"
                    }`}
                    title="Grid View"
                  >
                    <span className="material-symbols-outlined text-base block">grid_view</span>
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "list" ? "bg-white shadow-2xs text-[#ff6a00]" : "text-[#5e5e64]"
                    }`}
                    title="List View"
                  >
                    <span className="material-symbols-outlined text-base block">view_list</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Filters Drawer */}
            {showMobileFilters && (
              <div className="lg:hidden bg-[#f8f9fb] border border-[#e7e9ed] rounded-2xl p-4 mb-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-['Space_Grotesk'] font-bold text-sm">Filter Options</span>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="text-xs text-[#ff6a00] font-bold"
                  >
                    Close &times;
                  </button>
                </div>
                <div>
                  <span className="text-xs font-bold block mb-1">Category</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full bg-white border border-[#e7e9ed] rounded-xl px-3 py-2 text-xs"
                  >
                    {CATEGORIES_LIST.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Results Grid / List */}
            {filtered.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-[#e7e9ed] space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FFF2E8] text-[#ff6a00] flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl">inventory_2</span>
                </div>
                <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#101010]">
                  No components match your active filters
                </h3>
                <p className="text-xs text-[#5e5e64] max-w-sm mx-auto">
                  Try clearing your brand selections, expanding the price range slider, or searching for broader terms like &quot;ESP32&quot; or &quot;Sensor&quot;.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory("All Categories");
                    setSearchQuery("");
                    setSelectedBrands([]);
                    setMinPrice(0);
                    setMaxPrice(10000);
                  }}
                  className="px-4 py-2 bg-[#ff6a00] text-white rounded-xl text-xs font-['Space_Grotesk'] font-bold shadow-sm"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              /* Commercial Grid View (Amazon / Flipkart Style) */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((item) => {
                  const discount = item.originalPrice
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : null;

                  return (
                    <div
                      key={item.id}
                      className="group bg-white rounded-2xl p-4 border border-[#e7e9ed] hover:border-[#ff6a00]/40 shadow-2xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative"
                    >
                      {/* Wishlist Button */}
                      <button
                        onClick={() => toggleWishlist(item.id)}
                        className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors z-10 ${
                          wishlist.includes(item.id)
                            ? "text-red-500 bg-red-50"
                            : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                        }`}
                        title="Save to Wishlist"
                      >
                        <span className="material-symbols-outlined text-lg">
                          {wishlist.includes(item.id) ? "favorite" : "favorite_border"}
                        </span>
                      </button>

                      <div className="space-y-2">
                        {/* Image */}
                        <Link href={`/product/${item.id}`} className="block">
                          <div className="w-full h-44 bg-[#f8f9fb] rounded-xl p-3 flex items-center justify-center overflow-hidden border border-[#e7e9ed] group-hover:scale-[1.02] transition-transform">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain mix-blend-multiply"
                              loading="lazy"
                            />
                          </div>
                        </Link>

                        {/* Manufacturer & Badge */}
                        <div className="flex items-center justify-between text-[11px] font-['Space_Grotesk']">
                          <span className="text-[#5e5e64] truncate max-w-[140px]">{item.manufacturer}</span>
                          {item.badge && (
                            <span className="bg-[#FFF2E8] text-[#ff6a00] text-[10px] font-bold px-2 py-0.5 rounded-md">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <Link href={`/product/${item.id}`}>
                          <h3 className="font-['Space_Grotesk'] text-sm font-bold text-[#101010] line-clamp-2 group-hover:text-[#ff6a00] transition-colors leading-snug min-h-[2.5rem]">
                            {item.name}
                          </h3>
                        </Link>

                        {/* Specs */}
                        <p className="text-xs text-[#5e5e64] line-clamp-1">{item.specs}</p>

                        {/* Ratings & Price */}
                        <div className="pt-1.5 flex items-baseline justify-between">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-['Space_Grotesk'] text-lg font-bold text-[#101010] font-mono">
                              ₹{item.price.toLocaleString("en-IN")}
                            </span>
                            {item.originalPrice && (
                              <span className="text-xs text-neutral-400 line-through font-mono">
                                ₹{item.originalPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                            {discount && (
                              <span className="text-[11px] font-bold text-emerald-600 font-['Space_Grotesk']">
                                {discount}% off
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-[#5e5e64]">
                            <span className="text-amber-500 font-bold">★</span>
                            <span className="font-bold text-[#101010] font-['Space_Grotesk']">{item.rating || 4.7}</span>
                            <span>({(item as any).reviews || "1.2k"})</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 pt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>FREE Delivery over ₹499</span>
                        </div>
                      </div>

                      {/* Dual CTA: Add to Cart & Buy Now */}
                      <div className="pt-3 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="py-2.5 px-2 bg-[#ff6a00] hover:bg-[#e05c00] active:scale-95 text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">shopping_cart</span>
                          <span>Cart</span>
                        </button>
                        <button
                          onClick={() => handleBuyNow(item)}
                          className="py-2.5 px-2 bg-[#101010] hover:bg-neutral-800 active:scale-95 text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">flash_on</span>
                          <span>Buy Now</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Commercial List View (Flipkart Style) */
              <div className="flex flex-col gap-3">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-white rounded-2xl p-4 border border-[#e7e9ed] shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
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

                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                      <div className="text-right">
                        <div className="font-['Space_Grotesk'] text-lg font-bold text-[#101010] font-mono">
                          ₹{item.price.toLocaleString("en-IN")}
                        </div>
                        {item.originalPrice && (
                          <div className="text-xs text-neutral-400 line-through font-mono">
                            ₹{item.originalPrice.toLocaleString("en-IN")}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="px-3 py-2 bg-[#ff6a00] hover:bg-[#e05c00] text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all active:scale-95 shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">shopping_cart</span>
                          <span>Add</span>
                        </button>
                        <button
                          onClick={() => handleBuyNow(item)}
                          className="px-3 py-2 bg-[#101010] hover:bg-neutral-800 text-white rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-all active:scale-95 shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">flash_on</span>
                          <span>Buy Now</span>
                        </button>
                      </div>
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

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center p-12">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-[#ff6a00] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-['Space_Grotesk'] text-gray-500">Loading catalog...</p>
          </div>
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
