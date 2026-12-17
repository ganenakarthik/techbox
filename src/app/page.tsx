import type { Metadata } from "next";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { isHomepageDevBoardOrShield, isHomepageSensor } from "@/lib/catalogTypes";
import { HomeClient } from "@/components/HomeClient";
import { buildFaqPageJsonLd, HOME_FAQS } from "@/lib/faqSchema";

const homeFaqJsonLd = buildFaqPageJsonLd("https://partsly.in", HOME_FAQS);

export const metadata: Metadata = {
  title: "Partsly — All Electronic Components In One Place",
  description:
    "Shop 4,460+ genuine electronic components, ESP32, Raspberry Pi, Arduino, sensors, custom PCB fabrication, and 3D printing in India with GST invoicing.",
  alternates: {
    canonical: "https://partsly.in",
  },
  openGraph: {
    title: "Partsly — All Electronic Components In One Place",
    description:
      "4,460+ genuine parts. Express shipping across India. GST bill included.",
    url: "https://partsly.in",
    type: "website",
    images: [{ url: "/og-image.png" }],
  },
};

export default function HomePage() {
  const dealProducts = COMPONENTS_CATALOG.filter(
    (p) =>
      p.badge === "Bestseller" ||
      p.badge === "Limited Deal" ||
      (p.originalPrice && p.originalPrice > p.price)
  ).slice(0, 4);

  const devBoardProducts = COMPONENTS_CATALOG.filter(
    isHomepageDevBoardOrShield
  ).slice(0, 8);

  const sensorProducts = COMPONENTS_CATALOG.filter(isHomepageSensor).slice(0, 8);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd) }}
      />
      <HomeClient
        dealProducts={dealProducts}
        devBoardProducts={devBoardProducts}
        sensorProducts={sensorProducts}
      />
    </>
  );
}
