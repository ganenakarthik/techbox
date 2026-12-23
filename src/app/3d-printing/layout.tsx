import type { Metadata } from "next";
import { buildFaqPageJsonLd, PRINT3D_FAQS } from "@/lib/faqSchema";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "On-Demand 3D Printing & STL Slicing Desk | Partsly",
  description:
    "Upload 3D CAD STL or STEP files for instant volumetric slicing, density calculations, and rapid FDM/SLA prototyping in PLA, PETG, ABS, and Tough Resin.",
  keywords: [
    "online 3D printing service India",
    "order custom 3D printed parts India",
    "custom 3D print enclosures Hyderabad",
    "STL STEP slicing instant quote calculator",
    "PLA PETG ABS tough resin 3D printing cost",
    "robotics chassis and case 3D printing",
    "rapid prototyping CAD manufacturing India",
    "FDM SLA 3D printing online price per gram India",
    "engineering prototype 3D printing with GST bill",
  ],
  alternates: {
    canonical: "https://partsly.in/3d-printing",
  },
};

const print3dFaqJsonLd = buildFaqPageJsonLd("https://partsly.in/3d-printing", PRINT3D_FAQS);

export default function Print3DLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: "https://partsly.in/" },
          { name: "3D Printing", item: "https://partsly.in/3d-printing" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(print3dFaqJsonLd) }}
      />
      {children}
    </>
  );
}
