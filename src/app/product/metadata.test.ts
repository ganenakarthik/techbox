import { describe, it, expect, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "--font-inter" }),
  Manrope: () => ({ variable: "--font-manrope" }),
  Space_Grotesk: () => ({ variable: "--font-space-grotesk" }),
}));

import { generateMetadata } from "./[id]/page";
import { metadata as rootMetadata } from "../layout";

describe("Open Graph & WhatsApp Social Share Metadata", () => {
  describe("Root Storefront Metadata (https://partsly.in)", () => {
    it("has the exact title and description specified for WhatsApp previews", () => {
      expect(rootMetadata.title).toBe("Partsly — All Electronic Components In One Place");
      expect(rootMetadata.description).toBe("4,460+ genuine parts. Express shipping across India. GST bill.");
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
    it("generates rich product card for ESP32 with price, photo, and dispatch trust indicators", async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ id: "esp32-devkit-v1" }),
      });

      expect(meta.title).toMatch(/ESP32/i);
      expect(meta.title).toMatch(/₹\d+ \| Partsly/);
      expect(meta.description).toBe("In stock. Express shipping across India. GST bill included.");

      // Verify absolute HTTPS canonical URL
      expect(meta.alternates?.canonical).toMatch(/^https:\/\/partsly\.in\/product\//);

      // Verify absolute HTTPS Open Graph image for WhatsApp scraper
      const og = meta.openGraph as any;
      expect(og.title).toMatch(/ESP32/i);
      expect(og.siteName).toBe("Partsly");
      expect(og.images).toBeDefined();
      expect(og.images[0].url).toMatch(/^https:\/\/partsly\.in\/products\//);
      expect(og.images[0].width).toBe(800);
      expect(og.images[0].height).toBe(800);

      // Verify e-commerce meta tags
      expect(meta.other?.["product:price:currency"]).toBe("INR");
    });

    it("generates metadata for Arduino Uno R3", async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ id: "prt-001-arduino-uno-r3" }),
      });

      expect(meta.title).toMatch(/Arduino UNO R3/i);
      expect(meta.title).toMatch(/Partsly/);
      expect(meta.description).toBe("In stock. Express shipping across India. GST bill included.");
      expect((meta.openGraph as any)?.images[0].url).toMatch(/^https:\/\/partsly\.in\//);
    });

    it("returns safe fallback when product is not found", async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ id: "non-existent-sku-xyz" }),
      });

      expect(meta.title).toBe("Product Not Found | Partsly");
    });
  });
});
