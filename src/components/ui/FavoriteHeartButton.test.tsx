import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { FavoriteHeartButton } from "./FavoriteHeartButton";

describe("FavoriteHeartButton", () => {
  it("renders properly with saved state", () => {
    const toggle = vi.fn();
    render(<FavoriteHeartButton isSaved={true} onToggle={toggle} />);
    const btn = screen.getByRole("button", { name: /Saved to Wishlist/i });
    expect(btn).toBeInTheDocument();
  });

  it("calls onToggle and initiates pop animation on click", () => {
    vi.useFakeTimers();
    try {
      const toggle = vi.fn();
      render(<FavoriteHeartButton isSaved={false} onToggle={toggle} />);
      const btn = screen.getByRole("button", { name: /Save to Wishlist/i });
      fireEvent.click(btn);
      expect(toggle).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(500);
    } finally {
      vi.useRealTimers();
    }
  });
});
