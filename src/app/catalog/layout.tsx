import type { Metadata } from "next";
import { buildFaqPageJsonLd, CATALOG_FAQS } from "@/lib/faqSchema";

export const metadata: Metadata = {
  title: "Electronic Components & Sensors Catalog | Partsly",
  description:
    "Explore 4,460+ electronic components, microcontrollers, sensors, motors, and displays in India with transparent INR pricing and GST invoicing.",
  keywords: [
    "buy electronic components online India",
    "best website to buy electronic components India",
    "electronics components store Hyderabad",
    "order robotics parts online India",
    "IoT sensors and modules price India",
    "buy Wi-Fi Bluetooth microcontroller boards",
    "Arduino Uno R3 price India",
    "Raspberry Pi 4 online India",
    "buy ESP32 WROOM development board",
    "L298N motor driver and MG90 servo India",
    "temperature humidity gas ultrasonic sensors",
    "DC stepper servo drone motors",
    "LiPo battery BMS buck boost converter",
    "0.96 inch OLED LCD TFT displays India",
    "breadboard jumper wires soldering tools",
    "college engineering project parts GST invoice",
  ],
  alternates: {
    canonical: "https://partsly.in/catalog",
  },
  openGraph: {
    title: "Electronic Components & Sensors Catalog | Partsly",
    description:
      "4,460+ verified microcontrollers, IoT sensors, robotics parts & displays in-stock for fast courier dispatch across India.",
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
