import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AuthModal } from "./AuthModal";
import * as AuthContextModule from "@/context/AuthContext";

describe("AuthModal Security Containment", () => {
  const mockLogin = vi.fn();
  const mockSignup = vi.fn();
  const mockCloseAuthModal = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: null,
      isAdmin: false,
      token: null,
      isLoading: false,
      isAuthModalOpen: true,
      authModalMode: "login",
      openAuthModal: vi.fn(),
      closeAuthModal: mockCloseAuthModal,
      login: mockLogin,
      signup: mockSignup,
      logout: vi.fn(),
      updateAvatar: vi.fn(),
      sessionExpiredMessage: null,
      triggerSessionExpired: vi.fn(),
    });
  });

  it("does not render any OTP inputs, OTP buttons, or OTP mode toggles", () => {
    render(<AuthModal />);

    // Must NOT contain any OTP verification UI
    expect(screen.queryByText(/Verify Mobile OTP/i)).toBeNull();
    expect(screen.queryByText(/Sign in with OTP instead/i)).toBeNull();
    expect(screen.queryByText(/Request OTP/i)).toBeNull();
    expect(screen.queryByText(/Resend OTP/i)).toBeNull();
    expect(screen.queryByText(/6-Digit Verification Code/i)).toBeNull();

    // Must NOT contain any modal-otp-digit input elements
    const otpInput = document.getElementById("modal-otp-digit-0");
    expect(otpInput).toBeNull();
  });

  it("renders genuine credentials login inputs and Google OAuth button", () => {
    render(<AuthModal />);

    expect(screen.getAllByText("Sign In to Partsly").length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText(/Mobile number or email address/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeDefined();
    expect(screen.getByText(/Continue with Google/i)).toBeDefined();
    expect(screen.getByText(/Create an account/i)).toBeDefined();
  });

  it("switches to registration mode cleanly without OTP references", () => {
    render(<AuthModal />);

    const createAccountButton = screen.getByText("Create an account");
    fireEvent.click(createAccountButton);

    expect(screen.getByText("Create Partsly Account")).toBeDefined();
    expect(screen.getByPlaceholderText(/e.g. Aarav Sharma/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/At least 8 characters/i)).toBeDefined();
    expect(screen.getByText("Existing customer?")).toBeDefined();

    // Verify still zero OTP references
    expect(screen.queryByText(/OTP/i)).toBeNull();
  });
});
