import { redirect } from "next/navigation";

// The complete checkout flow (address, GSTIN, payment selection) is unified on /cart.
// This route ensures external links, direct navigation, and bookmarks never 404.
export default function CheckoutPage() {
  redirect("/cart");
}
