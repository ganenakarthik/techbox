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
    alternates: {
      canonical: `https://partsly.in/product/${product.id}`,
    },
    openGraph: {
      title: `${product.name} | Partsly Hardware`,
      description: `100% genuine ${product.name}. ₹${product.price} - Express courier dispatch across India.`,
      url: `https://partsly.in/product/${product.id}`,
      images: [{ url: product.image.startsWith("http") ? product.image : `https://partsly.in${product.image}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Partsly`,
      description: `Buy genuine ${product.name} - ₹${product.price} with tracked express dispatch.`,
      images: [product.image.startsWith("http") ? product.image : `https://partsly.in${product.image}`],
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
            category: product.category,
            brand: {
              "@type": "Brand",
              name: product.manufacturer || "Partsly",
            },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.rating || 4.8,
              reviewCount: product.reviewCount || 42,
              bestRating: "5",
              worstRating: "1",
            },
            offers: {
              "@type": "Offer",
              url: `https://partsly.in/product/${product.id}`,
              priceCurrency: "INR",
              price: product.price,
              priceValidUntil: "2027-12-31",
              itemCondition: "https://schema.org/NewCondition",
              availability: isInStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              seller: {
                "@type": "Organization",
                name: "Partsly Technologies",
              },
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 7,
                returnMethod: "https://schema.org/ReturnByMail",
                returnFees: "https://schema.org/FreeReturn",
              },
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: "0",
                  currency: "INR",
                },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: {
                    "@type": "QuantitativeValue",
                    minValue: 0,
                    maxValue: 1,
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: 1,
                    maxValue: 3,
                    unitCode: "DAY",
                  },
                },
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
