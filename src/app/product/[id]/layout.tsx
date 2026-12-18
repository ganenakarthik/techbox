import { buildFaqPageJsonLd, buildProductFaqs } from "@/lib/faqSchema";
import { buildProductJsonLd } from "@/lib/productSeo";

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const resolved = await params;
  const { getProductById } = await import("@/data/componentsCatalog");
  const product = getProductById(resolved.id);

  const productJsonLd = product ? buildProductJsonLd(product) : null;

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
