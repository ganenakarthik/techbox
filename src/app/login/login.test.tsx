import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LoginPage from "./page";
import * as AuthContextModule from "@/context/AuthContext";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("LoginPage Security Containment", () => {
  const mockLogin = vi.fn();
  const mockSignup = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: null,
      isAdmin: false,
      token: null,
      isLoading: false,
      isAuthModalOpen: false,
      authModalMode: "login",
      openAuthModal: vi.fn(),
      closeAuthModal: vi.fn(),
      login: mockLogin,
      signup: mockSignup,
      logout: vi.fn(),
      updateAvatar: vi.fn(),
      sessionExpiredMessage: null,
      triggerSessionExpired: vi.fn(),
    });
  });

  it("does not render Quick OTP tab or 6-digit code inputs", () => {
    render(<LoginPage />);

    // Quick OTP tab must NOT be present
    expect(screen.queryByText(/Quick OTP/i)).toBeNull();
    expect(screen.queryByText(/Instant OTP/i)).toBeNull();
    expect(screen.queryByText(/Send Verification Code/i)).toBeNull();
    expect(screen.queryByText(/6-Digit Verification Code/i)).toBeNull();

    // Only "Sign In" and "Register" mode tabs
    expect(screen.getByRole("button", { name: "Sign In" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Register" })).toBeDefined();
  });

  it("renders credentials inputs and Continue with Google button", () => {
    render(<LoginPage />);

    expect(screen.getByPlaceholderText(/9876543210 or name@college.edu/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeDefined();
    expect(screen.getByText(/Continue with Google/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /Sign In to Partsly/i })).toBeDefined();
  });

  it("switches to Register mode without introducing OTP elements", () => {
    render(<LoginPage />);

    const registerTab = screen.getByRole("button", { name: "Register" });
    fireEvent.click(registerTab);

    expect(screen.getByText("Create Maker Account")).toBeDefined();
    expect(screen.getByPlaceholderText(/e.g. Ganen Karthik/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/At least 8 characters/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /Create Partsly Account/i })).toBeDefined();

    // Verify still zero OTP references
    expect(screen.queryByText(/OTP/i)).toBeNull();
  });
});
