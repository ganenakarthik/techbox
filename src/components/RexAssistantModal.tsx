"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Bot, RotateCcw, ArrowRight, CheckCircle2, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

interface RexAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  role: "rex" | "user";
  text: string;
  products?: any[];
  suggestions?: string[];
  timestamp: string;
}

export function RexAssistantModal({ isOpen, onClose }: RexAssistantModalProps) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "rex",
      text: `Hey ${user ? user.name.split(" ")[0] : "Maker"}! I'm Rex, your Partsly AI assistant. How can I help you build today?`,
      suggestions: [
        "Find components",
        "Build a project",
        "Check order status",
        "Help with specs",
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [state, setState] = useState<"IDLE" | "PROCESSING" | "RESPONDING">("IDLE");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || state === "PROCESSING") return;

    const userMsg: Message = {
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setState("PROCESSING");

    try {
      const res = await fetch("/api/assistant/rex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await res.json();

      setState("RESPONDING");
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: "rex",
            text: data.reply || "I am connected to Partsly hardware specs. Let me know what you need!",
            products: data.products,
            suggestions: data.suggestions,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setState("IDLE");
      }, 400);
    } catch {
      setState("IDLE");
      setMessages((prev) => [
        ...prev,
        {
          role: "rex",
          text: "I experienced a brief telemetry interruption. Please try again!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl h-[620px] max-h-[92vh] flex flex-col rounded-3xl border border-white/10 bg-[#0A0C10] text-white shadow-2xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#FF6A00]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-[#FF6A00]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0E1117]/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Glowing Orb Miniature */}
            <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF6A00] to-[#FFA149] p-0.5 shadow-[0_0_15px_rgba(255,106,0,0.5)]">
              <div className="w-full h-full bg-[#121620] rounded-[14px] flex items-center justify-center">
                <span className="text-sm font-black text-[#FF6A00]">R</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm tracking-tight text-white">Rex</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6A00]/15 border border-[#FF6A00]/30 px-2 py-0.5 text-[10px] font-bold text-[#FF852E]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                  {state === "PROCESSING" ? "THINKING" : "ONLINE"}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">Partsly AI Hardware Co-Pilot</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMessages([
                  {
                    role: "rex",
                    text: "Conversation reset. What hardware component or circuit are you working on?",
                    suggestions: ["Find ESP32 boards", "BOM for Arduino robot", "2-layer PCB fabrication"],
                    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  },
                ]);
              }}
              title="Reset conversation"
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Messages Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Central 3D Glowing Rex Orb Representation */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative flex items-center justify-center">
              {/* Outer Energy Pulse Rings */}
              <div className="absolute w-28 h-28 rounded-full border border-[#FF6A00]/30 animate-ping opacity-25" />
              <div className="absolute w-24 h-24 rounded-full border border-[#FF6A00]/40 animate-pulse" />
              
              {/* Glowing Orb Sphere */}
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#E05000] via-[#FF6A00] to-[#FFB067] shadow-[0_0_35px_rgba(255,106,0,0.65)] flex items-center justify-center cursor-pointer transition-transform hover:scale-105">
                {/* Cute expressive animated eyes */}
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-3.5 bg-neutral-950 rounded-full transition-all duration-300 ${state === "PROCESSING" ? "h-1 animate-pulse" : ""}`} />
                  <div className={`w-2.5 h-3.5 bg-neutral-950 rounded-full transition-all duration-300 ${state === "PROCESSING" ? "h-1 animate-pulse" : ""}`} />
                </div>
              </div>
            </div>
          </div>

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#FF6A00] text-white font-medium shadow-md rounded-tr-sm"
                    : "bg-[#141822] border border-white/10 text-neutral-200 rounded-tl-sm shadow-sm"
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                {/* Product suggestion cards inside chat */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                    {msg.products.map((prod: any) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/5 border border-white/5 hover:border-[#FF6A00]/40 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-8 h-8 rounded-lg object-contain bg-white/10 p-1 shrink-0"
                          />
                          <div className="truncate">
                            <div className="text-xs font-bold text-white truncate">{prod.name}</div>
                            <div className="text-[11px] font-bold text-[#FF6A00]">₹{prod.price}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToCart({
                              id: prod.id,
                              name: prod.name,
                              price: prod.price,
                              specs: prod.specs,
                              image: prod.image,
                              quantity: 1,
                            });
                          }}
                          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6A00] text-white text-[11px] font-bold hover:bg-[#E55F00] transition-colors"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggestions Chips */}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[90%]">
                  {msg.suggestions.map((sug, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => handleSend(sug)}
                      className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-neutral-300 hover:text-white hover:border-[#FF6A00]/50 hover:bg-[#FF6A00]/10 transition-all text-left"
                    >
                      {sug} →
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-neutral-500 mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))}

          {state === "PROCESSING" && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#141822] border border-white/10 text-xs text-neutral-400 w-fit">
              <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-bounce [animation-delay:0.4s]" />
              <span className="ml-1 text-[11px] text-[#FF852E] font-medium">Rex is analyzing circuit components...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative z-10 p-3 sm:p-4 border-t border-white/10 bg-[#0E1117]"
        >
          <div className="flex items-center gap-2 rounded-2xl bg-[#151924] border border-white/10 px-4 py-2 focus-within:border-[#FF6A00] transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Rex anything: 'Find ESP32', 'Explain pinout', 'Robot BOM'..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || state === "PROCESSING"}
              className="p-2 rounded-xl bg-[#FF6A00] text-white hover:bg-[#E55F00] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-2 px-1">
            <span>Powered by Partsly AI Hardware Graph</span>
            <span>Private & Encrypted</span>
          </div>
        </form>
      </div>
    </div>
  );
}
