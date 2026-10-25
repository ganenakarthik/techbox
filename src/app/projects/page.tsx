"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Cpu, Layers, ArrowRight, CheckCircle2, ShoppingCart, Wrench, ShieldCheck, Compass } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  category: "IoT" | "Robotics" | "Automation" | "Sensors" | "Embedded";
  image: string;
  description: string;
  estimatedCost: number;
  components: Array<{ productId: string; name: string; quantity: number; price: number }>;
  steps: string[];
}

const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "smart-home-monitor",
    title: "Smart Home Environmental Monitor",
    subtitle: "ESP32 + BME280 + Wi-Fi Telemetry",
    difficulty: "Beginner",
    category: "IoT",
    image: "/products/esp32-devkit.jpg",
    description: "Build an IoT environmental logger that tracks room temperature, barometric pressure, and humidity in real-time. Broadcasts telemetry to Home Assistant or MQTT broker.",
    estimatedCost: 897,
    components: [
      { productId: "esp32-devkit-v1", name: "ESP32 Dev Board (38 GPIO)", quantity: 1, price: 399 },
      { productId: "bme280-sensor-module", name: "BME280 Temp & Pressure Sensor", quantity: 1, price: 498 },
    ],
    steps: [
      "Connect BME280 to ESP32 via I2C (SDA -> GPIO 21, SCL -> GPIO 22).",
      "Flash ESP-IDF or Arduino IDE firmware with Wi-Fi credentials.",
      "Subscribe to MQTT broker topic home/sensors/environment.",
      "Mount in custom 3D printed wall bracket enclosure.",
    ],
  },
  {
    id: "bluetooth-obstacle-rover",
    title: "Autonomous 4WD Obstacle Robot Rover",
    subtitle: "Arduino Uno + L298N + HC-SR04 + Servo",
    difficulty: "Intermediate",
    category: "Robotics",
    image: "/products/arduino-uno.jpg",
    description: "A dual-mode robotic platform capable of autonomous ultrasound obstacle avoidance and smartphone Bluetooth manual drive.",
    estimatedCost: 1546,
    components: [
      { productId: "arduino-uno-r3", name: "Arduino Uno R3 Microcontroller", quantity: 1, price: 649 },
      { productId: "l298n-motor-driver-module", name: "L298N Dual H-Bridge Motor Driver", quantity: 1, price: 299 },
      { productId: "hc-sr04-ultrasonic", name: "HC-SR04 Ultrasonic Distance Sensor", quantity: 1, price: 149 },
      { productId: "sg90-micro-servo-motor", name: "SG90 9g Micro Servo Motor", quantity: 1, price: 149 },
      { productId: "nema17-stepper-motor", name: "NEMA 17 Stepper / Drive Unit", quantity: 1, price: 699 },
    ],
    steps: [
      "Assemble 4WD robot chassis and attach DC gearmotors to L298N driver.",
      "Mount HC-SR04 sensor onto SG90 servo motor for 180° pan radar sweeps.",
      "Connect L298N control logic pins to Arduino digital PWM outputs.",
      "Calibrate obstacle threshold distance (default 25cm) in code loop.",
    ],
  },
  {
    id: "smart-plant-monitor",
    title: "Connected Automated Plant Hydro-Station",
    subtitle: "Raspberry Pi Pico W + Soil Moisture Sensor",
    difficulty: "Beginner",
    category: "Automation",
    image: "/products/raspberry-pi-pico.jpg",
    description: "Never let your indoor plants dry out. Reads soil volumetric water content and triggers a 5V micro water pump when soil moisture drops below 20%.",
    estimatedCost: 748,
    components: [
      { productId: "raspberry-pi-pico-w", name: "Raspberry Pi Pico W (RP2040)", quantity: 1, price: 499 },
      { productId: "dht11-sensor-module", name: "DHT11 Ambient Temp & Humidity Sensor", quantity: 1, price: 149 },
    ],
    steps: [
      "Calibrate capacitive soil moisture sensor dry and wet analog ADC values.",
      "Program Pico W in MicroPython to publish daily telemetry.",
      "Wire mini 5V DC relay to GPIO 15 to switch submersible pump on low moisture.",
    ],
  },
];

