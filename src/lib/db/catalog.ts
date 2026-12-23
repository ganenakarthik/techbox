import type { ComponentItem } from "@/lib/catalogTypes";
import { filterProducts } from "@/lib/catalogTypes";
import { findCatalogProductById, loadCatalogData } from "@/lib/catalogLoader";
import { expandSearchToken } from "@/lib/seoKeywords";
import { d1All, d1Batch, d1First, d1Run, getD1, type D1BindValue } from "./d1";
import { setInMemoryProductStock } from "./state";
import {
  mapDBRowToComponentItem,
  type CatalogQueryOptions,
  type PaginatedCatalogResult,
} from "./types";

/**
 * Projected columns for catalog listings & search cards (avoids reading heavy description/JSON blobs).
 */
const PRODUCT_LIST_COLUMNS =
  "id, slug, name, category_name, manufacturer, sku, price, original_price, badge, stock_status, stock_quantity, specs, image, datasheet_url, rating, review_count";

export const MAX_CATALOG_PAGE_SIZE = 100;
const DEFAULT_CATALOG_PAGE_SIZE = 48;

interface CatalogCacheEntry {
  data: PaginatedCatalogResult;
  expiresAt: number;
}
const catalogQueryCache = new Map<string, CatalogCacheEntry>();
const CATALOG_CACHE_TTL_MS = 30 * 1000;

let catalogSyncedInIsolate = false;
let catalogSyncPromise: Promise<void> | null = null;

export function invalidateCatalogCache(): void {
  catalogQueryCache.clear();
  catalogSyncedInIsolate = false;
}

const STEM_KIT_SQL_EXCLUSION = `(
  lower(coalesce(manufacturer, '')) NOT IN ('pludo', 'banbao', 'makerzoid', 'matatastudio')
  AND lower(coalesce(specs, '')) NOT IN ('pludo educational kits', 'school kits', 'science kits')
  AND lower(name) NOT LIKE '%stem kit%'
  AND lower(name) NOT LIKE '%stem %'
  AND lower(name) NOT LIKE '% stem%'
  AND lower(name) NOT LIKE '%steam %'
  AND lower(name) NOT LIKE '% steam%'
  AND lower(name) NOT LIKE '%pludo%'
  AND lower(name) NOT LIKE '%for kids%'
  AND lower(name) NOT LIKE '%for children%'
  AND lower(name) NOT LIKE '%educational toy%'
)`;

function isBroadRaspberryPiQuery(cleanQ: string): boolean {
  return cleanQ === "raspberry pi" || cleanQ === "raspberry" || cleanQ === "raspberrypi";
}

/**
 * Ensures new catalog additions (rc-4852..rc-4955) are present and legacy STEM / kids
 * educational kits are deactivated in D1 once per isolate, even before manual migrations run.
 */
