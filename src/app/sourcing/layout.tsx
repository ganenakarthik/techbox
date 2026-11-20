import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bill of Materials (BOM) Excel Procurement Desk | Partsly",
  description:
    "Upload hardware BOM spreadsheets to match drop-in MPN components, verify live inventory stocks, lock volume pricing, and submit institutional RFQ proposals.",
  keywords: ["BOM sourcing India", "electronic component procurement", "hardware RFQ quote", "bulk IC sourcing"],
  alternates: {
    canonical: "https://partsly.in/sourcing",
  },
};

export default function SourcingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
