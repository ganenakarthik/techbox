import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Partsly | Scheduled Maintenance & Platform Preview",
  description: "Partsly Hardware Platform is currently undergoing scheduled platform upgrades and warehouse dispatch maintenance.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
