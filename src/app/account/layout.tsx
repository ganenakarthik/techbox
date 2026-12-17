import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account & Orders Portal | Partsly",
  description:
    "Manage your delivery addresses, track verified orders, download commercial tax receipts, and configure billing profile settings.",
  alternates: {
    canonical: "https://partsly.in/account",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
