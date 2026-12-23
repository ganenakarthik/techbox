import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  FileSpreadsheet,
  Layers,
  MessageCircle,
  ShieldCheck,
  Truck,
  Cpu,
} from "lucide-react";
import { getSeoHubBySlug, SEO_HUBS } from "@/lib/seoHubs";
import { queryCatalogProductsFromDB } from "@/lib/db/catalog";
import { isCatalogProductInStock } from "@/lib/productSeo";
import { decodeHtmlEntities } from "@/lib/sanitize";
import { buildFaqPageJsonLd } from "@/lib/faqSchema";
import { PageFaqSection } from "@/components/seo/PageFaqSection";

export const revalidate = 3600;

export function generateStaticParams() {
  return SEO_HUBS.map((hub) => ({ slug: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = getSeoHubBySlug(slug);
  if (!hub) {
    return {
      title: "Hardware Collection Not Found | Partsly",
      description: "Browse verified electronic components and prototyping services at Partsly.",
    };
  }

  const canonical = `https://partsly.in/hub/${hub.slug}`;
  return {
    title: hub.title,
    description: hub.metaDescription,
    keywords: hub.keywords,
    alternates: {
      canonical,
      languages: {
        "en-IN": canonical,
        en: canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      title: hub.title,
      description: hub.metaDescription,
      url: canonical,
      siteName: "Partsly",
      locale: "en_IN",
      type: "website",
      images: [{ url: "https://partsly.in/og-image.png", width: 1200, height: 630, alt: hub.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: hub.title,
      description: hub.metaDescription,
      images: ["https://partsly.in/og-image.png"],
    },
  };
}

export default async function SeoHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = getSeoHubBySlug(slug);
  if (!hub) {
    notFound();
  }

  const res = await queryCatalogProductsFromDB({
    query: hub.query,
    category: hub.category,
    page: 1,
    limit: 24,
    sort: "popular",
  });

  const products = res.products;
  const canonicalUrl = `https://partsly.in/hub/${hub.slug}`;
  const otherHubs = SEO_HUBS.filter((item) => item.slug !== hub.slug).slice(0, 6);

  const hubJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#collection`,
        name: hub.h1,
        description: hub.metaDescription,
        url: canonicalUrl,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: res.totalCount,
          itemListElement: products.slice(0, 12).map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `https://partsly.in/product/${product.id}`,
            name: decodeHtmlEntities(product.name),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://partsly.in" },
          { "@type": "ListItem", position: 2, name: "Catalog", item: "https://partsly.in/catalog" },
          { "@type": "ListItem", position: 3, name: hub.shortLabel, item: canonicalUrl },
        ],
      },
    ],
  };

  const faqJsonLd = buildFaqPageJsonLd(canonicalUrl, hub.faqs);

  return (
    <div className="min-h-screen bg-white text-[#171717] py-8 sm:py-10 selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-heading text-[#525252]">
          <Link href="/" className="hover:text-[#FF6A00] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link href="/catalog" className="hover:text-[#FF6A00] transition-colors">
            Catalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="font-bold text-[#171717] truncate">{hub.shortLabel}</span>
        </nav>

        {/* Hero & Direct Lead Conversion Strip */}
        <header className="rounded-3xl bg-gradient-to-br from-white via-[#FFFBF8] to-[#FFF2E8] border border-[#FF6A00]/25 p-6 sm:p-8 space-y-5 shadow-2xs">
          <div className="space-y-2.5 max-w-4xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-heading font-extrabold uppercase tracking-wider text-[#C44D00]">
              {hub.eyebrow}
            </span>
            <h1 className="font-heading text-2xl sm:text-4xl font-black tracking-tight text-[#171717]">
              {hub.h1}
            </h1>
            <p className="text-sm sm:text-base text-[#404040] leading-relaxed font-sans">
              {hub.intro}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={hub.catalogHref}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#FF6A00] hover:bg-[#E05C00] text-white font-heading text-xs sm:text-sm font-bold shadow-xs transition-all"
            >
              <span>Filter All {res.totalCount.toLocaleString("en-IN")} Matching Parts</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/sourcing"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#171717] hover:bg-[#2E2E2E] text-white font-heading text-xs sm:text-sm font-bold transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Upload BOM for Bulk Quote</span>
            </Link>
            <a
              href="https://wa.me/918247751290"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-white border border-neutral-300 hover:border-[#FF6A00] text-[#171717] hover:text-[#FF6A00] font-heading text-xs sm:text-sm font-bold transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Procurement Desk</span>
            </a>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-[#525252] font-sans border-t border-[#FF6A00]/15">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF6A00]" />
              18% GST Tax Invoice Included
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#FF6A00]" />
              Express Hyderabad Dispatch Across India
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#FF6A00]" />
              No Minimum Order Quantity
            </span>
          </div>
        </header>

        {/* Server-Rendered Product Grid (Directly Crawlable Links & Pricing) */}
        <section aria-label={hub.shortLabel} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-heading text-xl sm:text-2xl font-black text-[#171717]">
              Popular {hub.shortLabel} Ready to Order
            </h2>
            <Link
              href={hub.catalogHref}
              className="inline-flex items-center min-h-[40px] text-xs sm:text-sm font-heading font-bold text-[#C44D00] hover:underline"
            >
              Explore full interactive catalog &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {products.map((product) => {
              const cleanName = decodeHtmlEntities(product.name);
              const inStock = isCatalogProductInStock(product);
              return (
                <article
                  key={product.id}
                  className="flex flex-col rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4 hover:border-[#FF6A00] transition-colors shadow-2xs"
                >
                  <Link
                    href={`/product/${product.id}`}
                    className="block aspect-[4/3] w-full bg-[#F8F9FA] rounded-lg p-3 flex items-center justify-center overflow-hidden mb-3"
                  >
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={`${cleanName} (${product.sku})`}
                        width={220}
                        height={165}
                        sizes="(max-width: 640px) 160px, 240px"
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    ) : (
                      <Cpu className="w-8 h-8 text-neutral-400" />
                    )}
                  </Link>

                  <div className="text-[11px] font-mono text-neutral-500 truncate mb-1">
                    {product.manufacturer} &bull; {product.sku}
                  </div>

                  <Link href={`/product/${product.id}`} className="block mb-2">
                    <h3 className="font-heading text-sm font-bold text-[#171717] hover:text-[#FF6A00] line-clamp-2 leading-snug min-h-[2.5rem]">
                      {cleanName}
                    </h3>
                  </Link>

                  <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-black text-[#FF6A00]">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        inStock ? "text-emerald-700" : "text-neutral-500"
                      }`}
                    >
                      {inStock ? "In Stock" : "Backorder"}
                    </span>
                  </div>

                  <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                    <Link
                      href={`/product/${product.id}`}
                      className="font-bold text-[#171717] hover:text-[#FF6A00]"
                    >
                      View Specs & Buy
                    </Link>
                    <Link
                      href={`/datasheets/${product.id}`}
                      className="text-neutral-500 hover:text-[#FF6A00] font-mono"
                    >
                      Datasheet
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Engineering Buyer Guide */}
        <section className="rounded-3xl bg-[#F8F9FA] border border-neutral-200/80 p-6 sm:p-8 space-y-5">
          <h2 className="font-heading text-xl sm:text-2xl font-black text-[#171717]">
            {hub.guideHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hub.guideSections.map((sec) => (
              <div key={sec.title} className="space-y-2">
                <h3 className="font-heading text-sm sm:text-base font-extrabold text-[#171717]">
                  {sec.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#404040] leading-relaxed font-sans">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Targeted Search-Intent FAQs */}
        <PageFaqSection
          title={`Frequently Asked Questions: ${hub.shortLabel}`}
          subtitle="Shipping timelines, GST invoicing, technical compatibility, and bulk RFQ support across India."
          items={hub.faqs}
        />

        {/* Cross-Hub Static Crawl Links (Clean URLs without query strings) */}
        <section className="pt-4 border-t border-neutral-200 space-y-4">
          <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#171717]">
            Explore Related Hardware Procurement Hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {otherHubs.map((other) => (
              <Link
                key={other.slug}
                href={`/hub/${other.slug}`}
                className="flex items-center justify-between p-4 rounded-2xl border border-neutral-200 bg-white hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors"
              >
                <span className="font-heading text-xs sm:text-sm font-bold">{other.shortLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
