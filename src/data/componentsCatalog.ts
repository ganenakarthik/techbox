export type { VolumeTier, ComponentItem } from "@/lib/catalogTypes";
export { calculateTierPrice, filterProducts } from "@/lib/catalogTypes";
import type { ComponentItem } from "@/lib/catalogTypes";
import { loadCatalogSync } from "@/lib/catalogLoader";

export const COMPONENTS_CATALOG: ComponentItem[] = loadCatalogSync();

export function getProductById(id: string): ComponentItem | undefined {
  return COMPONENTS_CATALOG.find((item) => item.id === id);
}
