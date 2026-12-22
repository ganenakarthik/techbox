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

    const whatsappLink = screen.getByRole("link", { name: "Partsly on WhatsApp" });
    expect(whatsappLink).toHaveAttribute("href", "https://wa.me/918247751290");
    expect(whatsappLink).toHaveAttribute("target", "_blank");
    expect(whatsappLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getAllByRole("link", { name: "karthik@partsly.in" }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("link", { name: "+91 8247751290" })).toHaveAttribute(
      "href",
      "tel:+918247751290"
    );
    expect(screen.getByText(/WhatsApp \/ Phone:/i)).toBeInTheDocument();

    expect(screen.getByText(/Ganena Karthik/i)).toBeInTheDocument();
  });
});
