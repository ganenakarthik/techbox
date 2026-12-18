import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { getProductSeoKeywords } from "@/lib/seoKeywords";
import {
  buildProductSeoMetadata,
  getDiscontinuedProductRedirect,
  isCatalogProductInStock,
} from "@/lib/productSeo";
import { loadCatalogData } from "@/lib/catalogLoader";
import { getProductByIdFromDB, queryCatalogProductsFromDB } from "@/lib/db/catalog";
import type { ComponentItem } from "@/lib/catalogTypes";

export const revalidate = 3600;

export async function generateStaticParams() {
  const COMPONENTS_CATALOG = await loadCatalogData();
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
  const product = await getProductByIdFromDB(id);

  if (!product) {
    return {
      title: "Product Not Found | Partsly",
      description: "The requested electronic component could not be found.",
    };
  }

  const { title, description, imageAlt } = buildProductSeoMetadata(product);
  const canonicalUrl = `https://partsly.in/product/${product.id}`;
  const inStock = isCatalogProductInStock(product);

  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `https://partsly.in${product.image.startsWith("/") ? product.image : "/" + product.image}`
    : "https://partsly.in/og-image.png";

  return {
    title,
    description,
    keywords: getProductSeoKeywords(product),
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
          alt: imageAlt,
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
      "product:availability": inStock ? "in stock" : "out of stock",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdFromDB(id);

  if (!product) {
    const redirectTarget = getDiscontinuedProductRedirect(id);
    if (redirectTarget) {
      permanentRedirect(redirectTarget);
    }
    notFound();
  }

  const relatedProducts: ComponentItem[] = [];
  const seen = new Set<string>([product.id]);

  if (product.compatibleWith && Array.isArray(product.compatibleWith)) {
    for (const compId of product.compatibleWith) {
      if (relatedProducts.length >= 4) break;
      const compItem = await getProductByIdFromDB(compId);
      if (compItem && !seen.has(compItem.id)) {
        seen.add(compItem.id);
        relatedProducts.push(compItem);
      }
    }
  }

  if (relatedProducts.length < 4) {
    const sameCategory = await queryCatalogProductsFromDB({
      category: product.category,
      page: 1,
      limit: 6,
    });
    for (const item of sameCategory.products) {
      if (relatedProducts.length >= 4) break;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        relatedProducts.push(item);
      }
    }
  }

  if (relatedProducts.length < 4) {
    const popularFallback = await queryCatalogProductsFromDB({ page: 1, limit: 6 });
    for (const item of popularFallback.products) {
      if (relatedProducts.length >= 4) break;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        relatedProducts.push(item);
      }
    }
  }

  return <ProductDetailView product={product} relatedProducts={relatedProducts} />;
}
