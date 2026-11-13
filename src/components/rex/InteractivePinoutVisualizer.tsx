"use client";

import React, { useState } from "react";
import { Zap, ShieldAlert, Cpu, CheckCircle2 } from "lucide-react";

export interface PinDef {
  num: string;
  name: string;
  type: "power" | "gnd" | "i2c" | "spi" | "uart" | "adc" | "gpio" | "flash";
  desc: string;
  voltage: "3.3V" | "5V" | "0V" | "Safe 3.3V";
}

const ESP32_PINS: { left: PinDef[]; right: PinDef[] } = {
  left: [
    { num: "1", name: "3V3", type: "power", desc: "3.3V Power Out (Max 500mA)", voltage: "3.3V" },
    { num: "2", name: "EN", type: "gpio", desc: "Chip Enable / Reset (Pull HIGH)", voltage: "3.3V" },
    { num: "3", name: "VP (GPIO 36)", type: "adc", desc: "ADC1_CH0 (Input Only, Low Noise)", voltage: "Safe 3.3V" },
    { num: "4", name: "VN (GPIO 39)", type: "adc", desc: "ADC1_CH3 (Input Only)", voltage: "Safe 3.3V" },
    { num: "5", name: "GPIO 34", type: "adc", desc: "ADC1_CH6 (Input Only, No Pullup)", voltage: "Safe 3.3V" },
    { num: "6", name: "GPIO 35", type: "adc", desc: "ADC1_CH7 (Input Only, No Pullup)", voltage: "Safe 3.3V" },
    { num: "7", name: "GPIO 32", type: "adc", desc: "ADC1_CH4 / Touch 9 / 32K_XP", voltage: "Safe 3.3V" },
    { num: "8", name: "GPIO 33", type: "adc", desc: "ADC1_CH5 / Touch 8 / 32K_XN", voltage: "Safe 3.3V" },
    { num: "9", name: "GPIO 25", type: "adc", desc: "DAC1 / ADC2_CH8 (Analog Out)", voltage: "Safe 3.3V" },
    { num: "10", name: "GPIO 26", type: "adc", desc: "DAC2 / ADC2_CH9 (Analog Out)", voltage: "Safe 3.3V" },
    { num: "11", name: "GPIO 27", type: "gpio", desc: "General I/O / Touch 7 / ADC2", voltage: "3.3V" },
    { num: "12", name: "GPIO 14", type: "spi", desc: "HSPI_CLK / JTAG / ADC2", voltage: "3.3V" },
    { num: "13", name: "GPIO 12", type: "spi", desc: "HSPI_MISO / Strapping Pin (Keep LOW on boot)", voltage: "3.3V" },
    { num: "14", name: "GND", type: "gnd", desc: "Ground 0V Reference", voltage: "0V" },
    { num: "15", name: "GPIO 13", type: "spi", desc: "HSPI_MOSI / ADC2 / Touch 4", voltage: "3.3V" },
    { num: "16", name: "GPIO 9", type: "flash", desc: "WARNING: Internal SPI Flash D2 (DO NOT USE)", voltage: "3.3V" },
    { num: "17", name: "GPIO 10", type: "flash", desc: "WARNING: Internal SPI Flash D3 (DO NOT USE)", voltage: "3.3V" },
    { num: "18", name: "GPIO 11", type: "flash", desc: "WARNING: Internal SPI Flash CMD (DO NOT USE)", voltage: "3.3V" },
    { num: "19", name: "VIN (5V)", type: "power", desc: "5V USB Bus Input (Feeds 3.3V Regulator)", voltage: "5V" },
  ],
  right: [
    { num: "38", name: "GND", type: "gnd", desc: "Ground 0V Reference", voltage: "0V" },
    { num: "37", name: "GPIO 23", type: "spi", desc: "VSPI_MOSI (Master Out Slave In)", voltage: "3.3V" },
    { num: "36", name: "GPIO 22", type: "i2c", desc: "Default I2C SCL (Clock Line for OLED/BME280)", voltage: "3.3V" },
    { num: "35", name: "GPIO 1 (TX0)", type: "uart", desc: "UART0 TX (Serial Output to USB)", voltage: "3.3V" },
    { num: "34", name: "GPIO 3 (RX0)", type: "uart", desc: "UART0 RX (Serial Input from USB)", voltage: "3.3V" },
    { num: "33", name: "GPIO 21", type: "i2c", desc: "Default I2C SDA (Data Line for OLED/BME280)", voltage: "3.3V" },
    { num: "32", name: "GND", type: "gnd", desc: "Ground 0V Reference", voltage: "0V" },
    { num: "31", name: "GPIO 19", type: "spi", desc: "VSPI_MISO (Master In Slave Out)", voltage: "3.3V" },
    { num: "30", name: "GPIO 18", type: "spi", desc: "VSPI_SCK (Serial Clock for SPI Modules)", voltage: "3.3V" },
    { num: "29", name: "GPIO 5", type: "spi", desc: "VSPI_CS / SS (Chip Select)", voltage: "3.3V" },
    { num: "28", name: "GPIO 17", type: "uart", desc: "UART2 TX (Hardware Serial 2)", voltage: "3.3V" },
    { num: "27", name: "GPIO 16", type: "uart", desc: "UART2 RX (Hardware Serial 2)", voltage: "3.3V" },
    { num: "26", name: "GPIO 4", type: "gpio", desc: "General I/O / Touch 0 / ADC2", voltage: "3.3V" },
    { num: "25", name: "GPIO 0", type: "gpio", desc: "Boot Mode Select (Pulls LOW during flash)", voltage: "3.3V" },
    { num: "24", name: "GPIO 2", type: "gpio", desc: "Onboard LED (Strapping pin, must be LOW on boot)", voltage: "3.3V" },
    { num: "23", name: "GPIO 15", type: "gpio", desc: "HSPI_CS / Strapping Pin (Keep HIGH on boot)", voltage: "3.3V" },
    { num: "22", name: "GPIO 8", type: "flash", desc: "WARNING: Internal SPI Flash D1 (DO NOT USE)", voltage: "3.3V" },
    { num: "21", name: "GPIO 7", type: "flash", desc: "WARNING: Internal SPI Flash D0 (DO NOT USE)", voltage: "3.3V" },
    { num: "20", name: "GPIO 6", type: "flash", desc: "WARNING: Internal SPI Flash CLK (DO NOT USE)", voltage: "3.3V" },
  ],
};

