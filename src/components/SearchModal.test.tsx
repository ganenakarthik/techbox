import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SearchModal } from "./SearchModal";

const pushMock = vi.fn();
const addToCartMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    addToCart: addToCartMock,
  }),
}));

describe("SearchModal Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("does not render when isOpen is false", () => {
    const { container } = render(<SearchModal isOpen={false} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders search input, recent searches, and popular departments when opened with empty query", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByPlaceholderText(/Search components/i)).toBeDefined();
    expect(screen.getByText("Recent Searches")).toBeDefined();
    expect(screen.getByText("Popular Departments")).toBeDefined();
    expect(screen.getByText("Dev Boards")).toBeDefined();
    expect(screen.getByText("Sensors")).toBeDefined();
  });

  it("executes live search and displays matching products when query is typed", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search components/i);

    fireEvent.change(input, { target: { value: "ESP32" } });

    expect(screen.getByTestId("search-matches-count")).toBeDefined();
    expect(screen.getByText(/showing/i)).toBeDefined();
    // Verify ESP32 products appear in the live results list
    expect(screen.getAllByText(/ESP32/i).length).toBeGreaterThan(0);
  });

  it("clears search query and resets to recent searches when clear button is clicked", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search components/i) as HTMLInputElement;

    fireEvent.change(input, { target: { value: "Arduino" } });
    expect(input.value).toBe("Arduino");

    const clearBtn = screen.getByTestId("search-clear-button");
    fireEvent.click(clearBtn);

    expect(input.value).toBe("");
    expect(screen.getByText("Recent Searches")).toBeDefined();
  });

  it("submits search form and navigates to catalog with query parameter", () => {
    const onClose = vi.fn();
    render(<SearchModal isOpen={true} onClose={onClose} />);
    const input = screen.getByPlaceholderText(/Search components/i);

    fireEvent.change(input, { target: { value: "Raspberry Pi" } });
    fireEvent.submit(input.closest("form")!);

    expect(pushMock).toHaveBeenCalledWith("/catalog?q=Raspberry%20Pi");
    expect(onClose).toHaveBeenCalled();

    // Verify it saved to localStorage recent searches
    const saved = JSON.parse(localStorage.getItem("partsly_recent_searches") || "[]");
    expect(saved).toContain("Raspberry Pi");
  });

  it("removes an individual recent search item when its remove button is clicked", () => {
    localStorage.setItem("partsly_recent_searches", JSON.stringify(["ESP32", "Arduino Uno", "BME280"]));
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("BME280")).toBeDefined();
    const removeBtn = screen.getByTestId("remove-recent-BME280");
    fireEvent.click(removeBtn);

    expect(screen.queryByText("BME280")).toBeNull();
    const updated = JSON.parse(localStorage.getItem("partsly_recent_searches") || "[]");
    expect(updated).not.toContain("BME280");
  });

  it("clears all recent searches when Clear All is clicked", () => {
    localStorage.setItem("partsly_recent_searches", JSON.stringify(["ESP32", "Arduino Uno"]));
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("Clear All")).toBeDefined();
    fireEvent.click(screen.getByTestId("clear-all-recent-button"));

    expect(screen.queryByText("Recent Searches")).toBeNull();
    expect(localStorage.getItem("partsly_recent_searches")).toBeNull();
  });

  it("displays empty results state with suggestions when query does not match any items", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search components/i);

    fireEvent.change(input, { target: { value: "NonExistentComponentXYZ999" } });

    expect(screen.getByTestId("search-no-results")).toBeDefined();
    expect(screen.getByText(/No matching hardware found/i)).toBeDefined();
    expect(screen.getByText(/Search Full Catalog/i)).toBeDefined();
  });

  it("supports quick add to cart from search suggestion item", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search components/i);

    fireEvent.change(input, { target: { value: "ESP32" } });

    const addButtons = screen.getAllByRole("button", { name: /quick add/i });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);

    expect(addToCartMock).toHaveBeenCalled();
  });

  it("has independent scroll container with keyboard-safe bottom clearance", () => {
    render(<SearchModal isOpen={true} onClose={vi.fn()} />);
    const scrollArea = screen.getByTestId("search-scroll-area");

    expect(scrollArea.className).toContain("overflow-y-auto");
    expect(scrollArea.className).toContain("min-h-0");
    expect(scrollArea.className).toContain("pb-32");
  });

  it("renders microphone voice search button and activates listening on tap", () => {
    class MockSpeechRecognition {
      onstart: (() => void) | null = null;
      start() {
        if (this.onstart) this.onstart();
      }
      stop() {}
      abort() {}
    }
    (window as any).webkitSpeechRecognition = MockSpeechRecognition;

    render(<SearchModal isOpen={true} onClose={vi.fn()} />);

    const micBtn = screen.getByTestId("search-mic-button");
    expect(micBtn).toBeDefined();

    fireEvent.click(micBtn);

    expect(screen.getByTestId("voice-listening-banner")).toBeDefined();
    expect(screen.getByText(/Listening... Speak component name/i)).toBeDefined();

    delete (window as any).webkitSpeechRecognition;
  });

  it("renders non-intrusive voice error notice and never blocks typed search when mic permission is denied", () => {
    class MockDeniedSpeechRecognition {
      onerror: ((e: { error: string }) => void) | null = null;
      start() {
        if (this.onerror) {
          this.onerror({ error: "not-allowed" });
        }
      }
      stop() {}
      abort() {}
    }
    (window as any).webkitSpeechRecognition = MockDeniedSpeechRecognition;

    render(<SearchModal isOpen={true} onClose={vi.fn()} />);

    // Click microphone to attempt voice search
    const micBtn = screen.getByTestId("search-mic-button");
    fireEvent.click(micBtn);

    // Verify non-intrusive error notice is rendered
    expect(screen.getByTestId("voice-error-banner")).toBeDefined();
    expect(
      screen.getByText(/Microphone access was denied. Please allow microphone permissions./i)
    ).toBeDefined();

    // Verify typed search continues to work smoothly without obstruction
    const input = screen.getByPlaceholderText(/Search components/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "ESP32" } });
    expect(input.value).toBe("ESP32");
    expect(screen.getByTestId("search-matches-count")).toBeDefined();

    delete (window as any).webkitSpeechRecognition;
  });
});
