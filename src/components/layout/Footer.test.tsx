import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("Footer Component", () => {
  it("renders Indian college placeholder, accessible social links, support email, WhatsApp/Phone row, and grievance details", () => {
    render(<Footer />);

    expect(screen.getByPlaceholderText("name@college.ac.in")).toBeInTheDocument();

    const xLink = screen.getByRole("link", { name: "Partsly on X" });
    expect(xLink).toHaveAttribute("href", "https://x.com/partsly_");
    expect(xLink).toHaveAttribute("target", "_blank");
    expect(xLink).toHaveAttribute("rel", "noopener noreferrer");

    const linkedInLink = screen.getByRole("link", { name: "Partsly on LinkedIn" });
    expect(linkedInLink).toHaveAttribute("href", "https://www.linkedin.com/in/partsly-in-9b26a3446");
    expect(linkedInLink).toHaveAttribute("target", "_blank");
    expect(linkedInLink).toHaveAttribute("rel", "noopener noreferrer");

    const instagramLink = screen.getByRole("link", { name: "Partsly on Instagram" });
    expect(instagramLink).toHaveAttribute("href", "https://www.instagram.com/partsly.in");
    expect(instagramLink).toHaveAttribute("target", "_blank");
    expect(instagramLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByRole("link", { name: "support@partsly.in" })).toHaveAttribute(
      "href",
      "mailto:support@partsly.in"
    );
    expect(screen.getByText(/WhatsApp \/ Phone:/i)).toBeInTheDocument();
    expect(screen.getByText(/\+91 XXXXX XXXXX/i)).toBeInTheDocument();

    expect(screen.getByText(/Ganena Karthik/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "karthik@partsly.in" })).toHaveAttribute(
      "href",
      "mailto:karthik@partsly.in"
    );
  });
});