const TYPE_COLORS: Record<string, { bg: string; text: string; badge: string }> = {
  power: { bg: "bg-red-500/15 border-red-500/30", text: "text-red-400", badge: "bg-red-500 text-white" },
  gnd: { bg: "bg-zinc-800 border-zinc-700", text: "text-zinc-300", badge: "bg-zinc-700 text-white" },
  i2c: { bg: "bg-[#FF6A00]/20 border-[#FF6A00]/50", text: "text-[#FF8A24]", badge: "bg-[#FF6A00] text-white" },
  spi: { bg: "bg-cyan-500/15 border-cyan-500/40", text: "text-cyan-400", badge: "bg-cyan-600 text-white" },
  uart: { bg: "bg-purple-500/15 border-purple-500/40", text: "text-purple-400", badge: "bg-purple-600 text-white" },
  adc: { bg: "bg-emerald-500/15 border-emerald-500/40", text: "text-emerald-400", badge: "bg-emerald-600 text-white" },
  gpio: { bg: "bg-blue-500/15 border-blue-500/40", text: "text-blue-400", badge: "bg-blue-600 text-white" },
  flash: { bg: "bg-red-500/25 border-red-500/60 shadow-[0_0_8px_rgba(239,68,68,0.3)]", text: "text-red-400 font-extrabold", badge: "bg-red-600 text-white font-extrabold shadow-[0_0_10px_rgba(239,68,68,0.5)]" },
};

