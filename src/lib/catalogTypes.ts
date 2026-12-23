export const CATALOG_TOTAL_COUNT = 4359;

/**
 * Shared rounding rule for public catalog count display across all pages.
 * Floors to the nearest 100 and formats with en-IN grouping (e.g., 4359 -> "4,300+").
 */
export function formatCatalogCountLabel(count: number = CATALOG_TOTAL_COUNT): string {
  if (!Number.isFinite(count) || count <= 0) return "";
  const floored = Math.floor(count / 100) * 100;
  return `${floored.toLocaleString("en-IN")}+`;
}

export const CATALOG_COUNT_LABEL = formatCatalogCountLabel(CATALOG_TOTAL_COUNT);

/**
 * Canonical product slug normalizer:
 * lowercase, spaces/symbols -> hyphens, collapse repeated hyphens, strip leading/trailing hyphens.
 */
export function normalizeProductSlug(input: string): string {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  pricePerUnit: number;
}

export interface ComponentItem {
  id: string;
  name: string;
  category:
    | "Development Boards"
    | "Sensors"
    | "Modules"
    | "Microcontrollers"
    | "Motors"
    | "Displays"
    | "Power"
    | "Tools & Accessories";
  manufacturer: string;
  sku: string;
  price: number;
  originalPrice: number;
  badge?: string;
  stock: string;
  inStockCount: number;
  specs: string;
  rating: number;
  reviewCount: number;
  image: string;
  datasheetUrl?: string;
  volumeTiers?: VolumeTier[];
  techSpecs: Record<string, string>;
  whatsIncluded: string[];
  compatibleWith?: string[];
  description: string;
}

export function calculateTierPrice(product: ComponentItem, qty: number): number {
  const tiers = (product as any).priceTiers as Array<{ minQty: number; unitPrice: number }> | undefined;
  if (!tiers || tiers.length === 0) {
    return product.price;
  }
  let bestPrice = product.price;
  for (const tier of tiers) {
    if (qty >= tier.minQty && tier.unitPrice < bestPrice) {
      bestPrice = tier.unitPrice;
    }
  }
  return bestPrice;
}

