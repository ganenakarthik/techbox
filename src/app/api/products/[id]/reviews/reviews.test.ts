import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionToken } from "@/lib/auth";
import {
  __setD1DatabaseForTesting,
  inMemoryOrders,
  inMemoryProductReviews,
  inMemoryUsers,
} from "@/lib/db";
import { clearRateLimitStore } from "@/lib/rateLimit";
import { GET, POST } from "./route";
import { DELETE, PATCH } from "./[reviewId]/route";

vi.mock("@/lib/catalogLoader", () => ({
  loadCatalogData: async () => [
    {
      id: "esp32-wroom-32d",
      name: "ESP32-WROOM-32D Wi-Fi + BT Module",
      category: "Development Boards",
      manufacturer: "Espressif",
      sku: "PART-ESP32-32D",
      price: 249,
      originalPrice: 299,
      stock: "In Stock",
      inStockCount: 50,
      specs: "Wi-Fi + BLE 5.0",
      rating: 0,
      reviewCount: 0,
      image: "/products/esp32.jpg",
      description: "Dual-core ESP32 module",
    },
  ],
  findCatalogProductById: async (id: string) =>
    id === "esp32-wroom-32d"
      ? {
          id: "esp32-wroom-32d",
          name: "ESP32-WROOM-32D Wi-Fi + BT Module",
          category: "Development Boards",
          manufacturer: "Espressif",
          sku: "PART-ESP32-32D",
          price: 249,
          originalPrice: 299,
          stock: "In Stock",
          inStockCount: 50,
          specs: "Wi-Fi + BLE 5.0",
          rating: 0,
          reviewCount: 0,
          image: "/products/esp32.jpg",
          description: "Dual-core ESP32 module",
        }
      : null,
}));

const PRODUCT_ID = "esp32-wroom-32d";

async function cookieForUser(user: { id: string; email: string; role: string; updatedAt?: string }) {
  const token = await createSessionToken(user);
  return `partsly_session=${encodeURIComponent(token)}`;
}