export default function ProjectsPage() {
  const { addToCart, setIsCartOpen } = useCart();
  const [activeTab, setActiveTab] = useState<"ideas" | "my-projects">("ideas");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [addedProjects, setAddedProjects] = useState<Record<string, boolean>>({});

  const categories = ["All", "IoT", "Robotics", "Automation"];

  const filteredProjects = selectedCategory === "All"
    ? PROJECTS_DATA
    : PROJECTS_DATA.filter((p) => p.category === selectedCategory);

  const handleAddProjectBOM = (project: ProjectItem) => {
    project.components.forEach((comp) => {
      const match = COMPONENTS_CATALOG.find((p) => p.id === comp.productId);
      if (match) {
        addToCart({
          id: match.id,
          name: match.name,
          price: match.price,
          specs: match.specs,
          image: match.image,
          quantity: comp.quantity,
        });
      }
    });
    setAddedProjects((prev) => ({ ...prev, [project.id]: true }));
    setIsCartOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#101010] pb-24">
      {/* Dark Futuristic Hero Banner */}
      <div className="bg-[#08090B] text-white py-12 sm:py-16 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FF6A00]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="wrap relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF6A00]/20 border border-[#FF6A00]/30 px-3 py-1 text-xs font-bold text-[#FF852E]">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
              <span>Partsly Project Discovery & Builder</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Turn your ideas <br className="hidden sm:inline" />
              into <span className="text-[#FF6A00]">reality.</span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              Explore step-by-step verified electronics builds. Get complete component BOMs, tested schematics, and add all required hardware to your cart with one click.
            </p>
          </div>

          {/* Toggle Tab Button */}
          <div className="flex items-center p-1.5 rounded-2xl bg-white/5 border border-white/10 shrink-0">
            <button
              onClick={() => setActiveTab("ideas")}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "ideas"
                  ? "bg-[#FF6A00] text-white shadow-md"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Ideas
            </button>
            <button
              onClick={() => setActiveTab("my-projects")}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "my-projects"
                  ? "bg-[#FF6A00] text-white shadow-md"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              My Projects
            </button>
          </div>
        </div>
      </div>

      <div className="wrap py-8 sm:py-12 space-y-10">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                selectedCategory === cat
                  ? "bg-[#FF6A00] text-white shadow-sm"
                  : "bg-white border border-[#E7E9ED] text-neutral-600 hover:border-neutral-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Showcase Project */}
        {filteredProjects.length > 0 && (
          <div className="relative rounded-3xl border border-[#E7E9ED] bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/25 px-3 py-1 text-xs font-bold text-[#FF6A00]">
                    Featured Build
                  </span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
                    {filteredProjects[0].difficulty}
                  </span>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
                    {filteredProjects[0].category}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-[#101010]">
                  {filteredProjects[0].title}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {filteredProjects[0].description}
                </p>

                {/* Component Checklist */}
                <div className="rounded-2xl bg-[#F8F9FA] border border-[#E7E9ED] p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Required Component BOM ({filteredProjects[0].components.length} parts)
                  </div>
                  <div className="space-y-1.5">
                    {filteredProjects[0].components.map((comp, cIdx) => (
                      <div key={cIdx} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-neutral-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{comp.name}</span>
                        </span>
                        <span className="font-mono font-bold text-[#101010]">₹{comp.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => handleAddProjectBOM(filteredProjects[0])}
                    className="flex items-center gap-2 rounded-xl bg-[#FF6A00] px-6 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#E55F00] transition-colors shadow-sm"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      {addedProjects[filteredProjects[0].id]
                        ? "BOM Added to Cart!"
                        : `Start Project & Add BOM (₹${filteredProjects[0].estimatedCost})`}
                    </span>
                  </button>
                  <Link
                    href={`/product/${filteredProjects[0].components[0].productId}`}
                    className="rounded-xl border border-[#E7E9ED] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-neutral-800 hover:bg-neutral-50 transition-colors"
                  >
                    View Primary Microcontroller →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full aspect-square max-w-sm rounded-2xl bg-neutral-50 border border-neutral-200 p-6 flex items-center justify-center">
                  <img
                    src={filteredProjects[0].image}
                    alt={filteredProjects[0].title}
                    className="w-full h-full object-contain filter drop-shadow-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grid of Other Projects */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#101010]">Popular Maker Projects</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E7E9ED] bg-white p-6 shadow-sm hover:border-[#FF6A00]/50 hover:shadow-md transition-all group"
              >
                <div className="space-y-4">
                  <div className="relative w-full aspect-video rounded-xl bg-neutral-50 border border-neutral-100 p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 rounded-md bg-white/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-neutral-800 shadow-sm border border-neutral-200">
                      {project.category}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#101010] line-clamp-1">{project.title}</h4>
                    <p className="text-xs text-neutral-500 line-clamp-1">{project.subtitle}</p>
                  </div>

                  <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-neutral-500 pt-2 border-t border-[#E7E9ED]">
                    <span>Difficulty: <strong className="text-neutral-800">{project.difficulty}</strong></span>
                    <span>BOM: <strong className="font-mono text-[#FF6A00] font-bold">₹{project.estimatedCost}</strong></span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E7E9ED] flex items-center gap-2">
                  <button
                    onClick={() => handleAddProjectBOM(project)}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6A00] py-2.5 text-xs font-bold text-white hover:bg-[#E55F00] transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>{addedProjects[project.id] ? "Added!" : "Start Project"}</span>
                  </button>
                  <Link
                    href={`/product/${project.components[0].productId}`}
                    className="p-2.5 rounded-xl border border-[#E7E9ED] text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
