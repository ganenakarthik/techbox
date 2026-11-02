import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import { RexFormattedMessage } from "./RexFormattedMessage";

describe("RexFormattedMessage Component", () => {
  it("renders bold text without literal asterisks", () => {
    const raw = "All systems green, **Captain**! Ready to build.";
    render(<RexFormattedMessage content={raw} />);

    expect(screen.queryByText(/\*\*Captain\*\*/)).toBeNull();
    const strongElement = screen.getByText("Captain");
    expect(strongElement.tagName).toBe("STRONG");
  });

  it("renders inline code without backticks", () => {
    const raw = "Connect to `GPIO 21` and `GPIO 22` on the bus.";
    render(<RexFormattedMessage content={raw} />);

    expect(screen.queryByText(/`GPIO 21`/)).toBeNull();
    const codeElement = screen.getByText("GPIO 21");
    expect(codeElement.tagName).toBe("CODE");
  });

  it("renders section headers and bullet points cleanly", () => {
    const raw = `### Wiring Steps\n• Step 1: Wire 3V3 rail\n• Step 2: Connect GND`;
    render(<RexFormattedMessage content={raw} />);

    expect(screen.getByText("Wiring Steps")).toBeDefined();
    expect(screen.getByText("Step 1: Wire 3V3 rail")).toBeDefined();
  });
});
