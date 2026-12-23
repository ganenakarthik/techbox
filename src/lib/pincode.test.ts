import { describe, it, expect, vi, afterEach } from "vitest";
import {
  sanitizePincodeInput,
  isValidIndianPincode,
  parsePostalApiResponse,
  fetchPincodeAddress,
  PincodeRequestError,
} from "./pincode";

describe("Pincode utility & response parser", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sanitizes input to at most 6 numeric digits", () => {
    expect(sanitizePincodeInput("500-001")).toBe("500001");
    expect(sanitizePincodeInput("abc56000199")).toBe("560001");
    expect(sanitizePincodeInput("  ")).toBe("");
  });

  it("validates Indian pincodes accurately", () => {
    expect(isValidIndianPincode("500001")).toBe(true);
    expect(isValidIndianPincode("560001")).toBe(true);
    expect(isValidIndianPincode("110001")).toBe(true);
    expect(isValidIndianPincode("400001")).toBe(true);
    expect(isValidIndianPincode("781001")).toBe(true);

    expect(isValidIndianPincode("")).toBe(false);
    expect(isValidIndianPincode("500")).toBe(false);
    expect(isValidIndianPincode("5000001")).toBe(false);
    expect(isValidIndianPincode("000001")).toBe(false);
    expect(isValidIndianPincode("900001")).toBe(false);
    expect(isValidIndianPincode("111111")).toBe(false);
    expect(isValidIndianPincode("123456")).toBe(false);
    expect(isValidIndianPincode("999999")).toBe(false);
    expect(isValidIndianPincode("5000a1")).toBe(false);
  });

  it("parses a single post office response accurately", () => {
    const parsed = parsePostalApiResponse(
      [
        {
          Status: "Success",
          PostOffice: [
            {
              Name: "Madhapur",
              District: "Hyderabad",
              State: "Telangana",
              Block: "Serilingampally",
              BranchType: "Sub Post Office",
            },
          ],
        },
      ],
      "500081"
    );

    expect(parsed).toEqual({
      success: true,
      pincode: "500081",
      city: "Hyderabad",
      state: "Telangana",
      areas: [
        {
          name: "Madhapur",
          district: "Hyderabad",
          state: "Telangana",
          block: "Serilingampally",
          branchType: "Sub Post Office",
        },
      ],
    });
  });

  it("returns deduplicated list of all areas when multiple post offices share a pincode", () => {
    const parsed = parsePostalApiResponse(
      [
        {
          Status: "Success",
          PostOffice: [
            { Name: "Abids", District: "Hyderabad", State: "Telangana" },
            { Name: "Nampally", District: "Hyderabad", State: "Telangana" },
            { Name: "Abids", District: "Hyderabad", State: "Telangana" },
          ],
        },
      ],
      "500001"
    );

    expect(parsed?.areas.length).toBe(2);
    expect(parsed?.areas.map((a) => a.name)).toEqual(["Abids", "Nampally"]);
    expect(parsed?.city).toBe("Hyderabad");
    expect(parsed?.state).toBe("Telangana");
  });

  it("returns null for Error, 404, empty PostOffice, or malformed responses", () => {
    expect(parsePostalApiResponse([{ Status: "Error", PostOffice: null }], "599999")).toBeNull();
    expect(parsePostalApiResponse([{ Status: "404", PostOffice: null }], "599999")).toBeNull();
    expect(parsePostalApiResponse([{ Status: "Success", PostOffice: [] }], "599999")).toBeNull();
    expect(parsePostalApiResponse({}, "500001")).toBeNull();
    expect(parsePostalApiResponse([], "500001")).toBeNull();
  });

  it("fetches via same-origin /api/pincode proxy and maps NOT_FOUND errors", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          code: "NOT_FOUND",
          message: "No address found for pincode 599999.",
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      )
    );

    await expect(fetchPincodeAddress("599999")).rejects.toMatchObject({
      name: "PincodeRequestError",
      code: "NOT_FOUND",
    } as Partial<PincodeRequestError>);

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/pincode?code=599999",
      expect.objectContaining({ method: "GET" })
    );
  });
});
