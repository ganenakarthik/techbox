import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthContext } from "@/context/AuthContext";
import { ProductReviewsSection } from "./ProductReviewsSection";

const baseSummary = {
  averageRating: 4.5,
  totalReviews: 2,
  verifiedCount: 1,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 },
};

const sampleReviews = [
  {
    id: "REV-1",
    productId: "esp32-wroom-32d",
    authorName: "Aarav Maker",
    authorAvatar: null,
    rating: 5,
    title: "Reliable Wi-Fi module",
    comment: "Flashed cleanly via USB-UART and connected to MQTT immediately.",
    verifiedPurchase: true,
    isOwner: true,
    isEdited: false,
    createdAt: "2026-03-01T10:00:00.000Z",
    updatedAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "REV-2",
    productId: "esp32-wroom-32d",
    authorName: "Priya Labs",
    authorAvatar: null,
    rating: 4,
    title: "Good value for lab kits",
    comment: "Solid PCB silkscreen and header spacing for student builds.",
    verifiedPurchase: false,
    isOwner: false,
    isEdited: true,
    createdAt: "2026-02-20T10:00:00.000Z",
    updatedAt: "2026-02-21T10:00:00.000Z",
  },
];

function createAuthValue(user: any = null) {
  return {
    user,
    isAdmin: user?.role === "admin",
    token: null,
    isLoading: false,
    isAuthModalOpen: false,
    authModalMode: "login" as const,
    sessionExpiredMessage: null,
    openAuthModal: vi.fn(),
    closeAuthModal: vi.fn(),
    triggerSessionExpired: vi.fn(),
    login: vi.fn(),
    signup: vi.fn(),
    logout: vi.fn(),
    updateAvatar: vi.fn(),
  };
}

