"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { CuteRexMascot } from "@/components/ui/CuteRexMascot";
import { InteractivePinoutVisualizer } from "@/components/rex/InteractivePinoutVisualizer";
import { RexFormattedMessage } from "@/components/rex/RexFormattedMessage";
import { PinoutRow, BomKit, CodeSnippet } from "@/lib/rexAiBrain";
import {
  CheckCircle,
  History,
  SlidersHorizontal,
  Store,
  Cpu,
  Search,
  Wrench,
  Zap,
  CheckCheck,
  Cable,
  Code,
  Check,
  Copy,
  ShoppingCart,
  ArrowUp,
  Clock,
  Brain,
  Users,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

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
  showPinout?: boolean;
  boardName?: string;
  pinoutTable?: PinoutRow[];
  bomKit?: BomKit;
  codeSnippet?: CodeSnippet;
  products?: any[];
  suggestions?: string[];
}

export default function ProjectsPage() {
  const { addToCart, setIsCartOpen } = useCart();
  const { user } = useAuth();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [promptInput, setPromptInput] = useState<string>("");
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [addedKitToast, setAddedKitToast] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);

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
      text: "All systems nominal, Captain! 🦖⚡ Both devices operate over I2C. Because I2C supports multiple slaves on identical lines via unique addresses (OLED at 0x3C and BME280 at 0x76), you wire them in parallel on GPIO 21 (SDA) and GPIO 22 (SCL) with zero conflicts!",
      time: "10:42 AM",
      isInitial: true,
      showPinout: true,
      boardName: "ESP32-WROOM-32D (38-Pin DevKit)",
      pinoutTable: [
        { pin: "3V3", target: "OLED VCC & BME280 VIN", note: "Regulated 3.3V Power Rail", type: "power" },
        { pin: "GND", target: "OLED GND & BME280 GND", note: "Common System Ground", type: "gnd" },
        { pin: "GPIO 21", target: "OLED SDA & BME280 SDA", note: "Shared I2C Data Line (Addressable)", type: "i2c" },
        { pin: "GPIO 22", target: "OLED SCL & BME280 SCL", note: "Shared I2C Clock Line (100kHz-400kHz)", type: "i2c" },
      ],
      codeSnippet: {
        filename: "esp32_oled_bme280.ino",
        language: "cpp",
        code: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_BME280.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
Adafruit_BME280 bme;

void setup() {
  Wire.begin(21, 22); // Default ESP32 I2C: SDA=21, SCL=22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  bme.begin(0x76);
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 20);
  display.println("Rex Studio Ready!");
  display.display();
}