async function ensureCatalogSyncedInD1(): Promise<void> {
  if (catalogSyncedInIsolate) return;
  if (catalogSyncPromise) return catalogSyncPromise;

  catalogSyncPromise = (async () => {
    try {
      const [newCountRow, stemCountRow] = await Promise.all([
        d1First<{ total: number }>(
          `SELECT COUNT(*) AS total FROM products WHERE id >= 'rc-4852'`
        ),
        d1First<{ total: number }>(
          `SELECT COUNT(*) AS total FROM products WHERE status = 'ACTIVE' AND NOT ${STEM_KIT_SQL_EXCLUSION}`
        ),
      ]);

      let mutated = false;

      if (Number(stemCountRow?.total ?? 0) > 0) {
        await d1Run(
          `UPDATE products SET status = 'INACTIVE', updated_at = CURRENT_TIMESTAMP WHERE status = 'ACTIVE' AND NOT ${STEM_KIT_SQL_EXCLUSION}`
        );
        mutated = true;
      }

      if (Number(newCountRow?.total ?? 0) < 104) {
        const catalog = await loadCatalogData();
        const newItems = catalog.filter((item) => item.id >= "rc-4852");
        if (newItems.length > 0) {
          const insertSql = `
            INSERT INTO products (
              id, slug, name, category_name, manufacturer, sku, hsn_code,
              price, original_price, badge, stock_status, stock_quantity,
              min_stock_alert, specs, tech_specs, whats_included, compatible_with,
              description, image, images, datasheet_url, rating, review_count, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
            ON CONFLICT (id) DO NOTHING
          `;

          for (let i = 0; i < newItems.length; i += 50) {
            const slice = newItems.slice(i, i + 50);
            await d1Batch(
              slice.map((prod) => {
                const stockQty = prod.inStockCount ?? 10;
                const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");
                return {
                  sql: insertSql,
                  params: [
                    prod.id,
                    prod.id,
                    prod.name,
                    prod.category,
                    prod.manufacturer,
                    prod.sku,
                    "85423100",
                    prod.price,
                    prod.originalPrice || prod.price,
                    prod.badge || null,
                    stockStatus,
                    stockQty,
                    10,
                    prod.specs,
                    JSON.stringify(prod.techSpecs || {}),
                    JSON.stringify(prod.whatsIncluded || []),
                    JSON.stringify(prod.compatibleWith || []),
                    prod.description,
                    prod.image,
                    JSON.stringify([prod.image]),
                    prod.datasheetUrl || null,
                    prod.rating || 4.9,
                    prod.reviewCount || 0,
                  ],
                };
              })
            );
          }
          mutated = true;
        }
      }

      if (mutated) {
        catalogQueryCache.clear();
      }
      catalogSyncedInIsolate = true;
    } catch (err) {
      console.warn("Catalog D1 auto-sync skipped:", err);
    } finally {
      catalogSyncPromise = null;
    }
  })();

  return catalogSyncPromise;
}

function buildCatalogWhereClause(
  options: CatalogQueryOptions,
  clauseOptions: { excludeBrand?: boolean } = {}
): {
  whereSql: string;
  params: D1BindValue[];
} {
  const conditions: string[] = ["status = 'ACTIVE'", STEM_KIT_SQL_EXCLUSION];
  const params: D1BindValue[] = [];

  const cleanCat = (options.category || "").replace(/\+/g, " ").replace(/%26/g, "&").trim();
  if (
    cleanCat &&
    cleanCat.toLowerCase() !== "all" &&
    cleanCat.toLowerCase() !== "all categories"
  ) {
    const lowerCat = cleanCat.toLowerCase();
    if (lowerCat === "microcontrollers") {
      conditions.push(
        "(lower(category_name) IN ('microcontrollers', 'development boards', 'modules') OR lower(name) LIKE '%atmega%' OR lower(name) LIKE '%rp2040%' OR lower(name) LIKE '%stm32%' OR lower(name) LIKE '%esp32%')"
      );
    } else {
      conditions.push("lower(category_name) = ?");
      params.push(lowerCat);
    }
  }

  const cleanBrand = clauseOptions.excludeBrand ? "" : (options.brand || "").trim();
  if (cleanBrand) {
    const brands = cleanBrand
      .split(",")
      .map((b) => b.trim().toLowerCase())
      .filter(Boolean);
    if (brands.length > 0) {
      const placeholders = brands.map(() => "?").join(", ");
      conditions.push(`lower(manufacturer) IN (${placeholders})`);
      params.push(...brands);
    }
  }

  const cleanQ = (options.query || "").trim().toLowerCase();
  if (cleanQ) {
    if (isBroadRaspberryPiQuery(cleanQ)) {
      conditions.push(`(
        lower(manufacturer) IN ('raspberry pi', 'core raspberry pi')
        OR (
          (lower(name) LIKE '%raspberry pi%' OR lower(name) LIKE '%raspberry-pi%')
          AND lower(manufacturer) != 'workshop'
          AND lower(name) NOT LIKE '%for arduino%'
          AND lower(name) NOT LIKE '%arduino,%'
          AND lower(name) NOT LIKE '%esp32 & raspberry%'
          AND lower(name) NOT LIKE '%& arduino%'
          AND lower(name) NOT LIKE '%without raspberry pi%'
          AND lower(name) NOT LIKE '%windows/raspberry%'
          AND lower(name) NOT LIKE '%workshop%'
        )
        OR (
          lower(specs) LIKE '%boards raspberry pi%'
          AND lower(manufacturer) != 'workshop'
          AND lower(name) NOT LIKE '%for arduino%'
          AND lower(name) NOT LIKE '%without raspberry pi%'
        )
      )`);
    } else {
      const tokens = cleanQ.split(/\s+/).filter(Boolean).slice(0, 6);
      for (const token of tokens) {
        const variants = expandSearchToken(token).slice(0, 6);
        const orClauses: string[] = [];
        for (const variant of variants) {
          const like = `%${variant}%`;
          orClauses.push(
            "(lower(name) LIKE ? OR lower(sku) LIKE ? OR lower(manufacturer) LIKE ? OR lower(specs) LIKE ? OR lower(category_name) LIKE ?)"
          );
          params.push(like, like, like, like, like);
        }
        conditions.push(`(${orClauses.join(" OR ")})`);
      }
    }
  }

  if (options.minPrice !== undefined && Number.isFinite(options.minPrice)) {
    conditions.push("price >= ?");
    params.push(Number(options.minPrice));
  }
  if (options.maxPrice !== undefined && Number.isFinite(options.maxPrice)) {
    conditions.push("price <= ?");
    params.push(Number(options.maxPrice));
  }
  if (options.inStockOnly) {
    conditions.push("stock_quantity > 0");
  }
  if (options.stockFilter === "OUT") {
    conditions.push("stock_quantity <= 0");
  } else if (options.stockFilter === "LOW") {
    conditions.push("stock_quantity > 0 AND stock_quantity <= 5");
  } else if (options.stockFilter === "IN") {
    conditions.push("stock_quantity > 5");
  }
  if (options.minRating !== undefined && Number.isFinite(options.minRating) && options.minRating > 0) {
    conditions.push("rating >= ?");
    params.push(Number(options.minRating));
  }

  return {
    whereSql: conditions.join(" AND "),
    params,
  };
}