export function filterProducts(
  catalog: ComponentItem[],
  query: string,
  category: string,
  minPrice: number,
  maxPrice: number,
  inStockOnly: boolean,
  minRating: number,
  sortBy: string
): ComponentItem[] {
  const cleanQ = (query || "").trim().toLowerCase();
  const cleanCat = (category || "All Categories").trim().toLowerCase();
  const rawTokens = cleanQ.split(/\s+/).filter(Boolean);
  const isRaspberryPiQuery =
    cleanQ === "raspberry pi" || cleanQ === "raspberry" || cleanQ === "raspberrypi";

  const result = (catalog || []).filter((item) => {
    if (!item) return false;

    const name = (item.name || "").toLowerCase();
    const mfr = (item.manufacturer || "").toLowerCase();
    const sku = (item.sku || "").toLowerCase();
    const specs = (item.specs || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const combined = `${name} ${mfr} ${sku} ${specs} ${desc}`;

    const matchesQuery = isRaspberryPiQuery
      ? mfr === "raspberry pi" ||
        mfr === "core raspberry pi" ||
        ((name.includes("raspberry pi") || name.includes("raspberry-pi")) &&
          mfr !== "workshop" &&
          !name.includes("for arduino") &&
          !name.includes("arduino,") &&
          !name.includes("esp32 & raspberry") &&
          !name.includes("& arduino") &&
          !name.includes("without raspberry pi") &&
          !name.includes("windows/raspberry") &&
          !name.includes("workshop")) ||
        (specs.includes("boards raspberry pi") &&
          mfr !== "workshop" &&
          !name.includes("for arduino") &&
          !name.includes("without raspberry pi"))
      : rawTokens.length === 0 || rawTokens.every((token) => combined.includes(token));

    const itemCat = (item.category || (item as any).category_name || "").toLowerCase().trim();
    const normCleanCat = cleanCat.replace(/\+/g, " ").replace(/%26/g, "&").trim();
    const matchesCategory =
      normCleanCat === "all categories" ||
      normCleanCat === "all" ||
      normCleanCat === "" ||
      itemCat === normCleanCat ||
      (normCleanCat === "microcontrollers" &&
        (itemCat === "development boards" ||
          itemCat === "modules" ||
          name.includes("atmega") ||
          name.includes("rp2040") ||
          name.includes("stm32") ||
          name.includes("esp32")));

    const price = Number(item.price) || 0;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    const inStockCount = Number(
      item.inStockCount ?? (item.stock?.toLowerCase().includes("in stock") ? 10 : 0)
    );
    const matchesStock = !inStockOnly || inStockCount > 0;

    const rating = Number(item.rating) || 0;
    const matchesRating = rating >= minRating;

    return matchesQuery && matchesCategory && matchesPrice && matchesStock && matchesRating;
  });

  if (sortBy === "price-asc" || sortBy === "price_asc") {
    result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortBy === "price-desc" || sortBy === "price_desc") {
    result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sortBy === "rating") {
    result.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  } else if (sortBy === "newest") {
    result.sort((a, b) => {
      const aNew = (a.id || "") >= "rc-4852" ? 0 : 1;
      const bNew = (b.id || "") >= "rc-4852" ? 0 : 1;
      if (aNew !== bNew) return aNew - bNew;
      return (b.id || "").localeCompare(a.id || "");
    });
  } else if (cleanQ !== "") {
    result.sort((a, b) => {
      const aName = (a.name || "").toLowerCase();
      const bName = (b.name || "").toLowerCase();
      const aMfr = (a.manufacturer || "").toLowerCase();
      const bMfr = (b.manufacturer || "").toLowerCase();

      if (isRaspberryPiQuery) {
        const aRank =
          aMfr === "raspberry pi" || aMfr === "core raspberry pi"
            ? 0
            : aName.startsWith("raspberry pi")
              ? 1
              : aName.includes("raspberry pi")
                ? 2
                : 3;
        const bRank =
          bMfr === "raspberry pi" || bMfr === "core raspberry pi"
            ? 0
            : bName.startsWith("raspberry pi")
              ? 1
              : bName.includes("raspberry pi")
                ? 2
                : 3;
        if (aRank !== bRank) return aRank - bRank;
      }

      const aExact = aName === cleanQ ? 100 : aName.startsWith(cleanQ) ? 60 : aName.includes(cleanQ) ? 30 : 0;
      const bExact = bName === cleanQ ? 100 : bName.startsWith(cleanQ) ? 60 : bName.includes(cleanQ) ? 30 : 0;

      if (aExact !== bExact) return bExact - aExact;
      const aInStock = (Number(a.inStockCount) || 0) > 0 ? 0 : 1;
      const bInStock = (Number(b.inStockCount) || 0) > 0 ? 0 : 1;
      if (aInStock !== bInStock) return aInStock - bInStock;
      const aNew = (a.id || "") >= "rc-4852" ? 0 : 1;
      const bNew = (b.id || "") >= "rc-4852" ? 0 : 1;
      if (aNew !== bNew) return aNew - bNew;
      return (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
    });
  } else if (sortBy === "popular") {
    result.sort((a, b) => {
      const aInStock = (Number(a.inStockCount) || 0) > 0 ? 0 : 1;
      const bInStock = (Number(b.inStockCount) || 0) > 0 ? 0 : 1;
      if (aInStock !== bInStock) return aInStock - bInStock;
      const aNew = (a.id || "") >= "rc-4852" ? 0 : 1;
      const bNew = (b.id || "") >= "rc-4852" ? 0 : 1;
      if (aNew !== bNew) return aNew - bNew;
      const ratingDiff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
      if (ratingDiff !== 0) return ratingDiff;
      const revDiff = (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
      if (revDiff !== 0) return revDiff;
      return (a.id || "").localeCompare(b.id || "");
    });
  }

  return result;
}
