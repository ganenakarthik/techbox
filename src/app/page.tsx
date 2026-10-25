"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Play,
  Truck,
  ShieldCheck,
  Headphones,
  Lock,
  Heart,
  Star,
  ShoppingCart,
  Sparkles,
  Bot,
  Layers,
  ChevronRight,
  Compass,
  Cpu,
  Zap,
} from "lucide-react";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { useCart } from "@/context/CartContext";
import { RexAssistantModal } from "@/components/RexAssistantModal";

const CATEGORIES = [
  { id: "Development Boards", name: "Development Boards", image: "/products/esp32-devkit.jpg", active: true },
  { id: "Sensors", name: "Sensors", image: "/products/dht11.jpg", active: false },
  { id: "Modules", name: "Modules", image: "/products/bme280.jpg", active: false },
  { id: "Microcontrollers", name: "Microcontrollers", image: "/products/raspberry-pi-pico.jpg", active: false },
  { id: "Motors", name: "Motors & Drivers", image: "/products/nema17.jpg", active: false },
  { id: "Displays", name: "Displays", image: "/products/esp32-cam.jpg", active: false },
  { id: "Power", name: "Power", image: "/products/lm2596.jpg", active: false },
  { id: "Tools", name: "Tools & Accessories", image: "/products/sg90.jpg", active: false },
];