function buildOrderByClause(
  sort?: CatalogQueryOptions["sort"],
  query?: string
): { orderSql: string; orderParams: D1BindValue[] } {
  if (sort === "price_asc") return { orderSql: "price ASC, id ASC", orderParams: [] };
  if (sort === "price_desc") return { orderSql: "price DESC, id ASC", orderParams: [] };
  if (sort === "rating") return { orderSql: "rating DESC, review_count DESC, id ASC", orderParams: [] };
  if (sort === "newest") {
    return {
      orderSql: "(CASE WHEN id >= 'rc-4852' THEN 0 ELSE 1 END) ASC, created_at DESC, id DESC",
      orderParams: [],
    };
  }

  const cleanQ = (query || "").trim().toLowerCase();
  if (cleanQ) {
    if (isBroadRaspberryPiQuery(cleanQ)) {
      return {
        orderSql:
          "(CASE WHEN lower(manufacturer) IN ('raspberry pi', 'core raspberry pi') THEN 0 WHEN lower(name) LIKE 'raspberry pi%' THEN 1 WHEN lower(name) LIKE '%raspberry pi%' THEN 2 ELSE 3 END) ASC, (CASE WHEN stock_quantity > 0 THEN 0 ELSE 1 END) ASC, (CASE WHEN id >= 'rc-4852' THEN 0 ELSE 1 END) ASC, rating DESC, review_count DESC, id ASC",
        orderParams: [],
      };
    }
    return {
      orderSql:
        "(CASE WHEN lower(name) LIKE ? THEN 0 WHEN lower(manufacturer) LIKE ? THEN 1 WHEN lower(name) LIKE ? THEN 2 ELSE 3 END) ASC, (CASE WHEN stock_quantity > 0 THEN 0 ELSE 1 END) ASC, rating DESC, review_count DESC, id ASC",
      orderParams: [`${cleanQ}%`, `%${cleanQ}%`, `%${cleanQ}%`],
    };
  }

  return {
    orderSql:
      "(CASE WHEN stock_quantity > 0 THEN 0 ELSE 1 END) ASC, (CASE WHEN id >= 'rc-4852' THEN 0 ELSE 1 END) ASC, rating DESC, review_count DESC, id ASC",
    orderParams: [],
  };
}

