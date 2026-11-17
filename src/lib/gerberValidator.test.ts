import { describe, it, expect } from "vitest";
import { validateGerberArchive, extractZipFileNames } from "./gerberValidator";

/**
 * Creates a minimal valid in-memory ZIP buffer with the specified filenames
 */
function createMockZip(fileNames: string[]): Buffer {
  const localHeaders: Buffer[] = [];
  const centralEntries: Buffer[] = [];
  let offset = 0;

  for (const name of fileNames) {
    const nameBuf = Buffer.from(name, "utf8");
    const dataBuf = Buffer.from("DUMMY_GERBER_CONTENT", "utf8");

    // Local file header: 30 bytes + nameLen + dataLen
    const local = Buffer.alloc(30 + nameBuf.length + dataBuf.length);
    local.writeUInt32LE(0x04034b50, 0); // signature
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0, 6); // flags
    local.writeUInt16LE(0, 8); // compression = 0 (stored)
    local.writeUInt16LE(0, 10); // time
    local.writeUInt16LE(0, 12); // date
    local.writeUInt32LE(0, 14); // crc32
    local.writeUInt32LE(dataBuf.length, 18); // compressed size
    local.writeUInt32LE(dataBuf.length, 22); // uncompressed size
    local.writeUInt16LE(nameBuf.length, 26); // name length
    local.writeUInt16LE(0, 28); // extra length
    nameBuf.copy(local, 30);
    dataBuf.copy(local, 30 + nameBuf.length);
    localHeaders.push(local);

    // Central Directory header: 46 bytes + nameLen
    const cd = Buffer.alloc(46 + nameBuf.length);
    cd.writeUInt32LE(0x02014b50, 0); // signature
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(0, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0, 14);
    cd.writeUInt32LE(0, 16);
    cd.writeUInt32LE(dataBuf.length, 20);
    cd.writeUInt32LE(dataBuf.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(0, 38);
    cd.writeUInt32LE(offset, 42); // local header relative offset
    nameBuf.copy(cd, 46);
    centralEntries.push(cd);

    offset += local.length;
  }

  const allLocals = Buffer.concat(localHeaders);
  const allCd = Buffer.concat(centralEntries);
  const cdOffset = allLocals.length;
  const cdSize = allCd.length;

  // End of Central Directory Record: 22 bytes
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(fileNames.length, 8);
  eocd.writeUInt16LE(fileNames.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(cdOffset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([allLocals, allCd, eocd]);
}

describe("Genuine Gerber Archive (.ZIP) Validator", () => {
  it("extracts and identifies copper, drill, mask, and outline layers from a genuine 2-layer Gerber archive", () => {
    const mockZip = createMockZip([
      "board_Top.GTL",
      "board_Bottom.GBL",
      "board_Drill.DRL",
      "board_Outline.GKO",
      "board_Top_Mask.GTS",
    ]);

    const result = validateGerberArchive(mockZip);
    expect(result.isValid).toBe(true);
    expect(result.layerCount).toBe(2);
    expect(result.hasDrillFile).toBe(true);
    expect(result.hasBoardOutline).toBe(true);
    expect(result.detectedLayers.length).toBe(5);

    const layerTypes = result.detectedLayers.map((l) => l.layerType);
    expect(layerTypes).toContain("TOP_COPPER");
    expect(layerTypes).toContain("BOTTOM_COPPER");
    expect(layerTypes).toContain("DRILL");
    expect(layerTypes).toContain("OUTLINE");
  });

  it("identifies KiCad style naming conventions (*-F_Cu.gbr, *-B_Cu.gbr, *-Edge_Cuts.gbr)", () => {
    const mockZip = createMockZip([
      "Project-F_Cu.gbr",
      "Project-B_Cu.gbr",
      "Project-Edge_Cuts.gbr",
      "Project-PTH.drl",
    ]);

    const result = validateGerberArchive(mockZip);
    expect(result.isValid).toBe(true);
    expect(result.layerCount).toBe(2);
    expect(result.hasBoardOutline).toBe(true);
    expect(result.hasDrillFile).toBe(true);
  });

  it("rejects an archive that contains no Gerber or drill files", () => {
    const nonGerberZip = createMockZip(["readme.txt", "photo.png", "code.py"]);
    const result = validateGerberArchive(nonGerberZip);

    expect(result.isValid).toBe(false);
    expect(result.error).toMatch(/No RS-274X Gerber copper layers/i);
  });
});
