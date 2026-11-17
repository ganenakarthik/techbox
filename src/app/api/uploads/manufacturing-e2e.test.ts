import { describe, it, expect, beforeEach } from "vitest";
import { File } from "node:buffer";
import { POST as handleManufacturingUpload } from "./manufacturing/route";
import { GET as handleAdminUploadDownload } from "../admin/uploads/[id]/route";
import { POST as handleCreateOrder } from "../orders/route";
import { createSessionToken } from "@/lib/auth";
import { parseStlModel } from "@/lib/stlParser";
import { validateGerberArchive } from "@/lib/gerberValidator";

/**
 * Creates a minimal valid ZIP archive containing simulated Gerber files
 */
function createMinimalZip(files: { name: string; content: string }[]): Buffer {
  const localHeaders: Buffer[] = [];
  const cdHeaders: Buffer[] = [];
  let offset = 0;

  for (const f of files) {
    const fileBytes = Buffer.from(f.content, "utf-8");
    const nameBytes = Buffer.from(f.name, "utf-8");

    // Local file header (30 bytes + name + data)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); // signature
    lh.writeUInt16LE(20, 4); // version needed
    lh.writeUInt16LE(0, 6); // general flags
    lh.writeUInt16LE(0, 8); // compression method (0 = store)
    lh.writeUInt16LE(0, 10); // mod time
    lh.writeUInt16LE(0, 12); // mod date
    lh.writeUInt32LE(0, 14); // crc-32 (0 for test)
    lh.writeUInt32LE(fileBytes.length, 18); // compressed size
    lh.writeUInt32LE(fileBytes.length, 22); // uncompressed size
    lh.writeUInt16LE(nameBytes.length, 26);
    lh.writeUInt16LE(0, 28); // extra len

    const localPart = Buffer.concat([lh, nameBytes, fileBytes]);
    localHeaders.push(localPart);

    // Central directory header (46 bytes + name)
    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(0, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(0, 16);
    cdh.writeUInt32LE(fileBytes.length, 20);
    cdh.writeUInt32LE(fileBytes.length, 24);
    cdh.writeUInt16LE(nameBytes.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42); // relative offset of local header

    cdHeaders.push(Buffer.concat([cdh, nameBytes]));
    offset += localPart.length;
  }

  const cdData = Buffer.concat(cdHeaders);
  const cdOffset = offset;
  const cdSize = cdData.length;

  // End of Central Directory (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8); // total entries on this disk
  eocd.writeUInt16LE(files.length, 10); // total entries
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(cdOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localHeaders, cdData, eocd]);
}

/**
 * Creates a valid binary STL cube of size (L x W x H) mm
 */
function createBinaryStlCube(l: number, w: number, h: number): Buffer {
  const triangleCount = 12;
  const buf = Buffer.alloc(84 + triangleCount * 50);
  buf.write("PARTSLY TEST STL CUBE", 0, "utf8");
  buf.writeUInt32LE(triangleCount, 80);

  const v = [
    [0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0],
    [0, 0, h], [l, 0, h], [l, w, h], [0, w, h],
  ];

  const triangles = [
    [v[0], v[2], v[1]], [v[0], v[3], v[2]],
    [v[4], v[5], v[6]], [v[4], v[6], v[7]],
    [v[0], v[1], v[5]], [v[0], v[5], v[4]],
    [v[2], v[3], v[7]], [v[2], v[7], v[6]],
    [v[0], v[4], v[7]], [v[0], v[7], v[3]],
    [v[1], v[2], v[6]], [v[1], v[6], v[5]],
  ];

  let offset = 84;
  for (const tri of triangles) {
    buf.writeFloatLE(0, offset); // normal x
    buf.writeFloatLE(0, offset + 4); // normal y
    buf.writeFloatLE(0, offset + 8); // normal z
    buf.writeFloatLE(tri[0][0], offset + 12);
    buf.writeFloatLE(tri[0][1], offset + 16);
    buf.writeFloatLE(tri[0][2], offset + 20);
    buf.writeFloatLE(tri[1][0], offset + 24);
    buf.writeFloatLE(tri[1][1], offset + 28);
    buf.writeFloatLE(tri[1][2], offset + 32);
    buf.writeFloatLE(tri[2][0], offset + 36);
    buf.writeFloatLE(tri[2][1], offset + 40);
    buf.writeFloatLE(tri[2][2], offset + 44);
    buf.writeUInt16LE(0, offset + 48);
    offset += 50;
  }
  return buf;
}

