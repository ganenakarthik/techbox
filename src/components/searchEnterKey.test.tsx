import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SearchAutocomplete } from "./SearchAutocomplete";
import { SearchModal } from "./SearchModal";
import { CartProvider } from "@/context/CartContext";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Search Submission via Keyboard Enter Key", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("triggers router.push to catalog when pressing Enter in SearchAutocomplete", () => {
    render(
      <CartProvider>
        <SearchAutocomplete />
      </CartProvider>
    );

    const input = screen.getByLabelText("Search components");
    fireEvent.change(input, { target: { value: "ESP32-WROOM" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(mockPush).toHaveBeenCalledWith("/catalog?q=ESP32-WROOM&category=All%20Categories");
  });

  it("triggers router.push to catalog and closes modal when pressing Enter in SearchModal", () => {
    const handleClose = vi.fn();
    render(
      <CartProvider>
        <SearchModal isOpen={true} onClose={handleClose} />
      </CartProvider>
    );

    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "BME280" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(mockPush).toHaveBeenCalledWith("/catalog?q=BME280");
    expect(handleClose).toHaveBeenCalled();
  });
});
