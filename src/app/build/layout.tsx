import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Turnkey Hardware Build Studio | Partsly",
  description:
    "Design, configure, and provision custom embedded hardware systems with turnkey firmware flashing, custom enclosure 3D printing, and automated BOM kit assembly.",
  keywords: ["hardware build studio", "turnkey embedded prototype", "firmware flashing", "custom electronics kit"],
  alternates: {
    canonical: "https://partsly.in/build",
  },
};

export default function BuildLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
