import { NextResponse } from "next/server";
import { sql, getProductsFromDB, invalidateCatalogCache } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const search = (url.searchParams.get("search") || "").trim().toLowerCase();
  const category = (url.searchParams.get("category") || "ALL").trim();
  const stockFilter = (url.searchParams.get("stock") || "ALL").trim();
  const pageParam = url.searchParams.get("page");
  const limitParam = url.searchParams.get("limit");

  let products = await getProductsFromDB();
  const totalCatalog = products.length;
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort();

  if (search) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        (p.sku && p.sku.toLowerCase().includes(search)) ||
        (p.id && p.id.toLowerCase().includes(search))
    );
  }
  if (category !== "ALL") {
    products = products.filter((p) => p.category === category);
  }
  if (stockFilter === "OUT") {
    products = products.filter((p) => (p.inStockCount ?? 0) <= 0);
  } else if (stockFilter === "LOW") {
    products = products.filter((p) => (p.inStockCount ?? 0) > 0 && (p.inStockCount ?? 0) <= 5);
  } else if (stockFilter === "IN") {
    products = products.filter((p) => (p.inStockCount ?? 0) > 5);
  }

  const total = products.length;
  if (pageParam || limitParam) {
    const page = Math.max(1, parseInt(pageParam || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(limitParam || "25", 10) || 25));
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paginated = products.slice(offset, offset + limit);
    return NextResponse.json({
      success: true,
      count: total,
      total,
      totalCatalog,
      page,
      totalPages,
      categories,
      products: paginated,
    });
  }

  return NextResponse.json({ success: true, count: total, totalCatalog, categories, products });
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

export async function PATCH(req: Request) {
  try {
    const { session, errorResponse } = await requireAdmin(req);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const id = sanitizeInput(body.id || "");
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID is required." }, { status: 400 });
    }

    const price = body.price !== undefined ? Number(body.price) : undefined;
    const stock = body.stock !== undefined ? Number(body.stock) : undefined;
    const name = body.name !== undefined ? sanitizeInput(body.name) : undefined;
    const category = body.category !== undefined ? sanitizeInput(body.category) : undefined;

    if (sql) {
      await sql`
        UPDATE products
        SET
          price = COALESCE(${price !== undefined && !isNaN(price) ? price : null}, price),
          stock_quantity = COALESCE(${stock !== undefined && !isNaN(stock) ? stock : null}, stock_quantity),
          name = COALESCE(${name || null}, name),
          category = COALESCE(${category || null}, category),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
      `;
      invalidateCatalogCache();
    }

    await recordSecurityEvent({
      eventType: "ADMIN_ACCESS_ATTEMPT",
      actorEmail: session.user.email,
      actorId: session.user.id,
      details: `Product updated: [${id}] (Price: ${price ?? "unchanged"}, Stock: ${stock ?? "unchanged"})`,
      severity: "LOW",
      metadata: { productId: id, price, stock, name, category },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: `Product '${id}' updated successfully.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error updating product", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { session, errorResponse } = await requireAdmin(req);
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const id = sanitizeInput(url.searchParams.get("id") || "");
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID is required." }, { status: 400 });
    }

    if (sql) {
      await sql`DELETE FROM products WHERE id = ${id}`;
      invalidateCatalogCache();
    }

    await recordSecurityEvent({
      eventType: "ADMIN_ACCESS_ATTEMPT",
      actorEmail: session.user.email,
      actorId: session.user.id,
      details: `Product deleted from database: [${id}]`,
      severity: "MEDIUM",
      metadata: { productId: id },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: `Product '${id}' deleted from database.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error deleting product", error: error.message },
      { status: 500 }
    );
  }
}
