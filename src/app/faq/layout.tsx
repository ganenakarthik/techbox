import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | Partsly",
  description:
    "Answers to common questions on Partsly express dispatch timelines, ESD silicon authenticity, custom PCB Gerber specs, 3D printing tolerances, GST invoices, and returns.",
  alternates: {
    canonical: "https://partsly.in/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | Partsly",
    description:
      "Dispatch cutoffs, GST tax invoicing, ESD protection, PCB & 3D print tolerances, and warranty support.",
    url: "https://partsly.in/faq",
    type: "website",
    images: [{ url: "https://partsly.in/og-image.png" }],
  },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
