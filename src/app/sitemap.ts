import type { MetadataRoute } from "next";
import { loadCatalogSync } from "@/lib/catalogLoader";
import { SEO_HUBS } from "@/lib/seoHubs";

export default function sitemap(): MetadataRoute.Sitemap {
  const COMPONENTS_CATALOG = loadCatalogSync();
  const baseUrl = "https://partsly.in";
  const stableReleaseDate = new Date("2026-12-22T00:00:00.000Z");

  // Core public landing and utility routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: stableReleaseDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/catalog`,
      lastModified: stableReleaseDate,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/build`,
      lastModified: stableReleaseDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pcb`,
      lastModified: stableReleaseDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/3d-printing`,
      lastModified: stableReleaseDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/sourcing`,
      lastModified: stableReleaseDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: stableReleaseDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/shipping`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/returns`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: stableReleaseDate,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // Clean high-intent static SEO hub landing pages
  const hubRoutes: MetadataRoute.Sitemap = SEO_HUBS.map((hub) => ({
    url: `${baseUrl}/hub/${hub.slug}`,
    lastModified: stableReleaseDate,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  // High-authority category crawl clusters
  const categoryRoutes: MetadataRoute.Sitemap = [
    "Development Boards",
    "Sensors",
    "Modules",
    "Microcontrollers",
    "Motors",
    "Displays",
    "Power",
    "Tools & Accessories",
  ].map((cat) => ({
    url: `${baseUrl}/catalog?category=${encodeURIComponent(cat)}`,
    lastModified: stableReleaseDate,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  // Dynamic catalog product entries (4,390+ verified canonical product routes)
  const productRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((product) => ({
    url: `${baseUrl}/product/${product.id}`,
    lastModified: stableReleaseDate,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Engineering datasheets & pinout reference documentation
  const datasheetRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((product) => ({
    url: `${baseUrl}/datasheets/${product.id}`,
    lastModified: stableReleaseDate,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...hubRoutes, ...categoryRoutes, ...productRoutes, ...datasheetRoutes];
}
