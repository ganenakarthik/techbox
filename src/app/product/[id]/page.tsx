import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { ProductDetailView } from "@/components/product/ProductDetailView";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((p) => ({
    id: p.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return {
      title: "Product Not Found | Partsly",
      description: "The requested electronic component could not be found.",
    };
  }

  // Exact WhatsApp formatting requested:
  // Title: "[Product Name] - ₹[Price] | Partsly"
  // Description: "Ships today. GST bill included. 100% Genuine Silicon."
  const title = `${product.name} - ₹${product.price} | Partsly`;
  const description = "Ships today. GST bill included. 100% Genuine Silicon.";
  const canonicalUrl = `https://partsly.in/product/${product.id}`;

  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `https://partsly.in${product.image.startsWith("/") ? product.image : "/" + product.image}`
    : "https://partsly.in/og-image.png";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Partsly",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: `${product.name} — Partsly Genuine Silicon`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    other: {
      "product:price:amount": String(product.price),
      "product:price:currency": "INR",
      "product:availability":
        product.inStockCount !== undefined && product.inStockCount > 0
          ? "in stock"
          : "out of stock",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
