export interface PostOfficeArea {
  name: string;
  district: string;
  state: string;
  block?: string;
  branchType?: string;
  deliveryStatus?: string;
}

export interface PincodeLookupResult {
  success: true;
  pincode: string;
  city: string;
  state: string;
  areas: PostOfficeArea[];
}

export type PincodeLookupErrorCode =
  | "INVALID_FORMAT"
  | "NOT_FOUND"
  | "UPSTREAM_ERROR";

export interface PincodeLookupError {
  success: false;
  code: PincodeLookupErrorCode;
  message: string;
}

interface RawPostalPostOffice {
  Name?: string;
  District?: string;
  State?: string;
  Block?: string;
  Region?: string;
  BranchType?: string;
  DeliveryStatus?: string;
}

interface RawPostalApiEntry {
  Message?: string;
  Status?: string;
  PostOffice?: RawPostalPostOffice[] | null;
}

const VALID_INDIA_POST_PREFIXES = new Set([
  // Delhi, Haryana, Punjab, Chandigarh, HP, J&K, Ladakh
  "11", "12", "13", "14", "15", "16", "17", "18", "19",
  // Uttar Pradesh, Uttarakhand
  "20", "21", "22", "23", "24", "25", "26", "27", "28",
  // Rajasthan, Gujarat, Daman & Diu, Dadra & Nagar Haveli
  "30", "31", "32", "33", "34", "36", "37", "38", "39",
  // Maharashtra, Goa, Madhya Pradesh, Chhattisgarh
  "40", "41", "42", "43", "44", "45", "46", "47", "48", "49",
  // Telangana, Andhra Pradesh, Karnataka
  "50", "51", "52", "53", "56", "57", "58", "59",
  // Tamil Nadu, Puducherry, Kerala, Lakshadweep
  "60", "61", "62", "63", "64", "67", "68", "69",
  // West Bengal, Sikkim, Odisha, Assam, North East India
  "70", "71", "72", "73", "74", "75", "76", "77", "78", "79",
  // Bihar, Jharkhand
  "80", "81", "82", "83", "84", "85",
]);

const SYNTHETIC_INVALID_PINS = new Set([
  "111111",
  "222222",
  "333333",
  "444444",
  "555555",
  "666666",
  "777777",
  "888888",
  "123456",
  "654321",
]);

export function sanitizePincodeInput(raw: string): string {
  return (raw || "").replace(/\D/g, "").slice(0, 6);
}

export function isValidIndianPincode(raw: string): boolean {
  const cleanPin = (raw || "").trim();
  if (!/^[1-8][0-9]{5}$/.test(cleanPin)) return false;
  if (SYNTHETIC_INVALID_PINS.has(cleanPin)) return false;
  return VALID_INDIA_POST_PREFIXES.has(cleanPin.substring(0, 2));
}

function cleanField(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.toUpperCase() === "NA") return "";
  return trimmed;
}

/**
 * Strictly parses the response array from https://api.postalpincode.in/pincode/{pin}.
 * Returns null if the pincode was not found or the payload is invalid.
 */
export function parsePostalApiResponse(
  data: unknown,
  pincode: string
): PincodeLookupResult | null {
  if (!Array.isArray(data) || data.length === 0) return null;

  const first = data[0] as RawPostalApiEntry | null;
  if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice)) {
    return null;
  }

  const seen = new Set<string>();
  const areas: PostOfficeArea[] = [];

  for (const po of first.PostOffice) {
    if (!po || typeof po !== "object") continue;
    const name = cleanField(po.Name);
    const district = cleanField(po.District) || cleanField(po.Block) || cleanField(po.Region);
    const state = cleanField(po.State);
    if (!name && !district && !state) continue;

    const dedupeKey = `${name.toLowerCase()}|${district.toLowerCase()}|${state.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    areas.push({
      name: name || district,
      district,
      state,
      ...(cleanField(po.Block) ? { block: cleanField(po.Block) } : {}),
      ...(cleanField(po.BranchType) ? { branchType: cleanField(po.BranchType) } : {}),
      ...(cleanField(po.DeliveryStatus) ? { deliveryStatus: cleanField(po.DeliveryStatus) } : {}),
    });
  }

  if (areas.length === 0) return null;

  const primary = areas[0];
  const city =
    primary.district ||
    areas.find((a) => a.district)?.district ||
    primary.block ||
    "";
  const state = primary.state || areas.find((a) => a.state)?.state || "";

  if (!city && !state) return null;

  return {
    success: true,
    pincode,
    city,
    state,
    areas,
  };
}

export class PincodeRequestError extends Error {
  code: PincodeLookupErrorCode;

  constructor(code: PincodeLookupErrorCode, message: string) {
    super(message);
    this.name = "PincodeRequestError";
    this.code = code;
  }
}

/**
 * Fetches address details for a 6-digit Indian pincode through our same-origin
 * `/api/pincode` proxy (avoids CSP connect-src blocks and browser CORS issues).
 */
export async function fetchPincodeAddress(
  rawPincode: string,
  signal?: AbortSignal
): Promise<PincodeLookupResult> {
  const cleanPin = (rawPincode || "").trim();
  if (!isValidIndianPincode(cleanPin)) {
    throw new PincodeRequestError(
      "INVALID_FORMAT",
      "Please enter a valid 6-digit Indian pincode."
    );
  }

  const res = await fetch(`/api/pincode?code=${encodeURIComponent(cleanPin)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  let payload: PincodeLookupResult | PincodeLookupError | null = null;
  try {
    payload = (await res.json()) as PincodeLookupResult | PincodeLookupError;
  } catch {
    throw new PincodeRequestError(
      "UPSTREAM_ERROR",
      "Unable to verify pincode right now. You can enter city and state manually."
    );
  }

  if (!res.ok || !payload || !payload.success) {
    const errPayload = payload as PincodeLookupError | null;
    if (errPayload?.code === "INVALID_FORMAT") {
      throw new PincodeRequestError(
        "INVALID_FORMAT",
        errPayload.message || "Please enter a valid 6-digit Indian pincode."
      );
    }
    if (errPayload?.code === "NOT_FOUND" || res.status === 404) {
      throw new PincodeRequestError(
        "NOT_FOUND",
        errPayload?.message || `No address found for pincode ${cleanPin}. Please check and try again.`
      );
    }
    throw new PincodeRequestError(
      "UPSTREAM_ERROR",
      errPayload?.message ||
        "Pincode lookup service is temporarily unavailable. You can enter city and state manually."
    );
  }

  return payload;
}