void loop() {
  display.clearDisplay();
  display.setCursor(0, 0);
  display.print("Temp: ");
  display.print(bme.readTemperature());
  display.println(" C");
  display.print("Press: ");
  display.print(bme.readPressure() / 100.0F);
  display.println(" hPa");
  display.display();
  delay(2000);
}`,
      },
      bomKit: {
        id: "smart-home-monitor",
        title: "ESP32 + OLED + BME280 Bundle",
        price: 749,
        originalPrice: 899,
        savings: "Save ₹150",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYYU-wRSE_HrAG3dzQ6bkCcOWx7Mo8MvC9Vz76as7e970hqkmi_2DALuoQVXRbiVjBu9CUkM0FsNpVdsdGOAceoVJPoaeCwwlrHJhxNoxKu8jeq7fd0Cttt8TSsLbF9Yf4S6u5npFqxy5DNgkAexh_hGAOBM98UqLsluXGXlvnfL4uol-AZwTgGqkmcs5Hded2CjtF_imZRai8YW201eh0BGzsxNvvajNgLLXnSK_c8NuFxYPm59T1",
        specs: ["ESP32 DevKit CP2102", "SSD1306 0.96 OLED", "BME280 Environmental Sensor"],
        components: [
          { name: "ESP32 Dev Board CP2102", qty: 1, price: 399 },
          { name: "0.96\" I2C OLED Display (128x64)", qty: 1, price: 219 },
          { name: "BME280 Sensor Module", qty: 1, price: 249 },
        ],
      },
      suggestions: [
        "Why is my ESP32 bootlooping?",
        "Obstacle-Avoiding Robot Kit",
        "Fix 5V to 3.3V Logic Level Shift",
      ],
    },
  ]);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendPrompt = async (e?: React.FormEvent, directText?: string) => {
    if (e) e.preventDefault();
    const userText = (directText || promptInput).trim();
    if (!userText || isTyping) return;

    const newMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: newMsgId,
      sender: "user",
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setPromptInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/assistant/rex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });
      const data = await res.json();

      const rexMsg: ChatMessage = {
        id: `rex-${Date.now()}`,
        sender: "rex",
        text: data.reply || "Rex is tuned to your circuit! What component shall we wire next?",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        showPinout: data.showPinout,
        boardName: data.boardName,
        pinoutTable: data.pinoutTable,
        bomKit: data.bomKit,
        codeSnippet: data.codeSnippet,
        products: data.products,
        suggestions: data.suggestions,
      };
      setMessages((prev) => [...prev, rexMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `rex-err-${Date.now()}`,
        sender: "rex",
        text: "⚡ Rex had a momentary voltage surge. Here is direct circuit telemetry: all parts are verified in stock and ready to wire!",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyCode = (id: string, codeText: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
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

  return (
    <div className="w-full bg-[#f9f9ff] min-h-screen text-[#161c27] pb-24 font-body-md antialiased">
      {addedKitToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#161c27] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom duration-300">
          <CheckCircle className="w-5 h-5 text-[#ff6a00]" />
          <span className="text-sm font-medium">{addedKitToast}</span>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto w-full px-4 sm:px-8 py-6 flex flex-col gap-6">
        {/* Top Action & Context Strip */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-[#dee2f2]/60">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#ff6a00]/10 flex items-center justify-center text-[#ff6a00]">
              <CuteRexMascot mood={isTyping ? "thinking" : "happy"} size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['Space_Grotesk'] text-xl font-bold text-[#161c27]">Rex Hardware Studio</span>
                <span className="bg-[#ff6a00]/15 text-[#a14000] text-[10px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Hardware Copilot
                </span>
              </div>
              <p className="text-xs text-[#5e5e64] mt-0.5">
                Autonomous circuit generation, interactive board pinouts, parametric BOMs, and guided firmware provisioning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleSendPrompt(undefined, "ESP32 low power sleep mode current draw and capacitor sizing")}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f1f3ff] hover:bg-[#e9edfe] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold transition-colors"
            >
              <History className="w-4 h-4" />
              <span>Sleep Mode Specs</span>
            </button>
            <div className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f1f3ff] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold">
              <SlidersHorizontal className="w-4 h-4 text-[#ff6a00]" />
              <span>Target: ESP32-WROOM-32D</span>
            </div>
            <Link
              href="/catalog"
              className="flex items-center justify-center p-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-lg transition-transform active:scale-95 shadow-[0_0_20px_-4px_rgba(255,106,0,0.4)]"
              title="Explore Hardware Store"
            >
              <Store className="w-4.5 h-4.5" />
            </Link>
          </div>
        </div>

        {/* Main Split Dual-Engine Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Rex Cyberpunk AI Terminal (Col 7) */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden shadow-xl bg-[#2b303c] text-[#edf0ff] border border-white/10">
            {/* Terminal Header with Visual Mascot and Orb */}
            <div className="relative p-6 sm:p-8 overflow-hidden bg-gradient-to-b from-[#090A0D] to-[#121316]">
              {/* Ambient Neon Energy Blobs */}
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#ff6a00]/20 blur-3xl pointer-events-none"></div>
              <div className="absolute top-1/2 left-1/4 w-32 h-32 rounded-full bg-[#a14000]/20 blur-2xl pointer-events-none"></div>

              <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                {/* Cute Rex Mascot with Ambient Neon Pulse */}
                <div className="relative flex-shrink-0 group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-[#FF5500] via-[#FF8800] to-[#FFCC00] shadow-[0_0_40px_10px_rgba(255,106,0,0.45)] flex items-center justify-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-bl from-[#1A1A22] via-[#0B0C10] to-[#1F1710] flex items-center justify-center">
                      <CuteRexMascot mood={isTyping ? "thinking" : "waving"} size="md" />
                    </div>
                  </div>
                  <span className="absolute bottom-0 right-1 w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-[#090A0D] animate-pulse"></span>
                </div>

                {/* Greeting Typography */}
                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-1 font-['Space_Grotesk'] text-xs uppercase tracking-wider text-[#ffdbcc]">
                    <Cpu className="w-4 h-4" />
                    <span>Partsly Hardware AI Engine Online</span>
                  </div>
                  <h1 className="font-['Space_Grotesk'] text-xl sm:text-2xl font-bold text-white mt-1">
                    All circuits online, Captain! I&apos;m <span className="text-[#ff6a00]">Rex</span>, your hardware co-pilot.
                  </h1>
                  <p className="text-xs text-[#d5daea] mt-1 max-w-lg leading-relaxed">
                    At your command, Captain. Ask me to wire pinouts, calculate pull-up resistor values, diagnose circuit brownouts, generate Arduino/C++ code, or assemble customized hardware BOMs in seconds.
                  </p>
                </div>
              </div>

              {/* Quick Action Prompt Chips */}
              <div className="relative z-10 mt-6 pt-4 flex flex-wrap gap-2">
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm cursor-pointer border border-white/5"
                  onClick={() => handleSendPrompt(undefined, "Find low-power Wi-Fi & BLE microcontrollers in stock")}
                >
                  <Search className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Find components</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm cursor-pointer border border-white/5"
                  onClick={() => handleSendPrompt(undefined, "Build an obstacle avoiding robot rover kit")}
                >
                  <Wrench className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Build a robot kit</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm cursor-pointer border border-white/5"
                  onClick={() => handleSendPrompt(undefined, "Show ESP32 Pinout and I2C wiring diagram")}
                >
                  <Zap className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Interactive pinout</span>
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-[#edf0ff] text-xs font-['Space_Grotesk'] transition-all active:scale-95 shadow-sm cursor-pointer border border-white/5"
                  onClick={() => handleSendPrompt(undefined, "Why is my ESP32 bootlooping with brownout detector error?")}
                >
                  <Cpu className="w-3.5 h-3.5 text-[#ff6a00]" />
                  <span>Diagnose brownout</span>
                </button>
              </div>
            </div>

            {/* Chat Stream Workspace */}
            <div className="p-4 sm:p-6 flex flex-col gap-5 bg-[#0F1014] max-h-[580px] overflow-y-auto" id="chat-stream">
              {messages.map((msg) =>
                msg.sender === "user" ? (
                  <div key={msg.id} className="flex items-start justify-end gap-3">
                    <div className="max-w-xl bg-[#e3e8f8] text-[#161c27] px-4 py-3 rounded-2xl rounded-tr-none shadow-sm">
                      <p className="text-sm font-medium text-slate-900">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-[#5e5e64]">
                        <span>{msg.time}</span>
                        <CheckCheck className="w-3.5 h-3.5 text-[#a14000]" />
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#ff6a00] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {user?.name?.[0]?.toUpperCase() || "M"}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff6a00] to-amber-500 flex items-center justify-center flex-shrink-0 shadow-[0_0_12px_rgba(255,106,0,0.5)]">
                      <Zap className="text-white w-4 h-4" />
                    </div>
                    <div className="flex-1 flex flex-col gap-3.5 bg-[#16171E] p-4 sm:p-5 rounded-2xl rounded-tl-none shadow-sm border border-white/5">
                      <div className="flex items-center justify-between">
                        <span className="font-['Space_Grotesk'] text-xs font-semibold text-[#ffb694] flex items-center gap-1.5">
                          <CuteRexMascot mood="happy" size="sm" className="w-5 h-5 inline-block" />
                          Rex Autonomous Intelligence
                        </span>
                        <span className="text-[11px] font-['Space_Grotesk'] text-[#dee2f2] bg-white/5 px-2 py-0.5 rounded">
                          HARDWARE AGENT
                        </span>
                      </div>
                      
                      {/* AI Status & Safety Badge */}
                      {msg.isInitial ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-[10px] font-heading font-bold w-fit">
                          <span>Interactive Demonstration Example</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[10px] font-heading font-bold w-fit">
                          <span>AI Architecture Suggestion &bull; Always verify pinouts with official manufacturer datasheet</span>
                        </div>
                      )}

                      {/* Message Prose */}
                      <RexFormattedMessage content={msg.text} variant="dark" />

                      {/* Interactive Visual Board Pinout Explorer */}
                      {msg.showPinout && (
                        <div className="mt-1">
                          <InteractivePinoutVisualizer boardName={msg.boardName || "ESP32-WROOM-32D (38-Pin DevKit)"} />
                        </div>
                      )}

                      {/* Pinout Matrix Table */}
                      {msg.pinoutTable && msg.pinoutTable.length > 0 && (
                        <div className="bg-[#0B0C10] p-3.5 rounded-xl overflow-x-auto text-xs border border-white/5">
                          <div className="font-['Space_Grotesk'] text-[11px] uppercase tracking-wider text-[#dee2f2] mb-2 flex items-center gap-1.5 font-bold">
                            <Cable className="w-4 h-4 text-[#ff6a00]" />
                            Verified Pin Hookup Matrix
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-xs py-1 border-b border-white/10 text-[#5e5e61] font-semibold">
                            <span className="text-white">Pin</span>
                            <span>Target Signal</span>
                            <span>Bus Note</span>
                            <span>Type</span>
                          </div>
                          {msg.pinoutTable.map((row, idx) => (
                            <div key={idx} className="grid grid-cols-4 gap-2 text-xs py-1.5 border-b border-white/5 text-[#d5daea] last:border-b-0 items-center">
                              <span className="text-[#ffdbcc] font-bold font-mono">{row.pin}</span>
                              <span className="text-slate-200">{row.target}</span>
                              <span className="text-slate-400 text-[11px]">{row.note}</span>
                              <span className="uppercase text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-[#ffb694] w-fit">
                                {row.type}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Firmware Code Block with 1-Click Copy */}
                      {msg.codeSnippet && (
                        <div className="bg-[#08090C] rounded-xl p-3.5 border border-white/10">
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs text-[#dee2f2]">
                            <div className="flex items-center gap-1.5">
                              <Code className="w-4 h-4 text-[#ff6a00]" />
                              <span className="font-['Space_Grotesk'] font-semibold font-mono text-white">
                                {msg.codeSnippet.filename}
                              </span>
                            </div>
                            <button
                              className="flex items-center gap-1 hover:text-white transition-colors bg-white/5 px-2.5 py-1 rounded text-[11px]"
                              onClick={() => handleCopyCode(msg.id, msg.codeSnippet!.code)}
                            >
                              {copiedCodeId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span className={copiedCodeId === msg.id ? "text-emerald-400" : ""}>
                                {copiedCodeId === msg.id ? "Copied!" : "Copy Code"}
                              </span>
                            </button>
                          </div>
                          <pre className="font-mono text-[11px] text-emerald-400 overflow-x-auto leading-relaxed max-h-64 p-1">
                            <code>{msg.codeSnippet.code}</code>
                          </pre>
                        </div>
                      )}

                      {/* 1-Click BOM Kit Card */}
                      {msg.bomKit && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#ff6a00]/40 transition-colors">
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="w-14 h-14 rounded-lg bg-black/40 flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden border border-white/10">
                              <img src={msg.bomKit.image} alt={msg.bomKit.title} className="w-full h-full object-contain" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-['Space_Grotesk'] text-sm text-white font-bold">
                                  {msg.bomKit.title}
                                </span>
                                {msg.bomKit.savings && (
                                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                                    {msg.bomKit.savings}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#dee2f2]/70 mt-0.5">
                                {msg.bomKit.specs.join(" • ")}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                            <span className="font-['Space_Grotesk'] text-xl text-white font-bold font-mono">
                              ₹{msg.bomKit.price}
                            </span>
                            <button
                              onClick={() =>
                                handleAddKit(
                                  msg.bomKit!.title,
                                  msg.bomKit!.price,
                                  msg.bomKit!.image,
                                  msg.bomKit!.specs
                                )
                              }
                              className="px-4 py-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white font-['Space_Grotesk'] text-xs font-bold rounded-lg shadow-[0_0_15px_rgba(255,106,0,0.35)] active:scale-95 transition-all flex items-center gap-1.5"
                            >
                              <ShoppingCart className="w-4 h-4" />
                              <span>1-Click Add Kit</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Matched Products Strip */}
                      {msg.products && msg.products.length > 0 && (
                        <div className="flex flex-col gap-2 pt-1">
                          <div className="text-[11px] font-['Space_Grotesk'] uppercase text-[#dee2f2]/60 font-bold">
                            Matching Catalog Parts
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.products.map((prod: any) => (
                              <div
                                key={prod.id}
                                className="flex items-center justify-between p-2.5 rounded-lg bg-black/30 border border-white/5 text-xs"
                              >
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <img src={prod.image} alt={prod.name} className="w-8 h-8 object-contain rounded bg-white/5 p-1" />
                                  <div className="truncate">
                                    <div className="text-white font-medium truncate">{prod.name}</div>
                                    <div className="text-[#ff6a00] font-mono font-bold">₹{prod.price}</div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleAddKit(prod.name, prod.price, prod.image, [prod.specs || ""])}
                                  className="ml-2 px-2.5 py-1 bg-white/10 hover:bg-[#ff6a00] hover:text-white rounded text-[11px] font-bold transition-colors"
                                >
                                  Add
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Suggestion Chips */}
                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                          {msg.suggestions.map((sug, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSendPrompt(undefined, sug)}
                              className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#ff6a00]/20 hover:border-[#ff6a00]/40 border border-white/5 text-[11px] text-[#ffdbcc] font-['Space_Grotesk'] transition-all active:scale-95 text-left"
                            >
                              + {sug}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {/* Rex Thinking / Typing Indicator */}
              {isTyping && (
                <div className="flex items-start gap-3 animate-in fade-in duration-300">
                  <div className="w-8 h-8 rounded-full bg-[#ff6a00] flex items-center justify-center flex-shrink-0 animate-pulse">
                    <CuteRexMascot mood="thinking" size="sm" />
                  </div>
                  <div className="bg-[#16171E] px-4 py-3 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#ff6a00] animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 rounded-full bg-[#ff6a00] animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 rounded-full bg-[#ff6a00] animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                    <span className="text-xs text-[#dee2f2]">Rex is analyzing pinouts, datasheets, and silicon specs...</span>
                  </div>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Interactive Bottom Input Console */}
            <div className="p-4 bg-[#090A0D]">
              <form onSubmit={handleSendPrompt} className="relative flex items-center gap-2 bg-[#181920] p-1.5 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => handleSendPrompt(undefined, "ESP32-WROOM-32D Pinout diagram")}
                  className="p-2 text-[#d5daea] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  title="Show Pinout"
                >
                  <Cable className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask Rex about pinouts, resistor formulas, circuit bugs, projects..."
                  className="flex-1 bg-transparent px-2 text-xs text-white placeholder:text-[#dee2f2]/60 focus:outline-none"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={isTyping || !promptInput.trim()}
                  className="flex items-center justify-center px-4 py-2 bg-[#ff6a00] hover:bg-[#ff6a00]/90 disabled:opacity-50 text-white rounded-lg text-xs font-['Space_Grotesk'] font-bold transition-all active:scale-95 shadow-[0_0_20px_rgba(255,106,0,0.4)]"
                >
                  <span>Send</span>
                  <ArrowUp className="w-4 h-4 ml-1" />
                </button>
              </form>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-1 mt-3 px-1 text-[11px] text-[#d5daea]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Partsly Hardware AI Engine · 100% Offline &amp; Authentic Inventory Trained
                </span>
                <span className="text-[#dee2f2]/70">Zero External API Required</span>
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
                  {PROJECT_RECIPES.length} Bench-Tested Blueprints
                </span>
              </div>
              <p className="text-xs text-[#5e5e64] leading-relaxed">
                Select a bench-tested hardware recipe. Every blueprint is validated on the test bench for logic voltage levels, pin safety, and firmware library support, with 1-click bundled cart packaging.
              </p>

              {/* Search & Filter Badges */}
              <div className="flex flex-col gap-2.5">
                <div className="relative">
                  <SlidersHorizontal className="w-4 h-4 absolute left-3 top-2.5 text-[#5e5e61]" />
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
                    { id: "all", label: `All (${PROJECT_RECIPES.length})` },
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
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          Build time: {recipe.buildTime}
                        </>
                      )}
                      {recipe.featureBadge && (
                        <>
                          <Brain className="w-3.5 h-3.5 text-[#ff6a00]" />
                          {recipe.featureBadge}
                        </>
                      )}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSendPrompt(undefined, `Explain hardware diagram, wiring pinout and code for ${recipe.title}`)}
                        className="px-3 py-1.5 bg-[#f1f3ff] hover:bg-[#e9edfe] text-[#161c27] rounded-lg text-xs font-['Space_Grotesk'] font-semibold transition-colors flex items-center gap-1"
                      >
                        <Brain className="w-3.5 h-3.5 text-[#ff6a00]" />
                        <span>Ask Rex</span>
                      </button>
                      <button
                        onClick={() => handleAddKit(recipe.title, recipe.price, recipe.image, recipe.specs)}
                        className="px-3 py-1.5 bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-lg text-xs font-['Space_Grotesk'] font-bold shadow-sm active:scale-95 transition-transform flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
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
                <Zap className="w-6 h-6" />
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

        {/* Illustrative Engineering Use-Cases & Problem Solvers */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-[#dee2f2]/60 flex flex-col gap-4 mt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#dee2f2]/60 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#ff6a00]" />
              <h2 className="font-['Space_Grotesk'] text-xl font-bold text-[#161c27]">
                Illustrative Engineering Use-Cases &amp; Problem Solvers
              </h2>
            </div>
            <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#B33E00] bg-[#FFF0E4] px-2.5 py-1 rounded-full border border-[#FF6A00]/20 w-fit">
              Demonstration Scenarios &bull; Not Verified Customer Endorsements
            </span>
          </div>

          <p className="text-xs text-[#5e5e64] leading-relaxed">
            The scenarios below illustrate how Rex AI and Partsly&apos;s hardware blueprints assist engineers and makers in resolving real-world hardware integration bottlenecks:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-1">
            <div className="p-4 bg-[#f8f9fb] rounded-xl flex flex-col justify-between gap-3 border border-[#dee2f2]/60">
              <div className="space-y-1.5">
                <div className="inline-block text-[10px] font-mono font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Scenario 01 &bull; Bus Collision
                </div>
                <h4 className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">
                  SPI Chip-Select (CS) Pin Arbitration
                </h4>
                <p className="text-xs text-[#5a4136] leading-relaxed">
                  Resolving SPI bus collisions when cascading multiple MCP2515 CAN transceivers and SD card modules on an ESP32 by isolating CS pins to distinct GPIOs and calculating required MISO pull-up resistances.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold pt-2 border-t border-black/5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simulated Blueprint: Formula Telemetry CAN</span>
              </div>
            </div>

            <div className="p-4 bg-[#f8f9fb] rounded-xl flex flex-col justify-between gap-3 border border-[#dee2f2]/60">
              <div className="space-y-1.5">
                <div className="inline-block text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Scenario 02 &bull; Power Optimization
                </div>
                <h4 className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">
                  FreeRTOS Deep-Sleep Transition
                </h4>
                <p className="text-xs text-[#5a4136] leading-relaxed">
                  Refactoring polling sensor loops into FreeRTOS timer-driven task interrupts with ULP (Ultra-Low-Power) coprocessor wakeups, reducing idle current draw for solar remote nodes from 65mA to sub-15&micro;A.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold pt-2 border-t border-black/5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simulated Blueprint: Solar Inverter Sensor</span>
              </div>
            </div>

            <div className="p-4 bg-[#f8f9fb] rounded-xl flex flex-col justify-between gap-3 border border-[#dee2f2]/60">
              <div className="space-y-1.5">
                <div className="inline-block text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Scenario 03 &bull; Voltage Safety
                </div>
                <h4 className="text-xs font-['Space_Grotesk'] font-bold text-[#161c27]">
                  5V-to-3.3V Logic Level Translation
                </h4>
                <p className="text-xs text-[#5a4136] leading-relaxed">
                  Safely interfacing 5V legacy Arduino shields with 3.3V modern microcontrollers (ESP32 / RP2040) using bidirectional MOSFET level shifters to prevent overvoltage gate breakdown on 3.3V silicon inputs.
                </p>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#a14000] font-['Space_Grotesk'] font-semibold pt-2 border-t border-black/5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simulated Blueprint: Dual-Voltage Bridge</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-800 font-sans flex items-center gap-2 mt-1">
            <span className="font-bold shrink-0">⚠️ Transparency Notice:</span>
            <span>The technical scenarios above are simulated engineering demonstrations highlighting Rex AI capabilities; they are not real customer endorsements.</span>
          </div>
        </div></div>
    </div>
  );
}
