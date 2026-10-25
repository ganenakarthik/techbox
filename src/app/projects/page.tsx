"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

interface ProjectRecipe {
  id: string;
  title: string;
  tag: string;
  category: "all" | "esp32" | "nodemcu" | "robotics" | "iot" | "sensors";
  badgeColor: string;
  subtitle: string;
  price: number;
  savings?: string;
  stockText?: string;
  specs: string[];
  image: string;
  buildTime?: string;
  featureBadge?: string;
}

const PROJECT_RECIPES: ProjectRecipe[] = [
  {
    id: "smart-home-monitor",
    title: "Smart Home Monitor",
    tag: "BEGINNER",
    category: "iot",
    badgeColor: "bg-emerald-100 text-emerald-800",
    subtitle: "ESP32 + DHT11 + 0.96\" I2C OLED",
    price: 699,
    savings: "Save 18% Kit Pack",
    specs: ["1x ESP32 CP2102", "1x DHT11 Temp/RH", "1x 128x64 OLED", "10x Jumpers"],
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYYU-wRSE_HrAG3dzQ6bkCcOWx7Mo8MvC9Vz76as7e970hqkmi_2DALuoQVXRbiVjBu9CUkM0FsNpVdsdGOAceoVJPoaeCwwlrHJhxNoxKu8jeq7fd0Cttt8TSsLbF9Yf4S6u5npFqxy5DNgkAexh_hGAOBM98UqLsluXGXlvnfL4uol-AZwTgGqkmcs5Hded2CjtF_imZRai8YW201eh0BGzsxNvvajNgLLXnSK_c8NuFxYPm59T1",
  },
  {
    id: "weather-station-v2",
    title: "Weather Station V2",
    tag: "INTERMEDIATE",
    category: "sensors",
    badgeColor: "bg-amber-100 text-amber-800",
    subtitle: "ESP32 + BMP280 + 16x2 LCD I2C",
    price: 899,
    stockText: "In Stock: 14 Kits",
    buildTime: "45 mins",
    specs: ["1x ESP32 NodeMCU", "1x BMP280 Barometer", "1x 1602 LCD I2C", "Breadboard Mini"],
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsqI12Eoq-dGExbIkZi-ip85NG8tGJHERqdQ4cSbd1UpGv6Es_sugDOQE8MN7aeXnAAdD-6RyWS2GExZl4vijnaSyiV8zdU4FBVTr8T3ng1YO436c3nMAVngiMVnrzC-m8laexqMOeNoXuqOxq_DWtW89SNY9kTnTUmkdFs0aLD1by3mwBWNpEsN-Y3iJfU_CWxGrX48V8OulidoXTFJj8TovPKMoqbgOXGYiprzLzdLjZoKixbMc2",
  },
  {
    id: "obstacle-avoiding-robot",
    title: "Obstacle-Avoiding Robot",
    tag: "ROBOTICS",
    category: "robotics",
    badgeColor: "bg-blue-100 text-blue-800",
    subtitle: "L298N Dual Bridge + HC-SR04 + TT Motors",
    price: 1249,
    savings: "Free Battery Pack",
    featureBadge: "Autonomous PID Steering",
    specs: ["1x Arduino / ESP32", "1x L298N Motor Driver", "1x HC-SR04 Sensor", "2x TT Gear Motors"],
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDflOYrBPkrutao3vw_xU1YPl9r9NIsQXA-SwXmb17wqz_LPSd5Ft--z-AZJ9FMe1Cuan16HaMsYAhJchxQzEihgO3ZOxZrO8fRGd-ouXSiH63G-fdy8QPqFKHF2fKe8SDnUojG5UO7xvHBiXRMBESj_Wk6xbe3nVGPt03YRxEtobFJCNivDIWMMgDJKtOIAB1JL6eC9BfczpZlJnMwGtpoQhIahbf_0emeWUZ8zN3-_3Za-UlBaRKc",
  },
  {
    id: "smart-plant-guardian",
    title: "Smart Plant Guardian",
    tag: "AGRI-TECH",
    category: "iot",
    badgeColor: "bg-emerald-100 text-emerald-800",
    subtitle: "Capacitive V1.2 + 5V Relay + Mini Pump",
    price: 549,
    savings: "Corrosion Free",
    featureBadge: "6 Months on 18650 cell",
    specs: ["1x ESP8266 NodeMCU", "1x Capacitive Soil Sensor", "1x 5V Relay Module", "1x 5V Submersible Pump"],
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAHTI2bTujxBFpO0jit3KFDpU4f_GsxXiO3afQbWyyvFzWQJy3oadqrWc-170vpV2o0ijGO4GubmsVRRJnwphXSuK282jm-lhr65zk-d9nVR5QqN41-IJ3GC1KZTXU7UIoGZ9W1w70CajMB5EAKGpLAJWBVktFwlFo0z82wSE6w0TfwnA3cYeLieLQFK-0jtginvI53w7dz9PwnVRUc7HD5PPK9iWFp32YyTunJ99ZkIIaIrozjPx-u",
  },
];

