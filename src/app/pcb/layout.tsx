import type { Metadata } from "next";
import { buildFaqPageJsonLd, PCB_FAQS } from "@/lib/faqSchema";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "Custom PCB Fabrication Desk | Instant Gerber DRC & Quote | Partsly",
  description:
    "Industrial 2 to 4-layer FR4 PCB manufacturing desk with automated Gerber archive validation, design rule check (DRC), and rapid 48–72 hour fabrication across India.",
  keywords: [
    "custom PCB fabrication India",
    "order custom PCB online India",
    "online PCB printing service Hyderabad",
    "2 layer 4 layer 6 layer PCB prototype price",
    "instant PCB quote calculator India",
    "automated Gerber DRC check online",
    "FR4 HASL ENIG circuit board manufacturing",
    "low cost college project PCB manufacturing",
    "PCB prototype manufacturer with GST invoice India",
    "JLCPCB alternative India custom PCB fast delivery",
  ],
  alternates: {
    canonical: "https://partsly.in/pcb",
  },
};

const pcbFaqJsonLd = buildFaqPageJsonLd("https://partsly.in/pcb", PCB_FAQS);

export default function PCBLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "https://partsly.in/" },
          { name: "PCB Fabrication", item: "https://partsly.in/pcb" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pcbFaqJsonLd) }}
      />
      {children}
    </>
  );
}
