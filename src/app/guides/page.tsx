import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "Engineering Guides: ESP32, Arduino, Sensors & PCB | Partsly",
  description:
    "Practical guides for Indian makers and engineers on ESP32 development boards, Arduino vs ESP32, IoT sensors, motor drivers, robotics components, and PCB fabrication.",
  alternates: {
    canonical: "https://partsly.in/guides",
  },
};

const GUIDES = [
  {
    slug: "best-esp32-development-boards-for-iot",
    title: "Best ESP32 Development Boards for IoT Projects",
    summary:
      "Compare ESP32-WROOM, ESP32-S3, and ESP32-C3 modules by Wi-Fi/BLE capability, GPIO count, power consumption, and embedded AI acceleration.",
    href: "/catalog?search=ESP32",
    cta: "Browse ESP32 Boards",
    category: "Development Boards",
  },
  {
    slug: "arduino-vs-esp32",
    title: "Arduino vs ESP32: Which One Should You Choose?",
    summary:
      "Understand clock speed, logic voltage (5V vs 3.3V), wireless connectivity, library ecosystems, and cost tradeoffs for student and R&D builds.",
    href: "/catalog?search=Arduino",
    cta: "Browse Arduino Boards",
    category: "Microcontrollers",
  },
  {
    slug: "top-sensors-used-in-iot-projects",
    title: "Top Sensors Used in IoT Projects",
    summary:
      "Practical selection guide covering temperature and humidity (DHT22/BME280), ultrasonic distance (HC-SR04), IR proximity, and gas/motion sensors.",
    href: "/catalog?category=Sensors",
    cta: "Explore IoT Sensors",
    category: "Sensors",
  },
  {
    slug: "how-to-choose-the-right-motor-driver",
    title: "How to Choose the Right Motor Driver",
    summary:
      "Match current ratings, voltage ranges, and PWM control modes across L298N, TB6612FNG, A4988, and DRV8825 drivers for DC and stepper motors.",
    href: "/catalog?category=Motors",
    cta: "Browse Motors & Drivers",
    category: "Motors",
  },
  {
    slug: "essential-electronic-components-for-robotics",
    title: "Essential Electronic Components for Robotics Projects",
    summary:
      "A concise checklist of controllers, LiPo power regulation, servo/DC actuators, ultrasonic sensors, and connectors for reliable robot builds.",
    href: "/catalog?category=Development+Boards",
    cta: "Browse Robotics Parts",
    category: "Robotics",
  },
  {
    slug: "pcb-fabrication-complete-beginners-guide",
    title: "PCB Fabrication: Complete Beginner's Guide",
    summary:
      "Learn Gerber exports, FR-4 layer counts, copper weight, solder mask colors, and DRC verification before submitting custom boards for manufacturing.",
    href: "/pcb",
    cta: "Open PCB Estimator",
    category: "PCB Fabrication",
  },
];

export default function GuidesPage() {
  return (
    <div className="min-h-screen bg-white text-[#171717] py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "https://partsly.in/" },
          { name: "Engineering Guides", item: "https://partsly.in/guides" },
        ]}
      />
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-neutral-200 pb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#FF6A00] font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Partsly Engineering Guides</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-4xl font-black tracking-tight text-[#171717]">
            Hardware Guides for IoT, Robotics &amp; PCB Design
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl">
            Technical reference articles linking directly to electronic components, development boards, sensors, motors, and custom PCB fabrication services in India.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-2xl border border-neutral-200 bg-white p-6 flex flex-col justify-between gap-4 hover:border-[#FF6A00]/40 transition-colors"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-neutral-100 text-[11px] font-mono font-semibold text-neutral-700">
                  {guide.category}
                </span>
                <h2 className="font-heading text-lg font-extrabold text-[#171717] leading-snug">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {guide.summary}
                </p>
              </div>
              <Link
                href={guide.href}
                className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#FF6A00] hover:underline"
              >
                <span>{guide.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
