import { NextResponse } from "next/server";
import {
  queryCatalogProductsFromDB,
  getCatalogSummaryStatsFromDB,
  upsertProductInDB,
  updateProductFieldsInDB,
  deleteProductFromDB,
  seedProductsInDB,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const search = (url.searchParams.get("search") || "").trim();
  const category = (url.searchParams.get("category") || "ALL").trim();
  const stockParam = (url.searchParams.get("stock") || "ALL").trim();
  const stockFilter =
    stockParam === "OUT" || stockParam === "LOW" || stockParam === "IN" ? stockParam : "ALL";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "25", 10) || 25));

  const [catalogResult, stats] = await Promise.all([
    queryCatalogProductsFromDB({
      query: search || undefined,
      category: category !== "ALL" ? category : undefined,
      stockFilter,
      page,
      limit,
    }),
    getCatalogSummaryStatsFromDB(),
  ]);

  return NextResponse.json({
    success: true,
    count: catalogResult.totalCount,
    total: catalogResult.totalCount,
    totalCatalog: stats.totalCatalog,
    page: catalogResult.page,
    totalPages: catalogResult.totalPages,
    categories: stats.categories,
    products: catalogResult.products,
  });
}

export async function POST(req: Request) {
  try {
    const { session, errorResponse } = await requireAdmin(req);
    if (errorResponse) return errorResponse;

    const body = await req.json();

    if (body.action === "sync_catalog") {
      const result = await seedProductsInDB();
      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: session.user.email,
        actorId: session.user.id,
        details: `Admin synced catalog to D1 (${result.inserted} inserted, ${result.updated} updated)`,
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

    await upsertProductInDB({
      id,
      name,
      category,
      manufacturer,
      sku,
      price,
      originalPrice,
      stock,
      inStockCount,
      specs,
      description,
      image,
      datasheetUrl,
    });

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

    await updateProductFieldsInDB({ id, price, stock, name, category });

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

    await deleteProductFromDB(id);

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
