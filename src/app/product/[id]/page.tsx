import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById, COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { ProductDetailView } from "@/components/product/ProductDetailView";

export const revalidate = 3600;

export function generateStaticParams() {
  return COMPONENTS_CATALOG.slice(0, 50).map((p) => ({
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

  // Format:
  // Title: "[Product Name] - ₹[Price] | Partsly"
  // Description: "In stock. Express shipping across India. GST bill included."
  const title = `${product.name} - ₹${product.price} | Partsly`;
  const description = "In stock. Express shipping across India. GST bill included.";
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

  // Compute related products on the server so the 7.8MB catalog stays out of client JS
  const relatedProducts = [];
  const seen = new Set<string>([product.id]);

  if (product.compatibleWith && Array.isArray(product.compatibleWith)) {
    for (const compId of product.compatibleWith) {
      const item = COMPONENTS_CATALOG.find((p) => p.id === compId || p.sku === compId);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        relatedProducts.push(item);
      }
    }
  }

  for (const item of COMPONENTS_CATALOG) {
    if (relatedProducts.length >= 4) break;
    if (item.category === product.category && !seen.has(item.id)) {
      seen.add(item.id);
      relatedProducts.push(item);
    }
  }

  for (const item of COMPONENTS_CATALOG) {
    if (relatedProducts.length >= 4) break;
    if (!seen.has(item.id)) {
      seen.add(item.id);
      relatedProducts.push(item);
    }
  }

  return <ProductDetailView product={product} relatedProducts={relatedProducts.slice(0, 4)} />;
}
