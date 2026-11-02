import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import { RollingNumber } from "./RollingNumber";

describe("RollingNumber", () => {
  it("renders with initial value, prefix and suffix", () => {
    render(<RollingNumber value={3} prefix="Qty: " suffix=" pcs" />);
    expect(screen.getByText("Qty:")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("pcs")).toBeInTheDocument();
  });
});
