import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { NetworkStatusBanner } from "./NetworkStatusBanner";

describe("NetworkStatusBanner Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing when online", () => {
    Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
    render(<NetworkStatusBanner />);
    expect(screen.queryByTestId("network-offline-banner")).toBeNull();
  });

  it("renders offline banner when browser goes offline", () => {
    render(<NetworkStatusBanner />);
    
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });

    expect(screen.getByTestId("network-offline-banner")).toBeInTheDocument();
    expect(screen.getByText(/No Internet Connection/i)).toBeInTheDocument();
  });

  it("switches to restored banner when network comes back online", () => {
    render(<NetworkStatusBanner />);

    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByTestId("network-offline-banner")).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByTestId("network-offline-banner")).toBeNull();
    expect(screen.getByTestId("network-restored-banner")).toBeInTheDocument();
    expect(screen.getByText(/Back Online/i)).toBeInTheDocument();
  });
});
