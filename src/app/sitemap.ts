import type { MetadataRoute } from "next";
import { loadCatalogSync } from "@/lib/catalogLoader";
import { SEO_HUBS } from "@/lib/seoHubs";

export default function sitemap(): MetadataRoute.Sitemap {
  const COMPONENTS_CATALOG = loadCatalogSync();
  const baseUrl = "https://partsly.in";

  // Core public landing and utility routes
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/catalog`, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/build`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/pcb`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/3d-printing`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/sourcing`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/projects`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/guides`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/shipping`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/returns`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/terms`, changeFrequency: "monthly", priority: 0.5 },
  ];

  // Clean high-intent static SEO hub landing pages
  const hubRoutes: MetadataRoute.Sitemap = SEO_HUBS.map((hub) => ({
    url: `${baseUrl}/hub/${hub.slug}`,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  // Dynamic catalog product entries (public canonical product routes)
  const productRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((product) => ({
    url: `${baseUrl}/product/${product.id}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Engineering datasheets & pinout reference documentation
  const datasheetRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((product) => ({
    url: `${baseUrl}/datasheets/${product.id}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...hubRoutes, ...productRoutes, ...datasheetRoutes];
}
