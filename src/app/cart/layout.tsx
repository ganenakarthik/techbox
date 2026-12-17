import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart & Hardware Procurement Review | Partsly",
  description:
    "Review your hardware items, custom PCB fabrication jobs, and 3D print prototypes with transparent pricing, instant coupon discounts, and secure checkout.",
  alternates: {
    canonical: "https://partsly.in/cart",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
