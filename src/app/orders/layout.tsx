import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Order & Dispatch Tracking Desk | Partsly",
  description:
    "Track your hardware order dispatches, view live courier AWB status, download official commercial receipts, and check delivery timelines across India.",
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
