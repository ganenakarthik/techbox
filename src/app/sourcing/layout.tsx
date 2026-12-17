import type { Metadata } from "next";
import { buildFaqPageJsonLd, SOURCING_FAQS } from "@/lib/faqSchema";

export const metadata: Metadata = {
  title: "Bill of Materials (BOM) Excel Procurement Desk | Partsly",
  description:
    "Upload hardware BOM spreadsheets to match drop-in MPN components, verify live inventory stocks, lock volume pricing, and submit institutional RFQ proposals.",
  keywords: [
    "BOM sourcing India",
    "bulk electronic component procurement",
    "upload Excel CSV BOM quote",
    "college and startup hardware RFQ",
    "electronic parts distributor India",
    "GST bulk semiconductor orders",
  ],
  alternates: {
    canonical: "https://partsly.in/sourcing",
  },
};

const sourcingFaqJsonLd = buildFaqPageJsonLd("https://partsly.in/sourcing", SOURCING_FAQS);

export default function SourcingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sourcingFaqJsonLd) }}
      />
      {children}
    </>
  );
}
