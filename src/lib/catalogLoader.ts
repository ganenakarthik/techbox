import fs from "node:fs";
import path from "node:path";
import type { ComponentItem } from "@/lib/catalogTypes";

let cachedCatalog: ComponentItem[] | null = null;
let cachedById: Map<string, ComponentItem> | null = null;
let loadingPromise: Promise<ComponentItem[]> | null = null;

function setCatalogCache(items: ComponentItem[]): ComponentItem[] {
  cachedCatalog = items;
  const map = new Map<string, ComponentItem>();
  for (const item of items) {
    if (item && item.id) {
      map.set(item.id, item);
    }
  }
  cachedById = map;
  return items;
}

/**
 * Synchronous catalog reader for Node.js build-time SSG (`sitemap.ts`) and unit tests.
 * On Cloudflare Workers (where local `public/` files are served via `env.ASSETS`),
 * returns `[]` synchronously so isolate startup stays fast; async callers use `loadCatalogData()`.
 */
export function loadCatalogSync(): ComponentItem[] {
  if (cachedCatalog && cachedCatalog.length > 0) {
    return cachedCatalog;
  }

  try {
    const filePath = path.join(process.cwd(), "public", "data", "components-catalog.json");
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as ComponentItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return setCatalogCache(parsed);
      }
    }
  } catch {
    // Ignore fs unavailability inside Cloudflare Workers isolates
  }

  return [];
}

/**
 * Loads the catalog cleanly at runtime without embedding 8.3 MB of JS literals inside `worker.js`.
 * Reads `public/data/components-catalog.json` from local disk in Node.js (SSG / tests),
 * or from Cloudflare's `env.ASSETS` static asset binding on edge Workers.
 */
export async function loadCatalogData(): Promise<ComponentItem[]> {
  if (cachedCatalog && cachedCatalog.length > 0) {
    return cachedCatalog;
  }

  const syncLoaded = loadCatalogSync();
  if (syncLoaded.length > 0) {
    return syncLoaded;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {
    try {
      const { getCloudflareContext } = await import("@opennextjs/cloudflare");
      const ctx = await getCloudflareContext({ async: true }).catch(() => null);
      const assets = (ctx?.env as { ASSETS?: { fetch: (req: Request) => Promise<Response> } } | undefined)?.ASSETS;
      if (assets && typeof assets.fetch === "function") {
        const res = await assets.fetch(new Request("https://assets.local/data/components-catalog.json"));
        if (res.ok) {
          const parsed = (await res.json()) as ComponentItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            return setCatalogCache(parsed);
          }
        }
      }
    } catch {
      // Fallback safely if Cloudflare context is unavailable
    } finally {
      loadingPromise = null;
    }
    return [];
  })();

  return loadingPromise;
}

export async function findCatalogProductById(id: string): Promise<ComponentItem | undefined> {
  if (!id) return undefined;
  if (!cachedById) {
    await loadCatalogData();
  }
  return cachedById?.get(id);
}
