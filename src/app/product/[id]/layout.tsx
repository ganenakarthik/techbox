import { getProductById } from "@/data/componentsCatalog";
import { buildFaqPageJsonLd, buildProductFaqs } from "@/lib/faqSchema";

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

  const productFaqJsonLd = product
    ? buildFaqPageJsonLd(`https://partsly.in/product/${product.id}`, buildProductFaqs(product))
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {productFaqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productFaqJsonLd) }}
        />
      )}
      {children}
    </>
  );
}
