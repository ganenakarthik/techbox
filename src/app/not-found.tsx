import React from "react";
import type { Metadata } from "next";
import { NotFoundClient } from "@/components/NotFoundClient";

export const metadata: Metadata = {
  title: "404 Not Found | Partsly Hardware Desk",
  description: "The requested component, schematic, or page route could not be found.",
};

export default function NotFound() {
  return <NotFoundClient />;
}
