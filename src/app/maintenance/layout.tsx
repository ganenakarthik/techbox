import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Partsly | Pre-Launch Maintenance",
  description: "Partsly Hardware Platform is preparing for official January 2027 dispatch launch.",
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
