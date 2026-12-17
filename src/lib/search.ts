import { ComponentItem } from "@/data/componentsCatalog";
import { expandSearchToken } from "@/lib/seoKeywords";

export interface SearchResult {
  results: ComponentItem[];
  totalMatches: number;
}

/**
 * Multi-token weighted relevance search for genuine hardware components.
 * Matches product name, SKU, manufacturer, category, technical specs, and description.
 * Supports hyphen/punctuation normalization (e.g. 'wifi' matches 'Wi-Fi', 'cp 2102' matches 'CP2102').
 */
export function searchComponents(
  items: ComponentItem[],
  query: string,
  category: string = "all",
  limit: number = 6
): SearchResult {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return { results: [], totalMatches: 0 };
  }

  const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, "");
  const normCleanQuery = normalize(cleanQuery);

  const rawTokens = cleanQuery.split(/\s+/).filter(Boolean);
  const normTokens = rawTokens.map(normalize).filter(Boolean);

  const cleanCategory = (category || "all").trim().toLowerCase();

  const categoryFiltered = (items || []).filter((item) => {
    if (!item) return false;
    if (
      cleanCategory &&
      cleanCategory !== "all" &&
      cleanCategory !== "all categories"
    ) {
      const itemCat = (item.category || "").trim().toLowerCase();
      if (itemCat !== cleanCategory) {
        return false;
      }
    }
    return true;
  });

  const scoreItems = (useSynonyms: boolean) =>
    categoryFiltered
      .map((item) => {
        const name = (item.name || "").toLowerCase();
        const sku = (item.sku || "").toLowerCase();
        const manufacturer = (item.manufacturer || "").toLowerCase();
        const cat = (item.category || "").toLowerCase();
        const specs = (item.specs || "").toLowerCase();
        const desc = (item.description || "").toLowerCase();

        const combinedRaw = `${name} ${sku} ${manufacturer} ${cat} ${specs} ${desc}`;
        const combinedNorm = normalize(combinedRaw);

        // Check if all tokens match (or via intent synonyms on fallback)
        const allTokensMatch = rawTokens.every((token, idx) => {
          const variants = useSynonyms ? expandSearchToken(token) : [token];
          return variants.some((v, vIdx) => {
            const normV = vIdx === 0 && !useSynonyms ? normTokens[idx] : normalize(v);
            return combinedRaw.includes(v) || (normV && combinedNorm.includes(normV));
          });
        });

        if (!allTokensMatch) return { item, score: 0 };

        let score = 1;

        // Exact SKU match is highest priority
        const normSku = normalize(sku);
        if (sku === cleanQuery || normSku === normCleanQuery) score += 120;
        else if (sku.startsWith(cleanQuery) || normSku.startsWith(normCleanQuery)) score += 70;
        else if (sku.includes(cleanQuery) || normSku.includes(normCleanQuery)) score += 40;

        // Product name scoring
        const normName = normalize(name);
        if (name === cleanQuery || normName === normCleanQuery) score += 100;
        else if (name.startsWith(cleanQuery) || normName.startsWith(normCleanQuery)) score += 80;
        else if (name.includes(cleanQuery) || normName.includes(normCleanQuery)) score += 50;

        // Manufacturer scoring
        if (manufacturer === cleanQuery) score += 40;
        else if (manufacturer.includes(cleanQuery)) score += 25;

        // Category match
        if (cat.includes(cleanQuery)) score += 20;

        // Specs / Description match
        if (specs.includes(cleanQuery) || normalize(specs).includes(normCleanQuery)) score += 15;
        if (desc.includes(cleanQuery) || normalize(desc).includes(normCleanQuery)) score += 5;

        // Stock status priority boost
        const inStock =
          Number(item.inStockCount) > 0 ||
          (item.stock && item.stock.toLowerCase().includes("in stock"));
        if (inStock) {
          score += 5;
        }

        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

  let scored = scoreItems(false);
  if (scored.length === 0) {
    scored = scoreItems(true);
  }

  return {
    results: scored.slice(0, limit).map((s) => s.item),
    totalMatches: scored.length,
  };
}
