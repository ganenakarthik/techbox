import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hardware Studio & Project Recipes | Partsly",
  description:
    "Interactive pinout visualizers, tested Arduino/C++ firmware sketches, parametric BOM kits, and engineering circuit diagnostics.",
  keywords: [
    "engineering project ideas and kits",
    "IoT smart home project guide",
    "robotics project components India",
    "Arduino and ESP32 wiring pinouts",
    "final year electronics project hardware",
    "hardware studio and circuit diagnostics",
  ],
  alternates: {
    canonical: "https://partsly.in/projects",
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
