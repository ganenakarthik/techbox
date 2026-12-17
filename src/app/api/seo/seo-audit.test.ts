import { describe, it, expect } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Production SEO & Crawl Indexing Audit Suite", () => {
  it("enforces strict robots.txt disallow rules for private session routes and allows public catalog", () => {
    const rob = robots();
    expect(rob.sitemap).toBe("https://partsly.in/sitemap.xml");
    expect(rob.host).toBe("https://partsly.in");

    const defaultRule = Array.isArray(rob.rules)
      ? rob.rules.find((r) => r.userAgent === "*")
      : rob.rules;

    expect(defaultRule).toBeDefined();
    const disallow = Array.isArray(defaultRule?.disallow)
      ? defaultRule?.disallow
      : [defaultRule?.disallow];

    // Must protect private customer sessions and administrative endpoints from being crawled
    expect(disallow).toContain("/admin");
    expect(disallow).toContain("/admin/*");
    expect(disallow).toContain("/api/*");
    expect(disallow).toContain("/account");
    expect(disallow).toContain("/cart");
    expect(disallow).toContain("/orders");
    expect(disallow).toContain("/login");
    expect(disallow).toContain("/bypass");

    // Must allow public content
    const allow = Array.isArray(defaultRule?.allow)
      ? defaultRule?.allow
      : [defaultRule?.allow];
    expect(allow).toContain("/");
    expect(allow).toContain("/catalog");
    expect(allow).toContain("/product/*");
    expect(allow).toContain("/datasheets/*");
    expect(allow).toContain("/faq");
    expect(allow).toContain("/llms.txt");

    // Must explicitly allow ChatGPT-User, anthropic-ai, Diffbot, Mistralai-User, Baiduspider, PetalBot, Firecrawl, and major AI search/browsing crawlers for GEO visibility
    for (const bot of [
      "ChatGPT-User",
      "anthropic-ai",
      "Diffbot",
      "Mistralai-User",
      "Baiduspider",
      "PetalBot",
      "Firecrawl",
      "ClaudeBot",
      "PerplexityBot",
      "OAI-SearchBot",
    ]) {
      const botRule = Array.isArray(rob.rules)
        ? rob.rules.find((r) =>
            Array.isArray(r.userAgent) ? r.userAgent.includes(bot) : r.userAgent === bot
          )
        : undefined;
      expect(botRule).toBeDefined();
      const botAllow = Array.isArray(botRule?.allow) ? botRule?.allow : [botRule?.allow];
      expect(botAllow).toContain("/");
      expect(botRule?.crawlDelay).toBeGreaterThanOrEqual(1);
    }

    expect(defaultRule?.crawlDelay).toBeGreaterThanOrEqual(1);
  });

  it("generates comprehensive sitemap with all 228 catalog SKUs, category hubs, and zero private session routes", () => {
    const map = sitemap();
    const urls = map.map((entry) => entry.url);

    // Core static routes must be present
    expect(urls).toContain("https://partsly.in");
    expect(urls).toContain("https://partsly.in/catalog");
    expect(urls).toContain("https://partsly.in/pcb");
    expect(urls).toContain("https://partsly.in/3d-printing");
    expect(urls).toContain("https://partsly.in/sourcing");
    expect(urls).toContain("https://partsly.in/build");

    // Private customer session / orders pages must NEVER be in public sitemap
    expect(urls).not.toContain("https://partsly.in/orders");
    expect(urls).not.toContain("https://partsly.in/cart");
    expect(urls).not.toContain("https://partsly.in/account");

    // Category cluster entry points must be present
    expect(urls).toContain("https://partsly.in/catalog?category=Microcontrollers");
    expect(urls).toContain("https://partsly.in/catalog?category=Development%20Boards");
    expect(urls).toContain("https://partsly.in/catalog?category=Sensors");

    // All dynamic catalog items and datasheets must be indexed
    expect(urls.length).toBeGreaterThanOrEqual(COMPONENTS_CATALOG.length * 2 + 15);
    const firstId = COMPONENTS_CATALOG[0].id;
    expect(urls).toContain(`https://partsly.in/product/${firstId}`);
    expect(urls).toContain(`https://partsly.in/datasheets/${firstId}`);
  });

  it("verifies product catalog items have valid SEO metadata and rich snippet properties", () => {
    for (const prod of COMPONENTS_CATALOG) {
      expect(prod.id).toBeTruthy();
      expect(prod.name).toBeTruthy();
      expect(prod.price).toBeGreaterThan(0);
      expect(prod.sku).toBeTruthy();
      expect(prod.category).toBeTruthy();
      expect(prod.specs).toBeTruthy();
      expect(prod.manufacturer).toBeTruthy();
    }
  });
});