describe("Product Reviews API", () => {
  const buyerUser = {
    id: "USR-BUYER-1",
    name: "Aarav Maker",
    email: "aarav@partsly-test.in",
    role: "customer" as const,
    passwordHash: "hash",
    isVerified: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  const otherUser = {
    id: "USR-OTHER-2",
    name: "Priya Labs",
    email: "priya@partsly-test.in",
    role: "customer" as const,
    passwordHash: "hash",
    isVerified: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  const unverifiedEmailUser = {
    id: "USR-UNVER-3",
    name: "Fake Buyer",
    email: "guest-buyer@partsly-test.in",
    role: "customer" as const,
    passwordHash: "hash",
    isVerified: false,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  const adminUser = {
    id: "USR-ADMIN-9",
    name: "Admin User",
    email: "admin-review-test@partsly-test.in",
    role: "admin" as const,
    passwordHash: "hash",
    isVerified: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  beforeEach(() => {
    __setD1DatabaseForTesting(null);
    clearRateLimitStore();
    inMemoryProductReviews.length = 0;

    for (const u of [buyerUser, otherUser, unverifiedEmailUser, adminUser]) {
      const idx = inMemoryUsers.findIndex((x) => x.id === u.id);
      if (idx !== -1) inMemoryUsers.splice(idx, 1);
      inMemoryUsers.push(u);
    }

    inMemoryOrders.length = 0;
    inMemoryOrders.push(
      {
        id: "ORD-VERIFIED-1",
        userId: buyerUser.id,
        customerName: buyerUser.name,
        email: buyerUser.email,
        address: "Hyderabad",
        items: [{ id: PRODUCT_ID, name: "ESP32-WROOM-32D", price: 249, quantity: 1 }],
        subtotal: 249,
        gstAmount: 45,
        shippingFee: 0,
        grandTotal: 294,
        status: "DELIVERED",
        paymentStatus: "CAPTURED",
        createdAt: "2026-02-01T00:00:00.000Z",
      },
      {
        id: "ORD-CANCELLED-2",
        userId: otherUser.id,
        customerName: otherUser.name,
        email: otherUser.email,
        address: "Bangalore",
        items: [{ id: PRODUCT_ID, name: "ESP32-WROOM-32D", price: 249, quantity: 1 }],
        subtotal: 249,
        gstAmount: 45,
        shippingFee: 0,
        grandTotal: 294,
        status: "CANCELLED",
        paymentStatus: "REFUNDED",
        createdAt: "2026-02-02T00:00:00.000Z",
      },
      {
        id: "ORD-GUEST-3",
        userId: null,
        customerName: "Real Guest",
        email: unverifiedEmailUser.email,
        address: "Pune",
        items: [{ id: PRODUCT_ID, name: "ESP32-WROOM-32D", price: 249, quantity: 1 }],
        subtotal: 249,
        gstAmount: 45,
        shippingFee: 0,
        grandTotal: 294,
        status: "PAID",
        paymentStatus: "CAPTURED",
        createdAt: "2026-02-03T00:00:00.000Z",
      }
    );
  });

  it("rejects unauthenticated review submission with 401", async () => {
    const req = new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rating: 5,
        title: "Great board",
        comment: "Works cleanly with Arduino IDE and ESP-IDF.",
      }),
    });

    const res = await POST(req, { params: Promise.resolve({ id: PRODUCT_ID }) });
    expect(res.status).toBe(401);
  });

  it("validates rating and comment length on POST", async () => {
    const cookie = await cookieForUser(buyerUser);
    const req = new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({
        rating: 6,
        title: "Too short",
        comment: "short",
      }),
    });

    const res = await POST(req, { params: Promise.resolve({ id: PRODUCT_ID }) });
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
  });

  it("computes Verified Purchase server-side and prevents client spoofing or duplicates", async () => {
    const buyerCookie = await cookieForUser(buyerUser);
    const otherCookie = await cookieForUser(otherUser);
    const unverifiedCookie = await cookieForUser(unverifiedEmailUser);

    const buyerRes = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: buyerCookie },
        body: JSON.stringify({
          rating: 5,
          title: "Rock-solid Wi-Fi module",
          comment: "Tested on three robotics nodes with reliable BLE performance.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const buyerData = await buyerRes.json();
    expect(buyerRes.status).toBe(201);
    expect(buyerData.review.verifiedPurchase).toBe(true);
    expect(buyerData.review.isOwner).toBe(true);
    expect(buyerData.review.userId).toBeUndefined();

    const dupRes = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: buyerCookie },
        body: JSON.stringify({
          rating: 4,
          title: "Second review",
          comment: "Trying to post a second review for the same board.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    expect(dupRes.status).toBe(409);

    const otherRes = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: otherCookie },
        body: JSON.stringify({
          rating: 3,
          title: "Good specs",
          comment: "Evaluating this board for an upcoming sensor prototype.",
          verifiedPurchase: true,
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const otherData = await otherRes.json();
    expect(otherRes.status).toBe(201);
    expect(otherData.review.verifiedPurchase).toBe(false);

    const unvRes = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: unverifiedCookie },
        body: JSON.stringify({
          rating: 4,
          title: "Testing badge check",
          comment: "Email is not verified so badge should remain false.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const unvData = await unvRes.json();
    expect(unvRes.status).toBe(201);
    expect(unvData.review.verifiedPurchase).toBe(false);

    const getRes = await GET(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews?verifiedOnly=true`),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const getData = await getRes.json();
    expect(getRes.status).toBe(200);
    expect(getData.reviews).toHaveLength(1);
    expect(getData.reviews[0].verifiedPurchase).toBe(true);
    expect(getData.summary.totalReviews).toBe(3);
    expect(getData.summary.verifiedCount).toBe(1);
    expect(getData.summary.averageRating).toBe(4);
    expect(getData.summary.distribution[5]).toBe(1);
    expect(getData.summary.distribution[4]).toBe(1);
    expect(getData.summary.distribution[3]).toBe(1);
  });

  it("enforces strict ownership on PATCH/DELETE and allows owner edit/delete", async () => {
    const buyerCookie = await cookieForUser(buyerUser);
    const otherCookie = await cookieForUser(otherUser);
    const adminCookie = await cookieForUser(adminUser);

    const createRes = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: buyerCookie },
        body: JSON.stringify({
          rating: 4,
          title: "Solid module",
          comment: "Initial review before testing deep sleep current.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const { review } = await createRes.json();

    const blockedEdit = await PATCH(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: otherCookie },
        body: JSON.stringify({
          rating: 1,
          title: "Hijack attempt",
          comment: "Trying to overwrite someone else's review.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID, reviewId: review.id }) }
    );
    expect(blockedEdit.status).toBe(403);

    const blockedDelete = await DELETE(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews/${review.id}`, {
        method: "DELETE",
        headers: { cookie: otherCookie },
      }),
      { params: Promise.resolve({ id: PRODUCT_ID, reviewId: review.id }) }
    );
    expect(blockedDelete.status).toBe(403);

    const editRes = await PATCH(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", cookie: buyerCookie },
        body: JSON.stringify({
          rating: 5,
          title: "Updated after deep sleep test",
          comment: "Deep sleep draws under 12uA and Wi-Fi reconnects instantaneously.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID, reviewId: review.id }) }
    );
    const editData = await editRes.json();
    expect(editRes.status).toBe(200);
    expect(editData.review.rating).toBe(5);
    expect(editData.review.isEdited).toBe(true);
    expect(editData.review.verifiedPurchase).toBe(true);
    expect(editData.summary.averageRating).toBe(5);

    const delRes = await DELETE(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews/${review.id}`, {
        method: "DELETE",
        headers: { cookie: buyerCookie },
      }),
      { params: Promise.resolve({ id: PRODUCT_ID, reviewId: review.id }) }
    );
    const delData = await delRes.json();
    expect(delRes.status).toBe(200);
    expect(delData.summary.totalReviews).toBe(0);

    const secondCreate = await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: otherCookie },
        body: JSON.stringify({
          rating: 2,
          title: "Spam test",
          comment: "Created to verify admin moderation delete capability.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const { review: secondReview } = await secondCreate.json();

    const adminDel = await DELETE(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews/${secondReview.id}`, {
        method: "DELETE",
        headers: { cookie: adminCookie },
      }),
      { params: Promise.resolve({ id: PRODUCT_ID, reviewId: secondReview.id }) }
    );
    expect(adminDel.status).toBe(200);
  });

  it("supports rating filter and sorting options", async () => {
    const c1 = await cookieForUser(buyerUser);
    const c2 = await cookieForUser(otherUser);

    await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: c1 },
        body: JSON.stringify({
          rating: 5,
          title: "Five stars",
          comment: "Excellent ESP32 board with reliable RF performance.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    await POST(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: c2 },
        body: JSON.stringify({
          rating: 2,
          title: "Two stars",
          comment: "Pins arrived slightly bent in transit, otherwise works.",
        }),
      }),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );

    const lowestRes = await GET(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews?sort=lowest`),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const lowestData = await lowestRes.json();
    expect(lowestData.reviews[0].rating).toBe(2);
    expect(lowestData.reviews[1].rating).toBe(5);

    const filterRes = await GET(
      new NextRequest(`http://localhost/api/products/${PRODUCT_ID}/reviews?rating=5`),
      { params: Promise.resolve({ id: PRODUCT_ID }) }
    );
    const filterData = await filterRes.json();
    expect(filterData.reviews).toHaveLength(1);
    expect(filterData.reviews[0].title).toBe("Five stars");
  });

  it("returns 404 when fetching reviews for a nonexistent product", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/products/missing-sku-999/reviews"),
      { params: Promise.resolve({ id: "missing-sku-999" }) }
    );
    expect(res.status).toBe(404);
  });
});
