import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/*",
          "/api/*",
          "/maintenance",
        ],
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: ["/admin/*", "/api/*"],
      },
    ],
    sitemap: "https://partsly.in/sitemap.xml",
    host: "https://partsly.in",
  };
}
