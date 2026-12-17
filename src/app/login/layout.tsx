import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In or Register | Partsly",
  description:
    "Sign in to your Partsly maker account to manage hardware orders, live tracking, saved components, and GST tax invoices.",
  alternates: {
    canonical: "https://partsly.in/login",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
