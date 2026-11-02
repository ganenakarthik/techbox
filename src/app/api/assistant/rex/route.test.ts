import { describe, it, expect, vi } from "vitest";
import { POST } from "./route";

// Mock auth & neon
vi.mock("@/lib/auth", () => ({
  getSessionUser: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/neon", () => ({
  getOrdersFromDB: vi.fn().mockResolvedValue([]),
}));

describe("Rex Assistant API Route (POST /api/assistant/rex)", () => {
  it("responds to empty query with Rex greeting", async () => {
    const req = new Request("http://localhost:3000/api/assistant/rex", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(data.reply).toContain("Rex");
    expect(data.suggestions).toBeDefined();
  });

  it("returns interactive pinout and code snippet for ESP32 wiring query", async () => {
    const req = new Request("http://localhost:3000/api/assistant/rex", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "ESP32 pinout diagram with oled and bme280 wiring" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(data.showPinout).toBe(true);
    expect(data.boardName).toContain("ESP32");
    expect(data.pinoutTable).toBeDefined();
    expect(data.codeSnippet).toBeDefined();
  });

  it("returns BOM kit for robot rover query", async () => {
    const req = new Request("http://localhost:3000/api/assistant/rex", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "BOM for obstacle robot rover" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(data.bomKit).toBeDefined();
    expect(data.bomKit.title).toContain("Robot");
    expect(data.bomKit.price).toBe(1249);
  });
});
