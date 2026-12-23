import type { MetadataRoute } from "next";

const PUBLIC_ALLOW_PATHS = [
  "/",
  "/catalog",
  "/catalog/*",
  "/hub/*",
  "/product/*",
  "/datasheets/*",
  "/pcb",
  "/3d-printing",
  "/sourcing",
  "/build",
  "/projects",
  "/about",
  "/contact",
  "/faq",
  "/shipping",
  "/returns",
  "/privacy",
  "/terms",
  "/llms.txt",
];

const PRIVATE_DISALLOW_PATHS = [
  "/.git",
  "/.git/*",
  "/.env*",
  "/admin",
  "/admin/*",
  "/api/*",
  "/account",
  "/account/*",
  "/cart",
  "/orders",
  "/orders/*",
  "/login",
  "/bypass",
  "/maintenance",
];

const EXPLICIT_AI_USER_AGENTS = [
  "ChatGPT-User",
  "OAI-SearchBot",
  "GPTBot",
  "anthropic-ai",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "GoogleOther",
  "Applebot",
  "Applebot-Extended",
  "bingbot",
  "DuckAssistBot",
  "Diffbot",
  "Mistralai-User",
  "MistralAI-User",
  "cohere-ai",
  "Amazonbot",
  "Meta-ExternalAgent",
  "FacebookBot",
  "YouBot",
  "Omgilibot",
  "CCBot",
  "Bytespider",
  "Baiduspider",
  "PetalBot",
  "Firecrawl",
  "FirecrawlAgent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
        crawlDelay: 1,
      },
      ...EXPLICIT_AI_USER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
        crawlDelay: 1,
      })),
    ],
    sitemap: "https://partsly.in/sitemap.xml",
    host: "https://partsly.in",
  };
}
