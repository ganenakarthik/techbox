import type { Metadata } from "next";
import { getProductById } from "@/data/componentsCatalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const resolved = await params;
  const product = getProductById(resolved.id);

  if (!product) {
    return {
      title: "Component Not Found | Partsly",
      description: "The requested hardware component could not be found in the Partsly catalog.",
    };
  }

  return {
    title: `${product.name} | Buy Online | Partsly`,
    description: `Buy genuine ${product.name} (${product.sku}) by ${product.manufacturer}. ${product.specs}. In-stock in Hyderabad with express courier dispatch across India.`,
    openGraph: {
      title: `${product.name} | Partsly Hardware`,
      description: `100% genuine ${product.name}. ₹${product.price} - Express courier dispatch across India.`,
      images: [{ url: product.image || "/og-image.png" }],
    },
  };
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
