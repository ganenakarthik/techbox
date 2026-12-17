import { describe, it, expect } from "vitest";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import {
  getDisplayManufacturer,
  isHomepageDevBoardOrShield,
  isHomepageSensor,
} from "./catalogTypes";

describe("Catalog category & brand helpers", () => {
  it("resolves actual manufacturers instead of defaulting to Partsly and falls back to Generic / OEM", () => {
    expect(
      getDisplayManufacturer({
        manufacturer: "Partsly",
        name: "TYFY 925 All-in-One Battery Charger for AA / AAA / 9V",
        specs: "Battery Chargers",
      })
    ).toBe("TYFY");

    expect(
      getDisplayManufacturer({
        manufacturer: "Partsly",
        name: "STM32F411CEU6 ARM Cortex-M4 Minimum System Development Board",
        specs: "STM Boards",
      })
    ).toBe("STMicroelectronics");

    expect(
      getDisplayManufacturer({
        manufacturer: "SmartElex",
        name: "SmartElex GPS Data Logger Shield",
      })
    ).toBe("SmartElex");

    expect(
      getDisplayManufacturer({
        manufacturer: "Partsly",
        name: "AS5600 Magnetic Rotary Encoder Sensor Module",
        specs: "Magnetic/Vibration Sensors",
      })
    ).toBe("Generic / OEM");

    expect(
      getDisplayManufacturer({
        manufacturer: "",
        name: "Arduino UNO SMD R3 Development Board – Compatible",
        specs: "Boards Compatible With Arduino",
      })
    ).toBe("Generic / OEM");
  });

  it("places STM32F411CEU6 in Development Boards, moves Humidifier Mist Maker out of Sensors, and filters cables/boardless kits from homepage Dev Boards", () => {
    const stm32 = COMPONENTS_CATALOG.find(
      (p) => p.id === "rc-0067-stm32f411ceu6-arm-cortex-m4-minimum-system-development-board"
    );
    expect(stm32?.category).toBe("Development Boards");
    expect(stm32?.manufacturer).toBe("STMicroelectronics");

    const humidifier = COMPONENTS_CATALOG.find(
      (p) => p.id === "rc-0061-dc-5v-usb-humidifier-and-ultrasonic-mist-maker-diy-module"
    );
    expect(humidifier?.category).toBe("Modules");

    const topDevBoards = COMPONENTS_CATALOG.filter(isHomepageDevBoardOrShield).slice(0, 8);
    expect(topDevBoards).toHaveLength(8);
    expect(topDevBoards.some((p) => /FT232RL|ACEBOTT QE207|Cable/i.test(p.name))).toBe(false);
    expect(topDevBoards.some((p) => /STM32F411CEU6/i.test(p.name))).toBe(true);

    const topSensors = COMPONENTS_CATALOG.filter(isHomepageSensor).slice(0, 8);
    expect(topSensors).toHaveLength(8);
    expect(topSensors.some((p) => /STM32F411CEU6|Humidifier|Mist Maker/i.test(p.name))).toBe(false);
  });
});
