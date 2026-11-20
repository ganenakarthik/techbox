import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "On-Demand 3D Printing & STL Slicing Desk | Partsly",
  description:
    "Upload 3D CAD STL or STEP files for instant volumetric slicing, density calculations, and rapid FDM/SLA prototyping in PLA, PETG, ABS, and Tough Resin.",
  keywords: ["3D printing service India", "STL slicing quote", "rapid prototyping CAD", "FDM SLA 3D print"],
  alternates: {
    canonical: "https://partsly.in/3d-printing",
  },
};

export default function Print3DLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