describe("ProductReviewsSection", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders summary, Verified Purchase badge, and Sign In prompt for guests", async () => {
    const authValue = createAuthValue(null);
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        reviews: sampleReviews.map((r) => ({ ...r, isOwner: false })),
        summary: baseSummary,
        userReview: null,
        hasPurchased: false,
        isAdmin: false,
      }),
    }) as any;

    render(
      <AuthContext.Provider value={authValue}>
        <ProductReviewsSection productId="esp32-wroom-32d" productName="ESP32-WROOM-32D" />
      </AuthContext.Provider>
    );

    expect(await screen.findByText("Reliable Wi-Fi module")).toBeInTheDocument();
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("Verified Purchase")).toBeInTheDocument();
    expect(screen.getByText("(Edited)")).toBeInTheDocument();

    const signInBtn = screen.getByRole("button", { name: /Sign In to Write a Review/i });
    fireEvent.click(signInBtn);
    expect(authValue.openAuthModal).toHaveBeenCalledWith("login");
  });

  it("allows an authenticated verified buyer to write and submit a review directly", async () => {
    const authValue = createAuthValue({
      id: "USR-1",
      name: "Karthik Engineer",
      email: "karthik@test.in",
      role: "customer",
    });

    const onSummaryChange = vi.fn();
    let submitted = false;
    global.fetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        submitted = true;
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            review: { ...sampleReviews[0], id: "REV-NEW", title: "Super stable" },
            summary: { ...baseSummary, totalReviews: 1, averageRating: 5 },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          reviews: submitted
            ? [{ ...sampleReviews[0], id: "REV-NEW", title: "Super stable" }]
            : [],
          summary: submitted
            ? { averageRating: 5, totalReviews: 1, verifiedCount: 1, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 } }
            : { averageRating: 0, totalReviews: 0, verifiedCount: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
          userReview: submitted ? { ...sampleReviews[0], id: "REV-NEW", title: "Super stable" } : null,
          hasPurchased: true,
          isAdmin: false,
        }),
      });
    }) as any;

    render(
      <AuthContext.Provider value={authValue}>
        <ProductReviewsSection
          productId="esp32-wroom-32d"
          productName="ESP32-WROOM-32D"
          onSummaryChange={onSummaryChange}
        />
      </AuthContext.Provider>
    );

    expect(await screen.findByText(/Verified Purchase eligible/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Write a Review$/i }));

    fireEvent.click(screen.getByRole("button", { name: /Rate 5 out of 5 stars/i }));
    fireEvent.change(screen.getByLabelText(/Review Headline/i), {
      target: { value: "Super stable" },
    });
    fireEvent.change(screen.getByLabelText(/Your Review/i), {
      target: { value: "Ran continuously for 72 hours reading MQTT sensor data." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Submit Review/i }));

    await waitFor(() => {
      expect(screen.getByText(/Your review is now live/i)).toBeInTheDocument();
    });
    expect(await screen.findByText("Super stable")).toBeInTheDocument();
    expect(onSummaryChange).toHaveBeenCalledWith(
      expect.objectContaining({ totalReviews: 1, averageRating: 5 })
    );
  });

  it("allows an author to edit and delete their own review with inline confirmation", async () => {
    const authValue = createAuthValue({
      id: "USR-1",
      name: "Aarav Maker",
      email: "aarav@test.in",
      role: "customer",
    });

    let currentList = [...sampleReviews];
    global.fetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      if (init?.method === "PATCH") {
        currentList = currentList.map((r) =>
          r.id === "REV-1"
            ? { ...r, title: "Updated headline", rating: 4, isEdited: true }
            : r
        );
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, review: currentList[0], summary: baseSummary }),
        });
      }
      if (init?.method === "DELETE") {
        currentList = currentList.filter((r) => r.id !== "REV-1");
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            summary: { averageRating: 4, totalReviews: 1, verifiedCount: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 } },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          reviews: currentList,
          summary: {
            ...baseSummary,
            totalReviews: currentList.length,
          },
          userReview: currentList.find((r) => r.isOwner) || null,
          hasPurchased: true,
          isAdmin: false,
        }),
      });
    }) as any;

    render(
      <AuthContext.Provider value={authValue}>
        <ProductReviewsSection productId="esp32-wroom-32d" productName="ESP32-WROOM-32D" />
      </AuthContext.Provider>
    );

    expect(await screen.findByText("Reliable Wi-Fi module")).toBeInTheDocument();

    const editButtons = screen.getAllByRole("button", { name: /^Edit$/i });
    expect(editButtons).toHaveLength(1);
    fireEvent.click(editButtons[0]);

    const headlineInput = screen.getByLabelText(/Review Headline/i);
    fireEvent.change(headlineInput, { target: { value: "Updated headline" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

    expect(await screen.findByText("Updated headline")).toBeInTheDocument();
    expect(screen.getByText(/Your review has been updated/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Delete$/i }));
    expect(screen.getByText(/Delete this review permanently/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.queryByText("Updated headline")).toBeNull();
    });
    expect(screen.getByText(/Your review has been deleted/i)).toBeInTheDocument();
  });

  it("applies verified-only filter, star filter, and sort parameters when requested", async () => {
    const authValue = createAuthValue(null);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        reviews: sampleReviews.map((r) => ({ ...r, isOwner: false })),
        summary: baseSummary,
        userReview: null,
        hasPurchased: false,
        isAdmin: false,
      }),
    });
    global.fetch = fetchMock as any;

    render(
      <AuthContext.Provider value={authValue}>
        <ProductReviewsSection productId="esp32-wroom-32d" productName="ESP32-WROOM-32D" />
      </AuthContext.Provider>
    );

    await screen.findByText("Reliable Wi-Fi module");

    fireEvent.click(screen.getByRole("button", { name: /Verified Purchases Only/i }));
    fireEvent.click(screen.getByRole("button", { name: /Filter by 5 star reviews/i }));
    fireEvent.change(screen.getByLabelText(/Sort by:/i), { target: { value: "highest" } });

    await waitFor(() => {
      const lastUrl = String(fetchMock.mock.calls.at(-1)?.[0] || "");
      expect(lastUrl).toContain("verifiedOnly=true");
      expect(lastUrl).toContain("rating=5");
      expect(lastUrl).toContain("sort=highest");
    });
  });
});