/**
 * Push catalog filtering, sorting, and pagination directly into D1 SQL.
 * Selects only card-level columns and caps page size to keep Worker CPU minimal.
 */
export async function queryCatalogProductsFromDB(
  options: CatalogQueryOptions = {}
): Promise<PaginatedCatalogResult> {
  const page = Math.max(1, Math.floor(Number(options.page) || 1));
  const limit = Math.min(
    MAX_CATALOG_PAGE_SIZE,
    Math.max(1, Math.floor(Number(options.limit) || DEFAULT_CATALOG_PAGE_SIZE))
  );
  const offset = (page - 1) * limit;

  const cacheKey = JSON.stringify({ ...options, page, limit });
  const cached = catalogQueryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const db = await getD1();
  if (db) {
    await ensureCatalogSyncedInD1();
    const { whereSql, params } = buildCatalogWhereClause(options);
    const { whereSql: whereNoBrandSql, params: noBrandParams } = buildCatalogWhereClause(options, {
      excludeBrand: true,
    });
    const { orderSql, orderParams } = buildOrderByClause(options.sort, options.query);

    const [countRow, rows, brandRows, totalActiveRow] = await Promise.all([
      d1First<{ total: number }>(
        `SELECT COUNT(*) AS total FROM products WHERE ${whereSql}`,
        params
      ),
      d1All<Record<string, unknown>>(
        `SELECT ${PRODUCT_LIST_COLUMNS} FROM products WHERE ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`,
        [...params, ...orderParams, limit, offset]
      ),
      d1All<{ manufacturer: string; count: number }>(
        `SELECT manufacturer, COUNT(*) AS count FROM products WHERE ${whereNoBrandSql} AND manufacturer IS NOT NULL GROUP BY manufacturer`,
        noBrandParams
      ),
      d1First<{ total: number }>(
        `SELECT COUNT(*) AS total FROM products WHERE status = 'ACTIVE' AND ${STEM_KIT_SQL_EXCLUSION}`
      ),
    ]);

    const brandCounts: Record<string, number> = {};
    for (const row of brandRows) {
      const brandName = String(row.manufacturer || "").trim();
      if (brandName) {
        brandCounts[brandName] = (brandCounts[brandName] || 0) + Number(row.count || 0);
      }
    }

    const totalCount = Number(countRow?.total ?? 0);
    const result: PaginatedCatalogResult = {
      products: rows.map(mapDBRowToComponentItem),
      totalCount,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      brandCounts,
      totalCatalogCount: Number(totalActiveRow?.total ?? totalCount),
    };
    catalogQueryCache.set(cacheKey, { data: result, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS });
    return result;
  }

  // Fallback for pure Node unit tests when D1 binding is absent
  const COMPONENTS_CATALOG = await loadCatalogData();
  let filtered = filterProducts(
    COMPONENTS_CATALOG,
    options.query || "",
    options.category || "All Categories",
    options.minPrice ?? 0,
    options.maxPrice ?? 1_000_000,
    Boolean(options.inStockOnly),
    options.minRating ?? 0,
    options.sort || "popular"
  );
  if (options.stockFilter === "OUT") {
    filtered = filtered.filter((p) => (p.inStockCount ?? 0) <= 0);
  } else if (options.stockFilter === "LOW") {
    filtered = filtered.filter((p) => (p.inStockCount ?? 0) > 0 && (p.inStockCount ?? 0) <= 5);
  } else if (options.stockFilter === "IN") {
    filtered = filtered.filter((p) => (p.inStockCount ?? 0) > 5);
  }

  const brandCounts: Record<string, number> = {};
  for (const p of filtered) {
    const brandName = String(p.manufacturer || "").trim();
    if (brandName) {
      brandCounts[brandName] = (brandCounts[brandName] || 0) + 1;
    }
  }

  if (options.brand) {
    const brands = options.brand
      .split(",")
      .map((b) => b.trim().toLowerCase())
      .filter(Boolean);
    if (brands.length > 0) {
      filtered = filtered.filter((p) => brands.includes((p.manufacturer || "").toLowerCase()));
    }
  }

  const totalCount = filtered.length;
  const result: PaginatedCatalogResult = {
    products: filtered.slice(offset, offset + limit),
    totalCount,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    brandCounts,
    totalCatalogCount: COMPONENTS_CATALOG.length,
  };
  return result;
}

