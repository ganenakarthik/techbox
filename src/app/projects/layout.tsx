import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hardware Studio & Project Recipes | Partsly",
  description:
    "Interactive pinout visualizers, tested Arduino/C++ firmware sketches, parametric BOM kits, and engineering circuit diagnostics.",
  keywords: ["hardware project recipes", "ESP32 pinouts", "Arduino circuit diagrams", "hardware studio", "engineering copilot"],
  alternates: {
    canonical: "https://partsly.in/projects",
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
