/**
 * High-Performance Client & Server 3D STL Model Mesh Parser
 * 
 * Computes exact mathematical volume (cm³) and weight (g) from 3D triangle coordinates
 * using signed tetrahedron volume integration:
 * V_tetrahedron = (v1 · (v2 × v3)) / 6.0
 */

export interface StlVolumeResult {
  isValid: boolean;
  isBinary: boolean;
  triangleCount: number;
  volumeMm3: number;
  volumeCm3: number;
  weightGrams: Record<string, number>; // weight by material
  dimensionsMm: {
    x: number;
    y: number;
    z: number;
  };
  error?: string;
}

// Material densities in grams per cubic centimeter (g/cm³)
export const MATERIAL_DENSITIES_G_CM3: Record<string, number> = {
  PLA: 1.24,
  "PLA+": 1.24,
  ABS: 1.04,
  PETG: 1.27,
  TPU: 1.21,
  Resin: 1.15,
  Nylon: 1.14,
  Polycarbonate: 1.20,
};

/**
 * Computes the exact signed volume of a tetrahedron formed by the origin (0,0,0) and a triangle (v1, v2, v3)
 */
function signedTetrahedronVolume(
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  cx: number, cy: number, cz: number
): number {
  return (
    ax * (by * cz - bz * cy) +
    ay * (bz * cx - bx * cz) +
    az * (bx * cy - by * cx)
  ) / 6.0;
}

/**
 * Parses binary or ASCII STL buffers and calculates exact geometric volume and bounding dimensions
 */
export function parseStlModel(buffer: ArrayBuffer | Buffer): StlVolumeResult {
  const byteLength = buffer.byteLength;

  if (byteLength < 84) {
    return {
      isValid: false,
      isBinary: false,
      triangleCount: 0,
      volumeMm3: 0,
      volumeCm3: 0,
      weightGrams: {},
      dimensionsMm: { x: 0, y: 0, z: 0 },
      error: "File is too small to be a valid STL model (less than 84 bytes).",
    };
  }

  // Convert Node Buffer to ArrayBuffer / DataView if needed
  let dataView: DataView;
  if (buffer instanceof ArrayBuffer) {
    dataView = new DataView(buffer);
  } else if (Buffer.isBuffer(buffer)) {
    dataView = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  } else {
    dataView = new DataView(buffer);
  }

  // 1. Check for Binary STL: Header (80 bytes) + uint32 triangle count (4 bytes)
  const triangleCount = dataView.getUint32(80, true);
  const expectedBinarySize = 84 + triangleCount * 50;

  let isBinary = false;
  if (byteLength === expectedBinarySize) {
    isBinary = true;
  } else {
    // Check if it's an ASCII STL file starting with 'solid'
    const rawArrayBuffer = buffer instanceof ArrayBuffer ? buffer : buffer.buffer;
    const rawOffset = buffer instanceof ArrayBuffer ? 0 : buffer.byteOffset;
    const headerBytes = new Uint8Array(rawArrayBuffer, rawOffset, Math.min(byteLength, 512));
    const headerStr = String.fromCharCode(...headerBytes).trim().toLowerCase();
    if (headerStr.startsWith("solid")) {
      isBinary = false;
    } else if (triangleCount > 0 && Math.abs(byteLength - expectedBinarySize) < 100) {
      // Small trailing metadata tolerance
      isBinary = true;
    }
  }

  let totalVolumeMm3 = 0;
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  if (isBinary) {
    // Process binary STL facets: 50 bytes per triangle
    // [0..11]: Normal Vector (3 x float32)
    // [12..23]: Vertex 1 (3 x float32)
    // [24..35]: Vertex 2 (3 x float32)
    // [36..47]: Vertex 3 (3 x float32)
    // [48..49]: Attribute byte count (uint16)
    let offset = 84;
    for (let i = 0; i < triangleCount; i++) {
      if (offset + 48 > byteLength) break;

      const v1x = dataView.getFloat32(offset + 12, true);
      const v1y = dataView.getFloat32(offset + 16, true);
      const v1z = dataView.getFloat32(offset + 20, true);

      const v2x = dataView.getFloat32(offset + 24, true);
      const v2y = dataView.getFloat32(offset + 28, true);
      const v2z = dataView.getFloat32(offset + 32, true);

      const v3x = dataView.getFloat32(offset + 36, true);
      const v3y = dataView.getFloat32(offset + 40, true);
      const v3z = dataView.getFloat32(offset + 44, true);

      // Bounding box tracking
      if (v1x < minX) minX = v1x; if (v1x > maxX) maxX = v1x;
      if (v2x < minX) minX = v2x; if (v2x > maxX) maxX = v2x;
      if (v3x < minX) minX = v3x; if (v3x > maxX) maxX = v3x;

      if (v1y < minY) minY = v1y; if (v1y > maxY) maxY = v1y;
      if (v2y < minY) minY = v2y; if (v2y > maxY) maxY = v2y;
      if (v3y < minY) minY = v3y; if (v3y > maxY) maxY = v3y;

      if (v1z < minZ) minZ = v1z; if (v1z > maxZ) maxZ = v1z;
      if (v2z < minZ) minZ = v2z; if (v2z > maxZ) maxZ = v2z;
      if (v3z < minZ) minZ = v3z; if (v3z > maxZ) maxZ = v3z;

      totalVolumeMm3 += signedTetrahedronVolume(v1x, v1y, v1z, v2x, v2y, v2z, v3x, v3y, v3z);
      offset += 50;
    }
  } else {
    // Parse ASCII STL
    const text = typeof Buffer !== "undefined" && Buffer.isBuffer(buffer)
      ? buffer.toString("utf8")
      : new TextDecoder().decode(buffer);

    const vertexRegex = /vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g;
    const vertices: [number, number, number][] = [];
    let match;

    while ((match = vertexRegex.exec(text)) !== null) {
      const x = parseFloat(match[1]);
      const y = parseFloat(match[2]);
      const z = parseFloat(match[3]);
      vertices.push([x, y, z]);

      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;

      if (vertices.length === 3) {
        const [v1, v2, v3] = vertices;
        totalVolumeMm3 += signedTetrahedronVolume(v1[0], v1[1], v1[2], v2[0], v2[1], v2[2], v3[0], v3[1], v3[2]);
        vertices.length = 0;
      }
    }
  }

  // Volume in mm³ converted to cm³ (1 cm³ = 1000 mm³)
  const absVolumeMm3 = Math.abs(totalVolumeMm3);
  const volumeCm3 = Math.round((absVolumeMm3 / 1000.0) * 100) / 100;

  // Calculate weight for all standard materials
  const weightGrams: Record<string, number> = {};
  for (const [material, density] of Object.entries(MATERIAL_DENSITIES_G_CM3)) {
    weightGrams[material] = Math.max(1, Math.round(volumeCm3 * density));
  }

  const dimX = Math.round((maxX > minX ? maxX - minX : 0) * 10) / 10;
  const dimY = Math.round((maxY > minY ? maxY - minY : 0) * 10) / 10;
  const dimZ = Math.round((maxZ > minZ ? maxZ - minZ : 0) * 10) / 10;

  return {
    isValid: true,
    isBinary,
    triangleCount: isBinary ? triangleCount : 0,
    volumeMm3: Math.round(absVolumeMm3),
    volumeCm3,
    weightGrams,
    dimensionsMm: {
      x: dimX,
      y: dimY,
      z: dimZ,
    },
  };
}