export async function getProductsFromDB(
  category?: string,
  query?: string,
  limit: number = MAX_CATALOG_PAGE_SIZE
): Promise<ComponentItem[]> {
  const res = await queryCatalogProductsFromDB({
    category,
    query,
    page: 1,
    limit,
  });
  return res.products;
}

export async function getCatalogSummaryStatsFromDB(): Promise<{
  totalCatalog: number;
  categories: string[];
}> {
  const db = await getD1();
  if (db) {
    const [countRow, catRows] = await Promise.all([
      d1First<{ total: number }>(`SELECT COUNT(*) AS total FROM products WHERE status = 'ACTIVE'`),
      d1All<{ category_name: string }>(
        `SELECT DISTINCT category_name FROM products WHERE status = 'ACTIVE' AND category_name IS NOT NULL ORDER BY category_name ASC`
      ),
    ]);
    return {
      totalCatalog: Number(countRow?.total ?? 0),
      categories: catRows.map((r) => r.category_name).filter(Boolean),
    };
  }
  const COMPONENTS_CATALOG = await loadCatalogData();
  return {
    totalCatalog: COMPONENTS_CATALOG.length,
    categories: Array.from(new Set(COMPONENTS_CATALOG.map((p) => p.category).filter(Boolean))).sort(),
  };
}

export async function searchProductsInDB(
  query: string,
  category?: string,
  limit = 50
): Promise<ComponentItem[]> {
  const cleanQ = query.trim();
  if (!cleanQ) return [];
  const boundedLimit = Math.min(MAX_CATALOG_PAGE_SIZE, Math.max(1, limit));

  const db = await getD1();
  if (db) {
    const cleanCat =
      category && category !== "All Categories" && category !== "all"
        ? category.trim().toLowerCase()
        : null;
    const likePattern = `%${cleanQ.toLowerCase()}%`;
    const rows = cleanCat
      ? await d1All<Record<string, unknown>>(
          `SELECT ${PRODUCT_LIST_COLUMNS} FROM products
           WHERE status = 'ACTIVE'
             AND lower(category_name) = ?
             AND (lower(name) LIKE ? OR lower(sku) LIKE ? OR lower(manufacturer) LIKE ? OR lower(specs) LIKE ?)
           ORDER BY (lower(sku) = lower(?)) DESC, (lower(name) LIKE ?) DESC, rating DESC
           LIMIT ?`,
          [cleanCat, likePattern, likePattern, likePattern, likePattern, cleanQ, `${cleanQ.toLowerCase()}%`, boundedLimit]
        )
      : await d1All<Record<string, unknown>>(
          `SELECT ${PRODUCT_LIST_COLUMNS} FROM products
           WHERE status = 'ACTIVE'
             AND (lower(name) LIKE ? OR lower(sku) LIKE ? OR lower(manufacturer) LIKE ? OR lower(specs) LIKE ?)
           ORDER BY (lower(sku) = lower(?)) DESC, (lower(name) LIKE ?) DESC, rating DESC
           LIMIT ?`,
          [likePattern, likePattern, likePattern, likePattern, cleanQ, `${cleanQ.toLowerCase()}%`, boundedLimit]
        );
    return rows.map(mapDBRowToComponentItem);
  }

  return getProductsFromDB(category, cleanQ, boundedLimit);
}

export async function getProductByIdFromDB(id: string): Promise<ComponentItem | null> {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;

  const db = await getD1();
  if (db) {
    const row = await d1First<Record<string, unknown>>(
      `SELECT * FROM products WHERE id = ? OR slug = ? LIMIT 1`,
      [cleanId, cleanId]
    );
    if (row) return mapDBRowToComponentItem(row);
  }

  return (await findCatalogProductById(cleanId)) || null;
}

