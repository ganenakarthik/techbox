export const CATALOG_TOTAL_COUNT = 4597;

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

  const result = (catalog || []).filter((item) => {
    if (!item) return false;

    const name = (item.name || "").toLowerCase();
    const mfr = (item.manufacturer || "").toLowerCase();
    const sku = (item.sku || "").toLowerCase();
    const specs = (item.specs || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const combined = `${name} ${mfr} ${sku} ${specs} ${desc}`;

    const matchesQuery =
      rawTokens.length === 0 ||
      rawTokens.every((token) => combined.includes(token));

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
  } else if (cleanQ !== "") {
    result.sort((a, b) => {
      const aName = (a.name || "").toLowerCase();
      const bName = (b.name || "").toLowerCase();

      const aExact = aName === cleanQ ? 100 : aName.startsWith(cleanQ) ? 60 : aName.includes(cleanQ) ? 30 : 0;
      const bExact = bName === cleanQ ? 100 : bName.startsWith(cleanQ) ? 60 : bName.includes(cleanQ) ? 30 : 0;

      if (aExact !== bExact) return bExact - aExact;
      return (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
    });
  } else if (sortBy === "popular") {
    result.sort((a, b) => (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0));
  }

  return result;
}
