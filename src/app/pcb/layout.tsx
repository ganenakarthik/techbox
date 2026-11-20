import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Custom PCB Fabrication Desk | Instant Gerber DRC & Quote | Partsly",
  description:
    "Industrial 2 to 4-layer FR4 PCB manufacturing desk with automated Gerber archive validation, design rule check (DRC), and rapid 48–72 hour fabrication across India.",
  keywords: ["PCB fabrication India", "custom PCB quote", "Gerber DRC check", "FR4 PCB prototype"],
  alternates: {
    canonical: "https://partsly.in/pcb",
  },
};

export default function PCBLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
