import type { Metadata } from "next";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

export const metadata: Metadata = {
  title: "Electronic Components & Sensors Catalog | Partsly",
  description:
    "Explore 228+ in-stock microcontrollers, development boards, IoT sensors, robotics motors, and displays. Fast dispatch across 19,000+ pincodes in India with 100% genuine silicon guarantee.",
  keywords: [
    "electronic components",
    "buy ESP32 India",
    "Arduino UNO R3",
    "sensors India",
    "maker hardware",
    "robotics parts",
  ],
  alternates: {
    canonical: "https://partsly.in/catalog",
  },
  openGraph: {
    title: "Electronic Components & Sensors Catalog | Partsly",
    description: "228+ verified microcontrollers, IoT sensors, robotics parts & displays in-stock for fast courier dispatch across India.",
    url: "https://partsly.in/catalog",
    type: "website",
    images: [{ url: "/og-image.png" }],
  },
};

const catalogJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://partsly.in/catalog#collection",
  "name": "Electronic Components & Silicon Catalog",
  "description": "Comprehensive engineering catalog of 228+ genuine development boards, microcontrollers, IoT sensors, and robotics parts.",
  "url": "https://partsly.in/catalog",
  "mainEntity": {
    "@type": "ItemList",
    "numberOfItems": COMPONENTS_CATALOG.length,
    "itemListElement": COMPONENTS_CATALOG.slice(0, 25).map((p, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "url": `https://partsly.in/product/${p.id}`,
      "name": p.name,
      "image": p.image.startsWith("http") ? p.image : `https://partsly.in${p.image}`,
    })),
  },
};

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />
      {children}
    </>
  );
}
