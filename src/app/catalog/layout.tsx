import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Electronic Components & Sensors Catalog | Partsly",
  description:
    "Explore 228+ in-stock microcontrollers, development boards, IoT sensors, robotics motors, and displays. Fast dispatch across 19,000+ pincodes in India with 100% genuine silicon guarantee.",
  keywords: [
    "electronic components",
    "buy ESP32 India",
    "Arduino UNO R3",
    "sensors India",
    "maker hardware",
    "robotics parts",
  ],
};

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