export async function getProductsByIdsInDB(ids: string[]): Promise<ComponentItem[]> {
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  if (uniqueIds.length === 0) return [];

  const db = await getD1();
  if (db) {
    const chunks: ComponentItem[] = [];
    for (let i = 0; i < uniqueIds.length; i += 80) {
      const slice = uniqueIds.slice(i, i + 80);
      const placeholders = slice.map(() => "?").join(", ");
      const rows = await d1All<Record<string, unknown>>(
        `SELECT ${PRODUCT_LIST_COLUMNS} FROM products WHERE id IN (${placeholders})`,
        slice
      );
      chunks.push(...rows.map(mapDBRowToComponentItem));
    }
    return chunks;
  }

  const COMPONENTS_CATALOG = await loadCatalogData();
  return COMPONENTS_CATALOG.filter((p) => uniqueIds.includes(p.id));
}

export async function getCatalogIdsFromDB(): Promise<string[]> {
  const db = await getD1();
  if (db) {
    const rows = await d1All<{ id: string }>(
      `SELECT id FROM products WHERE status = 'ACTIVE' ORDER BY id ASC`
    );
    if (rows.length > 0) return rows.map((r) => r.id);
  }
  const COMPONENTS_CATALOG = await loadCatalogData();
  return COMPONENTS_CATALOG.map((p) => p.id);
}

export async function upsertProductInDB(input: {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  sku: string;
  price: number;
  originalPrice: number;
  stock: string;
  inStockCount: number;
  specs: string;
  description: string;
  image: string;
  datasheetUrl?: string | null;
}): Promise<void> {
  const db = await getD1();
  if (db) {
    await d1Run(
      `INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, price, original_price,
        stock_status, stock_quantity, specs, description, image, datasheet_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET
        name = excluded.name,
        category_name = excluded.category_name,
        manufacturer = excluded.manufacturer,
        sku = excluded.sku,
        price = excluded.price,
        original_price = excluded.original_price,
        stock_status = excluded.stock_status,
        stock_quantity = excluded.stock_quantity,
        specs = excluded.specs,
        description = excluded.description,
        image = excluded.image,
        datasheet_url = excluded.datasheet_url,
        updated_at = CURRENT_TIMESTAMP`,
      [
        input.id,
        input.id,
        input.name,
        input.category,
        input.manufacturer,
        input.sku,
        input.price,
        input.originalPrice,
        input.stock,
        input.inStockCount,
        input.specs,
        input.description,
        input.image,
        input.datasheetUrl || null,
      ]
    );
    invalidateCatalogCache();
  }
  setInMemoryProductStock(input.id, input.inStockCount);
}

