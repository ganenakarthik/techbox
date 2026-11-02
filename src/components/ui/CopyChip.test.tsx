import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { CopyChip } from "./CopyChip";

describe("CopyChip", () => {
  it("renders with label and copies to clipboard on click", () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn(),
      },
    });

    render(<CopyChip textToCopy="PARTSLY10" />);
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("PARTSLY10");

    fireEvent.click(btn);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("PARTSLY10");
    expect(screen.getByText("Copied!")).toBeInTheDocument();
  });
});
