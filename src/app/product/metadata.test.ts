import { describe, it, expect, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "--font-inter" }),
  Manrope: () => ({ variable: "--font-manrope" }),
  Space_Grotesk: () => ({ variable: "--font-space-grotesk" }),
}));

import { generateMetadata } from "./[id]/page";
import { metadata as rootMetadata } from "../layout";
import { getProductById } from "@/data/componentsCatalog";
import {
  HOMEPAGE_SEO,
  buildProductJsonLd,
  getDiscontinuedProductRedirect,
} from "@/lib/productSeo";

describe("Open Graph, Search CTR & Rich Schema Metadata", () => {
  describe("Root Storefront Metadata (https://partsly.in)", () => {
    it("has CTR-optimized title and meta description with value proposition and CTA", () => {
      expect(rootMetadata.title).toBe(HOMEPAGE_SEO.title);
      expect(rootMetadata.description).toBe(HOMEPAGE_SEO.description);
      expect(String(rootMetadata.description).length).toBeGreaterThanOrEqual(120);
      expect(String(rootMetadata.description).length).toBeLessThanOrEqual(160);
    });

    it("specifies absolute canonical and absolute Open Graph image URL", () => {
      expect(rootMetadata.metadataBase?.toString()).toBe("https://partsly.in/");
      expect(rootMetadata.openGraph?.url?.toString()).toBe("https://partsly.in");

      const ogImages = rootMetadata.openGraph?.images;
      expect(Array.isArray(ogImages)).toBe(true);
      if (Array.isArray(ogImages) && ogImages.length > 0) {
        const first = ogImages[0] as { url: string; width: number; height: number };
        expect(first.url).toBe("https://partsly.in/og-image.png");
        expect(first.width).toBe(1200);
        expect(first.height).toBe(630);
      }
    });
  });

  describe("Product Dynamic Metadata (https://partsly.in/product/[id])", () => {
    it("generates spec-rich CTR metadata for ESP32 dev board", async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ id: "rc-0338-7semi-esp32-devkit-e-n16-wifi-ble-development-board" }),
      });

      expect(meta.title).toMatch(/ESP32/i);
      expect(meta.title).toMatch(/₹[\d,]+ \| Partsly/);
      expect(meta.description).toMatch(/ESP32/i);
      expect(meta.description).toMatch(/GST invoice/i);
      expect(String(meta.description).length).toBeLessThanOrEqual(160);
      expect(meta.alternates?.canonical).toMatch(/^https:\/\/partsly\.in\/product\//);

      const og = meta.openGraph as { title: string; siteName: string; images: { url: string; width: number; height: number }[] };
      expect(og.title).toMatch(/ESP32/i);
      expect(og.siteName).toBe("Partsly");
      expect(og.images[0].url).toMatch(/^https:\/\//);
      expect(og.images[0].width).toBe(800);
      expect(og.images[0].height).toBe(800);
      expect(meta.other?.["product:price:currency"]).toBe("INR");
    });

    it("generates tailored metadata for high-impression battery SKUs and Arduino", async () => {
      const battery9v = await generateMetadata({
        params: Promise.resolve({ id: "rc-4824-9v-battery" }),
      });
      expect(battery9v.title).toMatch(/9V Original HW/i);
      expect(battery9v.title).toMatch(/₹25 \| Partsly/);
      expect(battery9v.description).toMatch(/9V Original HW High-Quality Battery/i);
      expect(battery9v.description).toMatch(/robotics|sensors|multimeters/i);
      expect(battery9v.description).toMatch(/In stock/i);

      const batteryAA = await generateMetadata({
        params: Promise.resolve({ id: "rc-4736-aa-battery" }),
      });
      expect(batteryAA.title).toMatch(/AA Battery 1\.5V/i);
      expect(batteryAA.title).toMatch(/₹15 \| Partsly/);
      expect(batteryAA.description).toMatch(/AA Battery 1\.5V \(Pencil Cell\)/i);
      expect(batteryAA.description).toMatch(/In stock/i);

      const unoMeta = await generateMetadata({
        params: Promise.resolve({
          id: "rc-0042-arduino-uno-smd-r3-development-board-with-atmega328pb-ft232-",
        }),
      });
      expect(unoMeta.title).toMatch(/Arduino UNO SMD R3/i);
      expect(unoMeta.title).toMatch(/Partsly/);

      const bambuMini = await generateMetadata({
        params: Promise.resolve({
          id: "rc-1786-bambu-lab-a1-mini-combo-3d-printer",
        }),
      });
      expect(bambuMini.title).toMatch(/Bambu Lab A1 Mini Combo 3D Printer/i);
      expect(bambuMini.title).toMatch(/₹30,999 \| Partsly/);
      expect(bambuMini.description).toMatch(/AMS/i);
      expect(bambuMini.description).toMatch(/In stock/i);
    });

    it("builds Product & BreadcrumbList JSON-LD with genuine specs and conditional rating", () => {
      const product = getProductById("rc-4824-9v-battery");
      expect(product).toBeDefined();
      const schema = buildProductJsonLd(product!);
      const graph = schema["@graph"] as Record<string, unknown>[];
      const productNode = graph[0];
      expect(productNode["@type"]).toBe("Product");
      expect(productNode.sku).toBe("TIFPS0056");
      expect((productNode.offers as Record<string, unknown>).priceCurrency).toBe("INR");
      expect((productNode.offers as Record<string, unknown>).availability).toBe("https://schema.org/InStock");
      expect(productNode.aggregateRating).toBeUndefined();
      expect(graph[1]["@type"]).toBe("BreadcrumbList");
    });

    it("resolves discontinued 3D printer slugs cleanly while preserving true 404 fallback", async () => {
      expect(
        getDiscontinuedProductRedirect("rc-9999-discontinued-creality-3d-printer")
      ).toBe("/catalog?search=Creality");
      expect(getDiscontinuedProductRedirect("non-existent-sku-xyz")).toBeNull();

      const meta = await generateMetadata({
        params: Promise.resolve({ id: "non-existent-sku-xyz" }),
      });
      expect(meta.title).toBe("Product Not Found | Partsly");
    });
  });
});
