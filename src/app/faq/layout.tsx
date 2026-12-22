import type { Metadata } from "next";
import { buildFaqPageJsonLd, FAQ_PAGE_SCHEMA_ITEMS } from "@/lib/faqSchema";

export const metadata: Metadata = {
  title: "Engineering Hardware & Order FAQ | Partsly",
  description:
    "Answers to common questions about ordering electronic components, ESD packaging, custom PCB fabrication, 3D printing, GST invoicing, and India-wide dispatch.",
  keywords: [
    "Partsly electronic components FAQ",
    "GST tax invoice electronic components India",
    "ESD safe semiconductor delivery Hyderabad India",
    "7 day DOA electronic parts return policy",
    "custom PCB Gerber check and 3D printing FAQ",
  ],
  alternates: {
    canonical: "https://partsly.in/faq",
  },
  openGraph: {
    title: "Engineering Hardware & Order FAQ | Partsly",
    description:
      "Dispatch cutoffs, silicon authenticity verification, PCB fabrication specs, GST billing, and order cancellation FAQ.",
    url: "https://partsly.in/faq",
    type: "website",
    images: [{ url: "/og-image.png" }],
  },
};

const faqJsonLd = buildFaqPageJsonLd("https://partsly.in/faq", FAQ_PAGE_SCHEMA_ITEMS);

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  );
}
