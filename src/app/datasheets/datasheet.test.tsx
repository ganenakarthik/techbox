import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TechnicalDatasheetPage, { generateMetadata, generateStaticParams } from "./[id]/page";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Technical Datasheets (/datasheets/[id])", () => {
  it("generates static params for all catalog components", () => {
    const params = generateStaticParams();
    expect(params.length).toBe(COMPONENTS_CATALOG.length);
    expect(params[0].id).toBe(COMPONENTS_CATALOG[0].id);
  });

  it("generates accurate metadata for a component datasheet", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ id: "prt-001-arduino-uno-r3" }) });
    expect(meta.title).toContain("Arduino UNO R3");
    expect(meta.title).toContain("Datasheet");
    expect(meta.description).toContain("engineering specifications");
  });

  it("renders datasheet specs, pinouts, and electrical ratings for Arduino Uno", async () => {
    const Component = await TechnicalDatasheetPage({ params: Promise.resolve({ id: "prt-001-arduino-uno-r3" }) });
    render(Component);

    expect(screen.getByRole("heading", { name: /Arduino UNO R3/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Technical Datasheet/i)).toBeInTheDocument();
    expect(screen.getByText(/Standard Electrical & Mechanical Parameters/i)).toBeInTheDocument();
    expect(screen.getByText(/Pin Assignment & Hardware Bus Definitions/i)).toBeInTheDocument();
    expect(screen.getByText(/Absolute Maximum Electrical Ratings/i)).toBeInTheDocument();
    expect(screen.getByText(/Anti-Counterfeit Lot Traceability/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Order Part • ₹/i })).toBeInTheDocument();
  });
});
