import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Electronic Components & Sensors Catalog | Partsly",
  description:
    "Explore 4,460+ electronic components, microcontrollers, sensors, motors, and displays in India with transparent INR pricing and GST invoicing.",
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
