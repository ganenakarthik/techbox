import type { Metadata } from "next";
import { buildFaqPageJsonLd, CATALOG_FAQS } from "@/lib/faqSchema";

export const metadata: Metadata = {
  title: "Electronic Components & Sensors Catalog | Partsly",
  description:
    "Explore 4,460+ electronic components, microcontrollers, sensors, motors, and displays in India with transparent INR pricing and GST invoicing.",
  keywords: [
    "buy electronic components online India",
    "electronics components store",
    "robotics parts online India",
    "IoT sensors and modules",
    "Wi-Fi Bluetooth microcontroller boards",
    "Arduino compatible boards India",
    "Raspberry Pi boards India",
    "temperature humidity gas ultrasonic sensors",
    "DC stepper servo drone motors",
    "LiPo battery BMS buck boost converter",
    "OLED LCD TFT displays",
    "breadboard jumper wires soldering tools",
    "college engineering project parts",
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
