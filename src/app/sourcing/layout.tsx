import type { Metadata } from "next";
import { buildFaqPageJsonLd, SOURCING_FAQS } from "@/lib/faqSchema";

export const metadata: Metadata = {
  title: "Bill of Materials (BOM) Excel Procurement Desk | Partsly",
  description:
    "Upload hardware BOM spreadsheets to match drop-in MPN components, verify live inventory stocks, lock volume pricing, and submit institutional RFQ proposals.",
  keywords: [
    "BOM sourcing service India",
    "bulk electronic component procurement India",
    "upload Excel CSV BOM instant quote",
    "college lab and startup hardware RFQ",
    "authorized electronic parts distributor India",
    "B2B GST bulk semiconductor orders Hyderabad",
    "electronics bill of materials cost estimator",
    "electronic component kitting service India",
    "hardware startup procurement desk GST invoice",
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
