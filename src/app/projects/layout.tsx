import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rex Hardware Studio & Project Recipes | Partsly",
  description:
    "Interactive pinout visualizers, tested Arduino/C++ firmware sketches, parametric BOM kits, and engineering diagnostics powered by Rex Hardware AI.",
  keywords: ["hardware project recipes", "ESP32 pinouts", "Arduino circuit diagrams", "Rex AI hardware copilot"],
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