export async function updateProductFieldsInDB(params: {
  id: string;
  price?: number;
  stock?: number;
  name?: string;
  category?: string;
}): Promise<boolean> {
  const db = await getD1();
  if (!db) return true;

  const res = await d1Run(
    `UPDATE products
     SET
       price = COALESCE(?, price),
       stock_quantity = COALESCE(?, stock_quantity),
       name = COALESCE(?, name),
       category_name = COALESCE(?, category_name),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      params.price !== undefined && !isNaN(params.price) ? params.price : null,
      params.stock !== undefined && !isNaN(params.stock) ? params.stock : null,
      params.name || null,
      params.category || null,
      params.id,
    ]
  );
  invalidateCatalogCache();
  return res.changes > 0;
}

export async function deleteProductFromDB(id: string): Promise<boolean> {
  const db = await getD1();
  if (!db) return true;
  const res = await d1Run(`DELETE FROM products WHERE id = ?`, [id]);
  invalidateCatalogCache();
  return res.changes > 0;
}

/**
 * Batch upsert authoritative catalog items into D1 (bounded batches of 50 statements).
 */
export async function seedProductsInDB(
  customClient?: any
): Promise<{ inserted: number; updated: number; total: number }> {
  const COMPONENTS_CATALOG = await loadCatalogData();

  if (customClient && typeof customClient.query === "function") {
    let inserted = 0;
    let updated = 0;
    for (const prod of COMPONENTS_CATALOG) {
      const slug = prod.id;
      const stockQty = prod.inStockCount ?? 100;
      const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");
      const res = await customClient.query(
        `INSERT INTO products (
          id, slug, name, category_name, manufacturer, sku, hsn_code,
          price, original_price, badge, stock_status, stock_quantity,
          min_stock_alert, specs, tech_specs, whats_included, compatible_with,
          description, image, images, datasheet_url, rating, review_count, status, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,CURRENT_TIMESTAMP)
        ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, stock_quantity = EXCLUDED.stock_quantity, updated_at = CURRENT_TIMESTAMP`,
        [
          prod.id,
          slug,
          prod.name,
          prod.category,
          prod.manufacturer,
          prod.sku,
          "85423100",
          prod.price,
          prod.originalPrice || prod.price,
          prod.badge || null,
          stockStatus,
          stockQty,
          10,
          prod.specs,
          JSON.stringify(prod.techSpecs || {}),
          JSON.stringify(prod.whatsIncluded || []),
          JSON.stringify(prod.compatibleWith || []),
          prod.description,
          prod.image,
          JSON.stringify([prod.image]),
          prod.datasheetUrl || null,
          prod.rating || 4.9,
          prod.reviewCount || 0,
          "ACTIVE",
        ]
      );
      if (res?.rows?.[0]?.is_insert) inserted++;
      else updated++;
      setInMemoryProductStock(prod.id, stockQty);
    }
    return { inserted, updated, total: COMPONENTS_CATALOG.length };
  }

  const db = await getD1();
  if (db) {
    const upsertSql = `
      INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, hsn_code,
        price, original_price, badge, stock_status, stock_quantity,
        min_stock_alert, specs, tech_specs, whats_included, compatible_with,
        description, image, images, datasheet_url, rating, review_count, status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET
        name = excluded.name,
        category_name = excluded.category_name,
        manufacturer = excluded.manufacturer,
        sku = excluded.sku,
        price = excluded.price,
        original_price = excluded.original_price,
        stock_status = excluded.stock_status,
        stock_quantity = excluded.stock_quantity,
        specs = excluded.specs,
        tech_specs = excluded.tech_specs,
        whats_included = excluded.whats_included,
        compatible_with = excluded.compatible_with,
        description = excluded.description,
        image = excluded.image,
        datasheet_url = excluded.datasheet_url,
        updated_at = CURRENT_TIMESTAMP
    `;

    for (let i = 0; i < COMPONENTS_CATALOG.length; i += 50) {
      const slice = COMPONENTS_CATALOG.slice(i, i + 50);
      await d1Batch(
        slice.map((prod) => {
          const stockQty = prod.inStockCount ?? 100;
          const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");
          return {
            sql: upsertSql,
            params: [
              prod.id,
              prod.id,
              prod.name,
              prod.category,
              prod.manufacturer,
              prod.sku,
              "85423100",
              prod.price,
              prod.originalPrice || prod.price,
              prod.badge || null,
              stockStatus,
              stockQty,
              10,
              prod.specs,
              JSON.stringify(prod.techSpecs || {}),
              JSON.stringify(prod.whatsIncluded || []),
              JSON.stringify(prod.compatibleWith || []),
              prod.description,
              prod.image,
              JSON.stringify([prod.image]),
              prod.datasheetUrl || null,
              prod.rating || 4.9,
              prod.reviewCount || 0,
              "ACTIVE",
            ],
          };
        })
      );
    }
    invalidateCatalogCache();
    return { inserted: 0, updated: COMPONENTS_CATALOG.length, total: COMPONENTS_CATALOG.length };
  }

  for (const prod of COMPONENTS_CATALOG) {
    setInMemoryProductStock(prod.id, prod.inStockCount ?? 100);
  }
  return { inserted: COMPONENTS_CATALOG.length, updated: 0, total: COMPONENTS_CATALOG.length };
}