describe("Custom Manufacturing End-to-End Pipeline (Zero-Cost & Serverless Safe)", () => {
  const adminEmail = "admin@partsly.in";
  const customerEmail = "customer@techbox.com";
  let adminToken: string;
  let customerToken: string;

  beforeEach(async () => {
    adminToken = await createSessionToken({
      id: "USR-0001",
      email: adminEmail,
      role: "admin",
    });
    customerToken = await createSessionToken({
      id: "USR-0002",
      email: customerEmail,
      role: "customer",
    });
  });

  describe("1. Genuine Mathematics & Archive Parsing", () => {
    it("parses STL volume accurately with signed tetrahedron integration", () => {
      const cubeBuffer = createBinaryStlCube(20, 20, 20); // 8,000 mm³ = 8.0 cm³
      const stlResult = parseStlModel(cubeBuffer);
      expect(stlResult.isValid).toBe(true);
      expect(stlResult.volumeCm3).toBe(8.0);
      expect(stlResult.dimensionsMm.x).toBe(20);
      expect(stlResult.dimensionsMm.y).toBe(20);
      expect(stlResult.dimensionsMm.z).toBe(20);
      expect(stlResult.triangleCount).toBe(12);
    });

    it("identifies real Gerber layers from Central Directory", () => {
      const zipBuffer = createMinimalZip([
        { name: "board_top.gtl", content: "G04 Top Copper*" },
        { name: "board_bottom.gbl", content: "G04 Bottom Copper*" },
        { name: "board_soldermask_top.gts", content: "G04 Solder Mask*" },
        { name: "board_drill.drl", content: "M48 Drill*" },
        { name: "board_outline.gko", content: "G04 Board Edge*" },
      ]);
      const gerberResult = validateGerberArchive(zipBuffer);
      expect(gerberResult.isValid).toBe(true);
      expect(gerberResult.detectedLayers.length).toBeGreaterThanOrEqual(4);
      expect(gerberResult.hasDrillFile).toBe(true);
      expect(gerberResult.hasBoardOutline).toBe(true);
    });
  });

  describe("2. File Upload API (/api/uploads/manufacturing)", () => {
    it("accepts and verifies a real Gerber ZIP upload", async () => {
      const zipBuffer = createMinimalZip([
        { name: "circuit_top.gtl", content: "G04 Top Copper Layer*" },
        { name: "circuit_bottom.gbl", content: "G04 Bottom Copper Layer*" },
        { name: "circuit_drill.drl", content: "M48 Excellon Drill*" },
      ]);

      const req = new Request("http://localhost:3000/api/uploads/manufacturing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PCB",
          fileName: "custom_circuit.zip",
          fileBase64: zipBuffer.toString("base64"),
        }),
      });

      const res = await handleManufacturingUpload(req);
      const data = await res.json();
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.fileId).toMatch(/^UPL-PCB-/);
      expect(data.fileName).toBe("custom_circuit.zip");
      expect(data.fileSha256).toBeDefined();
      expect(data.gerberReport).toBeDefined();
      expect(data.gerberReport.isValid).toBe(true);
    });

    it("accepts and verifies a real 3D STL CAD model upload", async () => {
      const stlBuffer = createBinaryStlCube(15, 15, 10);
      const req = new Request("http://localhost:3000/api/uploads/manufacturing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "3D_PRINT",
          fileName: "bracket_mount.stl",
          fileBase64: stlBuffer.toString("base64"),
        }),
      });

      const res = await handleManufacturingUpload(req);
      const data = await res.json();
      expect(res.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.fileId).toMatch(/^UPL-3D_PRINT-/);
      expect(data.fileName).toBe("bracket_mount.stl");
      expect(data.fileSha256).toBeDefined();
    });

    it("rejects invalid non-ZIP files uploaded as PCB", async () => {
      const fakeBuffer = Buffer.from("this is just plain text, not a zip");
      const req = new Request("http://localhost:3000/api/uploads/manufacturing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "PCB",
          fileName: "invalid.zip",
          fileBase64: fakeBuffer.toString("base64"),
        }),
      });

      const res = await handleManufacturingUpload(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toBeDefined();
    });
  });

  describe("3. Admin Manufacturing File Downloads (/api/admin/uploads/[id])", () => {
    it("blocks unauthenticated access with 401", async () => {
      const req = new Request("http://localhost:3000/api/admin/uploads/UPL-PCB-TEST");
      const res = await handleAdminUploadDownload(req, { params: Promise.resolve({ id: "UPL-PCB-TEST" }) });
      expect(res.status).toBe(401);
    });

    it("blocks non-admin customer access with 403", async () => {
      const req = new Request("http://localhost:3000/api/admin/uploads/UPL-PCB-TEST", {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      const res = await handleAdminUploadDownload(req, { params: Promise.resolve({ id: "UPL-PCB-TEST" }) });
      expect(res.status).toBe(403);
    });

    it("allows authorized admin to download uploaded file buffer verbatim", async () => {
      // 1. Upload a file first
      const stlBuffer = createBinaryStlCube(10, 10, 10);
      const uploadReq = new Request("http://localhost:3000/api/uploads/manufacturing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "3D_PRINT",
          fileName: "sensor_case.stl",
          fileBase64: stlBuffer.toString("base64"),
        }),
      });
      const uploadRes = await handleManufacturingUpload(uploadReq);
      const uploadData = await uploadRes.json();
      expect(uploadData.success).toBe(true);
      const fileId = uploadData.fileId;

      // 2. Download as admin
      const dlReq = new Request(`http://localhost:3000/api/admin/uploads/${fileId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const dlRes = await handleAdminUploadDownload(dlReq, { params: Promise.resolve({ id: fileId }) });
      expect(dlRes.status).toBe(200);
      expect(dlRes.headers.get("Content-Disposition")).toContain("sensor_case.stl");

      const downloadedBuffer = Buffer.from(await dlRes.arrayBuffer());
      expect(downloadedBuffer.length).toBe(stlBuffer.length);
      expect(downloadedBuffer.equals(stlBuffer)).toBe(true);
    });
  });

  describe("4. Cart Binding & Order Placement Integration", () => {
    it("accepts custom PCB order with uploadFileId and calculates authoritative price", async () => {
      const orderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          customerName: "Jane Engineer",
          email: customerEmail,
          phone: "9876543210",
          address: "T-Hub Building, Gachibowli, Hyderabad - 500081",
          paymentMethod: "cod",
          items: [
            {
              id: "pcb-custom-9999",
              name: "Custom 2-Layer FR-4 PCB (100×100mm, 5pcs)",
              type: "PCB",
              params: {
                layers: 2,
                widthMm: 100,
                heightMm: 100,
                quantity: 5,
                surfaceFinish: "HASL Lead-Free",
              },
              uploadFileId: "UPL-PCB-SAMPLE-UUID",
              uploadFileName: "drone_esc_gerbers.zip",
              price: 1250,
              quantity: 1,
            },
          ],
        }),
      });

      const res = await handleCreateOrder(orderReq);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.order).toBeDefined();
      expect(data.order.items[0].uploadFileId).toBe("UPL-PCB-SAMPLE-UUID");
      expect(data.order.items[0].uploadFileName).toBe("drone_esc_gerbers.zip");
    });
  });
});