interface ChatMessage {
  id: string;
  sender: "user" | "rex";
  text: string;
  time: string;
  isInitial?: boolean;
}

export default function ProjectsPage() {
  const { addToCart, setIsCartOpen } = useCart();
  const { user } = useAuth();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [promptInput, setPromptInput] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [addedKitToast, setAddedKitToast] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "user",
      text: "How do I connect an ESP32 to both a 0.96\" I2C OLED display and a BME280 sensor sharing the same bus? Also need a sample Arduino sketch.",
      time: "10:42 AM",
    },
    {
      id: "msg-2",
      sender: "rex",
      text: "Both devices operate over I2C (Inter-Integrated Circuit). Because I2C supports multiple slaves on identical lines via unique addresses (OLED at 0x3C and BME280 at 0x76), you wire them in parallel!",
      time: "10:42 AM",
      isInitial: true,
    },
  ]);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    const userText = promptInput.trim();
    const newMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: newMsgId,
      sender: "user",
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setPromptInput("");

    // Simulate Rex AI response
    setTimeout(() => {
      const rexMsg: ChatMessage = {
        id: `rex-${Date.now()}`,
        sender: "rex",
        text: `Analyzing hardware matrix for: "${userText}". Validated against 1,480 silicon data sheets.\n\nRecommended configuration:\n• Voltage: 3.3V Logic Safe\n• Pull-up Resistors: 4.7kΩ between SDA/SCL and 3V3\n• Status: Ready to wire directly to your project BOM!`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, rexMsg]);
    }, 700);
  };

  const insertPromptChip = (text: string) => {
    setPromptInput(text);
  };

  const handleCopyCode = (codeText: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleAddKit = (title: string, price: number, image: string, specs: string[]) => {
    addToCart({
      id: title.toLowerCase().replace(/\s+/g, "-"),
      name: title,
      price: price,
      specs: specs.join(" • "),
      image: image,
      quantity: 1,
    });
    setAddedKitToast(`Added ${title} (₹${price}) to your cart!`);
    setIsCartOpen(true);
    setTimeout(() => setAddedKitToast(null), 3000);
  };

  const filteredRecipes = PROJECT_RECIPES.filter((r) => {
    const matchesCat = activeCategory === "all" || r.category === activeCategory;
    const matchesQuery =
      searchQuery === "" ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const sampleArduinoCode = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_BME280.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
Adafruit_BME280 bme;

void setup() {
  Wire.begin(21, 22); // SDA=21, SCL=22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  bme.begin(0x76);
}`;

  return (
    <div className="w-full bg-[#f9f9ff] min-h-screen text-[#161c27] pb-24 font-body-md antialiased">
      {addedKitToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#161c27] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom duration-300">
          <span className="material-symbols-outlined text-[#ff6a00]">check_circle</span>
          <span className="text-sm font-medium">{addedKitToast}</span>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto w-full px-4 sm:px-8 py-6 flex flex-col gap-6">
        {/* Top Action & Context Strip */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-[#dee2f2]/60">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#ff6a00]/10 flex items-center justify-center text-[#ff6a00]">
              <span className="material-symbols-outlined text-2xl">auto_awesome</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['Space_Grotesk'] text-xl font-bold text-[#161c27]">Rex Hardware Studio</span>
                <span className="bg-[#ff6a00]/15 text-[#a14000] text-[10px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  v2.4 Active
                </span>
              </div>
              <p className="text-xs text-[#5e5e64] mt-0.5">
                Autonomous circuit generation, parametric BOM optimization, and guided firmware provisioning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => insertPromptChip("ESP32 low power sleep mode current draw")}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f1f3ff] hover:bg-[#e9edfe] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold transition-colors"
            >
              <span className="material-symbols-outlined text-base">history</span>
              <span>Recent Prompts</span>
            </button>
            <div className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f1f3ff] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold">
              <span className="material-symbols-outlined text-base text-[#ff6a00]">tune</span>
              <span>Silicon Node: ESP32-S3</span>
            </div>
            <Link
              href="/catalog"
              className="flex items-center justify-center p-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-lg transition-transform active:scale-95 shadow-[0_0_20px_-4px_rgba(255,106,0,0.4)]"
              title="Explore Hardware Store"
            >
              <span className="material-symbols-outlined text-lg">storefront</span>
            </Link>
          </div>
        </div>

        {/* Main Split Dual-Engine Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Rex Cyberpunk AI Terminal (Col 7) */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden shadow-xl bg-[#2b303c] text-[#edf0ff] border border-white/10">
            {/* Terminal Header with Visual Orb */}
            <div className="relative p-6 sm:p-8 overflow-hidden bg-gradient-to-b from-[#090A0D] to-[#121316]">
              {/* Ambient Neon Energy Blobs */}
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#ff6a00]/20 blur-3xl pointer-events-none"></div>
              <div className="absolute top-1/2 left-1/4 w-32 h-32 rounded-full bg-[#a14000]/20 blur-2xl pointer-events-none"></div>

              <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                {/* Pulsing Energy AI Orb */}
                <div className="relative flex-shrink-0 group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-[#FF5500] via-[#FF8800] to-[#FFCC00] shadow-[0_0_40px_10px_rgba(255,106,0,0.45)] flex items-center justify-center animate-pulse">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-bl from-[#1A1A22] via-[#0B0C10] to-[#1F1710] flex items-center justify-center">
                      <div className="relative flex items-center justify-center">
                        <span className="material-symbols-outlined text-[#ffb694] text-3xl animate-spin" style={{ animationDuration: "8s" }}>
                          lens_blur
                        </span>
                        <span className="material-symbols-outlined absolute text-[#ff6a00] text-xl animate-ping" style={{ animationDuration: "2.5s" }}>
                          bolt
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-1 w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-[#090A0D]"></span>
                </div>

                {/* Greeting Typography */}
                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 font-['Space_Grotesk'] text-xs uppercase tracking-wider text-[#ffdbcc]">
                    <span className="material-symbols-outlined text-sm">memory</span>
                    <span>Silicon Synthesizer Online</span>
                  </div>
                  <h1 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-white mt-1">
                    Hey {user?.name || "Karthik"}! I&apos;m <span className="text-[#ff6a00]">Rex</span>, your Partsly AI assistant.
                  </h1>
                  <p className="text-xs text-[#d5daea] mt-1 max-w-lg leading-relaxed">
                    Ask me to wire pinouts, calculate pull-up resistor values, generate Arduino/C++ code, or assemble customized hardware BOMs in seconds.
                  </p>
                </div>
              </div>

              {/* Quick Action Prompt Chips */}
              <div className="relative z-10 mt-6 pt-4 flex flex-wrap gap-2">
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm"
                  onClick={() => insertPromptChip("Find low-power Wi-Fi & BLE microcontrollers with 8MB flash")}
                >
                  <span className="text-[#ff6a00]">🔍</span>
                  <span>Find components</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm"
                  onClick={() => insertPromptChip("Build a Wi-Fi automated plant watering setup with reservoir alerts")}
                >
                  <span className="text-[#ff6a00]">🛠️</span>
                  <span>Build a project</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm"
                  onClick={() => insertPromptChip("ESP32 to SSD1306 0.96 OLED & BME280 I2C wiring specs")}
                >
                  <span className="text-[#ff6a00]">⚡</span>
                  <span>Specs &amp; pinouts</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm"
                  onClick={() => insertPromptChip("Diagnose debounce noise on rotary encoder connected to GPIO 14 & 27")}
                >
                  <span className="text-[#ff6a00]">🔌</span>
                  <span>Diagnose circuit</span>
                </button>
              </div>
            </div>

            {/* Chat Stream Workspace */}
            <div className="p-4 sm:p-6 flex flex-col gap-5 bg-[#0F1014] max-h-[500px] overflow-y-auto" id="chat-stream">
              {messages.map((msg) =>
                msg.sender === "user" ? (
                  <div key={msg.id} className="flex items-start justify-end gap-3">
                    <div className="max-w-xl bg-[#e3e8f8] text-[#161c27] px-4 py-3 rounded-2xl rounded-tr-none shadow-sm">
                      <p className="text-sm font-medium text-slate-900">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-[#5e5e64]">
                        <span>{msg.time}</span>
                        <span className="material-symbols-outlined text-xs text-[#a14000]">done_all</span>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#ff6a00] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {user?.name?.[0]?.toUpperCase() || "K"}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff6a00] to-amber-500 flex items-center justify-center flex-shrink-0 shadow-[0_0_12px_rgba(255,106,0,0.5)]">
                      <span className="material-symbols-outlined text-white text-sm">bolt</span>
                    </div>
                    <div className="flex-1 flex flex-col gap-3 bg-[#16171E] p-4 sm:p-5 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-['Space_Grotesk'] text-xs font-semibold text-[#ffb694]">Rex Autonomous Intelligence</span>
                        <span className="text-[11px] font-['Space_Grotesk'] text-[#dee2f2] bg-white/5 px-2 py-0.5 rounded">
                          I2C BUS TOPOLOGY
                        </span>
                      </div>
                      <p className="text-xs text-[#dee2f2] leading-relaxed whitespace-pre-line">{msg.text}</p>

                      {msg.isInitial && (
                        <>
                          {/* Pinout Matrix Preview */}
                          <div className="bg-[#0B0C10] p-3 rounded-xl overflow-x-auto text-xs">
                            <div className="font-['Space_Grotesk'] text-[11px] uppercase tracking-wider text-[#dee2f2] mb-2 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs text-[#ff6a00]">cable</span>
                              Parallel Pinout Table
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs py-1 border-b border-white/5 text-[#5e5e61] font-semibold">
                              <span className="text-white">ESP32 Pin</span>
                              <span>OLED Pin</span>
                              <span>BME280 Pin</span>
                              <span>Note</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs py-1.5 border-b border-white/5 text-[#d5daea]">
                              <span className="text-[#ffdbcc] font-bold font-mono">3V3</span>
                              <span>VCC</span>
                              <span>VIN / VCC</span>
                              <span className="text-emerald-400">Stable 3.3V</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs py-1.5 border-b border-white/5 text-[#d5daea]">
                              <span className="text-[#ffdbcc] font-bold font-mono">GND</span>
                              <span>GND</span>
                              <span>GND</span>
                              <span className="text-slate-400">Common Ground</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs py-1.5 border-b border-white/5 text-[#d5daea]">
                              <span className="text-[#ffdbcc] font-bold font-mono">GPIO 22</span>
                              <span>SCL</span>
                              <span>SCL / SCK</span>
                              <span className="text-amber-400">Shared Clock</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs py-1.5 text-[#d5daea]">
                              <span className="text-[#ffdbcc] font-bold font-mono">GPIO 21</span>
                              <span>SDA</span>
                              <span>SDA / SDI</span>
                              <span className="text-amber-400">Shared Data</span>
                            </div>
                          </div>

                          {/* Firmware Code Preview */}
                          <div className="bg-[#08090C] rounded-xl p-3 border border-white/5">
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs text-[#dee2f2]">
                              <div className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm text-[#ff6a00]">code</span>
                                <span className="font-['Space_Grotesk'] font-semibold">esp32_oled_bme280.ino</span>
                              </div>
                              <button
                                className="flex items-center gap-1 hover:text-white transition-colors"
                                onClick={() => handleCopyCode(sampleArduinoCode)}
                              >
                                <span className="material-symbols-outlined text-xs">
                                  {copiedCode ? "check" : "content_copy"}
                                </span>
                                <span className={copiedCode ? "text-emerald-400" : ""}>{copiedCode ? "Copied!" : "Copy"}</span>
                              </button>
                            </div>
                            <pre className="font-mono text-[11px] text-emerald-400 overflow-x-auto leading-relaxed">
                              <code>{sampleArduinoCode}</code>
                            </pre>
                          </div>

                          {/* Suggested Hardware Match */}
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#ff6a00]">
                                <span className="material-symbols-outlined">shopping_basket</span>
                              </div>
                              <div>
                                <div className="font-['Space_Grotesk'] text-xs text-white font-semibold">
                                  Recommended Hardware Bundle
                                </div>
                                <div className="text-[11px] text-[#dee2f2]">ESP32 DevKit V1 + SSD1306 + BME280 Sensor</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                              <span className="font-['Space_Grotesk'] text-lg text-white font-bold font-mono">₹749</span>
                              <button
                                onClick={() =>
                                  handleAddKit(
                                    "ESP32 + OLED + BME280 Bundle",
                                    749,
                                    "https://lh3.googleusercontent.com/aida-public/AB6AXuCYYU-wRSE_HrAG3dzQ6bkCcOWx7Mo8MvC9Vz76as7e970hqkmi_2DALuoQVXRbiVjBu9CUkM0FsNpVdsdGOAceoVJPoaeCwwlrHJhxNoxKu8jeq7fd0Cttt8TSsLbF9Yf4S6u5npFqxy5DNgkAexh_hGAOBM98UqLsluXGXlvnfL4uol-AZwTgGqkmcs5Hded2CjtF_imZRai8YW201eh0BGzsxNvvajNgLLXnSK_c8NuFxYPm59T1",
                                    ["ESP32 DevKit", "SSD1306 OLED", "BME280 Sensor"]
                                  )
                                }
                                className="flex-1 sm:flex-none px-4 py-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white font-['Space_Grotesk'] text-xs font-bold rounded-lg shadow-[0_0_15px_rgba(255,106,0,0.35)] active:scale-95 transition-all"
                              >
                                1-Click Add
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Interactive Bottom Input Console */}
            <div className="p-4 bg-[#090A0D]">
              <form onSubmit={handleSendPrompt} className="relative flex items-center gap-2 bg-[#181920] p-1.5 rounded-xl border border-white/5">
                <button
                  type="button"
                  className="p-2 text-[#d5daea] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  title="Upload schematic"
                >
                  <span className="material-symbols-outlined text-lg">attach_file</span>
                </button>
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask Rex about pinouts, resistor formulas, circuit bugs..."
                  className="flex-1 bg-transparent px-2 text-xs text-white placeholder:text-[#dee2f2]/60 focus:outline-none"
                />
                <button
                  type="button"
                  className="p-2 text-[#d5daea] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  title="Voice Input"
                >
                  <span className="material-symbols-outlined text-lg">mic</span>
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center px-4 py-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-lg text-xs font-['Space_Grotesk'] font-bold transition-all active:scale-95 shadow-[0_0_20px_rgba(255,106,0,0.4)]"
                >
                  <span>Send</span>
                  <span className="material-symbols-outlined text-base ml-1">arrow_upward</span>
                </button>
              </form>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-1 mt-3 px-1 text-[11px] text-[#d5daea]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Partsly LLM v2.4 (Ollama Embedded Core) · Zero telemetry on schematics
                </span>
                <span className="text-[#dee2f2]/70">Context Memory: 128k Tokens</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive Project Builder & Recipes (Col 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Section Header Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#dee2f2]/60 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-['Space_Grotesk'] text-[#a14000] uppercase tracking-wider font-bold">
                    Hardware Blueprint Engine
                  </div>
                  <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-[#161c27]">Project Builder</h2>
                </div>
                <span className="px-3 py-1 bg-[#e9edfe] text-[#161c27] text-xs font-['Space_Grotesk'] font-bold rounded-full">
                  42 Verified Kits
                </span>
              </div>
              <p className="text-xs text-[#5e5e64] leading-relaxed">
                Select a verified recipe. Every project includes circuit schematics, plug-and-play wiring instructions, and 1-click cart packaging.
              </p>

              {/* Search & Filter Badges */}
              <div className="flex flex-col gap-2.5">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#5e5e61] text-lg">tune</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by MCU, actuator or protocol..."
                    className="w-full bg-[#f1f3ff] pl-10 pr-4 py-2 rounded-xl text-xs text-[#161c27] placeholder:text-[#5e5e61] focus:outline-none focus:bg-[#e9edfe] transition-colors"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {[
                    { id: "all", label: "All (42)" },
                    { id: "esp32", label: "ESP32" },
                    { id: "nodemcu", label: "NodeMCU" },
                    { id: "robotics", label: "Robotics" },
                    { id: "iot", label: "IoT & Cloud" },
                    { id: "sensors", label: "Sensors" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3 py-1 rounded-full text-xs font-['Space_Grotesk'] font-semibold flex-shrink-0 transition-all ${
                        activeCategory === cat.id
                          ? "bg-[#ff6a00] text-white shadow-sm"
                          : "bg-[#f1f3ff] hover:bg-[#e9edfe] text-[#161c27]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Featured Project Cards Stack */}
            <div className="flex flex-col gap-4">
              {filteredRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all border border-[#dee2f2]/60 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <div className="w-16 h-16 rounded-xl bg-[#f1f3ff] flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden">
                        <img src={recipe.image} alt={recipe.title} className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded ${recipe.badgeColor}`}>
                            {recipe.tag}
                          </span>
                        </div>
                        <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#161c27] mt-1">{recipe.title}</h3>
                        <div className="text-xs text-[#5e5e64]">{recipe.subtitle}</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-['Space_Grotesk'] text-base font-bold text-[#161c27] font-mono">₹{recipe.price}</div>
                      {recipe.savings && (
                        <div className="text-[10px] text-emerald-600 font-['Space_Grotesk'] font-semibold">{recipe.savings}</div>
                      )}
                      {recipe.stockText && (
                        <div className="text-[10px] text-[#5e5e64] font-['Space_Grotesk']">{recipe.stockText}</div>
                      )}
                    </div>
                  </div>

                  {/* Parts Breakdown Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5e5e64]">
                    {recipe.specs.map((spec, idx) => (
                      <span key={idx} className="bg-[#f1f3ff] px-2 py-0.5 rounded font-mono text-[11px]">
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#dee2f2]/40">
                    <span className="text-xs text-[#5e5e64] flex items-center gap-1">
                      {recipe.buildTime && (
                        <>
                          <span className="material-symbols-outlined text-sm text-amber-500">schedule</span>
                          Build time: {recipe.buildTime}
                        </>
                      )}
                      {recipe.featureBadge && (
                        <>
                          <span className="material-symbols-outlined text-sm text-[#ff6a00]">psychology</span>
                          {recipe.featureBadge}
                        </>
                      )}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => insertPromptChip(`Explain hardware diagram and code for ${recipe.title}`)}
                        className="px-3 py-1.5 bg-[#f1f3ff] hover:bg-[#e9edfe] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold transition-colors"
                      >
                        Inspect
                      </button>
                      <button
                        onClick={() => handleAddKit(recipe.title, recipe.price, recipe.image, recipe.specs)}
                        className="px-3 py-1.5 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-lg text-xs font-['Space_Grotesk'] font-bold shadow-sm active:scale-95 transition-transform flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">add_shopping_cart</span>
                        <span>Add Kit</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic Live Kit Accumulator Strip */}
            <div className="bg-[#ff6a00] text-white p-4 sm:p-5 rounded-2xl flex items-center justify-between shadow-[0_0_28px_-4px_rgba(255,106,0,0.45)]">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-2xl">electric_bolt</span>
                <div>
                  <div className="font-['Space_Grotesk'] text-sm font-bold">1-Click Fast Assembly</div>
                  <div className="text-xs opacity-90">All project kits include pinout stickers &amp; pre-soldered headers</div>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(true)}
                className="px-4 py-2 bg-white text-[#161c27] rounded-xl text-xs font-['Space_Grotesk'] font-bold shadow-sm hover:bg-[#f1f3ff] transition-colors"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>

        {/* Community Built with Rex AI Showcase */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-[#dee2f2]/60 flex flex-col gap-4 mt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ff6a00]">groups</span>
              <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#161c27]">Community Built with Rex AI</h2>
            </div>
            <Link href="/catalog" className="text-xs font-['Space_Grotesk'] font-bold text-[#a14000] hover:underline flex items-center gap-1">
              Explore Maker Showcase
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-2">
            <div className="p-4 bg-[#f1f3ff] rounded-xl flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#e3e8f8] flex items-center justify-center font-bold text-[#161c27]">
                  AR
                </div>
                <div>
                  <div className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">Ananya R.</div>
                  <div className="text-[11px] text-[#5e5e64]">IIT Madras Robotics Club</div>
                </div>
              </div>
              <p className="text-xs text-[#5a4136] italic leading-relaxed">
                &ldquo;Rex solved my SPI bus conflict with multiple MCP2515 CAN controllers in 30 seconds. The autogenerated pin mapping saved our formula student telemetry system.&rdquo;
              </p>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold">
                <span className="material-symbols-outlined text-sm">verified</span>
                <span>Project: Formula Student Telemetry</span>
              </div>
            </div>

            <div className="p-4 bg-[#f1f3ff] rounded-xl flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#e3e8f8] flex items-center justify-center font-bold text-[#161c27]">
                  VK
                </div>
                <div>
                  <div className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">Vikram K.</div>
                  <div className="text-[11px] text-[#5e5e64]">IoT Architect @ SolarGrid</div>
                </div>
              </div>
              <p className="text-xs text-[#5a4136] italic leading-relaxed">
                &ldquo;We converted our firmware from polling to FreeRTOS timer tasks using Rex&apos;s refactoring engine. Power consumption fell by 64% in sleep states.&rdquo;
              </p>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold">
                <span className="material-symbols-outlined text-sm">verified</span>
                <span>Project: Solar Inverter Node</span>
              </div>
            </div>

            <div className="p-4 bg-[#f1f3ff] rounded-xl flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#e3e8f8] flex items-center justify-center font-bold text-[#161c27]">
                  DP
                </div>
                <div>
                  <div className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">Devendra P.</div>
                  <div className="text-[11px] text-[#5e5e64]">Maker Lab Bangalore</div>
                </div>
              </div>
              <p className="text-xs text-[#5a4136] italic leading-relaxed">
                &ldquo;The 1-click cart assembly for kits is seamless. My students can order exactly the matched components without buying mismatched logic-level parts.&rdquo;
              </p>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold">
                <span className="material-symbols-outlined text-sm">verified</span>
                <span>Project: Drone Flight Deck</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
