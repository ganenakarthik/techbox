import { NextResponse } from "next/server";
import { getProductsByIdsInDB, searchProductsInDB } from "@/lib/db";
import { isNonCatalogMechanicalLine, matchCatalogItemBaseline } from "@/lib/bomMatcher";
import type { ComponentItem } from "@/lib/catalogTypes";

interface MatchRequestItem {
  partNumber?: string;
  description?: string;
  quantity?: number;
}

const ACCESSORY_WORDS = /\b(bracket|holder|case|enclosure|cable|strap|mount)\b/i;

function pickBestSearchMatch(
  candidates: ComponentItem[],
  partNumber: string,
  description: string
): ComponentItem | undefined {
  if (candidates.length === 0) return undefined;
  const cleanPart = partNumber.trim().toLowerCase();
  const queryWantsAccessory = ACCESSORY_WORDS.test(`${partNumber} ${description}`);

  const filtered = queryWantsAccessory
    ? candidates
    : candidates.filter((c) => !ACCESSORY_WORDS.test(c.name));
  const pool = filtered.length > 0 ? filtered : candidates;

  const exactSku = pool.find((c) => c.sku.toLowerCase() === cleanPart);
  if (exactSku) return exactSku;

  const inStockMatch = pool.find((c) => (c.inStockCount ?? 0) > 0);
  return inStockMatch || pool[0];
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const items: MatchRequestItem[] = Array.isArray(body?.items) ? body.items.slice(0, 500) : [];
    if (items.length === 0) {
      return NextResponse.json({ success: true, matches: [] });
    }

    const baselineMatches = items.map((item) =>
      matchCatalogItemBaseline(String(item.partNumber || ""), String(item.description || ""))
    );

    const baselineIds = Array.from(
      new Set(baselineMatches.map((m) => m?.id).filter((id): id is string => Boolean(id)))
    );
    const liveBaselineProducts =
      baselineIds.length > 0 ? await getProductsByIdsInDB(baselineIds) : [];
    const liveById = new Map(liveBaselineProducts.map((p) => [p.id, p]));

    const unmatchedQueries = Array.from(
      new Set(
        items
          .map((item, idx) => {
            if (baselineMatches[idx]) return null;
            const part = String(item.partNumber || "").trim();
            const desc = String(item.description || "").trim();
            if (!part || isNonCatalogMechanicalLine(part, desc)) return null;
            return part;
          })
          .filter((q): q is string => Boolean(q))
      )
    ).slice(0, 40);

    const searchCache = new Map<string, ComponentItem[]>();
    await Promise.all(
      unmatchedQueries.map(async (partQuery) => {
        const results = await searchProductsInDB(partQuery, undefined, 8);
        searchCache.set(partQuery.toLowerCase(), results);
      })
    );

    const matches = items.map((item, idx) => {
      const part = String(item.partNumber || "").trim();
      const desc = String(item.description || "").trim();
      if (!part && !desc) return null;
      if (isNonCatalogMechanicalLine(part, desc)) return null;

      const baseline = baselineMatches[idx];
      if (baseline) {
        return liveById.get(baseline.id) || baseline;
      }

      const candidates = searchCache.get(part.toLowerCase()) || [];
      return pickBestSearchMatch(candidates, part, desc) || null;
    });

    return NextResponse.json({ success: true, matches });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error matching BOM items";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