export const InteractivePinoutVisualizer: React.FC<{ boardName?: string }> = ({
  boardName = "ESP32-WROOM-32D (38-Pin DevKit)",
}) => {
  const [selectedPin, setSelectedPin] = useState<PinDef>(ESP32_PINS.right[5]); // Default: GPIO 21 (SDA)
  const [activeFilter, setActiveFilter] = useState<string>("all");

  return (
    <div className="rounded-2xl bg-[#090A0E] border border-white/10 p-4 sm:p-5 text-white space-y-4 shadow-xl select-none">
      {/* Board Header & Filter Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF6A00]/20 border border-[#FF6A00]/30 flex items-center justify-center text-[#FF6A00]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-['Space_Grotesk'] text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <span>{boardName}</span>
              <span className="text-[10px] font-mono font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Verified 3.3V
              </span>
            </h4>
            <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
              Hover over pins to inspect protocols, ADC channels, and voltage limits.
            </p>
          </div>
        </div>

        {/* Protocol Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          {["all", "i2c", "spi", "power", "adc", "uart"].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-2 py-0.5 rounded-md uppercase font-bold transition-all cursor-pointer ${
                activeFilter === filter
                  ? "bg-[#FF6A00] text-white shadow-xs"
                  : "bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Hardware Constraint Banner for ESP32 Modules */}
      <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-500/40 text-red-200 text-[11px] font-mono flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
        <div className="leading-snug">
          <strong className="text-red-400 font-bold">ESP32-WROOM Hardware Constraint:</strong>{" "}
          <span>GPIO 6, 7, 8, 9, 10, and 11 are permanently wired to internal SPI Flash memory and CANNOT be used for sensors, LEDs, or user I/O.</span>
        </div>
      </div>

      {/* Visual Board Layout: Left Header | Microcontroller IC | Right Header */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Left Pin Strip */}
        <div className="md:col-span-5 space-y-1">
          <div className="text-[10px] font-mono font-bold text-zinc-500 px-1 pb-1">LEFT HEADER (PINS 1-19)</div>
          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
            {ESP32_PINS.left.map((pin) => {
              const isMatch = activeFilter === "all" || pin.type === activeFilter;
              const isSelected = selectedPin.num === pin.num;
              const colors = TYPE_COLORS[pin.type];

              return (
                <button
                  key={pin.num}
                  type="button"
                  onMouseEnter={() => setSelectedPin(pin)}
                  onClick={() => setSelectedPin(pin)}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all text-left cursor-pointer border ${
                    isSelected
                      ? "ring-2 ring-[#FF6A00] bg-white/15 border-white/30"
                      : isMatch
                      ? `${colors.bg} hover:bg-white/10`
                      : "opacity-30 bg-transparent border-transparent"
                  }`}
                >
                  <span className="font-bold text-zinc-300 truncate max-w-[130px]">{pin.name}</span>
                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded ${colors.badge}`}>
                    {pin.type}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Chip Schematic Monogram */}
        <div className="md:col-span-2 hidden md:flex flex-col items-center justify-center p-3 rounded-2xl bg-[#0F1015] border border-white/10 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-radial from-[#FF6A00]/10 to-transparent pointer-events-none" />
          <div className="w-12 h-12 rounded-xl bg-[#16171F] border border-[#FF6A00]/30 flex items-center justify-center text-[#FF6A00] mb-2 shadow-inner">
            <span className="font-mono font-black text-xs">ESP32</span>
          </div>
          <span className="text-[9px] font-mono font-bold text-zinc-400">WROOM</span>
          <span className="text-[8px] font-mono text-zinc-600">Dual Core 240MHz</span>
        </div>

        {/* Right Pin Strip */}
        <div className="md:col-span-5 space-y-1">
          <div className="text-[10px] font-mono font-bold text-zinc-500 px-1 pb-1">RIGHT HEADER (PINS 20-38)</div>
          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
            {ESP32_PINS.right.map((pin) => {
              const isMatch = activeFilter === "all" || pin.type === activeFilter;
              const isSelected = selectedPin.num === pin.num;
              const colors = TYPE_COLORS[pin.type];

              return (
                <button
                  key={pin.num}
                  type="button"
                  onMouseEnter={() => setSelectedPin(pin)}
                  onClick={() => setSelectedPin(pin)}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all text-left cursor-pointer border ${
                    isSelected
                      ? "ring-2 ring-[#FF6A00] bg-white/15 border-white/30"
                      : isMatch
                      ? `${colors.bg} hover:bg-white/10`
                      : "opacity-30 bg-transparent border-transparent"
                  }`}
                >
                  <span className="font-bold text-zinc-300 truncate max-w-[130px]">{pin.name}</span>
                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded ${colors.badge}`}>
                    {pin.type}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Selected Pin Telemetry Card */}
      <div className="p-3.5 rounded-xl bg-[#13141C] border border-[#FF6A00]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono font-black text-sm text-[#FF8A24]">{selectedPin.name}</span>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${TYPE_COLORS[selectedPin.type].badge}`}>
              {selectedPin.type.toUpperCase()} Protocol
            </span>
            <span className="text-[10px] font-mono text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
              Voltage: <strong className="text-emerald-400">{selectedPin.voltage}</strong>
            </span>
          </div>
          <p className="text-xs text-zinc-300 font-sans">{selectedPin.desc}</p>
        </div>

        {selectedPin.type === "flash" ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 p-3 rounded-xl bg-red-950/40 text-red-200 border border-red-500/50 text-xs font-mono">
            <div className="flex items-center gap-1.5 font-bold text-red-400">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
              <span>INTERNAL SPI FLASH BUS — DO NOT USE</span>
            </div>
            <span className="text-[11px] text-red-300 font-sans">
              Permanently connected to onboard SPI Flash memory (CLK/CMD/D0-D3). Attaching external sensors or pulling these lines will corrupt cache fetching and crash the ESP32 CPU.
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Logic Safe Ready (3.3V Max)</span>
          </div>
        )}
      </div>
    </div>
  );
};
