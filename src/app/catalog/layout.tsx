import type { Metadata } from "next";
import { buildFaqPageJsonLd, CATALOG_FAQS } from "@/lib/faqSchema";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "Buy Electronic Components, Sensors & Drones Online | Partsly",
  description:
    "Explore 4,300+ genuine electronic components, Raspberry Pi, ESP32, Arduino, HMI displays, sensors & drones in India with INR pricing and GST invoicing.",
  keywords: [
    "buy electronic components online India",
    "best website to buy electronic components India",
    "electronics components store Hyderabad",
    "order robotics parts online India",
    "IoT sensors and modules price India",
    "buy Wi-Fi Bluetooth microcontroller boards",
    "Arduino Uno R3 price India",
    "buy Raspberry Pi 5 online India",
    "Raspberry Pi 4 online India",
    "buy ESP32 WROOM development board",
    "L298N motor driver and MG90 servo India",
    "temperature humidity gas ultrasonic sensors",
    "DC stepper servo drone motors",
    "agricultural spray drone heavy lift drone India",
    "DWIN UART HMI touch display e-paper India",
    "0.96 inch OLED LCD TFT displays India",
    "LiPo battery BMS buck boost converter",
    "breadboard jumper wires soldering tools",
    "college engineering project parts GST invoice",
  ],
  alternates: {
    canonical: "https://partsly.in/catalog",
    languages: {
      "en-IN": "https://partsly.in/catalog",
      en: "https://partsly.in/catalog",
      "x-default": "https://partsly.in/catalog",
    },
  },
  openGraph: {
    title: "Buy Electronic Components, Sensors & Drones Online | Partsly",
    description:
      "4,300+ verified microcontrollers, Raspberry Pi, IoT sensors, HMI displays, drones & robotics parts in-stock for fast courier dispatch across India.",
    url: "https://partsly.in/catalog",
    type: "website",
    images: [{ url: "/og-image.png" }],
  },
};

const catalogJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://partsly.in/catalog#collection",
  name: "Electronic Components & Silicon Catalog",
  description:
    "Comprehensive engineering catalog of genuine development boards, microcontrollers, IoT sensors, and robotics parts.",
  url: "https://partsly.in/catalog",
};

const catalogFaqJsonLd = buildFaqPageJsonLd("https://partsly.in/catalog", CATALOG_FAQS);

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "https://partsly.in/" },
          { name: "Catalog", item: "https://partsly.in/catalog" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogFaqJsonLd) }}
      />
      {children}
    </>
  );
}
