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

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const resolved = await params;
  const product = getProductById(resolved.id);

  const isInStock = product
    ? product.inStockCount > 0 || product.stock.toLowerCase().includes("in stock")
    : false;

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Product",
            "@id": `https://partsly.in/product/${product.id}#product`,
            name: product.name,
            image: product.image.startsWith("http")
              ? product.image
              : `https://partsly.in${product.image}`,
            description: `${product.name} (${product.sku}) - ${product.specs}. Genuine components supplied by Partsly Technologies.`,
            sku: product.sku,
            mpn: product.sku,
            brand: {
              "@type": "Brand",
              name: product.manufacturer || "Partsly",
            },
            offers: {
              "@type": "Offer",
              url: `https://partsly.in/product/${product.id}`,
              priceCurrency: "INR",
              price: product.price,
              itemCondition: "https://schema.org/NewCondition",
              availability: isInStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              seller: {
                "@type": "Organization",
                name: "Partsly Technologies",
              },
            },
          },
          {
            "@type": "BreadcrumbList",
            "@id": `https://partsly.in/product/${product.id}#breadcrumbs`,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://partsly.in",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: product.category || "Catalog",
                item: `https://partsly.in/catalog?category=${encodeURIComponent(
                  product.category || "All Categories"
                )}`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: product.name,
                item: `https://partsly.in/product/${product.id}`,
              },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {children}
    </>
  );
}
