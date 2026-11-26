import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Engineering & Support Desk | Partsly",
  description:
    "Get in touch with Partsly Technologies in Hyderabad, Telangana. Direct helpdesk inquiries, email support, and tracked engineering ticket resolution.",
  alternates: {
    canonical: "https://partsly.in/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
