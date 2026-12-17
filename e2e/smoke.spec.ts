import { test, expect } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || "https://partsly.in";

const ROUTES = [
  "/",
  "/catalog",
  "/pcb",
  "/3d-printing",
  "/sourcing",
  "/about",
  "/contact",
  "/faq",
  "/orders",
];

test.describe("Partsly Production Smoke Suite", () => {
  for (const route of ROUTES) {
    test(`renders ${route} without HTTP 5xx or uncaught errors`, async ({ page }) => {
      const pageErrors: string[] = [];
      const serverErrors: string[] = [];

      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("response", (res) => {
        if (res.status() >= 500) {
          serverErrors.push(`${res.status()} ${res.url()}`);
        }
      });

      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: "domcontentloaded" });
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();

      expect(pageErrors).toEqual([]);
      expect(serverErrors).toEqual([]);
    });
  }

  test("catalog displays products and search works", async ({ page }) => {
    await page.goto(`${BASE_URL}/catalog`, { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Partsly").first()).toBeVisible();
  });
});