export default function HomePage() {
  const { addToCart, wishlist, toggleWishlist, setIsCartOpen } = useCart();
  const [activeTrendingTab, setActiveTrendingTab] = useState<"Popular" | "New Arrivals" | "Best Sellers">("Popular");
  const [isRexOpen, setIsRexOpen] = useState(false);
  const [addedItemNotice, setAddedItemNotice] = useState<string | null>(null);

  // 3D Perspective Tilt on Mouse Movement for Hero ESP32
  const [rotateX, setRotateX] = useState(12);
  const [rotateY, setRotateY] = useState(-18);
  const heroCardRef = useRef<HTMLDivElement>(null);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroCardRef.current) return;
    const rect = heroCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const normX = x / (rect.width / 2);
    const normY = y / (rect.height / 2);
    setRotateY(normX * 22);
    setRotateX(-normY * 20 + 8);
  };

  const handleHeroMouseLeave = () => {
    setRotateX(12);
    setRotateY(-18);
  };

  // Featured Trending Products
  const trendingProducts = COMPONENTS_CATALOG.filter((item) => {
    if (activeTrendingTab === "Popular") {
      return (
        item.id === "esp32-devkit-v1" ||
        item.id === "arduino-uno-r3" ||
        item.id === "hc-sr04-ultrasonic" ||
        item.id === "dht11-sensor-module" ||
        item.id === "nema17-stepper-motor"
      );
    }
    if (activeTrendingTab === "New Arrivals") {
      return (
        item.id === "raspberry-pi-pico-w" ||
        item.id === "bme280-sensor-module" ||
        item.id === "esp32-cam-ov2640" ||
        item.id === "petg-filament-1kg" ||
        item.id === "esp32-wroom-32d"
      );
    }
    // Best Sellers
    return (
      item.id === "esp32-devkit-v1" ||
      item.id === "arduino-uno-r3" ||
      item.id === "raspberry-pi-4-model-b" ||
      item.id === "l298n-motor-driver-module" ||
      item.id === "sg90-micro-servo-motor"
    );
  });

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      specs: product.specs,
      image: product.image,
      quantity: 1,
    });
    setAddedItemNotice(product.name);
    setTimeout(() => setAddedItemNotice(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#101010]">
      {/* ========================================================================= */}
      {/* 1. CINEMATIC DARK HERO SECTION (#08090B)                                   */}
      {/* ========================================================================= */}
      <section className="relative bg-[#08090B] text-white overflow-hidden pt-8 pb-16 sm:pb-24 border-b border-white/10">
        {/* Glow Gradients & Ambient Dust */}
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-[#FF6A00]/25 to-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] bg-[#FF6A00]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,106,0,0.08)_0%,transparent_60%)] pointer-events-none" />

        <div className="wrap relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[520px]">
            {/* Left Hero Typography & Actions */}
            <div className="lg:col-span-7 space-y-6">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-[#FF6A00] uppercase">
                <span>Build</span>
                <span>•</span>
                <span>Create</span>
                <span>•</span>
                <span>Innovate</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.08]">
                Everything you need <br />
                to <span className="text-[#FF6A00] drop-shadow-[0_0_35px_rgba(255,106,0,0.4)]">build your ideas.</span>
              </h1>

              {/* Supporting Text */}
              <p className="text-sm sm:text-base text-neutral-400 max-w-xl leading-relaxed">
                Premium electronic components, development boards, sensors, modules and more &mdash; all in one place. Fast doorstep delivery and factory-direct quality guaranteed.
              </p>

              {/* Call to Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/catalog"
                  className="flex items-center gap-2 rounded-full bg-[#FF6A00] px-7 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-[#E55F00] transition-all shadow-[0_4px_20px_rgba(255,106,0,0.35)] hover:scale-105"
                >
                  <span>Explore Components</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={() => setIsRexOpen(true)}
                  className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-6 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-white/10 hover:border-white/30 transition-all backdrop-blur-md"
                >
                  <Bot className="w-4 h-4 text-[#FF6A00]" />
                  <span>Ask Rex AI Assistant</span>
                </button>
              </div>
            </div>

            {/* Right Hero 3D Electronics Showcase */}
            <div
              className="lg:col-span-5 flex items-center justify-center relative perspective-container"
              ref={heroCardRef}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
            >
              {/* Platform Base Glow */}
              <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center">
                {/* Glowing Concentric Orbital Energy Rings */}
                <div className="absolute w-[340px] h-[340px] rounded-full border border-[#FF6A00]/25 animate-spin-slow pointer-events-none" />
                <div className="absolute w-[280px] h-[280px] rounded-full border border-dashed border-[#FF6A00]/30 animate-spin-slow [animation-direction:reverse] pointer-events-none" />
                
                {/* Metallic Pedestal Base */}
                <div className="absolute bottom-4 w-64 h-16 rounded-[100%] bg-gradient-to-b from-neutral-800 via-neutral-900 to-black border border-[#FF6A00]/40 shadow-[0_0_50px_rgba(255,106,0,0.4)] flex items-center justify-center pointer-events-none">
                  <div className="w-56 h-12 rounded-[100%] border border-[#FF6A00]/50 bg-gradient-to-tr from-black via-neutral-900 to-[#FF6A00]/20" />
                </div>

                {/* Floating Interactive 3D ESP32 Development Board */}
                <div
                  className="relative z-20 w-64 h-64 float-3d-card flex items-center justify-center cursor-grab active:cursor-grabbing"
                  style={{
                    transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                  }}
                >
                  <img
                    src="/products/esp32-devkit.jpg"
                    alt="ESP32 Development Board"
                    className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(255,106,0,0.4)] select-none pointer-events-none"
                  />
                </div>

                {/* Floating Spec Badge Card (Matches Reference Image) */}
                <div className="absolute -top-4 right-0 z-30 rounded-2xl border border-white/15 bg-[#12151D]/90 backdrop-blur-xl p-3.5 shadow-2xl text-left space-y-1.5 w-44">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">ESP32</span>
                    <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
                  </div>
                  <ul className="text-[10px] text-neutral-300 space-y-1 font-medium">
                    <li className="flex items-center gap-1.5 text-neutral-300">
                      <span className="text-[#FF6A00]">•</span>
                      <span>Wi-Fi + Bluetooth</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-neutral-300">
                      <span className="text-[#FF6A00]">•</span>
                      <span>Dual Core 240MHz</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-neutral-300">
                      <span className="text-[#FF6A00]">•</span>
                      <span>Low Power</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Bar (Pan India Delivery, 100% Genuine, Expert Support, Secure Payments) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 mt-12 border-t border-white/10 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6A00]/15 text-[#FF6A00] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">Pan India Delivery</div>
                <div className="text-[11px] text-neutral-400">Fast & Reliable Dispatch</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6A00]/15 text-[#FF6A00] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">100% Genuine</div>
                <div className="text-[11px] text-neutral-400">Factory Authorized Sellers</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6A00]/15 text-[#FF6A00] flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">Expert Support</div>
                <div className="text-[11px] text-neutral-400">Build with Confidence</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6A00]/15 text-[#FF6A00] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">Secure Payments</div>
                <div className="text-[11px] text-neutral-400">UPI, Cards & NetBanking</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SHOP BY CATEGORY CAROUSEL (CLEAN WHITE INTERFACE)                      */}
      {/* ========================================================================= */}
      <section className="wrap py-10 sm:py-14 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-black text-[#101010] tracking-tight">
            Shop by Category
          </h2>
          <Link
            href="/catalog"
            className="text-xs sm:text-sm font-bold text-[#FF6A00] hover:text-[#E55F00] transition-colors flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Categories Horizontal Carousel */}
        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog?category=${encodeURIComponent(cat.id)}`}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl min-w-[125px] sm:min-w-[140px] aspect-square transition-all group shrink-0 ${
                cat.active
                  ? "bg-white border-2 border-[#FF6A00] shadow-md shadow-[#FF6A00]/10"
                  : "bg-white border border-[#E7E9ED] hover:border-[#FF6A00]/40 hover:shadow-sm"
              }`}
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center p-1.5 rounded-xl bg-[#F8F9FA] group-hover:scale-105 transition-transform duration-200">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
              </div>
              <span className="text-xs font-bold text-[#101010] text-center mt-2.5 group-hover:text-[#FF6A00] transition-colors line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. TRENDING NOW SECTION & PROMO CARD (Matches Reference Image)             */}
      {/* ========================================================================= */}
      <section className="wrap py-4 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <h2 className="text-xl sm:text-2xl font-black text-[#101010] tracking-tight">
              Trending Now
            </h2>
            <div className="flex items-center gap-4 text-xs sm:text-sm font-bold">
              {(["Popular", "New Arrivals", "Best Sellers"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTrendingTab(tab)}
                  className={`relative py-1 transition-colors ${
                    activeTrendingTab === tab ? "text-[#FF6A00]" : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <span>{tab}</span>
                  {activeTrendingTab === tab && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#FF6A00] rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/catalog"
            className="text-xs sm:text-sm font-bold text-[#FF6A00] hover:text-[#E55F00] transition-colors flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {trendingProducts.map((product) => {
            const isWishlisted = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E7E9ED] bg-white p-3.5 shadow-sm hover:border-[#FF6A00]/40 hover:shadow-md transition-all group"
              >
                <div>
                  {/* Top image box with wishlist button */}
                  <div className="relative w-full aspect-square rounded-xl bg-[#F8F9FA] p-3 flex items-center justify-center overflow-hidden">
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm shadow-sm transition-colors ${
                        isWishlisted ? "text-red-500" : "text-neutral-400 hover:text-red-500"
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-red-500" : ""}`} />
                    </button>
                    <Link href={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </Link>
                  </div>

                  {/* Title & Short Spec */}
                  <div className="mt-3 space-y-1">
                    <Link href={`/product/${product.id}`}>
                      <h3 className="text-xs font-bold text-[#101010] line-clamp-1 group-hover:text-[#FF6A00] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-[11px] text-neutral-500 line-clamp-1">{product.specs}</p>
                    
                    {/* Price and Rating */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="text-xs font-black text-[#101010]">
                        ₹{product.price}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
                        <Star className="w-3 h-3 fill-amber-500" />
                        <span>{product.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={() => handleAddToCart(product)}
                  className="w-full mt-3 rounded-xl bg-[#FF6A00] py-2 text-[11px] font-bold text-white hover:bg-[#E55F00] transition-colors shadow-sm flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-3 h-3" />
                  <span>Add to Cart</span>
                </button>
              </div>
            );
          })}

          {/* Build Smarter with Partsly Rover Promo Card (Matches Reference Mockup) */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#121622] via-[#0D1018] to-black border border-white/10 p-4 text-white shadow-sm overflow-hidden relative group">
            <div className="space-y-1.5 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6A00]">
                Maker Lab
              </span>
              <h3 className="text-sm font-black tracking-tight text-white leading-snug">
                Build Smarter with Partsly
              </h3>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                Thousands of components. Endless possibilities.
              </p>
            </div>

            <div className="relative my-3 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-[#FF6A00]/20 blur-xl absolute" />
              <img
                src="/products/l298n.jpg"
                alt="Robotics Project Rover"
                className="w-20 h-20 object-contain group-hover:scale-105 transition-transform duration-300 relative z-10 filter drop-shadow-[0_0_15px_rgba(255,106,0,0.4)]"
              />
            </div>

            <Link
              href="/projects"
              className="relative z-10 w-full rounded-xl bg-[#FF6A00] py-2 text-[11px] font-bold text-white text-center hover:bg-[#E55F00] transition-colors"
            >
              Explore Projects →
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. REX AI ASSISTANT PROMO BANNER (Matches Reference Bottom-Right Mockup)  */}
      {/* ========================================================================= */}
      <section className="wrap py-10 sm:py-14">
        <div className="relative rounded-3xl bg-[#08090B] border border-white/10 p-8 sm:p-12 text-white overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-[#FF6A00]/15 rounded-full blur-[120px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FF6A00] flex items-center justify-center text-white font-black text-sm">
                  R
                </div>
                <span className="font-bold text-lg text-white">Rex</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                More than just a chatbot.
              </h2>
              <p className="text-sm text-neutral-400 max-w-lg leading-relaxed">
                Your personal AI assistant, built for makers, engineers and dreamers. Designed specifically for electronics component discovery and circuit design.
              </p>

              {/* Feature Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-center gap-2.5 text-xs text-neutral-300">
                  <span className="w-5 h-5 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] flex items-center justify-center font-bold text-xs">✓</span>
                  <span>Find the right components</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-neutral-300">
                  <span className="w-5 h-5 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] flex items-center justify-center font-bold text-xs">✓</span>
                  <span>Get project ideas & guidance</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-neutral-300">
                  <span className="w-5 h-5 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] flex items-center justify-center font-bold text-xs">✓</span>
                  <span>Answer technical questions</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-neutral-300">
                  <span className="w-5 h-5 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] flex items-center justify-center font-bold text-xs">✓</span>
                  <span>Control your PC (future)</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setIsRexOpen(true)}
                  className="flex items-center gap-2 rounded-full bg-[#FF6A00] px-7 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#E55F00] transition-colors shadow-lg shadow-[#FF6A00]/20"
                >
                  <span>Start Chatting</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] text-neutral-500 flex items-center gap-2 pt-1 font-mono">
                <span>Powered by Partsly AI</span>
                <span>•</span>
                <span>Fast Real-Time API</span>
                <span>•</span>
                <span>Private & Secure</span>
              </div>
            </div>

            {/* Glowing 3D Rex Orb Centerpiece */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center w-72 h-72">
                <div className="absolute w-64 h-64 rounded-full border border-[#FF6A00]/20 animate-spin-slow" />
                <div className="absolute w-52 h-52 rounded-full border border-dashed border-[#FF6A00]/30 animate-spin-slow [animation-direction:reverse]" />
                <div className="absolute w-44 h-44 rounded-full bg-[#FF6A00]/30 blur-2xl animate-pulse" />
                
                {/* 3D Orb */}
                <div
                  onClick={() => setIsRexOpen(true)}
                  className="relative w-32 h-32 rounded-full bg-gradient-to-tr from-[#E05000] via-[#FF6A00] to-[#FFB067] shadow-[0_0_50px_rgba(255,106,0,0.7)] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-3.5 h-5 bg-neutral-950 rounded-full" />
                    <div className="w-3.5 h-5 bg-neutral-950 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. "FROM COMPONENT TO CREATION" LIFESTYLE SHOWCASE (Reference Image)       */}
      {/* ========================================================================= */}
      <section className="wrap pb-16 sm:pb-24">
        <div className="relative rounded-3xl bg-white border border-[#E7E9ED] p-8 sm:p-12 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6A00]">
                Engineering Excellence
              </span>
              <h2 className="text-3xl sm:text-5xl font-black text-[#101010] tracking-tight leading-tight">
                From component <br />
                to creation.
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Partsly is your trusted partner in building the future. Whether you are hacking a prototype on breadboards or deploying commercial embedded devices, our parts give you the performance you demand.
              </p>
              <div className="pt-2">
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6A00] px-7 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#E55F00] transition-colors shadow-sm"
                >
                  <span>Explore Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md border border-[#E7E9ED]">
                <img
                  src="/hero-team.jpg"
                  alt="Maker Workstation"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-[#E7E9ED] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-black text-[#101010] italic">
              <span>Build. Learn. Create.</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#FF6A00] flex items-center justify-center text-white">
                <Zap className="w-3.5 h-3.5 fill-white stroke-white" />
              </div>
              <span className="text-xs font-bold text-[#101010]">Partsly Hardware Network</span>
            </div>
          </div>
        </div>
      </section>

      {/* Added to cart notification popup */}
      {addedItemNotice && (
        <div className="fixed bottom-20 sm:bottom-6 right-6 z-50 rounded-2xl bg-[#101010] border border-white/10 text-white px-5 py-3 shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
          <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse" />
          <span className="text-xs font-medium">Added to cart: <strong className="text-white font-bold">{addedItemNotice}</strong></span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="text-xs font-bold text-[#FF6A00] underline ml-2"
          >
            View Cart
          </button>
        </div>
      )}

      {/* Global Rex Modal */}
      <RexAssistantModal isOpen={isRexOpen} onClose={() => setIsRexOpen(false)} />
    </div>
  );
}
