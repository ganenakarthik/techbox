import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useVoiceSearch } from "./useVoiceSearch";

describe("useVoiceSearch Hook", () => {
  let latestInstance: any = null;

  class MockSpeechRecognition {
    continuous = false;
    interimResults = false;
    lang = "en-IN";
    onstart: (() => void) | null = null;
    onresult: ((event: any) => void) | null = null;
    onerror: ((event: any) => void) | null = null;
    onend: (() => void) | null = null;

    constructor() {
      latestInstance = this;
    }

    start() {
      if (this.onstart) this.onstart();
    }
    stop() {
      if (this.onend) this.onend();
    }
    abort() {}
  }

  beforeEach(() => {
    latestInstance = null;
    (window as any).webkitSpeechRecognition = MockSpeechRecognition;
  });

  afterEach(() => {
    delete (window as any).webkitSpeechRecognition;
    delete (window as any).SpeechRecognition;
  });

  it("detects Web Speech API support when available", () => {
    const onResult = vi.fn();
    const { result } = renderHook(() => useVoiceSearch({ onResult }));

    expect(result.current.isSupported).toBe(true);
    expect(result.current.isListening).toBe(false);
  });

  it("handles voice start and populates transcript on result", () => {
    const onResult = vi.fn();
    const { result } = renderHook(() => useVoiceSearch({ onResult }));

    act(() => {
      result.current.toggleListening();
    });

    expect(result.current.isListening).toBe(true);

    // Simulate recognition speech result event
    act(() => {
      latestInstance.onresult({
        results: [[{ transcript: "ESP32 NodeMCU" }]],
      });
    });

    expect(onResult).toHaveBeenCalledWith("ESP32 NodeMCU");
    expect(result.current.isListening).toBe(false);
  });

  it("handles error events gracefully with clear message", () => {
    const onResult = vi.fn();
    const { result } = renderHook(() => useVoiceSearch({ onResult }));

    act(() => {
      result.current.toggleListening();
    });

    // Simulate microphone permission denied error
    act(() => {
      latestInstance.onerror({ error: "not-allowed" });
    });

    expect(result.current.isListening).toBe(false);
    expect(result.current.errorMessage).toContain("Microphone access was denied");
  });

  it("shows friendly fallback message when Web Speech API is not supported", () => {
    delete (window as any).webkitSpeechRecognition;
    delete (window as any).SpeechRecognition;

    const onResult = vi.fn();
    const { result } = renderHook(() => useVoiceSearch({ onResult }));

    act(() => {
      result.current.toggleListening();
    });

    expect(result.current.isListening).toBe(false);
    expect(result.current.errorMessage).toContain("Voice search is not supported");
  });
});
