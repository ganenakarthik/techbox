"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRex } from "@/context/RexContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { CuteRexMascot } from "@/components/ui/CuteRexMascot";
import { RexFormattedMessage } from "@/components/rex/RexFormattedMessage";

interface RexMessage {
  id: string;
  sender: "rex" | "user";
  text: string;
  products?: Array<{
    id: string;
    name: string;
    price: number;
    specs: string;
    image: string;
  }>;
  bomKit?: {
    title: string;
    total: number;
    items: Array<{
      id: string;
      name: string;
      price: number;
      specs: string;
      qty: number;
    }>;
  };
  pinout?: {
    board: string;
    voltage: string;
    i2c: string;
    spi: string;
    note: string;
  };
  suggestions?: string[];
  timestamp: string;
}

export const RexWorkbench: React.FC = () => {
  const { isRexOpen, toggleRex, closeRex, prefillQuery } = useRex();
  const { addToCart, cart } = useCart();
  const { user } = useAuth();

  const [rexMood, setRexMood] = useState<"idle" | "happy" | "thinking" | "waving" | "excited">("idle");
  const [speechBubble, setSpeechBubble] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<"chat" | "pinouts" | "pcb" | "orders">("chat");

  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<RexMessage[]>([
    {
      id: "intro-1",
      sender: "rex",
      text: `All systems nominal, Captain! 🦖⚡ Rex reporting for hardware duty. Ask me for project component kits, GPIO pinouts, circuit diagnostics, or live order tracking!`,
      suggestions: [
        "Wi-Fi Weather Station BOM",
        "ESP32 Pinout & I2C Pins",
        "Obstacle Robot Rover Kit",
        "Where is my order?",
      ],
      timestamp: "Just now",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    if (isRexOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isRexOpen]);

  // Global Keyboard shortcut listener (Ctrl+/ or Alt+R or Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        e.preventDefault();
        toggleRex();
      } else if (e.altKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        toggleRex();
      } else if (e.key === "Escape" && isRexOpen) {
        closeRex();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRexOpen, toggleRex, closeRex]);

  // Handle prefill query
  useEffect(() => {
    if (prefillQuery && isRexOpen) {
      handleSend(prefillQuery);
    }
  }, [prefillQuery, isRexOpen]);

  // Reset mood on open
  useEffect(() => {
    if (isRexOpen) {
      setRexMood("happy");
      const timer = setTimeout(() => {
        setRexMood("idle");
        setSpeechBubble(undefined);
      }, 2500);
      return () => clearTimeout(timer);
    } else {
      setRexMood("idle");
      setSpeechBubble(undefined);
    }
  }, [isRexOpen]);

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || isProcessing) return;

    const userMsg: RexMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsProcessing(true);
    setRexMood("thinking");

    try {
      const res = await fetch("/api/assistant/rex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await res.json();

      let bomKit: RexMessage["bomKit"];
      let pinout: RexMessage["pinout"];

      if (data.bomKit) {
        bomKit = {
          title: data.bomKit.title,
          total: data.bomKit.price,
          items: data.bomKit.components.map((c: { name: string; price: number; qty?: number }, idx: number) => ({
            id: `bom-item-${idx}`,
            name: c.name,
            price: c.price,
            specs: `Qty: ${c.qty || 1} • Verified Genuine Part`,
            qty: c.qty || 1,
          })),
        };
      } else {
        // Detect special project BOM request fallback
        const lower = textToSend.toLowerCase();
        if (lower.includes("weather") || lower.includes("station") || lower.includes("bme280")) {
          bomKit = {
            title: "Smart Wi-Fi Environmental Monitor",
            total: 837,
            items: [
              { id: "esp32-wroom-32", name: "ESP32-WROOM-32D Dual-Core", price: 399, specs: "240MHz • Wi-Fi + BLE • 38 Pins", qty: 1 },
              { id: "bme280-sensor", name: "BME280 Precision Sensor", price: 249, specs: "Temp, Pressure, Humidity • I2C", qty: 1 },
              { id: "oled-0-96-i2c", name: '0.96" I2C OLED Display (SSD1306)', price: 189, specs: "128x64 • 4-Pin 3.3V Logic", qty: 1 },
            ],
          };
        } else if (lower.includes("rover") || lower.includes("robot") || lower.includes("car")) {
          bomKit = {
            title: "Obstacle-Avoiding Robot Rover Kit",
            total: 899,
            items: [
              { id: "arduino-uno-r3", name: "Arduino Uno R3 Board", price: 449, specs: "ATmega328P • 14 Digital I/O", qty: 1 },
              { id: "l298n-driver", name: "L298N Dual H-Bridge Motor Driver", price: 169, specs: "Up to 2A per channel • 5V-35V", qty: 1 },
              { id: "hcsr04-ultrasonic", name: "HC-SR04 Ultrasonic Sonar Sensor", price: 119, specs: "2cm-400cm Non-Contact Ranging", qty: 1 },
              { id: "sg90-servo", name: "SG90 9g Micro Servo Motor", price: 162, specs: "180 Degree Precision Gear", qty: 1 },
            ],
          };
        }
      }

      // Detect pinout lookup
      const lower = textToSend.toLowerCase();
      if (data.showPinout || lower.includes("pin") || lower.includes("gpio") || lower.includes("i2c") || lower.includes("spi")) {
        pinout = {
          board: data.boardName || "ESP32 DevKit V1 (38-Pin)",
          voltage: "3.3V Logic (VIN takes 5V via USB)",
          i2c: "SDA: GPIO 21 • SCL: GPIO 22",
          spi: "MOSI: GPIO 23 • MISO: GPIO 19 • SCK: GPIO 18",
          note: "GPIO 6-11 connected to internal Flash. Do not use for general I/O.",
        };
      }

      setRexMood("happy");
      setMessages((prev) => [
        ...prev,
        {
          id: "rex-" + Date.now(),
          sender: "rex",
          text: data.reply || "Hardware telemetry received!",
          products: data.products,
          bomKit,
          pinout,
          suggestions: data.suggestions || ["Show Wiring Diagram", "Compare with RP2040", "Check Order Status"],
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch {
      setRexMood("idle");
      setMessages((prev) => [
        ...prev,
        {
          id: "rex-err-" + Date.now(),
          sender: "rex",
          text: "I had a momentary sensor hiccup. Please try asking again!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setRexMood("idle"), 2000);
    }
  };

  const handleAddBundleToCart = (kit: NonNullable<RexMessage["bomKit"]>) => {
    kit.items.forEach((item) => {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        specs: "Hardware Grade Kit Component",
        image: "/products/esp32-wroom-32.jpg",
        quantity: item.qty || 1,
      });
    });
    setRexMood("excited");
    setSpeechBubble("Kit added!");
    setTimeout(() => {
      setRexMood("idle");
      setSpeechBubble(undefined);
    }, 2500);
  };

  return (
    <>
      {/* 2. EXPANDED HARDWARE WORKBENCH MODAL / DRAWER */}
      {isRexOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[440px] max-h-[85vh] h-[640px] flex flex-col rounded-[32px] border border-[#FF6A00]/30 bg-white/96 backdrop-blur-2xl shadow-[0_24px_70px_rgba(255,106,0,0.2),0_4px_16px_rgba(0,0,0,0.08)] overflow-hidden animate-in zoom-in-95 fade-in duration-200 select-none signature-surface">
          {/* Internal Ambient Radial Halo */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-60 h-60 bg-[#FF6A00]/15 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 w-48 h-48 bg-[#FF6A00]/8 rounded-full blur-2xl" />

          {/* Workbench Header */}
          <div className="p-4 sm:p-5 border-b border-[#171717]/8 flex items-center justify-between relative z-10 bg-gradient-to-r from-white via-[#FFFBF8] to-[#FFF4EC]">
            <div className="flex items-center gap-3">
              <CuteRexMascot mood={rexMood} size="md" />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-black text-sm text-[#171717] tracking-tight">
                    Rex Hardware Workbench
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-heading font-extrabold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ONLINE
                  </span>
                </div>
                <p className="text-[10px] text-[#737373] mt-0.5 font-sans">
                  Hardware Specs • 1-Click BOMs • Pinout Sheets
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1.5">
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[10px] font-mono bg-white border border-[#171717]/10 text-[#737373] shadow-2xs">
                <span>Ctrl</span>
                <span>+</span>
                <span>/</span>
              </kbd>
              <button
                onClick={() => {
                  setMessages([
                    {
                      id: "intro-reset",
                      sender: "rex",
                      text: "Workbench memory refreshed, Captain! What hardware mission are we embarking on today?",
                      suggestions: ["Wi-Fi Weather Station BOM", "ESP32 Pinout", "Track Order"],
                      timestamp: "Just now",
                    },
                  ]);
                  setRexMood("happy");
                }}
                className="w-7 h-7 rounded-xl hover:bg-[#F8F9FA] text-[#737373] hover:text-[#FF6A00] flex items-center justify-center transition-colors cursor-pointer"
                title="Clear Session"
              >
                <span className="material-symbols-outlined text-sm">refresh</span>
              </button>
              <button
                onClick={closeRex}
                className="w-7 h-7 rounded-xl hover:bg-[#F8F9FA] text-[#737373] hover:text-[#171717] flex items-center justify-center transition-colors cursor-pointer"
                title="Minimize Workbench (Esc)"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
          </div>

          {/* 4 Quick Launch Tool Tabs */}
          <div className="grid grid-cols-4 gap-1 p-2 bg-[#F8F9FA] border-b border-[#171717]/6 relative z-10 text-[10px] font-heading font-bold">
            <button
              onClick={() => setActiveTab("chat")}
              className={`py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === "chat"
                  ? "bg-white text-[#FF6A00] font-extrabold shadow-2xs border border-[#FF6A00]/25"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-xs">chat</span>
              <span>Chat</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("pinouts");
                handleSend("Show me ESP32 pinouts and I2C specs");
              }}
              className={`py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === "pinouts"
                  ? "bg-white text-[#FF6A00] font-extrabold shadow-2xs border border-[#FF6A00]/25"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-xs">electrical_services</span>
              <span>Pinouts</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("pcb");
                handleSend("How do I get a custom 2-layer PCB fabrication quote?");
              }}
              className={`py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === "pcb"
                  ? "bg-white text-[#FF6A00] font-extrabold shadow-2xs border border-[#FF6A00]/25"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-xs">layers</span>
              <span>PCB DRC</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("orders");
                handleSend("What is the status of my latest order?");
              }}
              className={`py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === "orders"
                  ? "bg-white text-[#FF6A00] font-extrabold shadow-2xs border border-[#FF6A00]/25"
                  : "text-[#737373] hover:text-[#171717]"
              }`}
            >
              <span className="material-symbols-outlined text-xs">local_shipping</span>
              <span>Orders</span>
            </button>
          </div>

          {/* AI Maker Safety Disclaimer Banner */}
          <div className="px-3.5 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200/60 text-[10.5px] text-amber-900 flex items-start gap-2 relative z-10 leading-tight">
            <span className="material-symbols-outlined text-sm text-[#FF6A00] shrink-0 mt-0.5">info</span>
            <div className="flex-1">
              <span className="font-heading font-extrabold text-[#171717]">Maker Notice: </span>
              Rex provides automated advice. Verify pinouts and logic voltages with official manufacturer datasheets before wiring live circuits.
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 relative z-10 text-xs font-sans">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "rex" && (
                  <CuteRexMascot mood="idle" size="sm" className="shrink-0 mt-0.5" />
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 shadow-2xs ${
                    msg.sender === "user"
                      ? "bg-[#171717] text-white rounded-tr-sm"
                      : "bg-[#FFFDFB] text-[#171717] border border-[#FF6A00]/20 rounded-tl-sm"
                  }`}
                >
                  <RexFormattedMessage
                    content={msg.text}
                    variant={msg.sender === "user" ? "dark" : "light"}
                  />

                  {/* Rich BOM Kit Card */}
                  {msg.bomKit && (
                    <div className="mt-2 rounded-2xl bg-white border border-[#FF6A00]/25 p-3 space-y-2.5 shadow-xs">
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#171717]/8">
                        <span className="font-heading font-extrabold text-[11px] text-[#171717] flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs text-[#FF6A00]">assignment</span>
                          <span>{msg.bomKit.title}</span>
                        </span>
                        <span className="px-2 py-0.2 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-heading font-extrabold text-emerald-700">
                          100% In Stock
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {msg.bomKit.items.map((it) => (
                          <div
                            key={it.id}
                            className="flex items-center justify-between p-1.5 rounded-xl bg-[#FAF8F5] border border-[#171717]/6 text-[11px]"
                          >
                            <div className="flex-1 pr-2">
                              <div className="font-heading font-bold text-[#171717] leading-tight">
                                {it.name}
                              </div>
                              <div className="text-[9px] text-[#737373] truncate">{it.specs}</div>
                            </div>
                            <span className="font-mono font-extrabold text-[#FF6A00] shrink-0">
                              ₹{it.price}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex items-center justify-between border-t border-[#171717]/8">
                        <div>
                          <div className="text-[9px] text-[#737373]">Total Kit Cost</div>
                          <div className="font-mono font-black text-sm text-[#171717]">
                            ₹{msg.bomKit.total}
                          </div>
                        </div>
                        <button
                          onClick={() => msg.bomKit && handleAddBundleToCart(msg.bomKit)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white font-heading font-extrabold text-xs shadow-2xs hover:shadow-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer btn-light-sweep"
                        >
                          <span className="material-symbols-outlined text-sm">shopping_bag</span>
                          <span>Add Kit to Cart</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Rich Pinout Specs Card */}
                  {msg.pinout && (
                    <div className="mt-2 rounded-2xl bg-[#FFFBF8] border border-[#FF6A00]/25 p-3 space-y-2 text-[11px]">
                      <div className="font-heading font-extrabold text-[#171717] flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-[#FF6A00]">electrical_services</span>
                        <span>{msg.pinout.board}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                        <div className="p-1.5 rounded-lg bg-white border border-[#171717]/6">
                          <span className="text-[#737373] block">Logic Level:</span>
                          <strong className="text-emerald-700">{msg.pinout.voltage}</strong>
                        </div>
                        <div className="p-1.5 rounded-lg bg-white border border-[#171717]/6">
                          <span className="text-[#737373] block">I2C Default:</span>
                          <strong className="text-[#171717]">{msg.pinout.i2c}</strong>
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200/80 text-[10px] text-amber-900 leading-tight">
                        <strong>Safety Note:</strong> {msg.pinout.note}
                      </div>
                    </div>
                  )}

                  {/* Component Direct Add Chips */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {msg.products.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#171717]/8 text-[11px]"
                        >
                          <div>
                            <div className="font-heading font-bold text-[#171717]">{p.name}</div>
                            <span className="font-mono text-[#FF6A00] font-bold">₹{p.price}</span>
                          </div>
                          <button
                            onClick={() => {
                              addToCart({
                                id: p.id,
                                name: p.name,
                                price: p.price,
                                specs: "Genuine Hardware Component",
                                image: p.image || "/products/esp32-wroom-32.jpg",
                                quantity: 1,
                              });
                              setRexMood("happy");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#FFF0E4] hover:bg-[#FF6A00] text-[#FF6A00] hover:text-white font-heading font-bold text-[10px] transition-all cursor-pointer"
                          >
                            Add +
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    className={`text-[9px] text-right ${
                      msg.sender === "user" ? "text-white/60" : "text-[#737373]"
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex items-center gap-2 text-xs text-[#737373] pl-2 animate-pulse">
                <CuteRexMascot mood="thinking" size="sm" />
                <span className="font-heading font-bold">Rex is querying Partsly hardware specs...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action & Prompt Chips */}
          <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] border-t border-[#171717]/6 bg-white/70">
            {(
              (messages.length > 0 &&
                messages[messages.length - 1]?.sender === "rex" &&
                messages[messages.length - 1]?.suggestions &&
                messages[messages.length - 1]!.suggestions!.length > 0)
                ? messages[messages.length - 1].suggestions!
                : ["ESP32 Pinout", "Rover Kit BOM", "2-Layer PCB DRC", "Track Order"]
            ).map((chip) => (
              <button
                key={chip}
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1 rounded-full bg-[#F8F9FA] hover:bg-[#FFF0E4] hover:text-[#FF6A00] border border-[#171717]/8 text-[#525252] shrink-0 font-heading font-semibold transition-all cursor-pointer text-[10px]"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Message Input Footer */}
          <div className="p-3.5 border-t border-[#171717]/8 bg-white relative z-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 rounded-2xl border border-[#171717]/12 bg-[#FAF8F5] p-1.5 focus-within:border-[#FF6A00] focus-within:ring-2 focus-within:ring-[#FF6A00]/15 transition-all shadow-2xs"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Rex about components, pinouts, or BOMs..."
                className="flex-1 bg-transparent px-3 text-xs text-[#171717] placeholder:text-[#94A3B8] outline-none font-sans"
              />
              <button
                type="submit"
                disabled={isProcessing || !input.trim()}
                className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A24] text-white flex items-center justify-center transition-all disabled:opacity-40 hover:opacity-95 active:scale-95 cursor-pointer shadow-xs"
                title="Send query to Rex"
              >
                <span className="material-symbols-outlined text-sm">send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
