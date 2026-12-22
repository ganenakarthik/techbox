import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { buildFaqPageJsonLd, HOME_FAQS } from "@/lib/faqSchema";
import { HOMEPAGE_SEO } from "@/lib/productSeo";
import { findCatalogProductById, loadCatalogData } from "@/lib/catalogLoader";

export const revalidate = 3600;

const homeFaqJsonLd = buildFaqPageJsonLd("https://partsly.in", HOME_FAQS);

const ESSENTIAL_INTERNAL_LINK_IDS = [
  "rc-1786-bambu-lab-a1-mini-combo-3d-printer",
  "rc-4824-9v-battery",
  "rc-4736-aa-battery",
  "rc-1785-bambu-lab-a1-combo-3d-printer",
  "rc-0479-9v-battery-snap-connector-pack-of-5",
  "rc-0801-bambu-lab-a1-series-extruder-motor-for-a1-mini-a1",
  "rc-0338-7semi-esp32-devkit-e-n16-wifi-ble-development-board",
  "rc-0042-arduino-uno-smd-r3-development-board-with-atmega328pb-ft232-",
];

export const metadata: Metadata = {
  title: HOMEPAGE_SEO.title,
  description: HOMEPAGE_SEO.description,
  alternates: {
    canonical: "https://partsly.in",
    languages: {
      "en-IN": "https://partsly.in",
      en: "https://partsly.in",
      "x-default": "https://partsly.in",
    },
  },
  openGraph: {
    title: HOMEPAGE_SEO.ogTitle,
    description: HOMEPAGE_SEO.ogDescription,
    url: "https://partsly.in",
    type: "website",
    images: [{ url: "/og-image.png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOMEPAGE_SEO.ogTitle,
    description: HOMEPAGE_SEO.ogDescription,
    images: ["/og-image.png"],
  },
};

export default async function HomePage() {
  const COMPONENTS_CATALOG = await loadCatalogData();

  const dealProducts = COMPONENTS_CATALOG.filter(
    (p) =>
      p.badge === "Bestseller" ||
      p.badge === "Limited Deal" ||
      (p.originalPrice && p.originalPrice > p.price)
  ).slice(0, 4);

  const devBoardProducts = COMPONENTS_CATALOG.filter(
    (p) => p.category === "Development Boards"
  ).slice(0, 8);

  const sensorProducts = COMPONENTS_CATALOG.filter(
    (p) => p.category === "Sensors"
  ).slice(0, 8);

  const essentialProducts = (
    await Promise.all(ESSENTIAL_INTERNAL_LINK_IDS.map((id) => findCatalogProductById(id)))
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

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
        essentialProducts={essentialProducts}
      />
    </>
  );
}
