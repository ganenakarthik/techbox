import { NextResponse } from "next/server";
import { sql, getProductsFromDB, invalidateCatalogCache } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const products = await getProductsFromDB();
  return NextResponse.json({ success: true, count: products.length, products });
}

export async function POST(req: Request) {
  try {
    const { session, errorResponse } = await requireAdmin(req);
    if (errorResponse) return errorResponse;

    const body = await req.json();

    if (body.action === "sync_catalog") {
      const { seedProductsInDB } = await import("@/lib/neon");
      const result = await seedProductsInDB();
      invalidateCatalogCache();
      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: session.user.email,
        actorId: session.user.id,
        details: `Admin synced catalog to PostgreSQL (${result.inserted} inserted, ${result.updated} updated)`,
        severity: "LOW",
      }).catch(() => {});
      return NextResponse.json({
        success: true,
        message: `Catalog synced: ${result.inserted} inserted, ${result.updated} updated.`,
        ...result,
      });
    }

    const name = sanitizeInput(body.name || "");
    const category = sanitizeInput(body.category || "Development Boards");
    const manufacturer = sanitizeInput(body.manufacturer || "Generic");
    const sku = sanitizeInput(body.sku || `PRT-${Date.now()}`);
    const price = Number(body.price) || 0;
    const originalPrice = Number(body.originalPrice) || Math.round(price * 1.25);
    const specs = sanitizeInput(body.specs || "");
    const stock = sanitizeInput(body.stock || "In Stock");
    const inStockCount = Number(body.inStockCount) || 100;
    const image = body.image || "/products/esp32-wroom-32.jpg";
    const datasheetUrl = body.datasheetUrl || null;
    const description = sanitizeInput(body.description || specs);

    if (!name || price <= 0) {
      return NextResponse.json(
        { success: false, message: "Product name and valid price are required." },
        { status: 400 }
      );
    }

    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    if (sql) {
      try {
        await sql`
          INSERT INTO products (
            id, slug, name, category_name, manufacturer, sku, price, original_price,
            stock_status, stock_quantity, specs, description, image, datasheet_url
          )
          VALUES (
            ${id}, ${id}, ${name}, ${category}, ${manufacturer}, ${sku}, ${price}, ${originalPrice},
            ${stock}, ${inStockCount}, ${specs}, ${description}, ${image}, ${datasheetUrl}
          )
          ON CONFLICT (id) DO UPDATE SET
            price = EXCLUDED.price,
            stock_quantity = EXCLUDED.stock_quantity,
            updated_at = CURRENT_TIMESTAMP
        `;
        invalidateCatalogCache();
      } catch (err) {
        console.warn("Neon product insert fallback:", err);
      }
    }

    await recordSecurityEvent({
      eventType: "ADMIN_ACCESS_ATTEMPT",
      actorEmail: session.user.email,
      actorId: session.user.id,
      details: `Product added or updated: [${name}] (SKU: ${sku}, Price: ₹${price})`,
      severity: "LOW",
      metadata: { productId: id, name, sku, price, category },
    });

    return NextResponse.json({
      success: true,
      message: `Product '${name}' registered successfully!`,
      product: { id, name, sku, price, category, stock, inStockCount },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error registering component", error: error.message },
      { status: 500 }
    );
  }
}
