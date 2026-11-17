import { describe, it, expect } from "vitest";
import { parseStlModel, MATERIAL_DENSITIES_G_CM3 } from "./stlParser";

/**
 * Helper to generate a valid binary STL cube of dimensions (L x W x H) mm
 * A cube has 6 faces * 2 triangles = 12 triangles.
 */
function createBinaryStlCube(l: number, w: number, h: number): Buffer {
  const triangleCount = 12;
  const buf = Buffer.alloc(84 + triangleCount * 50);

  // 80-byte header
  buf.write("PARTSLY TEST CUBE BINARY STL", 0, "utf8");
  // 4-byte triangle count
  buf.writeUInt32LE(triangleCount, 80);

  // 8 vertices of cube
  const v = [
    [0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0],
    [0, 0, h], [l, 0, h], [l, w, h], [0, w, h],
  ];

  // 12 triangles with outward normals
  const triangles = [
    // Bottom (-Z)
    [v[0], v[2], v[1]], [v[0], v[3], v[2]],
    // Top (+Z)
    [v[4], v[5], v[6]], [v[4], v[6], v[7]],
    // Front (-Y)
    [v[0], v[1], v[5]], [v[0], v[5], v[4]],
    // Back (+Y)
    [v[2], v[3], v[7]], [v[2], v[7], v[6]],
    // Left (-X)
    [v[0], v[4], v[7]], [v[0], v[7], v[3]],
    // Right (+X)
    [v[1], v[2], v[6]], [v[1], v[6], v[5]],
  ];

  let offset = 84;
  for (const tri of triangles) {
    // Normal (0, 0, 0)
    buf.writeFloatLE(0, offset);
    buf.writeFloatLE(0, offset + 4);
    buf.writeFloatLE(0, offset + 8);

    // V1
    buf.writeFloatLE(tri[0][0], offset + 12);
    buf.writeFloatLE(tri[0][1], offset + 16);
    buf.writeFloatLE(tri[0][2], offset + 20);

    // V2
    buf.writeFloatLE(tri[1][0], offset + 24);
    buf.writeFloatLE(tri[1][1], offset + 28);
    buf.writeFloatLE(tri[1][2], offset + 32);

    // V3
    buf.writeFloatLE(tri[2][0], offset + 36);
    buf.writeFloatLE(tri[2][1], offset + 40);
    buf.writeFloatLE(tri[2][2], offset + 44);

    // Attribute byte count = 0
    buf.writeUInt16LE(0, offset + 48);

    offset += 50;
  }

  return buf;
}

describe("3D STL Model Real Mesh Volume Parser", () => {
  it("computes exact mathematical volume and weight for a 10x10x10mm cube", () => {
    // 10mm x 10mm x 10mm cube:
    // Volume = 10 * 10 * 10 = 1,000 mm³ = 1.00 cm³
    // PLA Weight = 1.00 cm³ * 1.24 g/cm³ = 1.24g (~1g)
    const cubeBuffer = createBinaryStlCube(10, 10, 10);
    const result = parseStlModel(cubeBuffer);

    expect(result.isValid).toBe(true);
    expect(result.isBinary).toBe(true);
    expect(result.triangleCount).toBe(12);
    expect(result.volumeMm3).toBe(1000);
    expect(result.volumeCm3).toBe(1.0);
    expect(result.dimensionsMm.x).toBe(10);
    expect(result.dimensionsMm.y).toBe(10);
    expect(result.dimensionsMm.z).toBe(10);

    // Materials weight
    expect(result.weightGrams.PLA).toBe(1);
    expect(result.weightGrams.PETG).toBe(1);
  });

  it("computes exact volume for a larger 50x30x20mm enclosure", () => {
    // 50 * 30 * 20 = 30,000 mm³ = 30.00 cm³
    // PLA Weight = 30 * 1.24 = 37.2g (~37g)
    // ABS Weight = 30 * 1.04 = 31.2g (~31g)
    const enclosureBuffer = createBinaryStlCube(50, 30, 20);
    const result = parseStlModel(enclosureBuffer);

    expect(result.isValid).toBe(true);
    expect(result.volumeMm3).toBe(30000);
    expect(result.volumeCm3).toBe(30.0);
    expect(result.dimensionsMm.x).toBe(50);
    expect(result.dimensionsMm.y).toBe(30);
    expect(result.dimensionsMm.z).toBe(20);

    expect(result.weightGrams.PLA).toBe(37);
    expect(result.weightGrams.ABS).toBe(31);
    expect(result.weightGrams.PETG).toBe(38);
  });

  it("safely rejects corrupted or undersized STL files", () => {
    const tinyBuffer = Buffer.from("not_an_stl");
    const result = parseStlModel(tinyBuffer);

    expect(result.isValid).toBe(false);
    expect(result.error).toMatch(/too small/i);
  });
});
