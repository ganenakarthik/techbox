export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  pricePerUnit: number;
}

export interface ComponentItem {
  id: string;
  name: string;
  category: "Development Boards" | "Sensors" | "Modules" | "Microcontrollers" | "Motors" | "Displays" | "Power" | "Tools & Accessories";
  manufacturer: string;
  sku: string;
  price: number;
  originalPrice: number;
  badge?: string;
  stock: string;
  inStockCount: number;
  specs: string;
  rating: number;
  reviewCount: number;
  image: string;
  datasheetUrl?: string;
  volumeTiers?: VolumeTier[];
  techSpecs: Record<string, string>;
  whatsIncluded: string[];
  compatibleWith?: string[];
  description: string;
}

export const COMPONENTS_CATALOG: ComponentItem[] = [
  {
    "id": "prt-001-arduino-uno-r3",
    "name": "Arduino UNO R3",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-001",
    "price": 549,
    "originalPrice": 799,
    "stock": "In Stock",
    "inStockCount": 310,
    "specs": "ATmega328P \u00b7 5 V board; 16 MHz",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-001-arduino-uno-r3.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-001-arduino-uno-r3.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 549
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 499.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 449.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Arduino UNO R3",
      "Type / Function": "ATmega328P",
      "Typical Voltage / Rating": "5 V board; 16 MHz",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Arduino",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Arduino UNO R3 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Arduino UNO R3 (ATmega328P) rated for 5 V board; 16 MHz. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-002-arduino-uno-r4-minima-wifi",
    "name": "Arduino UNO R4 Minima / WiFi",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-002",
    "price": 1950,
    "originalPrice": 2632,
    "stock": "In Stock",
    "inStockCount": 172,
    "specs": "Renesas RA4M1; ESP32-S3 on WiFi \u00b7 5 V board I/O; wireless module 3.3 V domain",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-002-arduino-uno-r4-minima-wifi.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-002-arduino-uno-r4-minima-wifi.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1950
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1833.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1716.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Arduino UNO R4 Minima / WiFi",
      "Type / Function": "Renesas RA4M1; ESP32-S3 on WiFi",
      "Typical Voltage / Rating": "5 V board I/O; wireless module 3.3 V domain",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Arduino",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Arduino UNO R4 Minima / WiFi (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Arduino UNO R4 Minima / WiFi (Renesas RA4M1; ESP32-S3 on WiFi) rated for 5 V board I/O; wireless module 3.3 V domain. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-003-arduino-mega-2560",
    "name": "Arduino Mega 2560",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-003",
    "price": 875,
    "originalPrice": 1181,
    "stock": "In Stock",
    "inStockCount": 183,
    "specs": "ATmega2560 \u00b7 5 V; 16 MHz",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-003-arduino-mega-2560.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-003-arduino-mega-2560.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 875
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 822.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 770.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Arduino Mega 2560",
      "Type / Function": "ATmega2560",
      "Typical Voltage / Rating": "5 V; 16 MHz",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Arduino",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Arduino Mega 2560 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Arduino Mega 2560 (ATmega2560) rated for 5 V; 16 MHz. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-004-arduino-nano-nano-every",
    "name": "Arduino Nano / Nano Every",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-004",
    "price": 350,
    "originalPrice": 473,
    "stock": "In Stock",
    "inStockCount": 194,
    "specs": "ATmega328P / ATmega4809 \u00b7 5 V typical board",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-004-arduino-nano-nano-every.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-004-arduino-nano-nano-every.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 350
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 329.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 308.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Arduino Nano / Nano Every",
      "Type / Function": "ATmega328P / ATmega4809",
      "Typical Voltage / Rating": "5 V typical board",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Arduino",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Arduino Nano / Nano Every (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Arduino Nano / Nano Every (ATmega328P / ATmega4809) rated for 5 V typical board. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-005-arduino-leonardo-micro",
    "name": "Arduino Leonardo / Micro",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-005",
    "price": 625,
    "originalPrice": 844,
    "stock": "In Stock",
    "inStockCount": 205,
    "specs": "ATmega32U4 \u00b7 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-005-arduino-leonardo-micro.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-005-arduino-leonardo-micro.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 625
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 588.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 550.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Arduino Leonardo / Micro",
      "Type / Function": "ATmega32U4",
      "Typical Voltage / Rating": "5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Arduino",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Arduino Leonardo / Micro (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Arduino Leonardo / Micro (ATmega32U4) rated for 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-006-esp8266-nodemcu-wemos-d1-mini",
    "name": "ESP8266 NodeMCU / Wemos D1 mini",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-006",
    "price": 315,
    "originalPrice": 425,
    "stock": "In Stock",
    "inStockCount": 216,
    "specs": "ESP8266EX \u00b7 3.3 V logic; board powered by USB/5 V input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-006-esp8266-nodemcu-wemos-d1-mini.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-006-esp8266-nodemcu-wemos-d1-mini.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 315
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 296.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 277.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP8266 NodeMCU / Wemos D1 mini",
      "Type / Function": "ESP8266EX",
      "Typical Voltage / Rating": "3.3 V logic; board powered by USB/5 V input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP8266 NodeMCU / Wemos D1 mini (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP8266 NodeMCU / Wemos D1 mini (ESP8266EX) rated for 3.3 V logic; board powered by USB/5 V input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-007-esp32-devkit-v1-wroom-32",
    "name": "ESP32 DevKit V1 / WROOM-32D",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-007",
    "price": 349,
    "originalPrice": 499,
    "stock": "In Stock",
    "inStockCount": 480,
    "specs": "ESP32 \u00b7 3.3 V logic; dev board commonly USB 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-007-esp32-devkit-v1-wroom-32.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-007-esp32-devkit-v1-wroom-32.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 349
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 319.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 289.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP32 DevKit V1 / WROOM-32",
      "Type / Function": "ESP32",
      "Typical Voltage / Rating": "3.3 V logic; dev board commonly USB 5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP32 DevKit V1 / WROOM-32 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP32 DevKit V1 / WROOM-32 (ESP32) rated for 3.3 V logic; dev board commonly USB 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-008-esp32-s3-devkitc",
    "name": "ESP32-S3 DevKitC",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-008",
    "price": 1100,
    "originalPrice": 1485,
    "stock": "In Stock",
    "inStockCount": 238,
    "specs": "ESP32-S3 \u00b7 3.3 V logic; USB board input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-008-esp32-s3-devkitc.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-008-esp32-s3-devkitc.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1100
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1034.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 968.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP32-S3 DevKitC",
      "Type / Function": "ESP32-S3",
      "Typical Voltage / Rating": "3.3 V logic; USB board input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP32-S3 DevKitC (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP32-S3 DevKitC (ESP32-S3) rated for 3.3 V logic; USB board input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-009-esp32-cam-ai-thinker",
    "name": "ESP32-CAM AI-Thinker",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-009",
    "price": 775,
    "originalPrice": 1046,
    "stock": "In Stock",
    "inStockCount": 249,
    "specs": "ESP32 + OV2640 camera \u00b7 3.3 V logic; board often 5 V input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-009-esp32-cam-ai-thinker.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-009-esp32-cam-ai-thinker.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 775
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 728.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 682.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP32-CAM AI-Thinker",
      "Type / Function": "ESP32 + OV2640 camera",
      "Typical Voltage / Rating": "3.3 V logic; board often 5 V input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP32-CAM AI-Thinker (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP32-CAM AI-Thinker (ESP32 + OV2640 camera) rated for 3.3 V logic; board often 5 V input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-010-raspberry-pi-pico-pico-w",
    "name": "Raspberry Pi Pico / Pico W",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-010",
    "price": 605,
    "originalPrice": 817,
    "stock": "In Stock",
    "inStockCount": 260,
    "specs": "RP2040 \u00b7 3.3 V GPIO; VSYS 1.8\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-010-raspberry-pi-pico-pico-w.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-010-raspberry-pi-pico-pico-w.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 605
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 569.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 532.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Raspberry Pi Pico / Pico W",
      "Type / Function": "RP2040",
      "Typical Voltage / Rating": "3.3 V GPIO; VSYS 1.8\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Raspberry Pi Pico / Pico W (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Raspberry Pi Pico / Pico W (RP2040) rated for 3.3 V GPIO; VSYS 1.8\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-011-raspberry-pi-pico-2-w",
    "name": "Raspberry Pi Pico 2 / W",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-011",
    "price": 610,
    "originalPrice": 824,
    "stock": "In Stock",
    "inStockCount": 271,
    "specs": "RP2350 \u00b7 3.3 V GPIO",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-011-raspberry-pi-pico-2-w.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-011-raspberry-pi-pico-2-w.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 610
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 573.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 537.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Raspberry Pi Pico 2 / W",
      "Type / Function": "RP2350",
      "Typical Voltage / Rating": "3.3 V GPIO",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Raspberry Pi Pico 2 / W (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Raspberry Pi Pico 2 / W (RP2350) rated for 3.3 V GPIO. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-012-stm32-nucleo-blue-pill",
    "name": "STM32 Nucleo / Blue Pill",
    "category": "Development Boards",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-012",
    "price": 425,
    "originalPrice": 574,
    "stock": "In Stock",
    "inStockCount": 282,
    "specs": "STM32F103 / STM32 families \u00b7 Usually 3.3 V logic; board dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-012-stm32-nucleo-blue-pill.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-012-stm32-nucleo-blue-pill.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 425
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 374.0
      }
    ],
    "techSpecs": {
      "Model / Family": "STM32 Nucleo / Blue Pill",
      "Type / Function": "STM32F103 / STM32 families",
      "Typical Voltage / Rating": "Usually 3.3 V logic; board dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "STMicroelectronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x STM32 Nucleo / Blue Pill (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine STM32 Nucleo / Blue Pill (STM32F103 / STM32 families) rated for Usually 3.3 V logic; board dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-013-teensy-40-41",
    "name": "Teensy 4.0 / 4.1",
    "category": "Development Boards",
    "manufacturer": "PJRC",
    "sku": "PRT-013",
    "price": 5400,
    "originalPrice": 7290,
    "stock": "In Stock",
    "inStockCount": 156,
    "specs": "NXP i.MX RT1062 \u00b7 3.3 V I/O",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-013-teensy-40-41.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-013-teensy-40-41.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 5400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 5076.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 4752.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Teensy 4.0 / 4.1",
      "Type / Function": "NXP i.MX RT1062",
      "Typical Voltage / Rating": "3.3 V I/O",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "PJRC",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Teensy 4.0 / 4.1 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Teensy 4.0 / 4.1 (NXP i.MX RT1062) rated for 3.3 V I/O. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-014-pic16f877a-pic18f4550",
    "name": "PIC16F877A / PIC18F4550",
    "category": "Development Boards",
    "manufacturer": "Microchip Technology",
    "sku": "PRT-014",
    "price": 400,
    "originalPrice": 540,
    "stock": "In Stock",
    "inStockCount": 167,
    "specs": "PIC MCU families \u00b7 Common 5 V designs; check exact part",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-014-pic16f877a-pic18f4550.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-014-pic16f877a-pic18f4550.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 376.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 352.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PIC16F877A / PIC18F4550",
      "Type / Function": "PIC MCU families",
      "Typical Voltage / Rating": "Common 5 V designs; check exact part",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Microchip Technology",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PIC16F877A / PIC18F4550 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PIC16F877A / PIC18F4550 (PIC MCU families) rated for Common 5 V designs; check exact part. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-015-avr-atmega328p-attiny85",
    "name": "AVR ATmega328P / ATtiny85",
    "category": "Development Boards",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-015",
    "price": 235,
    "originalPrice": 317,
    "stock": "In Stock",
    "inStockCount": 178,
    "specs": "AVR 8-bit MCU \u00b7 Depends on clock and part; often 1.8\u20135.5 V family range",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-015-avr-atmega328p-attiny85.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-015-avr-atmega328p-attiny85.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 235
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 221.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 207.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AVR ATmega328P / ATtiny85",
      "Type / Function": "AVR 8-bit MCU",
      "Typical Voltage / Rating": "Depends on clock and part; often 1.8\u20135.5 V family range",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AVR ATmega328P / ATtiny85 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AVR ATmega328P / ATtiny85 (AVR 8-bit MCU) rated for Depends on clock and part; often 1.8\u20135.5 V family range. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-016-raspberry-pi-4-5",
    "name": "Raspberry Pi 4 Model B (4GB RAM)",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-016",
    "price": 5499,
    "originalPrice": 6499,
    "stock": "In Stock",
    "inStockCount": 142,
    "specs": "Broadcom application processor \u00b7 5 V USB-C supply; GPIO 3.3 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-016-raspberry-pi-4-5.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-016-raspberry-pi-4-5.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 5499
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 5199.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 4899.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Raspberry Pi 4 / 5",
      "Type / Function": "Broadcom application processor",
      "Typical Voltage / Rating": "5 V USB-C supply; GPIO 3.3 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Raspberry Pi 4 / 5 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Raspberry Pi 4 / 5 (Broadcom application processor) rated for 5 V USB-C supply; GPIO 3.3 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-017-beaglebone-black",
    "name": "BeagleBone Black",
    "category": "Development Boards",
    "manufacturer": "BeagleBoard.org",
    "sku": "PRT-017",
    "price": 8250,
    "originalPrice": 11138,
    "stock": "In Stock",
    "inStockCount": 200,
    "specs": "AM335x \u00b7 5 V input; 3.3 V I/O",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-017-beaglebone-black.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-017-beaglebone-black.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 8250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 7755.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 7260.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BeagleBone Black",
      "Type / Function": "AM335x",
      "Typical Voltage / Rating": "5 V input; 3.3 V I/O",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "BeagleBoard.org",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BeagleBone Black (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BeagleBone Black (AM335x) rated for 5 V input; 3.3 V I/O. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-018-jetson-nano-orin-nano",
    "name": "Jetson Nano / Orin Nano",
    "category": "Development Boards",
    "manufacturer": "NVIDIA",
    "sku": "PRT-018",
    "price": 28500,
    "originalPrice": 38475,
    "stock": "In Stock",
    "inStockCount": 211,
    "specs": "NVIDIA SoC \u00b7 Board-specific supply; GPIO 3.3 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-018-jetson-nano-orin-nano.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-018-jetson-nano-orin-nano.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 28500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 26790.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 25080.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Jetson Nano / Orin Nano",
      "Type / Function": "NVIDIA SoC",
      "Typical Voltage / Rating": "Board-specific supply; GPIO 3.3 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "NVIDIA",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Jetson Nano / Orin Nano (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Jetson Nano / Orin Nano (NVIDIA SoC) rated for Board-specific supply; GPIO 3.3 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-019-rp2040-zero-xiao-rp2040",
    "name": "RP2040-Zero / XIAO RP2040",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-019",
    "price": 600,
    "originalPrice": 810,
    "stock": "In Stock",
    "inStockCount": 222,
    "specs": "RP2040 \u00b7 3.3 V GPIO",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-019-rp2040-zero-xiao-rp2040.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-019-rp2040-zero-xiao-rp2040.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 600
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 564.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 528.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RP2040-Zero / XIAO RP2040",
      "Type / Function": "RP2040",
      "Typical Voltage / Rating": "3.3 V GPIO",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RP2040-Zero / XIAO RP2040 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RP2040-Zero / XIAO RP2040 (RP2040) rated for 3.3 V GPIO. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-020-xiao-esp32-c3-c6-s3",
    "name": "XIAO ESP32-C3 / C6 / S3",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-020",
    "price": 825,
    "originalPrice": 1114,
    "stock": "In Stock",
    "inStockCount": 233,
    "specs": "Espressif ESP32 variants \u00b7 3.3 V GPIO; board input varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-020-xiao-esp32-c3-c6-s3.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-020-xiao-esp32-c3-c6-s3.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 825
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 776.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 726.0
      }
    ],
    "techSpecs": {
      "Model / Family": "XIAO ESP32-C3 / C6 / S3",
      "Type / Function": "Espressif ESP32 variants",
      "Typical Voltage / Rating": "3.3 V GPIO; board input varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Microcontrollers & Development Boards",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x XIAO ESP32-C3 / C6 / S3 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine XIAO ESP32-C3 / C6 / S3 (Espressif ESP32 variants) rated for 3.3 V GPIO; board input varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-021-dht11",
    "name": "DHT11",
    "category": "Sensors",
    "manufacturer": "Aosong Electronics",
    "sku": "PRT-021",
    "price": 85,
    "originalPrice": 115,
    "stock": "In Stock",
    "inStockCount": 244,
    "specs": "Temperature + humidity \u00b7 3.3\u20135 V module variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-021-dht11.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-021-dht11.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 85
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 80.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 75.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DHT11",
      "Type / Function": "Temperature + humidity",
      "Typical Voltage / Rating": "3.3\u20135 V module variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Aosong Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DHT11 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DHT11 (Temperature + humidity) rated for 3.3\u20135 V module variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-022-dht22-am2302",
    "name": "DHT22 / AM2302",
    "category": "Sensors",
    "manufacturer": "Aosong Electronics",
    "sku": "PRT-022",
    "price": 200,
    "originalPrice": 270,
    "stock": "In Stock",
    "inStockCount": 255,
    "specs": "Temperature + humidity \u00b7 3.3\u20135 V typical",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-022-dht22-am2302.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-022-dht22-am2302.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 200
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 188.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 176.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DHT22 / AM2302",
      "Type / Function": "Temperature + humidity",
      "Typical Voltage / Rating": "3.3\u20135 V typical",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Aosong Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DHT22 / AM2302 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DHT22 / AM2302 (Temperature + humidity) rated for 3.3\u20135 V typical. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-023-aht10-aht20-aht21",
    "name": "AHT10 / AHT20 / AHT21",
    "category": "Sensors",
    "manufacturer": "Aosong Electronics",
    "sku": "PRT-023",
    "price": 200,
    "originalPrice": 270,
    "stock": "In Stock",
    "inStockCount": 266,
    "specs": "Temperature + humidity \u00b7 2.0\u20135.5 V IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-023-aht10-aht20-aht21.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-023-aht10-aht20-aht21.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 200
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 188.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 176.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AHT10 / AHT20 / AHT21",
      "Type / Function": "Temperature + humidity",
      "Typical Voltage / Rating": "2.0\u20135.5 V IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Aosong Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AHT10 / AHT20 / AHT21 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AHT10 / AHT20 / AHT21 (Temperature + humidity) rated for 2.0\u20135.5 V IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-024-sht30-sht31-sht35",
    "name": "SHT30 / SHT31 / SHT35",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-024",
    "price": 550,
    "originalPrice": 742,
    "stock": "In Stock",
    "inStockCount": 277,
    "specs": "Temperature + humidity \u00b7 2.4\u20135.5 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-024-sht30-sht31-sht35.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-024-sht30-sht31-sht35.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 550
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 517.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 484.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SHT30 / SHT31 / SHT35",
      "Type / Function": "Temperature + humidity",
      "Typical Voltage / Rating": "2.4\u20135.5 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SHT30 / SHT31 / SHT35 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SHT30 / SHT31 / SHT35 (Temperature + humidity) rated for 2.4\u20135.5 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-025-bme280",
    "name": "BME280",
    "category": "Sensors",
    "manufacturer": "Bosch Sensortec",
    "sku": "PRT-025",
    "price": 265,
    "originalPrice": 358,
    "stock": "In Stock",
    "inStockCount": 151,
    "specs": "Temperature + humidity + pressure \u00b7 1.71\u20133.6 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-025-bme280.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-025-bme280.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 265
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 249.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 233.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BME280",
      "Type / Function": "Temperature + humidity + pressure",
      "Typical Voltage / Rating": "1.71\u20133.6 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Bosch Sensortec",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BME280 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BME280 (Temperature + humidity + pressure) rated for 1.71\u20133.6 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-026-bmp280-bmp388",
    "name": "BMP280 / BMP388",
    "category": "Sensors",
    "manufacturer": "Bosch Sensortec",
    "sku": "PRT-026",
    "price": 105,
    "originalPrice": 142,
    "stock": "In Stock",
    "inStockCount": 162,
    "specs": "Barometric pressure \u00b7 1.2/1.7\u20133.6 V depending model",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-026-bmp280-bmp388.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-026-bmp280-bmp388.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 105
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 99.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 92.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BMP280 / BMP388",
      "Type / Function": "Barometric pressure",
      "Typical Voltage / Rating": "1.2/1.7\u20133.6 V depending model",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Bosch Sensortec",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BMP280 / BMP388 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BMP280 / BMP388 (Barometric pressure) rated for 1.2/1.7\u20133.6 V depending model. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-027-bmp180",
    "name": "BMP180",
    "category": "Sensors",
    "manufacturer": "Bosch Sensortec",
    "sku": "PRT-027",
    "price": 150,
    "originalPrice": 202,
    "stock": "In Stock",
    "inStockCount": 173,
    "specs": "Barometric pressure + temperature \u00b7 1.8\u20133.6 V IC; board varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-027-bmp180.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-027-bmp180.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 150
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 141.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 132.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BMP180",
      "Type / Function": "Barometric pressure + temperature",
      "Typical Voltage / Rating": "1.8\u20133.6 V IC; board varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Bosch Sensortec",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BMP180 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BMP180 (Barometric pressure + temperature) rated for 1.8\u20133.6 V IC; board varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-028-ds18b20",
    "name": "DS18B20",
    "category": "Sensors",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-028",
    "price": 90,
    "originalPrice": 122,
    "stock": "In Stock",
    "inStockCount": 184,
    "specs": "Digital temperature \u00b7 3.0\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-028-ds18b20.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-028-ds18b20.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 90
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 85.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 79.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DS18B20",
      "Type / Function": "Digital temperature",
      "Typical Voltage / Rating": "3.0\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Maxim Integrated",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DS18B20 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DS18B20 (Digital temperature) rated for 3.0\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-029-lm35",
    "name": "LM35",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-029",
    "price": 55,
    "originalPrice": 74,
    "stock": "In Stock",
    "inStockCount": 195,
    "specs": "Analog temperature \u00b7 4\u201330 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-029-lm35.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-029-lm35.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 55
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 52.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 48.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LM35",
      "Type / Function": "Analog temperature",
      "Typical Voltage / Rating": "4\u201330 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LM35 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LM35 (Analog temperature) rated for 4\u201330 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-030-tmp36",
    "name": "TMP36",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-030",
    "price": 185,
    "originalPrice": 250,
    "stock": "In Stock",
    "inStockCount": 206,
    "specs": "Analog temperature \u00b7 2.7\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-030-tmp36.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-030-tmp36.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 185
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 174.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 163.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TMP36",
      "Type / Function": "Analog temperature",
      "Typical Voltage / Rating": "2.7\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TMP36 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TMP36 (Analog temperature) rated for 2.7\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-031-mcp9808",
    "name": "MCP9808",
    "category": "Sensors",
    "manufacturer": "Microchip Technology",
    "sku": "PRT-031",
    "price": 525,
    "originalPrice": 709,
    "stock": "In Stock",
    "inStockCount": 217,
    "specs": "Digital temperature \u00b7 2.7\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-031-mcp9808.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-031-mcp9808.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 525
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 494.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 462.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MCP9808",
      "Type / Function": "Digital temperature",
      "Typical Voltage / Rating": "2.7\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Microchip Technology",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MCP9808 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MCP9808 (Digital temperature) rated for 2.7\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-032-max6675-k-type-probe",
    "name": "MAX6675 + K-type probe",
    "category": "Sensors",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-032",
    "price": 335,
    "originalPrice": 452,
    "stock": "In Stock",
    "inStockCount": 228,
    "specs": "Thermocouple interface \u00b7 3.0\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-032-max6675-k-type-probe.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-032-max6675-k-type-probe.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 335
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 315.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 295.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MAX6675 + K-type probe",
      "Type / Function": "Thermocouple interface",
      "Typical Voltage / Rating": "3.0\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Maxim Integrated",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MAX6675 + K-type probe (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MAX6675 + K-type probe (Thermocouple interface) rated for 3.0\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-033-mlx90614",
    "name": "MLX90614",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-033",
    "price": 1200,
    "originalPrice": 1620,
    "stock": "In Stock",
    "inStockCount": 239,
    "specs": "Non-contact IR temperature \u00b7 3.3\u20135 V breakout variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-033-mlx90614.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-033-mlx90614.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1200
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1128.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1056.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MLX90614",
      "Type / Function": "Non-contact IR temperature",
      "Typical Voltage / Rating": "3.3\u20135 V breakout variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MLX90614 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MLX90614 (Non-contact IR temperature) rated for 3.3\u20135 V breakout variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-034-bh1750",
    "name": "BH1750",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-034",
    "price": 145,
    "originalPrice": 196,
    "stock": "In Stock",
    "inStockCount": 250,
    "specs": "Ambient light lux \u00b7 2.4\u20133.6 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-034-bh1750.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-034-bh1750.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 145
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 136.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 128.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BH1750",
      "Type / Function": "Ambient light lux",
      "Typical Voltage / Rating": "2.4\u20133.6 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BH1750 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BH1750 (Ambient light lux) rated for 2.4\u20133.6 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-035-tsl2561-tsl2591",
    "name": "TSL2561 / TSL2591",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-035",
    "price": 800,
    "originalPrice": 1080,
    "stock": "In Stock",
    "inStockCount": 261,
    "specs": "Ambient light \u00b7 Low-voltage IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-035-tsl2561-tsl2591.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-035-tsl2561-tsl2591.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 800
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 752.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 704.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TSL2561 / TSL2591",
      "Type / Function": "Ambient light",
      "Typical Voltage / Rating": "Low-voltage IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TSL2561 / TSL2591 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TSL2561 / TSL2591 (Ambient light) rated for Low-voltage IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-036-veml7700",
    "name": "VEML7700",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-036",
    "price": 650,
    "originalPrice": 878,
    "stock": "In Stock",
    "inStockCount": 272,
    "specs": "Ambient light \u00b7 2.5\u20133.6 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-036-veml7700.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-036-veml7700.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 650
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 611.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 572.0
      }
    ],
    "techSpecs": {
      "Model / Family": "VEML7700",
      "Type / Function": "Ambient light",
      "Typical Voltage / Rating": "2.5\u20133.6 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x VEML7700 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine VEML7700 (Ambient light) rated for 2.5\u20133.6 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-037-ldr-gl5528",
    "name": "LDR GL5528",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-037",
    "price": 13,
    "originalPrice": 19.5,
    "stock": "In Stock",
    "inStockCount": 283,
    "specs": "Photoresistor \u00b7 Passive; divider supply commonly 3.3/5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-037-ldr-gl5528.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-037-ldr-gl5528.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 13
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 12.2
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 11.4
      }
    ],
    "techSpecs": {
      "Model / Family": "LDR GL5528",
      "Type / Function": "Photoresistor",
      "Typical Voltage / Rating": "Passive; divider supply commonly 3.3/5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Environment, Temperature & Light",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LDR GL5528 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LDR GL5528 (Photoresistor) rated for Passive; divider supply commonly 3.3/5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-038-hc-sr04",
    "name": "HC-SR04",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-038",
    "price": 85,
    "originalPrice": 115,
    "stock": "In Stock",
    "inStockCount": 157,
    "specs": "Ultrasonic distance \u00b7 5 V module; echo is 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-038-hc-sr04.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-038-hc-sr04.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 85
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 80.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 75.0
      }
    ],
    "techSpecs": {
      "Model / Family": "HC-SR04",
      "Type / Function": "Ultrasonic distance",
      "Typical Voltage / Rating": "5 V module; echo is 5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x HC-SR04 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine HC-SR04 (Ultrasonic distance) rated for 5 V module; echo is 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-039-jsn-sr04t",
    "name": "JSN-SR04T",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-039",
    "price": 375,
    "originalPrice": 506,
    "stock": "In Stock",
    "inStockCount": 168,
    "specs": "Water-resistant ultrasonic \u00b7 Often 5 V; variant-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-039-jsn-sr04t.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-039-jsn-sr04t.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 375
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 352.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 330.0
      }
    ],
    "techSpecs": {
      "Model / Family": "JSN-SR04T",
      "Type / Function": "Water-resistant ultrasonic",
      "Typical Voltage / Rating": "Often 5 V; variant-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x JSN-SR04T (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine JSN-SR04T (Water-resistant ultrasonic) rated for Often 5 V; variant-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-040-us-100",
    "name": "US-100",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-040",
    "price": 350,
    "originalPrice": 473,
    "stock": "In Stock",
    "inStockCount": 179,
    "specs": "Ultrasonic distance \u00b7 3\u20135 V variants; check mode",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-040-us-100.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-040-us-100.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 350
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 329.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 308.0
      }
    ],
    "techSpecs": {
      "Model / Family": "US-100",
      "Type / Function": "Ultrasonic distance",
      "Typical Voltage / Rating": "3\u20135 V variants; check mode",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x US-100 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine US-100 (Ultrasonic distance) rated for 3\u20135 V variants; check mode. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-041-vl53l0x",
    "name": "VL53L0X",
    "category": "Sensors",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-041",
    "price": 400,
    "originalPrice": 540,
    "stock": "In Stock",
    "inStockCount": 190,
    "specs": "Time-of-flight laser distance \u00b7 2.6\u20133.5 V IC; breakout may accept 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-041-vl53l0x.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-041-vl53l0x.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 376.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 352.0
      }
    ],
    "techSpecs": {
      "Model / Family": "VL53L0X",
      "Type / Function": "Time-of-flight laser distance",
      "Typical Voltage / Rating": "2.6\u20133.5 V IC; breakout may accept 5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "STMicroelectronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x VL53L0X (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine VL53L0X (Time-of-flight laser distance) rated for 2.6\u20133.5 V IC; breakout may accept 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-042-vl53l1x-vl53l4cd",
    "name": "VL53L1X / VL53L4CD",
    "category": "Sensors",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-042",
    "price": 1000,
    "originalPrice": 1350,
    "stock": "In Stock",
    "inStockCount": 201,
    "specs": "Time-of-flight distance \u00b7 Low-voltage IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-042-vl53l1x-vl53l4cd.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-042-vl53l1x-vl53l4cd.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 940.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 880.0
      }
    ],
    "techSpecs": {
      "Model / Family": "VL53L1X / VL53L4CD",
      "Type / Function": "Time-of-flight distance",
      "Typical Voltage / Rating": "Low-voltage IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "STMicroelectronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x VL53L1X / VL53L4CD (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine VL53L1X / VL53L4CD (Time-of-flight distance) rated for Low-voltage IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-043-sharp-gp2y0a21yk0f",
    "name": "Sharp GP2Y0A21YK0F",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-043",
    "price": 675,
    "originalPrice": 911,
    "stock": "In Stock",
    "inStockCount": 212,
    "specs": "IR analog distance \u00b7 4.5\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-043-sharp-gp2y0a21yk0f.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-043-sharp-gp2y0a21yk0f.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 675
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 634.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 594.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Sharp GP2Y0A21YK0F",
      "Type / Function": "IR analog distance",
      "Typical Voltage / Rating": "4.5\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Sharp GP2Y0A21YK0F (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Sharp GP2Y0A21YK0F (IR analog distance) rated for 4.5\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-044-pir-hc-sr501",
    "name": "PIR HC-SR501",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-044",
    "price": 80,
    "originalPrice": 108,
    "stock": "In Stock",
    "inStockCount": 223,
    "specs": "Passive IR motion \u00b7 5\u201320 V module commonly",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-044-pir-hc-sr501.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-044-pir-hc-sr501.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 80
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 75.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 70.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PIR HC-SR501",
      "Type / Function": "Passive IR motion",
      "Typical Voltage / Rating": "5\u201320 V module commonly",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PIR HC-SR501 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PIR HC-SR501 (Passive IR motion) rated for 5\u201320 V module commonly. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-045-am312-mini-pir",
    "name": "AM312 mini PIR",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-045",
    "price": 135,
    "originalPrice": 182,
    "stock": "In Stock",
    "inStockCount": 234,
    "specs": "Passive IR motion \u00b7 2.7\u201312 V module variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-045-am312-mini-pir.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-045-am312-mini-pir.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 135
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 127.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 119.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AM312 mini PIR",
      "Type / Function": "Passive IR motion",
      "Typical Voltage / Rating": "2.7\u201312 V module variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AM312 mini PIR (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AM312 mini PIR (Passive IR motion) rated for 2.7\u201312 V module variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-046-rcwl-0516",
    "name": "RCWL-0516",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-046",
    "price": 100,
    "originalPrice": 135,
    "stock": "In Stock",
    "inStockCount": 245,
    "specs": "Microwave motion \u00b7 4\u201328 V module variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-046-rcwl-0516.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-046-rcwl-0516.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 100
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 94.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 88.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RCWL-0516",
      "Type / Function": "Microwave motion",
      "Typical Voltage / Rating": "4\u201328 V module variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RCWL-0516 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RCWL-0516 (Microwave motion) rated for 4\u201328 V module variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-047-mpu-6050",
    "name": "MPU-6050",
    "category": "Sensors",
    "manufacturer": "InvenSense / TDK",
    "sku": "PRT-047",
    "price": 180,
    "originalPrice": 243,
    "stock": "In Stock",
    "inStockCount": 256,
    "specs": "6-axis accelerometer + gyro \u00b7 2.375\u20133.46 V IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-047-mpu-6050.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-047-mpu-6050.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 180
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 169.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 158.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MPU-6050",
      "Type / Function": "6-axis accelerometer + gyro",
      "Typical Voltage / Rating": "2.375\u20133.46 V IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "InvenSense / TDK",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MPU-6050 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MPU-6050 (6-axis accelerometer + gyro) rated for 2.375\u20133.46 V IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-048-mpu-9250",
    "name": "MPU-9250",
    "category": "Sensors",
    "manufacturer": "InvenSense / TDK",
    "sku": "PRT-048",
    "price": 625,
    "originalPrice": 844,
    "stock": "In Stock",
    "inStockCount": 267,
    "specs": "9-axis IMU \u00b7 Low-voltage IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-048-mpu-9250.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-048-mpu-9250.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 625
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 588.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 550.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MPU-9250",
      "Type / Function": "9-axis IMU",
      "Typical Voltage / Rating": "Low-voltage IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "InvenSense / TDK",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MPU-9250 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MPU-9250 (9-axis IMU) rated for Low-voltage IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-049-icm-20948",
    "name": "ICM-20948",
    "category": "Sensors",
    "manufacturer": "InvenSense / TDK",
    "sku": "PRT-049",
    "price": 1275,
    "originalPrice": 1721,
    "stock": "In Stock",
    "inStockCount": 278,
    "specs": "9-axis IMU \u00b7 1.71\u20131.95 V IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-049-icm-20948.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-049-icm-20948.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1275
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1198.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1122.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ICM-20948",
      "Type / Function": "9-axis IMU",
      "Typical Voltage / Rating": "1.71\u20131.95 V IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "InvenSense / TDK",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ICM-20948 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ICM-20948 (9-axis IMU) rated for 1.71\u20131.95 V IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-050-adxl345",
    "name": "ADXL345",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-050",
    "price": 280,
    "originalPrice": 378,
    "stock": "In Stock",
    "inStockCount": 152,
    "specs": "3-axis accelerometer \u00b7 2.0\u20133.6 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-050-adxl345.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-050-adxl345.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 280
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 263.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 246.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ADXL345",
      "Type / Function": "3-axis accelerometer",
      "Typical Voltage / Rating": "2.0\u20133.6 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ADXL345 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ADXL345 (3-axis accelerometer) rated for 2.0\u20133.6 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-051-lis3dh-lis2dw12",
    "name": "LIS3DH / LIS2DW12",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-051",
    "price": 475,
    "originalPrice": 641,
    "stock": "In Stock",
    "inStockCount": 163,
    "specs": "3-axis accelerometer \u00b7 1.7\u20133.6 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-051-lis3dh-lis2dw12.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-051-lis3dh-lis2dw12.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 475
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 446.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 418.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LIS3DH / LIS2DW12",
      "Type / Function": "3-axis accelerometer",
      "Typical Voltage / Rating": "1.7\u20133.6 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LIS3DH / LIS2DW12 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LIS3DH / LIS2DW12 (3-axis accelerometer) rated for 1.7\u20133.6 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-052-qmc5883l-hmc5883l",
    "name": "QMC5883L / HMC5883L",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-052",
    "price": 175,
    "originalPrice": 236,
    "stock": "In Stock",
    "inStockCount": 174,
    "specs": "Magnetometer/compass \u00b7 3.3 V module common",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-052-qmc5883l-hmc5883l.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-052-qmc5883l-hmc5883l.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 175
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 164.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 154.0
      }
    ],
    "techSpecs": {
      "Model / Family": "QMC5883L / HMC5883L",
      "Type / Function": "Magnetometer/compass",
      "Typical Voltage / Rating": "3.3 V module common",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x QMC5883L / HMC5883L (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine QMC5883L / HMC5883L (Magnetometer/compass) rated for 3.3 V module common. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-053-neo-6m-neo-m8n",
    "name": "NEO-6M / NEO-M8N",
    "category": "Sensors",
    "manufacturer": "u-blox",
    "sku": "PRT-053",
    "price": 370,
    "originalPrice": 500,
    "stock": "In Stock",
    "inStockCount": 185,
    "specs": "GNSS/GPS receiver \u00b7 Module supply varies; UART logic often 3.3 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-053-neo-6m-neo-m8n.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-053-neo-6m-neo-m8n.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 370
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 348.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 326.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NEO-6M / NEO-M8N",
      "Type / Function": "GNSS/GPS receiver",
      "Typical Voltage / Rating": "Module supply varies; UART logic often 3.3 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "u-blox",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NEO-6M / NEO-M8N (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NEO-6M / NEO-M8N (GNSS/GPS receiver) rated for Module supply varies; UART logic often 3.3 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-054-as5600",
    "name": "AS5600",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-054",
    "price": 425,
    "originalPrice": 574,
    "stock": "In Stock",
    "inStockCount": 196,
    "specs": "Magnetic rotary angle \u00b7 3.3\u20135 V breakout variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-054-as5600.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-054-as5600.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 425
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 374.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AS5600",
      "Type / Function": "Magnetic rotary angle",
      "Typical Voltage / Rating": "3.3\u20135 V breakout variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AS5600 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AS5600 (Magnetic rotary angle) rated for 3.3\u20135 V breakout variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-055-ky-040",
    "name": "KY-040",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-055",
    "price": 105,
    "originalPrice": 142,
    "stock": "In Stock",
    "inStockCount": 207,
    "specs": "Rotary encoder module \u00b7 3.3\u20135 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-055-ky-040.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-055-ky-040.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 105
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 99.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 92.0
      }
    ],
    "techSpecs": {
      "Model / Family": "KY-040",
      "Type / Function": "Rotary encoder module",
      "Typical Voltage / Rating": "3.3\u20135 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x KY-040 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine KY-040 (Rotary encoder module) rated for 3.3\u20135 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-056-tcrt5000",
    "name": "TCRT5000",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-056",
    "price": 50,
    "originalPrice": 68,
    "stock": "In Stock",
    "inStockCount": 218,
    "specs": "IR reflectance sensor \u00b7 3.3\u20135 V module",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-056-tcrt5000.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-056-tcrt5000.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 50
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 47.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 44.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TCRT5000",
      "Type / Function": "IR reflectance sensor",
      "Typical Voltage / Rating": "3.3\u20135 V module",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TCRT5000 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TCRT5000 (IR reflectance sensor) rated for 3.3\u20135 V module. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-057-qre1113",
    "name": "QRE1113",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-057",
    "price": 130,
    "originalPrice": 176,
    "stock": "In Stock",
    "inStockCount": 229,
    "specs": "Reflective optical sensor \u00b7 LED current and circuit set externally",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-057-qre1113.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-057-qre1113.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 130
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 122.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 114.0
      }
    ],
    "techSpecs": {
      "Model / Family": "QRE1113",
      "Type / Function": "Reflective optical sensor",
      "Typical Voltage / Rating": "LED current and circuit set externally",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Distance, Motion & Navigation",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x QRE1113 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine QRE1113 (Reflective optical sensor) rated for LED current and circuit set externally. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-058-mq-2",
    "name": "MQ-2",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-058",
    "price": 155,
    "originalPrice": 209,
    "stock": "In Stock",
    "inStockCount": 240,
    "specs": "Smoke/LPG/flammable gas \u00b7 5 V heater; high current",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-058-mq-2.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-058-mq-2.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 155
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 146.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 136.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-2",
      "Type / Function": "Smoke/LPG/flammable gas",
      "Typical Voltage / Rating": "5 V heater; high current",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-2 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-2 (Smoke/LPG/flammable gas) rated for 5 V heater; high current. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-059-mq-3",
    "name": "MQ-3",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-059",
    "price": 155,
    "originalPrice": 209,
    "stock": "In Stock",
    "inStockCount": 251,
    "specs": "Alcohol vapour \u00b7 5 V heater",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-059-mq-3.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-059-mq-3.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 155
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 146.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 136.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-3",
      "Type / Function": "Alcohol vapour",
      "Typical Voltage / Rating": "5 V heater",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-3 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-3 (Alcohol vapour) rated for 5 V heater. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-060-mq-4",
    "name": "MQ-4",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-060",
    "price": 155,
    "originalPrice": 209,
    "stock": "In Stock",
    "inStockCount": 262,
    "specs": "Methane / natural gas \u00b7 5 V heater",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-060-mq-4.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-060-mq-4.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 155
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 146.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 136.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-4",
      "Type / Function": "Methane / natural gas",
      "Typical Voltage / Rating": "5 V heater",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-4 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-4 (Methane / natural gas) rated for 5 V heater. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-061-mq-5-mq-6",
    "name": "MQ-5 / MQ-6",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-061",
    "price": 165,
    "originalPrice": 223,
    "stock": "In Stock",
    "inStockCount": 273,
    "specs": "LPG / natural gas \u00b7 5 V heater",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-061-mq-5-mq-6.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-061-mq-5-mq-6.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 165
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 155.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 145.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-5 / MQ-6",
      "Type / Function": "LPG / natural gas",
      "Typical Voltage / Rating": "5 V heater",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-5 / MQ-6 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-5 / MQ-6 (LPG / natural gas) rated for 5 V heater. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-062-mq-7",
    "name": "MQ-7",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-062",
    "price": 205,
    "originalPrice": 277,
    "stock": "In Stock",
    "inStockCount": 284,
    "specs": "Carbon monoxide \u00b7 5 V heater with heater cycling",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-062-mq-7.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-062-mq-7.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 205
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 193.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 180.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-7",
      "Type / Function": "Carbon monoxide",
      "Typical Voltage / Rating": "5 V heater with heater cycling",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-7 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-7 (Carbon monoxide) rated for 5 V heater with heater cycling. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-063-mq-9",
    "name": "MQ-9",
    "category": "Sensors",
    "manufacturer": "Winsen Electronics",
    "sku": "PRT-063",
    "price": 235,
    "originalPrice": 317,
    "stock": "In Stock",
    "inStockCount": 158,
    "specs": "CO / combustible gas \u00b7 5 V heater with heater cycling",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-063-mq-9.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-063-mq-9.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 235
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 221.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 207.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MQ-9",
      "Type / Function": "CO / combustible gas",
      "Typical Voltage / Rating": "5 V heater with heater cycling",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Winsen Electronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MQ-9 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MQ-9 (CO / combustible gas) rated for 5 V heater with heater cycling. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-064-mics-5524",
    "name": "MiCS-5524",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-064",
    "price": 950,
    "originalPrice": 1282,
    "stock": "In Stock",
    "inStockCount": 169,
    "specs": "CO/VOC sensing \u00b7 Low-voltage sensor; breakout dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-064-mics-5524.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-064-mics-5524.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 950
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 893.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 836.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MiCS-5524",
      "Type / Function": "CO/VOC sensing",
      "Typical Voltage / Rating": "Low-voltage sensor; breakout dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MiCS-5524 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MiCS-5524 (CO/VOC sensing) rated for Low-voltage sensor; breakout dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-065-scd30-scd40-scd41",
    "name": "SCD30 / SCD40 / SCD41",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-065",
    "price": 5250,
    "originalPrice": 7088,
    "stock": "In Stock",
    "inStockCount": 180,
    "specs": "NDIR CO2 \u00b7 3.3 V interface; board dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-065-scd30-scd40-scd41.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-065-scd30-scd40-scd41.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 5250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 4935.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 4620.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SCD30 / SCD40 / SCD41",
      "Type / Function": "NDIR CO2",
      "Typical Voltage / Rating": "3.3 V interface; board dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SCD30 / SCD40 / SCD41 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SCD30 / SCD40 / SCD41 (NDIR CO2) rated for 3.3 V interface; board dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-066-mh-z19b",
    "name": "MH-Z19B",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-066",
    "price": 2500,
    "originalPrice": 3375,
    "stock": "In Stock",
    "inStockCount": 191,
    "specs": "NDIR CO2 \u00b7 5 V supply; UART/PWM",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-066-mh-z19b.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-066-mh-z19b.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2350.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2200.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MH-Z19B",
      "Type / Function": "NDIR CO2",
      "Typical Voltage / Rating": "5 V supply; UART/PWM",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MH-Z19B (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MH-Z19B (NDIR CO2) rated for 5 V supply; UART/PWM. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-067-pms5003-pms7003",
    "name": "PMS5003 / PMS7003",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-067",
    "price": 2150,
    "originalPrice": 2902,
    "stock": "In Stock",
    "inStockCount": 202,
    "specs": "Particulate matter PM1/2.5/10 \u00b7 5 V supply; UART logic check",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-067-pms5003-pms7003.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-067-pms5003-pms7003.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2150
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2021.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1892.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PMS5003 / PMS7003",
      "Type / Function": "Particulate matter PM1/2.5/10",
      "Typical Voltage / Rating": "5 V supply; UART logic check",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PMS5003 / PMS7003 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PMS5003 / PMS7003 (Particulate matter PM1/2.5/10) rated for 5 V supply; UART logic check. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-068-sds011",
    "name": "SDS011",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-068",
    "price": 2050,
    "originalPrice": 2768,
    "stock": "In Stock",
    "inStockCount": 213,
    "specs": "Particulate matter \u00b7 5 V supply; UART",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-068-sds011.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-068-sds011.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2050
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1927.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1804.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SDS011",
      "Type / Function": "Particulate matter",
      "Typical Voltage / Rating": "5 V supply; UART",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SDS011 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SDS011 (Particulate matter) rated for 5 V supply; UART. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-069-flame-sensor-module",
    "name": "Flame sensor module",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-069",
    "price": 70,
    "originalPrice": 94,
    "stock": "In Stock",
    "inStockCount": 224,
    "specs": "IR flame indication \u00b7 3.3\u20135 V module",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-069-flame-sensor-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-069-flame-sensor-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 70
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 66.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 62.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Flame sensor module",
      "Type / Function": "IR flame indication",
      "Typical Voltage / Rating": "3.3\u20135 V module",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Flame sensor module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Flame sensor module (IR flame indication) rated for 3.3\u20135 V module. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-070-ky-038-max9814",
    "name": "KY-038 / MAX9814",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-070",
    "price": 250,
    "originalPrice": 338,
    "stock": "In Stock",
    "inStockCount": 235,
    "specs": "Sound / microphone \u00b7 3.3\u20135 V module; IC dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-070-ky-038-max9814.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-070-ky-038-max9814.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 235.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 220.0
      }
    ],
    "techSpecs": {
      "Model / Family": "KY-038 / MAX9814",
      "Type / Function": "Sound / microphone",
      "Typical Voltage / Rating": "3.3\u20135 V module; IC dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x KY-038 / MAX9814 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine KY-038 / MAX9814 (Sound / microphone) rated for 3.3\u20135 V module; IC dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-071-max4466-microphone-amp",
    "name": "MAX4466 microphone amp",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-071",
    "price": 400,
    "originalPrice": 540,
    "stock": "In Stock",
    "inStockCount": 246,
    "specs": "Electret microphone amplifier \u00b7 2.4\u20135.5 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-071-max4466-microphone-amp.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-071-max4466-microphone-amp.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 376.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 352.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MAX4466 microphone amp",
      "Type / Function": "Electret microphone amplifier",
      "Typical Voltage / Rating": "2.4\u20135.5 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MAX4466 microphone amp (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MAX4466 microphone amp (Electret microphone amplifier) rated for 2.4\u20135.5 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-072-ttp223",
    "name": "TTP223",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-072",
    "price": 40,
    "originalPrice": 54,
    "stock": "In Stock",
    "inStockCount": 257,
    "specs": "Capacitive touch \u00b7 2\u20135.5 V IC/module dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-072-ttp223.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-072-ttp223.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 40
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 38.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 35.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TTP223",
      "Type / Function": "Capacitive touch",
      "Typical Voltage / Rating": "2\u20135.5 V IC/module dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TTP223 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TTP223 (Capacitive touch) rated for 2\u20135.5 V IC/module dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-073-mpr121",
    "name": "MPR121",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-073",
    "price": 575,
    "originalPrice": 776,
    "stock": "In Stock",
    "inStockCount": 268,
    "specs": "12-channel capacitive touch \u00b7 1.71\u20133.6 V IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-073-mpr121.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-073-mpr121.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 575
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 540.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 506.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MPR121",
      "Type / Function": "12-channel capacitive touch",
      "Typical Voltage / Rating": "1.71\u20133.6 V IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MPR121 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MPR121 (12-channel capacitive touch) rated for 1.71\u20133.6 V IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-074-fc-51-ir-obstacle",
    "name": "FC-51 IR obstacle",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-074",
    "price": 50,
    "originalPrice": 68,
    "stock": "In Stock",
    "inStockCount": 279,
    "specs": "IR proximity switch \u00b7 3.3\u20135 V module",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-074-fc-51-ir-obstacle.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-074-fc-51-ir-obstacle.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 50
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 47.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 44.0
      }
    ],
    "techSpecs": {
      "Model / Family": "FC-51 IR obstacle",
      "Type / Function": "IR proximity switch",
      "Typical Voltage / Rating": "3.3\u20135 V module",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x FC-51 IR obstacle (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine FC-51 IR obstacle (IR proximity switch) rated for 3.3\u20135 V module. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-075-acs712",
    "name": "ACS712",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-075",
    "price": 170,
    "originalPrice": 230,
    "stock": "In Stock",
    "inStockCount": 153,
    "specs": "Hall current sensor \u00b7 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-075-acs712.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-075-acs712.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 170
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 160.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 150.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ACS712",
      "Type / Function": "Hall current sensor",
      "Typical Voltage / Rating": "5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ACS712 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ACS712 (Hall current sensor) rated for 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-076-ina219",
    "name": "INA219",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-076",
    "price": 275,
    "originalPrice": 371,
    "stock": "In Stock",
    "inStockCount": 164,
    "specs": "Voltage/current monitor \u00b7 3.0\u20135.5 V IC; breakout varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-076-ina219.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-076-ina219.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 275
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 258.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 242.0
      }
    ],
    "techSpecs": {
      "Model / Family": "INA219",
      "Type / Function": "Voltage/current monitor",
      "Typical Voltage / Rating": "3.0\u20135.5 V IC; breakout varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x INA219 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine INA219 (Voltage/current monitor) rated for 3.0\u20135.5 V IC; breakout varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-077-ina226",
    "name": "INA226",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-077",
    "price": 500,
    "originalPrice": 675,
    "stock": "In Stock",
    "inStockCount": 175,
    "specs": "Precision current/power monitor \u00b7 2.7\u20135.5 V IC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-077-ina226.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-077-ina226.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 470.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 440.0
      }
    ],
    "techSpecs": {
      "Model / Family": "INA226",
      "Type / Function": "Precision current/power monitor",
      "Typical Voltage / Rating": "2.7\u20135.5 V IC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x INA226 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine INA226 (Precision current/power monitor) rated for 2.7\u20135.5 V IC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-078-zmpt101b",
    "name": "ZMPT101B",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-078",
    "price": 250,
    "originalPrice": 338,
    "stock": "In Stock",
    "inStockCount": 186,
    "specs": "AC voltage sensor module \u00b7 Module supply varies; isolated measurement design",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-078-zmpt101b.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-078-zmpt101b.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 235.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 220.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ZMPT101B",
      "Type / Function": "AC voltage sensor module",
      "Typical Voltage / Rating": "Module supply varies; isolated measurement design",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ZMPT101B (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ZMPT101B (AC voltage sensor module) rated for Module supply varies; isolated measurement design. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-079-voltage-divider-module",
    "name": "Voltage divider module",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-079",
    "price": 50,
    "originalPrice": 68,
    "stock": "In Stock",
    "inStockCount": 197,
    "specs": "DC voltage measurement \u00b7 Board-dependent; often up to 25 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-079-voltage-divider-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-079-voltage-divider-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 50
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 47.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 44.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Voltage divider module",
      "Type / Function": "DC voltage measurement",
      "Typical Voltage / Rating": "Board-dependent; often up to 25 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Voltage divider module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Voltage divider module (DC voltage measurement) rated for Board-dependent; often up to 25 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-080-sw-420",
    "name": "SW-420",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-080",
    "price": 55,
    "originalPrice": 74,
    "stock": "In Stock",
    "inStockCount": 208,
    "specs": "Vibration switch \u00b7 3.3\u20135 V module",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-080-sw-420.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-080-sw-420.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 55
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 52.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 48.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SW-420",
      "Type / Function": "Vibration switch",
      "Typical Voltage / Rating": "3.3\u20135 V module",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SW-420 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SW-420 (Vibration switch) rated for 3.3\u20135 V module. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-081-reed-switch-hall-a3144",
    "name": "Reed switch / Hall A3144",
    "category": "Sensors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-081",
    "price": 35,
    "originalPrice": 47,
    "stock": "In Stock",
    "inStockCount": 219,
    "specs": "Magnetic proximity \u00b7 3.3\u201324 V circuits depending board",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-081-reed-switch-hall-a3144.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-081-reed-switch-hall-a3144.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 35
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 33.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 31.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Reed switch / Hall A3144",
      "Type / Function": "Magnetic proximity",
      "Typical Voltage / Rating": "3.3\u201324 V circuits depending board",
      "Unit of Sale": "Per pc",
      "Category Domain": "Sensors - Gas, Air, Sound, Touch & Electrical",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Reed switch / Hall A3144 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Reed switch / Hall A3144 (Magnetic proximity) rated for 3.3\u201324 V circuits depending board. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-082-sg90-micro-servo",
    "name": "SG90 micro servo",
    "category": "Modules",
    "manufacturer": "TowerPro",
    "sku": "PRT-082",
    "price": 95,
    "originalPrice": 128,
    "stock": "In Stock",
    "inStockCount": 230,
    "specs": "Position servo \u00b7 4.8\u20136 V; ~1.8 kg\u00b7cm class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-082-sg90-micro-servo.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-082-sg90-micro-servo.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 95
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 89.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 84.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SG90 micro servo",
      "Type / Function": "Position servo",
      "Typical Voltage / Rating": "4.8\u20136 V; ~1.8 kg\u00b7cm class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "TowerPro",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SG90 micro servo (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SG90 micro servo (Position servo) rated for 4.8\u20136 V; ~1.8 kg\u00b7cm class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-083-mg90s-metal-gear-servo",
    "name": "MG90S metal-gear servo",
    "category": "Modules",
    "manufacturer": "TowerPro",
    "sku": "PRT-083",
    "price": 200,
    "originalPrice": 270,
    "stock": "In Stock",
    "inStockCount": 241,
    "specs": "Position servo \u00b7 4.8\u20136 V; ~2 kg\u00b7cm class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-083-mg90s-metal-gear-servo.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-083-mg90s-metal-gear-servo.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 200
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 188.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 176.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MG90S metal-gear servo",
      "Type / Function": "Position servo",
      "Typical Voltage / Rating": "4.8\u20136 V; ~2 kg\u00b7cm class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "TowerPro",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MG90S metal-gear servo (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MG90S metal-gear servo (Position servo) rated for 4.8\u20136 V; ~2 kg\u00b7cm class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-084-mg996r",
    "name": "MG996R",
    "category": "Modules",
    "manufacturer": "TowerPro",
    "sku": "PRT-084",
    "price": 345,
    "originalPrice": 466,
    "stock": "In Stock",
    "inStockCount": 252,
    "specs": "High-torque servo \u00b7 4.8\u20137.2 V; ~9\u201311 kg\u00b7cm class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-084-mg996r.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-084-mg996r.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 345
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 324.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 304.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MG996R",
      "Type / Function": "High-torque servo",
      "Typical Voltage / Rating": "4.8\u20137.2 V; ~9\u201311 kg\u00b7cm class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "TowerPro",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MG996R (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MG996R (High-torque servo) rated for 4.8\u20137.2 V; ~9\u201311 kg\u00b7cm class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-085-ds3218-20-kg-servo",
    "name": "DS3218 / 20 kg servo",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-085",
    "price": 1250,
    "originalPrice": 1688,
    "stock": "In Stock",
    "inStockCount": 263,
    "specs": "Digital metal-gear servo \u00b7 6\u20137.4 V variants; torque model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-085-ds3218-20-kg-servo.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-085-ds3218-20-kg-servo.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1175.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1100.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DS3218 / 20 kg servo",
      "Type / Function": "Digital metal-gear servo",
      "Typical Voltage / Rating": "6\u20137.4 V variants; torque model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DS3218 / 20 kg servo (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DS3218 / 20 kg servo (Digital metal-gear servo) rated for 6\u20137.4 V variants; torque model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-086-ds3235-35-kg-servo",
    "name": "DS3235 / 35 kg servo",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-086",
    "price": 2500,
    "originalPrice": 3375,
    "stock": "In Stock",
    "inStockCount": 274,
    "specs": "Digital high-torque servo \u00b7 6\u20137.4 V variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-086-ds3235-35-kg-servo.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-086-ds3235-35-kg-servo.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2350.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2200.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DS3235 / 35 kg servo",
      "Type / Function": "Digital high-torque servo",
      "Typical Voltage / Rating": "6\u20137.4 V variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DS3235 / 35 kg servo (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DS3235 / 35 kg servo (Digital high-torque servo) rated for 6\u20137.4 V variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-087-linear-servo-actuator",
    "name": "Linear servo actuator",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-087",
    "price": 6000,
    "originalPrice": 8100,
    "stock": "In Stock",
    "inStockCount": 285,
    "specs": "Linear motion \u00b7 12/24 V or servo input variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-087-linear-servo-actuator.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-087-linear-servo-actuator.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 6000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 5640.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 5280.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Linear servo actuator",
      "Type / Function": "Linear motion",
      "Typical Voltage / Rating": "12/24 V or servo input variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Linear servo actuator (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Linear servo actuator (Linear motion) rated for 12/24 V or servo input variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-088-12-v-push-pull-solenoid",
    "name": "12 V push-pull solenoid",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-088",
    "price": 400,
    "originalPrice": 540,
    "stock": "In Stock",
    "inStockCount": 159,
    "specs": "Electromagnetic actuator \u00b7 12 V nominal; current varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-088-12-v-push-pull-solenoid.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-088-12-v-push-pull-solenoid.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 376.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 352.0
      }
    ],
    "techSpecs": {
      "Model / Family": "12 V push-pull solenoid",
      "Type / Function": "Electromagnetic actuator",
      "Typical Voltage / Rating": "12 V nominal; current varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 12 V push-pull solenoid (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 12 V push-pull solenoid (Electromagnetic actuator) rated for 12 V nominal; current varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-089-24-v-solenoid-valve",
    "name": "24 V solenoid valve",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-089",
    "price": 1125,
    "originalPrice": 1519,
    "stock": "In Stock",
    "inStockCount": 170,
    "specs": "Fluid control \u00b7 12/24 V DC or AC variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-089-24-v-solenoid-valve.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-089-24-v-solenoid-valve.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1125
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1058.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 990.0
      }
    ],
    "techSpecs": {
      "Model / Family": "24 V solenoid valve",
      "Type / Function": "Fluid control",
      "Typical Voltage / Rating": "12/24 V DC or AC variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 24 V solenoid valve (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 24 V solenoid valve (Fluid control) rated for 12/24 V DC or AC variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-090-relay-srd-05vdc-sl-c",
    "name": "Relay SRD-05VDC-SL-C",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-090",
    "price": 43,
    "originalPrice": 58,
    "stock": "In Stock",
    "inStockCount": 181,
    "specs": "Electromechanical relay \u00b7 5 V coil; contact rating model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-090-relay-srd-05vdc-sl-c.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-090-relay-srd-05vdc-sl-c.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 43
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 40.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 38.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Relay SRD-05VDC-SL-C",
      "Type / Function": "Electromechanical relay",
      "Typical Voltage / Rating": "5 V coil; contact rating model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Relay SRD-05VDC-SL-C (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Relay SRD-05VDC-SL-C (Electromechanical relay) rated for 5 V coil; contact rating model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-091-relay-srd-12vdc-sl-c",
    "name": "Relay SRD-12VDC-SL-C",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-091",
    "price": 43,
    "originalPrice": 58,
    "stock": "In Stock",
    "inStockCount": 192,
    "specs": "Electromechanical relay \u00b7 12 V coil",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-091-relay-srd-12vdc-sl-c.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-091-relay-srd-12vdc-sl-c.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 43
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 40.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 38.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Relay SRD-12VDC-SL-C",
      "Type / Function": "Electromechanical relay",
      "Typical Voltage / Rating": "12 V coil",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Relay SRD-12VDC-SL-C (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Relay SRD-12VDC-SL-C (Electromechanical relay) rated for 12 V coil. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-092-ssr-10da-25da",
    "name": "SSR-10DA / 25DA",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-092",
    "price": 475,
    "originalPrice": 641,
    "stock": "In Stock",
    "inStockCount": 203,
    "specs": "Solid-state relay \u00b7 3\u201332 V DC control; AC load class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-092-ssr-10da-25da.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-092-ssr-10da-25da.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 475
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 446.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 418.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SSR-10DA / 25DA",
      "Type / Function": "Solid-state relay",
      "Typical Voltage / Rating": "3\u201332 V DC control; AC load class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SSR-10DA / 25DA (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SSR-10DA / 25DA (Solid-state relay) rated for 3\u201332 V DC control; AC load class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-093-latching-relay",
    "name": "Latching relay",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-093",
    "price": 400,
    "originalPrice": 540,
    "stock": "In Stock",
    "inStockCount": 214,
    "specs": "Bistable relay \u00b7 Coil pulse rating specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-093-latching-relay.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-093-latching-relay.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 400
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 376.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 352.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Latching relay",
      "Type / Function": "Bistable relay",
      "Typical Voltage / Rating": "Coil pulse rating specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Latching relay (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Latching relay (Bistable relay) rated for Coil pulse rating specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-094-stepper-linear-actuator",
    "name": "Stepper linear actuator",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-094",
    "price": 3000,
    "originalPrice": 4050,
    "stock": "In Stock",
    "inStockCount": 225,
    "specs": "Stepper-driven linear motion \u00b7 Motor/driver-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-094-stepper-linear-actuator.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-094-stepper-linear-actuator.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 3000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2820.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2640.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Stepper linear actuator",
      "Type / Function": "Stepper-driven linear motion",
      "Typical Voltage / Rating": "Motor/driver-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Stepper linear actuator (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Stepper linear actuator (Stepper-driven linear motion) rated for Motor/driver-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-095-pneumatic-cylinder",
    "name": "Pneumatic cylinder",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-095",
    "price": 1725,
    "originalPrice": 2329,
    "stock": "In Stock",
    "inStockCount": 236,
    "specs": "Air actuator \u00b7 Pressure-rated; not an electrical voltage device",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-095-pneumatic-cylinder.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-095-pneumatic-cylinder.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1725
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1622.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1518.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Pneumatic cylinder",
      "Type / Function": "Air actuator",
      "Typical Voltage / Rating": "Pressure-rated; not an electrical voltage device",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Pneumatic cylinder (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Pneumatic cylinder (Air actuator) rated for Pressure-rated; not an electrical voltage device. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-096-electric-linear-actuator",
    "name": "Electric linear actuator",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-096",
    "price": 4150,
    "originalPrice": 5602,
    "stock": "In Stock",
    "inStockCount": 247,
    "specs": "Screw-driven linear motion \u00b7 12/24 V common",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-096-electric-linear-actuator.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-096-electric-linear-actuator.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 4150
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 3901.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 3652.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Electric linear actuator",
      "Type / Function": "Screw-driven linear motion",
      "Typical Voltage / Rating": "12/24 V common",
      "Unit of Sale": "Per pc",
      "Category Domain": "Actuators, Relays & Solenoids",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Electric linear actuator (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Electric linear actuator (Screw-driven linear motion) rated for 12/24 V common. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-097-tt-yellow-plastic-gear-motor",
    "name": "TT yellow plastic gear motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-097",
    "price": 115,
    "originalPrice": 155,
    "stock": "In Stock",
    "inStockCount": 258,
    "specs": "Brushed DC geared \u00b7 3\u20136 V | ~100\u2013300 RPM",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-097-tt-yellow-plastic-gear-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-097-tt-yellow-plastic-gear-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 115
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 108.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 101.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TT yellow plastic gear motor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "3\u20136 V | ~100\u2013300 RPM",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TT yellow plastic gear motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TT yellow plastic gear motor (Brushed DC geared) rated for 3\u20136 V | ~100\u2013300 RPM. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-098-n20-micro-metal-gearmotor",
    "name": "N20 micro metal gearmotor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-098",
    "price": 295,
    "originalPrice": 398,
    "stock": "In Stock",
    "inStockCount": 269,
    "specs": "Brushed DC geared \u00b7 3\u201312 V variants | ~30\u20131000 RPM options",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-098-n20-micro-metal-gearmotor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-098-n20-micro-metal-gearmotor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 295
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 277.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 260.0
      }
    ],
    "techSpecs": {
      "Model / Family": "N20 micro metal gearmotor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "3\u201312 V variants | ~30\u20131000 RPM options",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x N20 micro metal gearmotor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine N20 micro metal gearmotor (Brushed DC geared) rated for 3\u201312 V variants | ~30\u20131000 RPM options. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-099-25ga-370-25mm-gearmotor",
    "name": "25GA-370 / 25mm gearmotor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-099",
    "price": 425,
    "originalPrice": 574,
    "stock": "In Stock",
    "inStockCount": 280,
    "specs": "Brushed DC geared \u00b7 6/12/24 V variants | ~30\u20131000 RPM options",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-099-25ga-370-25mm-gearmotor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-099-25ga-370-25mm-gearmotor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 425
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 374.0
      }
    ],
    "techSpecs": {
      "Model / Family": "25GA-370 / 25mm gearmotor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "6/12/24 V variants | ~30\u20131000 RPM options",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 25GA-370 / 25mm gearmotor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 25GA-370 / 25mm gearmotor (Brushed DC geared) rated for 6/12/24 V variants | ~30\u20131000 RPM options. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-100-37gb-520-37mm-gearmotor",
    "name": "37GB-520 / 37mm gearmotor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-100",
    "price": 975,
    "originalPrice": 1316,
    "stock": "In Stock",
    "inStockCount": 154,
    "specs": "Brushed DC geared \u00b7 6/12/24 V variants | ~10\u20131000 RPM options",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-100-37gb-520-37mm-gearmotor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-100-37gb-520-37mm-gearmotor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 975
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 916.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 858.0
      }
    ],
    "techSpecs": {
      "Model / Family": "37GB-520 / 37mm gearmotor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "6/12/24 V variants | ~10\u20131000 RPM options",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 37GB-520 / 37mm gearmotor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 37GB-520 / 37mm gearmotor (Brushed DC geared) rated for 6/12/24 V variants | ~10\u20131000 RPM options. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-101-jga25-370",
    "name": "JGA25-370",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-101",
    "price": 575,
    "originalPrice": 776,
    "stock": "In Stock",
    "inStockCount": 165,
    "specs": "Brushed DC geared \u00b7 6/12/24 V | ~10\u20131000 RPM options",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-101-jga25-370.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-101-jga25-370.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 575
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 540.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 506.0
      }
    ],
    "techSpecs": {
      "Model / Family": "JGA25-370",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "6/12/24 V | ~10\u20131000 RPM options",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x JGA25-370 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine JGA25-370 (Brushed DC geared) rated for 6/12/24 V | ~10\u20131000 RPM options. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-102-rs-550-rs-555",
    "name": "RS-550 / RS-555",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-102",
    "price": 425,
    "originalPrice": 574,
    "stock": "In Stock",
    "inStockCount": 176,
    "specs": "Brushed DC motor \u00b7 6\u201324 V variants | ~5,000\u201320,000 RPM unloaded",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-102-rs-550-rs-555.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-102-rs-550-rs-555.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 425
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 374.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RS-550 / RS-555",
      "Type / Function": "Brushed DC motor",
      "Typical Voltage / Rating": "6\u201324 V variants | ~5,000\u201320,000 RPM unloaded",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RS-550 / RS-555 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RS-550 / RS-555 (Brushed DC motor) rated for 6\u201324 V variants | ~5,000\u201320,000 RPM unloaded. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-103-775-dc-motor",
    "name": "775 DC motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-103",
    "price": 725,
    "originalPrice": 979,
    "stock": "In Stock",
    "inStockCount": 187,
    "specs": "Brushed DC motor \u00b7 12\u201324 V common | ~5,000\u201320,000 RPM unloaded",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-103-775-dc-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-103-775-dc-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 725
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 682.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 638.0
      }
    ],
    "techSpecs": {
      "Model / Family": "775 DC motor",
      "Type / Function": "Brushed DC motor",
      "Typical Voltage / Rating": "12\u201324 V common | ~5,000\u201320,000 RPM unloaded",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 775 DC motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 775 DC motor (Brushed DC motor) rated for 12\u201324 V common | ~5,000\u201320,000 RPM unloaded. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-104-130-hobby-motor",
    "name": "130 hobby motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-104",
    "price": 28,
    "originalPrice": 38,
    "stock": "In Stock",
    "inStockCount": 198,
    "specs": "Brushed DC motor \u00b7 1.5\u20136 V | ~5,000\u201315,000 RPM unloaded",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-104-130-hobby-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-104-130-hobby-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 28
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 26.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 25.0
      }
    ],
    "techSpecs": {
      "Model / Family": "130 hobby motor",
      "Type / Function": "Brushed DC motor",
      "Typical Voltage / Rating": "1.5\u20136 V | ~5,000\u201315,000 RPM unloaded",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 130 hobby motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 130 hobby motor (Brushed DC motor) rated for 1.5\u20136 V | ~5,000\u201315,000 RPM unloaded. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-105-12-v-300-rpm-metal-gearmotor",
    "name": "12 V 300 RPM metal gearmotor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-105",
    "price": 575,
    "originalPrice": 776,
    "stock": "In Stock",
    "inStockCount": 209,
    "specs": "Brushed DC geared \u00b7 12 V | ~300 RPM nominal class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-105-12-v-300-rpm-metal-gearmotor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-105-12-v-300-rpm-metal-gearmotor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 575
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 540.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 506.0
      }
    ],
    "techSpecs": {
      "Model / Family": "12 V 300 RPM metal gearmotor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "12 V | ~300 RPM nominal class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 12 V 300 RPM metal gearmotor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 12 V 300 RPM metal gearmotor (Brushed DC geared) rated for 12 V | ~300 RPM nominal class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-106-12-v-100-rpm-gearmotor",
    "name": "12 V 100 RPM gearmotor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-106",
    "price": 575,
    "originalPrice": 776,
    "stock": "In Stock",
    "inStockCount": 220,
    "specs": "Brushed DC geared \u00b7 12 V | ~100 RPM nominal class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-106-12-v-100-rpm-gearmotor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-106-12-v-100-rpm-gearmotor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 575
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 540.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 506.0
      }
    ],
    "techSpecs": {
      "Model / Family": "12 V 100 RPM gearmotor",
      "Type / Function": "Brushed DC geared",
      "Typical Voltage / Rating": "12 V | ~100 RPM nominal class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 12 V 100 RPM gearmotor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 12 V 100 RPM gearmotor (Brushed DC geared) rated for 12 V | ~100 RPM nominal class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-107-sg90-mg996r",
    "name": "SG90 / MG996R",
    "category": "Motors",
    "manufacturer": "TowerPro",
    "sku": "PRT-107",
    "price": 260,
    "originalPrice": 351,
    "stock": "In Stock",
    "inStockCount": 231,
    "specs": "RC servo motor \u00b7 4.8\u20137.2 V | Position-controlled; not continuous RPM",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-107-sg90-mg996r.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-107-sg90-mg996r.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 260
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 244.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 229.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SG90 / MG996R",
      "Type / Function": "RC servo motor",
      "Typical Voltage / Rating": "4.8\u20137.2 V | Position-controlled; not continuous RPM",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "TowerPro",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SG90 / MG996R (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SG90 / MG996R (RC servo motor) rated for 4.8\u20137.2 V | Position-controlled; not continuous RPM. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-108-28byj-48-uln2003",
    "name": "28BYJ-48 + ULN2003",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-108",
    "price": 140,
    "originalPrice": 189,
    "stock": "In Stock",
    "inStockCount": 242,
    "specs": "Unipolar stepper \u00b7 5 V common; 12 V version exists | ~5\u201315 RPM at output shaft",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-108-28byj-48-uln2003.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-108-28byj-48-uln2003.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 140
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 132.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 123.0
      }
    ],
    "techSpecs": {
      "Model / Family": "28BYJ-48 + ULN2003",
      "Type / Function": "Unipolar stepper",
      "Typical Voltage / Rating": "5 V common; 12 V version exists | ~5\u201315 RPM at output shaft",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 28BYJ-48 + ULN2003 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 28BYJ-48 + ULN2003 (Unipolar stepper) rated for 5 V common; 12 V version exists | ~5\u201315 RPM at output shaft. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-109-nema-17-42bygh",
    "name": "NEMA 17 42BYGH",
    "category": "Motors",
    "manufacturer": "StepperOnline",
    "sku": "PRT-109",
    "price": 1075,
    "originalPrice": 1451,
    "stock": "In Stock",
    "inStockCount": 253,
    "specs": "Bipolar stepper \u00b7 Rated by winding; often 12\u201348 V driver supply | Speed depends on driver/load",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-109-nema-17-42bygh.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-109-nema-17-42bygh.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1075
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1010.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 946.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NEMA 17 42BYGH",
      "Type / Function": "Bipolar stepper",
      "Typical Voltage / Rating": "Rated by winding; often 12\u201348 V driver supply | Speed depends on driver/load",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "StepperOnline",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NEMA 17 42BYGH (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NEMA 17 42BYGH (Bipolar stepper) rated for Rated by winding; often 12\u201348 V driver supply | Speed depends on driver/load. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-110-nema-23-stepper",
    "name": "NEMA 23 stepper",
    "category": "Motors",
    "manufacturer": "StepperOnline",
    "sku": "PRT-110",
    "price": 2450,
    "originalPrice": 3308,
    "stock": "In Stock",
    "inStockCount": 264,
    "specs": "Bipolar stepper \u00b7 Driver supply commonly 24\u201348 V | Speed depends on torque/load",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-110-nema-23-stepper.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-110-nema-23-stepper.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2450
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2303.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2156.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NEMA 23 stepper",
      "Type / Function": "Bipolar stepper",
      "Typical Voltage / Rating": "Driver supply commonly 24\u201348 V | Speed depends on torque/load",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "StepperOnline",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NEMA 23 stepper (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NEMA 23 stepper (Bipolar stepper) rated for Driver supply commonly 24\u201348 V | Speed depends on torque/load. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-111-nema-34-stepper",
    "name": "NEMA 34 stepper",
    "category": "Motors",
    "manufacturer": "StepperOnline",
    "sku": "PRT-111",
    "price": 8000,
    "originalPrice": 10800,
    "stock": "In Stock",
    "inStockCount": 275,
    "specs": "Bipolar stepper \u00b7 Driver supply commonly 36\u201380 V | Speed depends on driver/load",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-111-nema-34-stepper.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-111-nema-34-stepper.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 8000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 7520.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 7040.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NEMA 34 stepper",
      "Type / Function": "Bipolar stepper",
      "Typical Voltage / Rating": "Driver supply commonly 36\u201380 V | Speed depends on driver/load",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "StepperOnline",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NEMA 34 stepper (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NEMA 34 stepper (Bipolar stepper) rated for Driver supply commonly 36\u201380 V | Speed depends on driver/load. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-112-bldc-outrunner-2205-2212",
    "name": "BLDC outrunner 2205 / 2212",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-112",
    "price": 975,
    "originalPrice": 1316,
    "stock": "In Stock",
    "inStockCount": 286,
    "specs": "Brushless DC \u00b7 2S\u20134S LiPo common (model-specific) | KV rating e.g. 920/1000/2300 KV",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-112-bldc-outrunner-2205-2212.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-112-bldc-outrunner-2205-2212.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 975
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 916.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 858.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BLDC outrunner 2205 / 2212",
      "Type / Function": "Brushless DC",
      "Typical Voltage / Rating": "2S\u20134S LiPo common (model-specific) | KV rating e.g. 920/1000/2300 KV",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BLDC outrunner 2205 / 2212 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BLDC outrunner 2205 / 2212 (Brushless DC) rated for 2S\u20134S LiPo common (model-specific) | KV rating e.g. 920/1000/2300 KV. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-113-bldc-inrunner-3650",
    "name": "BLDC inrunner 3650",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-113",
    "price": 1550,
    "originalPrice": 2092,
    "stock": "In Stock",
    "inStockCount": 160,
    "specs": "Brushless DC \u00b7 2S\u20134S variants | KV e.g. 3000\u20136000 KV",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-113-bldc-inrunner-3650.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-113-bldc-inrunner-3650.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1550
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1457.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1364.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BLDC inrunner 3650",
      "Type / Function": "Brushless DC",
      "Typical Voltage / Rating": "2S\u20134S variants | KV e.g. 3000\u20136000 KV",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BLDC inrunner 3650 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BLDC inrunner 3650 (Brushless DC) rated for 2S\u20134S variants | KV e.g. 3000\u20136000 KV. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-114-bldc-hub-motor",
    "name": "BLDC hub motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-114",
    "price": 10000,
    "originalPrice": 13500,
    "stock": "In Stock",
    "inStockCount": 171,
    "specs": "Brushless hub \u00b7 24/36/48 V common | Wheel RPM depends on wheel size/gearing",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-114-bldc-hub-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-114-bldc-hub-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 10000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 9400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 8800.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BLDC hub motor",
      "Type / Function": "Brushless hub",
      "Typical Voltage / Rating": "24/36/48 V common | Wheel RPM depends on wheel size/gearing",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BLDC hub motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BLDC hub motor (Brushless hub) rated for 24/36/48 V common | Wheel RPM depends on wheel size/gearing. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-115-ac-induction-motor",
    "name": "AC induction motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-115",
    "price": 9250,
    "originalPrice": 12488,
    "stock": "In Stock",
    "inStockCount": 182,
    "specs": "Single/three-phase AC \u00b7 110/230/400 V systems | ~700/900/1400/2800 RPM synchronous families",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-115-ac-induction-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-115-ac-induction-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 9250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 8695.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 8140.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AC induction motor",
      "Type / Function": "Single/three-phase AC",
      "Typical Voltage / Rating": "110/230/400 V systems | ~700/900/1400/2800 RPM synchronous families",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AC induction motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AC induction motor (Single/three-phase AC) rated for 110/230/400 V systems | ~700/900/1400/2800 RPM synchronous families. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-116-universal-motor",
    "name": "Universal motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-116",
    "price": 1250,
    "originalPrice": 1688,
    "stock": "In Stock",
    "inStockCount": 193,
    "specs": "Brushed AC/DC \u00b7 Mains-rated variants | High speed, often thousands RPM",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-116-universal-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-116-universal-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1175.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1100.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Universal motor",
      "Type / Function": "Brushed AC/DC",
      "Typical Voltage / Rating": "Mains-rated variants | High speed, often thousands RPM",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Universal motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Universal motor (Brushed AC/DC) rated for Mains-rated variants | High speed, often thousands RPM. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-117-shaded-pole-fan-motor",
    "name": "Shaded-pole fan motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-117",
    "price": 525,
    "originalPrice": 709,
    "stock": "In Stock",
    "inStockCount": 204,
    "specs": "AC induction variant \u00b7 110/230 V AC variants | Application-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-117-shaded-pole-fan-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-117-shaded-pole-fan-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 525
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 494.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 462.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Shaded-pole fan motor",
      "Type / Function": "AC induction variant",
      "Typical Voltage / Rating": "110/230 V AC variants | Application-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Shaded-pole fan motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Shaded-pole fan motor (AC induction variant) rated for 110/230 V AC variants | Application-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-118-stepper-pancake-motor",
    "name": "Stepper pancake motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-118",
    "price": 1650,
    "originalPrice": 2228,
    "stock": "In Stock",
    "inStockCount": 215,
    "specs": "Stepper \u00b7 Winding-rated; driver supply varies | Position-controlled",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-118-stepper-pancake-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-118-stepper-pancake-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1650
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1551.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1452.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Stepper pancake motor",
      "Type / Function": "Stepper",
      "Typical Voltage / Rating": "Winding-rated; driver supply varies | Position-controlled",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Stepper pancake motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Stepper pancake motor (Stepper) rated for Winding-rated; driver supply varies | Position-controlled. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-119-vibration-coin-motor",
    "name": "Vibration coin motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-119",
    "price": 30,
    "originalPrice": 40,
    "stock": "In Stock",
    "inStockCount": 226,
    "specs": "ERM vibration \u00b7 3 V common; 1.5\u20135 V variants | Eccentric vibration, not useful shaft RPM",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-119-vibration-coin-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-119-vibration-coin-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 30
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 28.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 26.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Vibration coin motor",
      "Type / Function": "ERM vibration",
      "Typical Voltage / Rating": "3 V common; 1.5\u20135 V variants | Eccentric vibration, not useful shaft RPM",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Vibration coin motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Vibration coin motor (ERM vibration) rated for 3 V common; 1.5\u20135 V variants | Eccentric vibration, not useful shaft RPM. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-120-coreless-dc-motor",
    "name": "Coreless DC motor",
    "category": "Motors",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-120",
    "price": 215,
    "originalPrice": 290,
    "stock": "In Stock",
    "inStockCount": 237,
    "specs": "Brushed DC \u00b7 3\u201312 V variants | High RPM; model-dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-120-coreless-dc-motor.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-120-coreless-dc-motor.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 215
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 202.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 189.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Coreless DC motor",
      "Type / Function": "Brushed DC",
      "Typical Voltage / Rating": "3\u201312 V variants | High RPM; model-dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motors",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Coreless DC motor (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Coreless DC motor (Brushed DC) rated for 3\u201312 V variants | High RPM; model-dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-121-l298n-dual-h-bridge-module",
    "name": "L298N dual H-bridge module",
    "category": "Modules",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-121",
    "price": 140,
    "originalPrice": 189,
    "stock": "In Stock",
    "inStockCount": 248,
    "specs": "Brushed DC / stepper driver \u00b7 Logic 5 V; motor supply commonly 5\u201335 V (thermal limits)",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-121-l298n-dual-h-bridge-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-121-l298n-dual-h-bridge-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 140
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 132.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 123.0
      }
    ],
    "techSpecs": {
      "Model / Family": "L298N dual H-bridge module",
      "Type / Function": "Brushed DC / stepper driver",
      "Typical Voltage / Rating": "Logic 5 V; motor supply commonly 5\u201335 V (thermal limits)",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "STMicroelectronics",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x L298N dual H-bridge module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine L298N dual H-bridge module (Brushed DC / stepper driver) rated for Logic 5 V; motor supply commonly 5\u201335 V (thermal limits). Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-122-tb6612fng",
    "name": "TB6612FNG",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-122",
    "price": 135,
    "originalPrice": 182,
    "stock": "In Stock",
    "inStockCount": 259,
    "specs": "Dual H-bridge \u00b7 VM ~2.5\u201313.5 V; logic 2.7\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-122-tb6612fng.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-122-tb6612fng.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 135
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 127.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 119.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TB6612FNG",
      "Type / Function": "Dual H-bridge",
      "Typical Voltage / Rating": "VM ~2.5\u201313.5 V; logic 2.7\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TB6612FNG (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TB6612FNG (Dual H-bridge) rated for VM ~2.5\u201313.5 V; logic 2.7\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-123-drv8833",
    "name": "DRV8833",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-123",
    "price": 210,
    "originalPrice": 284,
    "stock": "In Stock",
    "inStockCount": 270,
    "specs": "Dual H-bridge \u00b7 2.7\u201310.8 V motor supply",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-123-drv8833.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-123-drv8833.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 210
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 197.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 185.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DRV8833",
      "Type / Function": "Dual H-bridge",
      "Typical Voltage / Rating": "2.7\u201310.8 V motor supply",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DRV8833 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DRV8833 (Dual H-bridge) rated for 2.7\u201310.8 V motor supply. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-124-drv8871-drv8876",
    "name": "DRV8871 / DRV8876",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-124",
    "price": 475,
    "originalPrice": 641,
    "stock": "In Stock",
    "inStockCount": 281,
    "specs": "Single H-bridge \u00b7 Model-specific; commonly 6\u201337 V family",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-124-drv8871-drv8876.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-124-drv8871-drv8876.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 475
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 446.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 418.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DRV8871 / DRV8876",
      "Type / Function": "Single H-bridge",
      "Typical Voltage / Rating": "Model-specific; commonly 6\u201337 V family",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DRV8871 / DRV8876 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DRV8871 / DRV8876 (Single H-bridge) rated for Model-specific; commonly 6\u201337 V family. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-125-bts7960-ibt-2",
    "name": "BTS7960 IBT-2",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-125",
    "price": 675,
    "originalPrice": 911,
    "stock": "In Stock",
    "inStockCount": 155,
    "specs": "High-current H-bridge module \u00b7 Motor supply often 6\u201327 V module class",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-125-bts7960-ibt-2.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-125-bts7960-ibt-2.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 675
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 634.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 594.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BTS7960 IBT-2",
      "Type / Function": "High-current H-bridge module",
      "Typical Voltage / Rating": "Motor supply often 6\u201327 V module class",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BTS7960 IBT-2 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BTS7960 IBT-2 (High-current H-bridge module) rated for Motor supply often 6\u201327 V module class. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-126-vnh2sp30",
    "name": "VNH2SP30",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-126",
    "price": 825,
    "originalPrice": 1114,
    "stock": "In Stock",
    "inStockCount": 166,
    "specs": "Automotive H-bridge \u00b7 5.5\u201316 V motor supply",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-126-vnh2sp30.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-126-vnh2sp30.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 825
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 776.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 726.0
      }
    ],
    "techSpecs": {
      "Model / Family": "VNH2SP30",
      "Type / Function": "Automotive H-bridge",
      "Typical Voltage / Rating": "5.5\u201316 V motor supply",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x VNH2SP30 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine VNH2SP30 (Automotive H-bridge) rated for 5.5\u201316 V motor supply. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-127-a4988",
    "name": "A4988",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-127",
    "price": 115,
    "originalPrice": 155,
    "stock": "In Stock",
    "inStockCount": 177,
    "specs": "Stepper driver \u00b7 8\u201335 V motor supply; logic 3\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-127-a4988.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-127-a4988.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 115
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 108.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 101.0
      }
    ],
    "techSpecs": {
      "Model / Family": "A4988",
      "Type / Function": "Stepper driver",
      "Typical Voltage / Rating": "8\u201335 V motor supply; logic 3\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x A4988 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine A4988 (Stepper driver) rated for 8\u201335 V motor supply; logic 3\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-128-drv8825",
    "name": "DRV8825",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-128",
    "price": 130,
    "originalPrice": 176,
    "stock": "In Stock",
    "inStockCount": 188,
    "specs": "Stepper driver \u00b7 8.2\u201345 V motor supply",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-128-drv8825.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-128-drv8825.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 130
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 122.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 114.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DRV8825",
      "Type / Function": "Stepper driver",
      "Typical Voltage / Rating": "8.2\u201345 V motor supply",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DRV8825 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DRV8825 (Stepper driver) rated for 8.2\u201345 V motor supply. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-129-tmc2208-tmc2209",
    "name": "TMC2208 / TMC2209",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-129",
    "price": 625,
    "originalPrice": 844,
    "stock": "In Stock",
    "inStockCount": 199,
    "specs": "Quiet stepper driver \u00b7 5.5\u201329 V typical",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-129-tmc2208-tmc2209.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-129-tmc2208-tmc2209.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 625
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 588.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 550.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TMC2208 / TMC2209",
      "Type / Function": "Quiet stepper driver",
      "Typical Voltage / Rating": "5.5\u201329 V typical",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TMC2208 / TMC2209 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TMC2208 / TMC2209 (Quiet stepper driver) rated for 5.5\u201329 V typical. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-130-tb6600",
    "name": "TB6600",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-130",
    "price": 625,
    "originalPrice": 844,
    "stock": "In Stock",
    "inStockCount": 210,
    "specs": "Stepper driver module \u00b7 Often 9\u201342 V module input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-130-tb6600.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-130-tb6600.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 625
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 588.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 550.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TB6600",
      "Type / Function": "Stepper driver module",
      "Typical Voltage / Rating": "Often 9\u201342 V module input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TB6600 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TB6600 (Stepper driver module) rated for Often 9\u201342 V module input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-131-dm542-dm556",
    "name": "DM542 / DM556",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-131",
    "price": 2000,
    "originalPrice": 2700,
    "stock": "In Stock",
    "inStockCount": 221,
    "specs": "Digital stepper driver \u00b7 Model-specific, often 20\u201350 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-131-dm542-dm556.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-131-dm542-dm556.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1880.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1760.0
      }
    ],
    "techSpecs": {
      "Model / Family": "DM542 / DM556",
      "Type / Function": "Digital stepper driver",
      "Typical Voltage / Rating": "Model-specific, often 20\u201350 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x DM542 / DM556 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine DM542 / DM556 (Digital stepper driver) rated for Model-specific, often 20\u201350 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-132-blheli-20a30a-esc",
    "name": "BLHeli 20A/30A ESC",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-132",
    "price": 1000,
    "originalPrice": 1350,
    "stock": "In Stock",
    "inStockCount": 232,
    "specs": "Brushless ESC \u00b7 Battery cell count and current rating model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-132-blheli-20a30a-esc.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-132-blheli-20a30a-esc.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 940.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 880.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BLHeli 20A/30A ESC",
      "Type / Function": "Brushless ESC",
      "Typical Voltage / Rating": "Battery cell count and current rating model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BLHeli 20A/30A ESC (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BLHeli 20A/30A ESC (Brushless ESC) rated for Battery cell count and current rating model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-133-vesc-6-compatible",
    "name": "VESC 6 / compatible",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-133",
    "price": 16500,
    "originalPrice": 22275,
    "stock": "In Stock",
    "inStockCount": 243,
    "specs": "FOC BLDC controller \u00b7 Voltage/current depends on hardware",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-133-vesc-6-compatible.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-133-vesc-6-compatible.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 16500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 15510.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 14520.0
      }
    ],
    "techSpecs": {
      "Model / Family": "VESC 6 / compatible",
      "Type / Function": "FOC BLDC controller",
      "Typical Voltage / Rating": "Voltage/current depends on hardware",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x VESC 6 / compatible (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine VESC 6 / compatible (FOC BLDC controller) rated for Voltage/current depends on hardware. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "High Performance"
  },
  {
    "id": "prt-134-pca9685",
    "name": "PCA9685",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-134",
    "price": 340,
    "originalPrice": 459,
    "stock": "In Stock",
    "inStockCount": 254,
    "specs": "16-channel PWM controller \u00b7 2.3\u20135.5 V IC; servo power separate",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-134-pca9685.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-134-pca9685.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 340
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 320.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 299.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PCA9685",
      "Type / Function": "16-channel PWM controller",
      "Typical Voltage / Rating": "2.3\u20135.5 V IC; servo power separate",
      "Unit of Sale": "Per pc",
      "Category Domain": "Motor Drivers, ESCs & Motion Control",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PCA9685 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PCA9685 (16-channel PWM controller) rated for 2.3\u20135.5 V IC; servo power separate. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-135-5-mm-through-hole-led",
    "name": "5 mm through-hole LED",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-135",
    "price": 2,
    "originalPrice": 3.0,
    "stock": "In Stock",
    "inStockCount": 265,
    "specs": "Indicator LED \u00b7 Forward voltage: red ~1.8\u20132.2 V; green/yellow ~2.0\u20132.4 V; blue/white ~2.8\u20133.4 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-135-5-mm-through-hole-led.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-135-5-mm-through-hole-led.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1.9
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1.8
      }
    ],
    "techSpecs": {
      "Model / Family": "5 mm through-hole LED",
      "Type / Function": "Indicator LED",
      "Typical Voltage / Rating": "Forward voltage: red ~1.8\u20132.2 V; green/yellow ~2.0\u20132.4 V; blue/white ~2.8\u20133.4 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 5 mm through-hole LED (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 5 mm through-hole LED (Indicator LED) rated for Forward voltage: red ~1.8\u20132.2 V; green/yellow ~2.0\u20132.4 V; blue/white ~2.8\u20133.4 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-136-3-mm-led",
    "name": "3 mm LED",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-136",
    "price": 2,
    "originalPrice": 3.0,
    "stock": "In Stock",
    "inStockCount": 276,
    "specs": "Indicator LED \u00b7 Similar color-dependent Vf; typically 2\u201320 mA",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-136-3-mm-led.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-136-3-mm-led.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1.9
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1.8
      }
    ],
    "techSpecs": {
      "Model / Family": "3 mm LED",
      "Type / Function": "Indicator LED",
      "Typical Voltage / Rating": "Similar color-dependent Vf; typically 2\u201320 mA",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 3 mm LED (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 3 mm LED (Indicator LED) rated for Similar color-dependent Vf; typically 2\u201320 mA. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-137-smd-0603-0805-1206-led",
    "name": "SMD 0603 / 0805 / 1206 LED",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-137",
    "price": 1.3,
    "originalPrice": 2.0,
    "stock": "In Stock",
    "inStockCount": 150,
    "specs": "Chip LED \u00b7 Color-dependent Vf",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-137-smd-0603-0805-1206-led.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-137-smd-0603-0805-1206-led.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1.3
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1.2
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1.1
      }
    ],
    "techSpecs": {
      "Model / Family": "SMD 0603 / 0805 / 1206 LED",
      "Type / Function": "Chip LED",
      "Typical Voltage / Rating": "Color-dependent Vf",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SMD 0603 / 0805 / 1206 LED (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SMD 0603 / 0805 / 1206 LED (Chip LED) rated for Color-dependent Vf. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-138-ws2812b-neopixel",
    "name": "WS2812B / NeoPixel",
    "category": "Displays",
    "manufacturer": "Worldsemi",
    "sku": "PRT-138",
    "price": 14,
    "originalPrice": 21.0,
    "stock": "In Stock",
    "inStockCount": 161,
    "specs": "Addressable RGB LED \u00b7 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-138-ws2812b-neopixel.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-138-ws2812b-neopixel.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 14
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 13.2
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 12.3
      }
    ],
    "techSpecs": {
      "Model / Family": "WS2812B / NeoPixel",
      "Type / Function": "Addressable RGB LED",
      "Typical Voltage / Rating": "5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Worldsemi",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x WS2812B / NeoPixel (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine WS2812B / NeoPixel (Addressable RGB LED) rated for 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-139-sk6812-rgbw",
    "name": "SK6812 RGBW",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-139",
    "price": 23,
    "originalPrice": 31,
    "stock": "In Stock",
    "inStockCount": 172,
    "specs": "Addressable RGBW LED \u00b7 5 V common",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-139-sk6812-rgbw.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-139-sk6812-rgbw.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 23
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 22.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 20.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SK6812 RGBW",
      "Type / Function": "Addressable RGBW LED",
      "Typical Voltage / Rating": "5 V common",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SK6812 RGBW (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SK6812 RGBW (Addressable RGBW LED) rated for 5 V common. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-140-apa102-dotstar",
    "name": "APA102 / DotStar",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-140",
    "price": 23,
    "originalPrice": 31,
    "stock": "In Stock",
    "inStockCount": 183,
    "specs": "Addressable RGB LED \u00b7 5 V common",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-140-apa102-dotstar.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-140-apa102-dotstar.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 23
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 22.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 20.0
      }
    ],
    "techSpecs": {
      "Model / Family": "APA102 / DotStar",
      "Type / Function": "Addressable RGB LED",
      "Typical Voltage / Rating": "5 V common",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x APA102 / DotStar (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine APA102 / DotStar (Addressable RGB LED) rated for 5 V common. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-141-12-v-led-strip",
    "name": "12 V LED strip",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-141",
    "price": 500,
    "originalPrice": 675,
    "stock": "In Stock",
    "inStockCount": 194,
    "specs": "Constant-voltage strip \u00b7 12 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-141-12-v-led-strip.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-141-12-v-led-strip.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 470.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 440.0
      }
    ],
    "techSpecs": {
      "Model / Family": "12 V LED strip",
      "Type / Function": "Constant-voltage strip",
      "Typical Voltage / Rating": "12 V",
      "Unit of Sale": "Per 5 m roll",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 12 V LED strip (5 m roll)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 12 V LED strip (Constant-voltage strip) rated for 12 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-142-24-v-led-strip",
    "name": "24 V LED strip",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-142",
    "price": 825,
    "originalPrice": 1114,
    "stock": "In Stock",
    "inStockCount": 205,
    "specs": "Constant-voltage strip \u00b7 24 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-142-24-v-led-strip.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-142-24-v-led-strip.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 825
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 776.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 726.0
      }
    ],
    "techSpecs": {
      "Model / Family": "24 V LED strip",
      "Type / Function": "Constant-voltage strip",
      "Typical Voltage / Rating": "24 V",
      "Unit of Sale": "Per 5 m roll",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 24 V LED strip (5 m roll)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 24 V LED strip (Constant-voltage strip) rated for 24 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-143-cob-led-module",
    "name": "COB LED module",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-143",
    "price": 135,
    "originalPrice": 182,
    "stock": "In Stock",
    "inStockCount": 216,
    "specs": "High-density LED \u00b7 Common 3 V, 6 V, 12 V, 24 V or high-power strings",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-143-cob-led-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-143-cob-led-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 135
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 127.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 119.0
      }
    ],
    "techSpecs": {
      "Model / Family": "COB LED module",
      "Type / Function": "High-density LED",
      "Typical Voltage / Rating": "Common 3 V, 6 V, 12 V, 24 V or high-power strings",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x COB LED module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine COB LED module (High-density LED) rated for Common 3 V, 6 V, 12 V, 24 V or high-power strings. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-144-high-power-1-w-3-w-led",
    "name": "High-power 1 W / 3 W LED",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-144",
    "price": 35,
    "originalPrice": 47,
    "stock": "In Stock",
    "inStockCount": 227,
    "specs": "Power LED \u00b7 Typical Vf about 2\u20133.5 V depending color; current controlled",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-144-high-power-1-w-3-w-led.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-144-high-power-1-w-3-w-led.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 35
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 33.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 31.0
      }
    ],
    "techSpecs": {
      "Model / Family": "High-power 1 W / 3 W LED",
      "Type / Function": "Power LED",
      "Typical Voltage / Rating": "Typical Vf about 2\u20133.5 V depending color; current controlled",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x High-power 1 W / 3 W LED (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine High-power 1 W / 3 W LED (Power LED) rated for Typical Vf about 2\u20133.5 V depending color; current controlled. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-145-rgb-led-4-pin",
    "name": "RGB LED 4-pin",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-145",
    "price": 6.5,
    "originalPrice": 9.8,
    "stock": "In Stock",
    "inStockCount": 238,
    "specs": "Common-anode/cathode RGB \u00b7 Three LED channels; Vf varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-145-rgb-led-4-pin.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-145-rgb-led-4-pin.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 6.5
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 6.1
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 5.7
      }
    ],
    "techSpecs": {
      "Model / Family": "RGB LED 4-pin",
      "Type / Function": "Common-anode/cathode RGB",
      "Typical Voltage / Rating": "Three LED channels; Vf varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RGB LED 4-pin (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RGB LED 4-pin (Common-anode/cathode RGB) rated for Three LED channels; Vf varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-146-ir-led-850940-nm",
    "name": "IR LED 850/940 nm",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-146",
    "price": 6,
    "originalPrice": 9.0,
    "stock": "In Stock",
    "inStockCount": 249,
    "specs": "Infrared emitter \u00b7 Vf varies; current-limited",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-146-ir-led-850940-nm.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-146-ir-led-850940-nm.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 6
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 5.6
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 5.3
      }
    ],
    "techSpecs": {
      "Model / Family": "IR LED 850/940 nm",
      "Type / Function": "Infrared emitter",
      "Typical Voltage / Rating": "Vf varies; current-limited",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x IR LED 850/940 nm (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine IR LED 850/940 nm (Infrared emitter) rated for Vf varies; current-limited. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-147-uv-led-365395-nm",
    "name": "UV LED 365/395 nm",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-147",
    "price": 13,
    "originalPrice": 19.5,
    "stock": "In Stock",
    "inStockCount": 260,
    "specs": "Ultraviolet emitter \u00b7 Vf/current model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-147-uv-led-365395-nm.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-147-uv-led-365395-nm.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 13
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 12.2
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 11.4
      }
    ],
    "techSpecs": {
      "Model / Family": "UV LED 365/395 nm",
      "Type / Function": "Ultraviolet emitter",
      "Typical Voltage / Rating": "Vf/current model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x UV LED 365/395 nm (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine UV LED 365/395 nm (Ultraviolet emitter) rated for Vf/current model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-148-laser-diode-module",
    "name": "Laser diode module",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-148",
    "price": 80,
    "originalPrice": 108,
    "stock": "In Stock",
    "inStockCount": 271,
    "specs": "Laser emitter \u00b7 3/5 V modules; diode current driver required",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-148-laser-diode-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-148-laser-diode-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 80
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 75.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 70.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Laser diode module",
      "Type / Function": "Laser emitter",
      "Typical Voltage / Rating": "3/5 V modules; diode current driver required",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Laser diode module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Laser diode module (Laser emitter) rated for 3/5 V modules; diode current driver required. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-149-lcd-16x2-20x4",
    "name": "LCD 16x2 / 20x4",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-149",
    "price": 180,
    "originalPrice": 243,
    "stock": "In Stock",
    "inStockCount": 282,
    "specs": "Character display \u00b7 5 V common; 3.3 V variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-149-lcd-16x2-20x4.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-149-lcd-16x2-20x4.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 180
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 169.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 158.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LCD 16x2 / 20x4",
      "Type / Function": "Character display",
      "Typical Voltage / Rating": "5 V common; 3.3 V variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LCD 16x2 / 20x4 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LCD 16x2 / 20x4 (Character display) rated for 5 V common; 3.3 V variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-150-oled-096-in-ssd1306",
    "name": "OLED 0.96 in SSD1306",
    "category": "Displays",
    "manufacturer": "Solomon Systech",
    "sku": "PRT-150",
    "price": 218,
    "originalPrice": 294,
    "stock": "In Stock",
    "inStockCount": 156,
    "specs": "Monochrome display \u00b7 3.3 V IC; breakout may accept 3.3\u20135 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-150-oled-096-in-ssd1306.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-150-oled-096-in-ssd1306.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 218
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 205.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 192.0
      }
    ],
    "techSpecs": {
      "Model / Family": "OLED 0.96 in SSD1306",
      "Type / Function": "Monochrome display",
      "Typical Voltage / Rating": "3.3 V IC; breakout may accept 3.3\u20135 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Solomon Systech",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x OLED 0.96 in SSD1306 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine OLED 0.96 in SSD1306 (Monochrome display) rated for 3.3 V IC; breakout may accept 3.3\u20135 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-151-tft-st7735-ili9341",
    "name": "TFT ST7735 / ILI9341",
    "category": "Displays",
    "manufacturer": "Sitronix / ILI",
    "sku": "PRT-151",
    "price": 600,
    "originalPrice": 810,
    "stock": "In Stock",
    "inStockCount": 167,
    "specs": "Color display \u00b7 3.3 V logic; board input varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-151-tft-st7735-ili9341.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-151-tft-st7735-ili9341.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 600
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 564.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 528.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TFT ST7735 / ILI9341",
      "Type / Function": "Color display",
      "Typical Voltage / Rating": "3.3 V logic; board input varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Sitronix / ILI",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TFT ST7735 / ILI9341 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TFT ST7735 / ILI9341 (Color display) rated for 3.3 V logic; board input varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-152-max7219-8x8-matrix",
    "name": "MAX7219 8x8 matrix",
    "category": "Displays",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-152",
    "price": 170,
    "originalPrice": 230,
    "stock": "In Stock",
    "inStockCount": 178,
    "specs": "LED matrix driver \u00b7 4\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-152-max7219-8x8-matrix.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-152-max7219-8x8-matrix.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 170
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 160.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 150.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MAX7219 8x8 matrix",
      "Type / Function": "LED matrix driver",
      "Typical Voltage / Rating": "4\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Maxim Integrated",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MAX7219 8x8 matrix (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MAX7219 8x8 matrix (LED matrix driver) rated for 4\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-153-tm1637-4-digit-display",
    "name": "TM1637 4-digit display",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-153",
    "price": 130,
    "originalPrice": 176,
    "stock": "In Stock",
    "inStockCount": 189,
    "specs": "7-segment display driver \u00b7 3.3\u20135 V modules",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-153-tm1637-4-digit-display.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-153-tm1637-4-digit-display.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 130
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 122.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 114.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TM1637 4-digit display",
      "Type / Function": "7-segment display driver",
      "Typical Voltage / Rating": "3.3\u20135 V modules",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TM1637 4-digit display (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TM1637 4-digit display (7-segment display driver) rated for 3.3\u20135 V modules. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-154-p10-led-panel",
    "name": "P10 LED panel",
    "category": "Displays",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-154",
    "price": 675,
    "originalPrice": 911,
    "stock": "In Stock",
    "inStockCount": 200,
    "specs": "Outdoor/indoor matrix \u00b7 5 V DC panel supply; high current",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-154-p10-led-panel.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-154-p10-led-panel.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 675
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 634.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 594.0
      }
    ],
    "techSpecs": {
      "Model / Family": "P10 LED panel",
      "Type / Function": "Outdoor/indoor matrix",
      "Typical Voltage / Rating": "5 V DC panel supply; high current",
      "Unit of Sale": "Per pc",
      "Category Domain": "LEDs, Displays & Optical Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x P10 LED panel (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine P10 LED panel (Outdoor/indoor matrix) rated for 5 V DC panel supply; high current. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-155-hc-05-hc-06",
    "name": "HC-05 / HC-06",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-155",
    "price": 313,
    "originalPrice": 423,
    "stock": "In Stock",
    "inStockCount": 211,
    "specs": "Bluetooth Classic serial \u00b7 3.3 V module logic; breakout may accept 5 V VCC",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-155-hc-05-hc-06.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-155-hc-05-hc-06.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 313
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 294.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 275.0
      }
    ],
    "techSpecs": {
      "Model / Family": "HC-05 / HC-06",
      "Type / Function": "Bluetooth Classic serial",
      "Typical Voltage / Rating": "3.3 V module logic; breakout may accept 5 V VCC",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x HC-05 / HC-06 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine HC-05 / HC-06 (Bluetooth Classic serial) rated for 3.3 V module logic; breakout may accept 5 V VCC. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-156-hm-10",
    "name": "HM-10",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-156",
    "price": 425,
    "originalPrice": 574,
    "stock": "In Stock",
    "inStockCount": 222,
    "specs": "BLE serial module \u00b7 3.3 V logic; board varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-156-hm-10.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-156-hm-10.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 425
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 400.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 374.0
      }
    ],
    "techSpecs": {
      "Model / Family": "HM-10",
      "Type / Function": "BLE serial module",
      "Typical Voltage / Rating": "3.3 V logic; board varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x HM-10 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine HM-10 (BLE serial module) rated for 3.3 V logic; board varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-157-esp-01-esp-12e",
    "name": "ESP-01 / ESP-12E",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-157",
    "price": 180,
    "originalPrice": 243,
    "stock": "In Stock",
    "inStockCount": 233,
    "specs": "Wi-Fi module \u00b7 3.3 V only logic/supply at module",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-157-esp-01-esp-12e.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-157-esp-01-esp-12e.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 180
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 169.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 158.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP-01 / ESP-12E",
      "Type / Function": "Wi-Fi module",
      "Typical Voltage / Rating": "3.3 V only logic/supply at module",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP-01 / ESP-12E (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP-01 / ESP-12E (Wi-Fi module) rated for 3.3 V only logic/supply at module. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-158-esp32-built-in-wi-fibluetooth",
    "name": "ESP32 built-in Wi-Fi/Bluetooth",
    "category": "Modules",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-158",
    "price": 430,
    "originalPrice": 580,
    "stock": "In Stock",
    "inStockCount": 244,
    "specs": "Wi-Fi + BLE \u00b7 3.3 V logic",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-158-esp32-built-in-wi-fibluetooth.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-158-esp32-built-in-wi-fibluetooth.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 430
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 404.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 378.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ESP32 built-in Wi-Fi/Bluetooth",
      "Type / Function": "Wi-Fi + BLE",
      "Typical Voltage / Rating": "3.3 V logic",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Espressif Systems",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ESP32 built-in Wi-Fi/Bluetooth (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ESP32 built-in Wi-Fi/Bluetooth (Wi-Fi + BLE) rated for 3.3 V logic. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-159-nrf24l01",
    "name": "nRF24L01+",
    "category": "Modules",
    "manufacturer": "Nordic Semiconductor",
    "sku": "PRT-159",
    "price": 105,
    "originalPrice": 142,
    "stock": "In Stock",
    "inStockCount": 255,
    "specs": "2.4 GHz transceiver \u00b7 1.9\u20133.6 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-159-nrf24l01.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-159-nrf24l01.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 105
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 99.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 92.0
      }
    ],
    "techSpecs": {
      "Model / Family": "nRF24L01+",
      "Type / Function": "2.4 GHz transceiver",
      "Typical Voltage / Rating": "1.9\u20133.6 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Nordic Semiconductor",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x nRF24L01+ (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine nRF24L01+ (2.4 GHz transceiver) rated for 1.9\u20133.6 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-160-433-mhz-rf-txrx",
    "name": "433 MHz RF TX/RX",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-160",
    "price": 100,
    "originalPrice": 135,
    "stock": "In Stock",
    "inStockCount": 266,
    "specs": "Simple RF link \u00b7 3\u20135 V module variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-160-433-mhz-rf-txrx.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-160-433-mhz-rf-txrx.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 100
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 94.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 88.0
      }
    ],
    "techSpecs": {
      "Model / Family": "433 MHz RF TX/RX",
      "Type / Function": "Simple RF link",
      "Typical Voltage / Rating": "3\u20135 V module variants",
      "Unit of Sale": "Per pair",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 433 MHz RF TX/RX (pair)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 433 MHz RF TX/RX (Simple RF link) rated for 3\u20135 V module variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-161-cc1101",
    "name": "CC1101",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-161",
    "price": 475,
    "originalPrice": 641,
    "stock": "In Stock",
    "inStockCount": 277,
    "specs": "Sub-GHz transceiver \u00b7 1.8\u20133.6 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-161-cc1101.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-161-cc1101.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 475
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 446.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 418.0
      }
    ],
    "techSpecs": {
      "Model / Family": "CC1101",
      "Type / Function": "Sub-GHz transceiver",
      "Typical Voltage / Rating": "1.8\u20133.6 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x CC1101 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine CC1101 (Sub-GHz transceiver) rated for 1.8\u20133.6 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-162-lora-sx1276-rfm95",
    "name": "LoRa SX1276 / RFM95",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-162",
    "price": 775,
    "originalPrice": 1046,
    "stock": "In Stock",
    "inStockCount": 151,
    "specs": "Long-range radio \u00b7 3.3 V logic",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-162-lora-sx1276-rfm95.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-162-lora-sx1276-rfm95.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 775
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 728.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 682.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LoRa SX1276 / RFM95",
      "Type / Function": "Long-range radio",
      "Typical Voltage / Rating": "3.3 V logic",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LoRa SX1276 / RFM95 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LoRa SX1276 / RFM95 (Long-range radio) rated for 3.3 V logic. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-163-sx1262-lora-module",
    "name": "SX1262 LoRa module",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-163",
    "price": 1000,
    "originalPrice": 1350,
    "stock": "In Stock",
    "inStockCount": 162,
    "specs": "Long-range radio \u00b7 3.3 V logic",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-163-sx1262-lora-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-163-sx1262-lora-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 940.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 880.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SX1262 LoRa module",
      "Type / Function": "Long-range radio",
      "Typical Voltage / Rating": "3.3 V logic",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SX1262 LoRa module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SX1262 LoRa module (Long-range radio) rated for 3.3 V logic. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-164-sim800l",
    "name": "SIM800L",
    "category": "Modules",
    "manufacturer": "SIMCom",
    "sku": "PRT-164",
    "price": 525,
    "originalPrice": 709,
    "stock": "In Stock",
    "inStockCount": 173,
    "specs": "2G GSM/GPRS \u00b7 ~3.4\u20134.4 V supply; high burst current",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-164-sim800l.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-164-sim800l.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 525
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 494.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 462.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SIM800L",
      "Type / Function": "2G GSM/GPRS",
      "Typical Voltage / Rating": "~3.4\u20134.4 V supply; high burst current",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "SIMCom",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SIM800L (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SIM800L (2G GSM/GPRS) rated for ~3.4\u20134.4 V supply; high burst current. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-165-sim7600-a7670",
    "name": "SIM7600 / A7670",
    "category": "Modules",
    "manufacturer": "SIMCom",
    "sku": "PRT-165",
    "price": 2500,
    "originalPrice": 3375,
    "stock": "In Stock",
    "inStockCount": 184,
    "specs": "4G LTE modem \u00b7 Board and modem supply varies; UART logic check",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-165-sim7600-a7670.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-165-sim7600-a7670.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2500
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 2350.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2200.0
      }
    ],
    "techSpecs": {
      "Model / Family": "SIM7600 / A7670",
      "Type / Function": "4G LTE modem",
      "Typical Voltage / Rating": "Board and modem supply varies; UART logic check",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "SIMCom",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x SIM7600 / A7670 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine SIM7600 / A7670 (4G LTE modem) rated for Board and modem supply varies; UART logic check. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-166-neo-6m-gps",
    "name": "NEO-6M GPS",
    "category": "Modules",
    "manufacturer": "u-blox",
    "sku": "PRT-166",
    "price": 370,
    "originalPrice": 500,
    "stock": "In Stock",
    "inStockCount": 195,
    "specs": "GNSS receiver \u00b7 Board dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-166-neo-6m-gps.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-166-neo-6m-gps.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 370
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 348.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 326.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NEO-6M GPS",
      "Type / Function": "GNSS receiver",
      "Typical Voltage / Rating": "Board dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "u-blox",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NEO-6M GPS (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NEO-6M GPS (GNSS receiver) rated for Board dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-167-rc-24-ghz-transmitterreceiver",
    "name": "RC 2.4 GHz transmitter/receiver",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-167",
    "price": 4350,
    "originalPrice": 5872,
    "stock": "In Stock",
    "inStockCount": 206,
    "specs": "Radio control \u00b7 Receiver supply often 4.8\u20136 V; RF link 2.4 GHz",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-167-rc-24-ghz-transmitterreceiver.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-167-rc-24-ghz-transmitterreceiver.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 4350
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 4089.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 3828.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RC 2.4 GHz transmitter/receiver",
      "Type / Function": "Radio control",
      "Typical Voltage / Rating": "Receiver supply often 4.8\u20136 V; RF link 2.4 GHz",
      "Unit of Sale": "Per set",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RC 2.4 GHz transmitter/receiver (set)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RC 2.4 GHz transmitter/receiver (Radio control) rated for Receiver supply often 4.8\u20136 V; RF link 2.4 GHz. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-168-ir-remote-vs1838b-receiver",
    "name": "IR remote + VS1838B receiver",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-168",
    "price": 85,
    "originalPrice": 115,
    "stock": "In Stock",
    "inStockCount": 217,
    "specs": "Infrared remote \u00b7 Receiver commonly 3.3\u20135 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-168-ir-remote-vs1838b-receiver.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-168-ir-remote-vs1838b-receiver.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 85
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 80.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 75.0
      }
    ],
    "techSpecs": {
      "Model / Family": "IR remote + VS1838B receiver",
      "Type / Function": "Infrared remote",
      "Typical Voltage / Rating": "Receiver commonly 3.3\u20135 V",
      "Unit of Sale": "Per set",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x IR remote + VS1838B receiver (set)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine IR remote + VS1838B receiver (Infrared remote) rated for Receiver commonly 3.3\u20135 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-169-rfid-rc522",
    "name": "RFID RC522",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-169",
    "price": 93,
    "originalPrice": 126,
    "stock": "In Stock",
    "inStockCount": 228,
    "specs": "13.56 MHz RFID \u00b7 3.3 V only logic/supply",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-169-rfid-rc522.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-169-rfid-rc522.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 93
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 87.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 82.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RFID RC522",
      "Type / Function": "13.56 MHz RFID",
      "Typical Voltage / Rating": "3.3 V only logic/supply",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RFID RC522 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RFID RC522 (13.56 MHz RFID) rated for 3.3 V only logic/supply. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-170-pn532-nfc",
    "name": "PN532 NFC",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-170",
    "price": 775,
    "originalPrice": 1046,
    "stock": "In Stock",
    "inStockCount": 239,
    "specs": "NFC/RFID \u00b7 3.3 V logic; board varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-170-pn532-nfc.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-170-pn532-nfc.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 775
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 728.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 682.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PN532 NFC",
      "Type / Function": "NFC/RFID",
      "Typical Voltage / Rating": "3.3 V logic; board varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PN532 NFC (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PN532 NFC (NFC/RFID) rated for 3.3 V logic; board varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-171-w5500-ethernet",
    "name": "W5500 Ethernet",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-171",
    "price": 625,
    "originalPrice": 844,
    "stock": "In Stock",
    "inStockCount": 250,
    "specs": "Ethernet controller \u00b7 3.3 V IC; module varies",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-171-w5500-ethernet.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-171-w5500-ethernet.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 625
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 588.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 550.0
      }
    ],
    "techSpecs": {
      "Model / Family": "W5500 Ethernet",
      "Type / Function": "Ethernet controller",
      "Typical Voltage / Rating": "3.3 V IC; module varies",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x W5500 Ethernet (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine W5500 Ethernet (Ethernet controller) rated for 3.3 V IC; module varies. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-172-can-transceiver-mcp2551-sn65hvd230",
    "name": "CAN transceiver MCP2551 / SN65HVD230",
    "category": "Modules",
    "manufacturer": "Microchip Technology",
    "sku": "PRT-172",
    "price": 250,
    "originalPrice": 338,
    "stock": "In Stock",
    "inStockCount": 261,
    "specs": "CAN bus physical layer \u00b7 5 V / 3.3 V variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-172-can-transceiver-mcp2551-sn65hvd230.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-172-can-transceiver-mcp2551-sn65hvd230.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 235.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 220.0
      }
    ],
    "techSpecs": {
      "Model / Family": "CAN transceiver MCP2551 / SN65HVD230",
      "Type / Function": "CAN bus physical layer",
      "Typical Voltage / Rating": "5 V / 3.3 V variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Microchip Technology",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x CAN transceiver MCP2551 / SN65HVD230 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine CAN transceiver MCP2551 / SN65HVD230 (CAN bus physical layer) rated for 5 V / 3.3 V variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-173-rs-485-max485-max3485",
    "name": "RS-485 MAX485 / MAX3485",
    "category": "Modules",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-173",
    "price": 68,
    "originalPrice": 92,
    "stock": "In Stock",
    "inStockCount": 272,
    "specs": "Differential serial \u00b7 5 V / 3.3 V variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-173-rs-485-max485-max3485.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-173-rs-485-max485-max3485.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 68
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 64.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 60.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RS-485 MAX485 / MAX3485",
      "Type / Function": "Differential serial",
      "Typical Voltage / Rating": "5 V / 3.3 V variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Remote Control, Wireless & Communication",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RS-485 MAX485 / MAX3485 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RS-485 MAX485 / MAX3485 (Differential serial) rated for 5 V / 3.3 V variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-174-18650-li-ion-cell",
    "name": "18650 Li-ion cell",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-174",
    "price": 233,
    "originalPrice": 315,
    "stock": "In Stock",
    "inStockCount": 283,
    "specs": "Rechargeable cell \u00b7 3.6/3.7 V nominal; 4.2 V full",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-174-18650-li-ion-cell.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-174-18650-li-ion-cell.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 233
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 219.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 205.0
      }
    ],
    "techSpecs": {
      "Model / Family": "18650 Li-ion cell",
      "Type / Function": "Rechargeable cell",
      "Typical Voltage / Rating": "3.6/3.7 V nominal; 4.2 V full",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 18650 Li-ion cell (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 18650 Li-ion cell (Rechargeable cell) rated for 3.6/3.7 V nominal; 4.2 V full. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-175-lipo-1s-2s-3s-4s",
    "name": "LiPo 1S / 2S / 3S / 4S",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-175",
    "price": 1250,
    "originalPrice": 1688,
    "stock": "In Stock",
    "inStockCount": 157,
    "specs": "Lithium polymer pack \u00b7 3.7 / 7.4 / 11.1 / 14.8 V nominal",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-175-lipo-1s-2s-3s-4s.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-175-lipo-1s-2s-3s-4s.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1250
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1175.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1100.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LiPo 1S / 2S / 3S / 4S",
      "Type / Function": "Lithium polymer pack",
      "Typical Voltage / Rating": "3.7 / 7.4 / 11.1 / 14.8 V nominal",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LiPo 1S / 2S / 3S / 4S (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LiPo 1S / 2S / 3S / 4S (Lithium polymer pack) rated for 3.7 / 7.4 / 11.1 / 14.8 V nominal. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-176-lifepo4-cellpack",
    "name": "LiFePO4 cell/pack",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-176",
    "price": 350,
    "originalPrice": 473,
    "stock": "In Stock",
    "inStockCount": 168,
    "specs": "Lithium iron phosphate \u00b7 3.2 V nominal per cell",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-176-lifepo4-cellpack.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-176-lifepo4-cellpack.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 350
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 329.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 308.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LiFePO4 cell/pack",
      "Type / Function": "Lithium iron phosphate",
      "Typical Voltage / Rating": "3.2 V nominal per cell",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LiFePO4 cell/pack (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LiFePO4 cell/pack (Lithium iron phosphate) rated for 3.2 V nominal per cell. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-177-lead-acid-sla",
    "name": "Lead-acid SLA",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-177",
    "price": 875,
    "originalPrice": 1181,
    "stock": "In Stock",
    "inStockCount": 179,
    "specs": "Lead-acid battery \u00b7 6 V or 12 V nominal",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-177-lead-acid-sla.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-177-lead-acid-sla.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 875
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 822.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 770.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Lead-acid SLA",
      "Type / Function": "Lead-acid battery",
      "Typical Voltage / Rating": "6 V or 12 V nominal",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Lead-acid SLA (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Lead-acid SLA (Lead-acid battery) rated for 6 V or 12 V nominal. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-178-tp4056-charger-module",
    "name": "TP4056 charger module",
    "category": "Power",
    "manufacturer": "Top Power AS",
    "sku": "PRT-178",
    "price": 30,
    "originalPrice": 40,
    "stock": "In Stock",
    "inStockCount": 190,
    "specs": "1-cell Li-ion charger \u00b7 5 V input; 4.2 V charge termination",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-178-tp4056-charger-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-178-tp4056-charger-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 30
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 28.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 26.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TP4056 charger module",
      "Type / Function": "1-cell Li-ion charger",
      "Typical Voltage / Rating": "5 V input; 4.2 V charge termination",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Top Power AS",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TP4056 charger module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TP4056 charger module (1-cell Li-ion charger) rated for 5 V input; 4.2 V charge termination. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-179-bms-1s2s3s4s",
    "name": "BMS 1S/2S/3S/4S",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-179",
    "price": 165,
    "originalPrice": 223,
    "stock": "In Stock",
    "inStockCount": 201,
    "specs": "Battery management \u00b7 Match cell count, chemistry and current",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-179-bms-1s2s3s4s.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-179-bms-1s2s3s4s.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 165
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 155.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 145.0
      }
    ],
    "techSpecs": {
      "Model / Family": "BMS 1S/2S/3S/4S",
      "Type / Function": "Battery management",
      "Typical Voltage / Rating": "Match cell count, chemistry and current",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BMS 1S/2S/3S/4S (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BMS 1S/2S/3S/4S (Battery management) rated for Match cell count, chemistry and current. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-180-lm7805-7812",
    "name": "LM7805 / 7812",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-180",
    "price": 19,
    "originalPrice": 28.5,
    "stock": "In Stock",
    "inStockCount": 212,
    "specs": "Linear regulator \u00b7 Input higher than output; fixed 5/12 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-180-lm7805-7812.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-180-lm7805-7812.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 19
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 17.9
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 16.7
      }
    ],
    "techSpecs": {
      "Model / Family": "LM7805 / 7812",
      "Type / Function": "Linear regulator",
      "Typical Voltage / Rating": "Input higher than output; fixed 5/12 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LM7805 / 7812 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LM7805 / 7812 (Linear regulator) rated for Input higher than output; fixed 5/12 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-181-ams1117-33",
    "name": "AMS1117-3.3",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-181",
    "price": 24,
    "originalPrice": 32,
    "stock": "In Stock",
    "inStockCount": 223,
    "specs": "LDO regulator \u00b7 Input/output and thermal limits board-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-181-ams1117-33.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-181-ams1117-33.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 24
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 23.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 21.0
      }
    ],
    "techSpecs": {
      "Model / Family": "AMS1117-3.3",
      "Type / Function": "LDO regulator",
      "Typical Voltage / Rating": "Input/output and thermal limits board-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x AMS1117-3.3 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine AMS1117-3.3 (LDO regulator) rated for Input/output and thermal limits board-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-182-lm2596-buck-module",
    "name": "LM2596 buck module",
    "category": "Power",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-182",
    "price": 50,
    "originalPrice": 68,
    "stock": "In Stock",
    "inStockCount": 234,
    "specs": "Step-down converter \u00b7 Common modules accept ~4\u201335 V input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-182-lm2596-buck-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-182-lm2596-buck-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 50
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 47.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 44.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LM2596 buck module",
      "Type / Function": "Step-down converter",
      "Typical Voltage / Rating": "Common modules accept ~4\u201335 V input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Texas Instruments",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LM2596 buck module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LM2596 buck module (Step-down converter) rated for Common modules accept ~4\u201335 V input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Bestseller"
  },
  {
    "id": "prt-183-mp1584-buck-module",
    "name": "MP1584 buck module",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-183",
    "price": 80,
    "originalPrice": 108,
    "stock": "In Stock",
    "inStockCount": 245,
    "specs": "Step-down converter \u00b7 Module input often ~4.5\u201328 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-183-mp1584-buck-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-183-mp1584-buck-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 80
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 75.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 70.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MP1584 buck module",
      "Type / Function": "Step-down converter",
      "Typical Voltage / Rating": "Module input often ~4.5\u201328 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MP1584 buck module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MP1584 buck module (Step-down converter) rated for Module input often ~4.5\u201328 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-184-mt3608-boost-module",
    "name": "MT3608 boost module",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-184",
    "price": 35,
    "originalPrice": 47,
    "stock": "In Stock",
    "inStockCount": 256,
    "specs": "Step-up converter \u00b7 Low-voltage input; module often ~2\u201324 V input",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-184-mt3608-boost-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-184-mt3608-boost-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 35
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 33.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 31.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MT3608 boost module",
      "Type / Function": "Step-up converter",
      "Typical Voltage / Rating": "Low-voltage input; module often ~2\u201324 V input",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MT3608 boost module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MT3608 boost module (Step-up converter) rated for Low-voltage input; module often ~2\u201324 V input. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-185-xl6009-boostbuck-boost-module",
    "name": "XL6009 boost/buck-boost module",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-185",
    "price": 150,
    "originalPrice": 202,
    "stock": "In Stock",
    "inStockCount": 267,
    "specs": "DC-DC converter \u00b7 Module dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-185-xl6009-boostbuck-boost-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-185-xl6009-boostbuck-boost-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 150
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 141.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 132.0
      }
    ],
    "techSpecs": {
      "Model / Family": "XL6009 boost/buck-boost module",
      "Type / Function": "DC-DC converter",
      "Typical Voltage / Rating": "Module dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x XL6009 boost/buck-boost module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine XL6009 boost/buck-boost module (DC-DC converter) rated for Module dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-186-mean-well-lrs-series",
    "name": "Mean Well LRS series",
    "category": "Power",
    "manufacturer": "Mean Well",
    "sku": "PRT-186",
    "price": 2100,
    "originalPrice": 2835,
    "stock": "In Stock",
    "inStockCount": 278,
    "specs": "AC-DC power supply \u00b7 Common 5/12/24/48 V DC outputs",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-186-mean-well-lrs-series.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-186-mean-well-lrs-series.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 2100
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1974.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1848.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Mean Well LRS series",
      "Type / Function": "AC-DC power supply",
      "Typical Voltage / Rating": "Common 5/12/24/48 V DC outputs",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Mean Well",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Mean Well LRS series (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Mean Well LRS series (AC-DC power supply) rated for Common 5/12/24/48 V DC outputs. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-187-usb-c-pd-trigger-board",
    "name": "USB-C PD trigger board",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-187",
    "price": 175,
    "originalPrice": 236,
    "stock": "In Stock",
    "inStockCount": 152,
    "specs": "USB power negotiation \u00b7 Negotiates 5/9/12/15/20 V per source",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-187-usb-c-pd-trigger-board.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-187-usb-c-pd-trigger-board.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 175
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 164.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 154.0
      }
    ],
    "techSpecs": {
      "Model / Family": "USB-C PD trigger board",
      "Type / Function": "USB power negotiation",
      "Typical Voltage / Rating": "Negotiates 5/9/12/15/20 V per source",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x USB-C PD trigger board (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine USB-C PD trigger board (USB power negotiation) rated for Negotiates 5/9/12/15/20 V per source. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-188-solar-panel-61224-v-nominal",
    "name": "Solar panel 6/12/24 V nominal",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-188",
    "price": 675,
    "originalPrice": 911,
    "stock": "In Stock",
    "inStockCount": 163,
    "specs": "PV module \u00b7 Vmp and Voc are panel-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-188-solar-panel-61224-v-nominal.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-188-solar-panel-61224-v-nominal.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 675
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 634.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 594.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Solar panel 6/12/24 V nominal",
      "Type / Function": "PV module",
      "Typical Voltage / Rating": "Vmp and Voc are panel-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Solar panel 6/12/24 V nominal (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Solar panel 6/12/24 V nominal (PV module) rated for Vmp and Voc are panel-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-189-mpptpwm-solar-charge-controller",
    "name": "MPPT/PWM solar charge controller",
    "category": "Power",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-189",
    "price": 4000,
    "originalPrice": 5400,
    "stock": "In Stock",
    "inStockCount": 174,
    "specs": "Battery charge controller \u00b7 Must match panel and battery chemistry",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-189-mpptpwm-solar-charge-controller.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-189-mpptpwm-solar-charge-controller.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 4000
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 3760.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 3520.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MPPT/PWM solar charge controller",
      "Type / Function": "Battery charge controller",
      "Typical Voltage / Rating": "Must match panel and battery chemistry",
      "Unit of Sale": "Per pc",
      "Category Domain": "Power, Batteries & Charging",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MPPT/PWM solar charge controller (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MPPT/PWM solar charge controller (Battery charge controller) rated for Must match panel and battery chemistry. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-190-resistors",
    "name": "Resistors",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-190",
    "price": 0.6,
    "originalPrice": 0.9,
    "stock": "In Stock",
    "inStockCount": 185,
    "specs": "Fixed/variable \u00b7 Common values 1 W\u201310 MW; power 1/8 W to multi-W",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-190-resistors.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-190-resistors.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 0.6
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 0.6
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 0.5
      }
    ],
    "techSpecs": {
      "Model / Family": "Resistors",
      "Type / Function": "Fixed/variable",
      "Typical Voltage / Rating": "Common values 1 W\u201310 MW; power 1/8 W to multi-W",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Resistors (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Resistors (Fixed/variable) rated for Common values 1 W\u201310 MW; power 1/8 W to multi-W. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-191-potentiometer-10k100k",
    "name": "Potentiometer 10k/100k",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-191",
    "price": 24,
    "originalPrice": 32,
    "stock": "In Stock",
    "inStockCount": 196,
    "specs": "Variable resistor \u00b7 Resistance and power rating specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-191-potentiometer-10k100k.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-191-potentiometer-10k100k.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 24
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 23.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 21.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Potentiometer 10k/100k",
      "Type / Function": "Variable resistor",
      "Typical Voltage / Rating": "Resistance and power rating specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Potentiometer 10k/100k (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Potentiometer 10k/100k (Variable resistor) rated for Resistance and power rating specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-192-capacitors-ceramicelectrolyticfilm",
    "name": "Capacitors ceramic/electrolytic/film",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-192",
    "price": 7.8,
    "originalPrice": 11.7,
    "stock": "In Stock",
    "inStockCount": 207,
    "specs": "Passive storage \u00b7 Voltage rating must exceed circuit maximum",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-192-capacitors-ceramicelectrolyticfilm.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-192-capacitors-ceramicelectrolyticfilm.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 7.8
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 7.3
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 6.9
      }
    ],
    "techSpecs": {
      "Model / Family": "Capacitors ceramic/electrolytic/film",
      "Type / Function": "Passive storage",
      "Typical Voltage / Rating": "Voltage rating must exceed circuit maximum",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Capacitors ceramic/electrolytic/film (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Capacitors ceramic/electrolytic/film (Passive storage) rated for Voltage rating must exceed circuit maximum. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-193-diodes-1n4148-1n4007",
    "name": "Diodes 1N4148 / 1N4007",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-193",
    "price": 1.8,
    "originalPrice": 2.7,
    "stock": "In Stock",
    "inStockCount": 218,
    "specs": "Signal/rectifier diode \u00b7 Reverse voltage/current part-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-193-diodes-1n4148-1n4007.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-193-diodes-1n4148-1n4007.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 1.8
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 1.7
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 1.6
      }
    ],
    "techSpecs": {
      "Model / Family": "Diodes 1N4148 / 1N4007",
      "Type / Function": "Signal/rectifier diode",
      "Typical Voltage / Rating": "Reverse voltage/current part-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Diodes 1N4148 / 1N4007 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Diodes 1N4148 / 1N4007 (Signal/rectifier diode) rated for Reverse voltage/current part-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-194-schottky-ss14-1n5819",
    "name": "Schottky SS14 / 1N5819",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-194",
    "price": 5,
    "originalPrice": 7.5,
    "stock": "In Stock",
    "inStockCount": 229,
    "specs": "Schottky diode \u00b7 Current and reverse rating model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-194-schottky-ss14-1n5819.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-194-schottky-ss14-1n5819.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 5
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 4.7
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 4.4
      }
    ],
    "techSpecs": {
      "Model / Family": "Schottky SS14 / 1N5819",
      "Type / Function": "Schottky diode",
      "Typical Voltage / Rating": "Current and reverse rating model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Schottky SS14 / 1N5819 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Schottky SS14 / 1N5819 (Schottky diode) rated for Current and reverse rating model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-195-mosfet-irlz44n-ao3400",
    "name": "MOSFET IRLZ44N / AO3400",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-195",
    "price": 68,
    "originalPrice": 92,
    "stock": "In Stock",
    "inStockCount": 240,
    "specs": "N-channel power MOSFET \u00b7 Gate drive and current depend on device",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-195-mosfet-irlz44n-ao3400.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-195-mosfet-irlz44n-ao3400.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 68
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 64.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 60.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MOSFET IRLZ44N / AO3400",
      "Type / Function": "N-channel power MOSFET",
      "Typical Voltage / Rating": "Gate drive and current depend on device",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MOSFET IRLZ44N / AO3400 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MOSFET IRLZ44N / AO3400 (N-channel power MOSFET) rated for Gate drive and current depend on device. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-196-mosfet-irfz44n",
    "name": "MOSFET IRFZ44N",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-196",
    "price": 43,
    "originalPrice": 58,
    "stock": "In Stock",
    "inStockCount": 251,
    "specs": "N-channel MOSFET \u00b7 Not logic-level at 3.3 V; check RDS(on) gate voltage",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-196-mosfet-irfz44n.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-196-mosfet-irfz44n.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 43
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 40.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 38.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MOSFET IRFZ44N",
      "Type / Function": "N-channel MOSFET",
      "Typical Voltage / Rating": "Not logic-level at 3.3 V; check RDS(on) gate voltage",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MOSFET IRFZ44N (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MOSFET IRFZ44N (N-channel MOSFET) rated for Not logic-level at 3.3 V; check RDS(on) gate voltage. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-197-bjt-bc547-bc557",
    "name": "BJT BC547 / BC557",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-197",
    "price": 3.3,
    "originalPrice": 4.9,
    "stock": "In Stock",
    "inStockCount": 262,
    "specs": "NPN/PNP transistor \u00b7 Voltage/current limits datasheet-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-197-bjt-bc547-bc557.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-197-bjt-bc547-bc557.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 3.3
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 3.1
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 2.9
      }
    ],
    "techSpecs": {
      "Model / Family": "BJT BC547 / BC557",
      "Type / Function": "NPN/PNP transistor",
      "Typical Voltage / Rating": "Voltage/current limits datasheet-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x BJT BC547 / BC557 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine BJT BC547 / BC557 (NPN/PNP transistor) rated for Voltage/current limits datasheet-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-198-2n2222-pn2222",
    "name": "2N2222 / PN2222",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-198",
    "price": 6.5,
    "originalPrice": 9.8,
    "stock": "In Stock",
    "inStockCount": 273,
    "specs": "NPN transistor \u00b7 Part-specific limits",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-198-2n2222-pn2222.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-198-2n2222-pn2222.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 6.5
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 6.1
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 5.7
      }
    ],
    "techSpecs": {
      "Model / Family": "2N2222 / PN2222",
      "Type / Function": "NPN transistor",
      "Typical Voltage / Rating": "Part-specific limits",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 2N2222 / PN2222 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 2N2222 / PN2222 (NPN transistor) rated for Part-specific limits. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-199-tip120-tip122",
    "name": "TIP120 / TIP122",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-199",
    "price": 28,
    "originalPrice": 38,
    "stock": "In Stock",
    "inStockCount": 284,
    "specs": "Darlington transistor \u00b7 High saturation voltage; heatsinking as needed",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-199-tip120-tip122.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-199-tip120-tip122.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 28
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 26.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 25.0
      }
    ],
    "techSpecs": {
      "Model / Family": "TIP120 / TIP122",
      "Type / Function": "Darlington transistor",
      "Typical Voltage / Rating": "High saturation voltage; heatsinking as needed",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TIP120 / TIP122 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TIP120 / TIP122 (Darlington transistor) rated for High saturation voltage; heatsinking as needed. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-200-uln2003a-uln2803a",
    "name": "ULN2003A / ULN2803A",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-200",
    "price": 30,
    "originalPrice": 40,
    "stock": "In Stock",
    "inStockCount": 158,
    "specs": "Darlington driver array \u00b7 Logic input; output voltage/current limits",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-200-uln2003a-uln2803a.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-200-uln2003a-uln2803a.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 30
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 28.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 26.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ULN2003A / ULN2803A",
      "Type / Function": "Darlington driver array",
      "Typical Voltage / Rating": "Logic input; output voltage/current limits",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ULN2003A / ULN2803A (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ULN2003A / ULN2803A (Darlington driver array) rated for Logic input; output voltage/current limits. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-201-ne555-tlc555",
    "name": "NE555 / TLC555",
    "category": "Tools & Accessories",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-201",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 169,
    "specs": "Timer IC \u00b7 Bipolar 555 commonly 4.5\u201316 V; CMOS variants wider",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-201-ne555-tlc555.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-201-ne555-tlc555.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "NE555 / TLC555",
      "Type / Function": "Timer IC",
      "Typical Voltage / Rating": "Bipolar 555 commonly 4.5\u201316 V; CMOS variants wider",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Texas Instruments",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x NE555 / TLC555 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine NE555 / TLC555 (Timer IC) rated for Bipolar 555 commonly 4.5\u201316 V; CMOS variants wider. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-202-lm358-lm324",
    "name": "LM358 / LM324",
    "category": "Tools & Accessories",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-202",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 180,
    "specs": "Op-amp \u00b7 Single-supply ranges model-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-202-lm358-lm324.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-202-lm358-lm324.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LM358 / LM324",
      "Type / Function": "Op-amp",
      "Typical Voltage / Rating": "Single-supply ranges model-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Texas Instruments",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LM358 / LM324 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LM358 / LM324 (Op-amp) rated for Single-supply ranges model-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-203-lm393",
    "name": "LM393",
    "category": "Tools & Accessories",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-203",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 191,
    "specs": "Dual comparator \u00b7 Supply typically 2\u201336 V family",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-203-lm393.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-203-lm393.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "LM393",
      "Type / Function": "Dual comparator",
      "Typical Voltage / Rating": "Supply typically 2\u201336 V family",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Texas Instruments",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x LM393 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine LM393 (Dual comparator) rated for Supply typically 2\u201336 V family. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-204-pc817",
    "name": "PC817",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-204",
    "price": 10,
    "originalPrice": 15.0,
    "stock": "In Stock",
    "inStockCount": 202,
    "specs": "Optocoupler \u00b7 LED input current-limited; output ratings specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-204-pc817.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-204-pc817.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 10
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 9.4
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 8.8
      }
    ],
    "techSpecs": {
      "Model / Family": "PC817",
      "Type / Function": "Optocoupler",
      "Typical Voltage / Rating": "LED input current-limited; output ratings specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PC817 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PC817 (Optocoupler) rated for LED input current-limited; output ratings specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-205-4n35",
    "name": "4N35",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-205",
    "price": 28,
    "originalPrice": 38,
    "stock": "In Stock",
    "inStockCount": 213,
    "specs": "Optocoupler \u00b7 Part-specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-205-4n35.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-205-4n35.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 28
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 26.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 25.0
      }
    ],
    "techSpecs": {
      "Model / Family": "4N35",
      "Type / Function": "Optocoupler",
      "Typical Voltage / Rating": "Part-specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 4N35 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 4N35 (Optocoupler) rated for Part-specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-206-ads1115",
    "name": "ADS1115",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-206",
    "price": 375,
    "originalPrice": 506,
    "stock": "In Stock",
    "inStockCount": 224,
    "specs": "16-bit ADC \u00b7 2.0\u20135.5 V supply; input limits matter",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-206-ads1115.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-206-ads1115.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 375
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 352.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 330.0
      }
    ],
    "techSpecs": {
      "Model / Family": "ADS1115",
      "Type / Function": "16-bit ADC",
      "Typical Voltage / Rating": "2.0\u20135.5 V supply; input limits matter",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x ADS1115 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine ADS1115 (16-bit ADC) rated for 2.0\u20135.5 V supply; input limits matter. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-207-mcp3008",
    "name": "MCP3008",
    "category": "Tools & Accessories",
    "manufacturer": "Microchip Technology",
    "sku": "PRT-207",
    "price": 300,
    "originalPrice": 405,
    "stock": "In Stock",
    "inStockCount": 235,
    "specs": "10-bit SPI ADC \u00b7 2.7\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-207-mcp3008.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-207-mcp3008.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 300
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 282.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 264.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MCP3008",
      "Type / Function": "10-bit SPI ADC",
      "Typical Voltage / Rating": "2.7\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Microchip Technology",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MCP3008 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MCP3008 (10-bit SPI ADC) rated for 2.7\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-208-74hc595",
    "name": "74HC595",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-208",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 246,
    "specs": "8-bit shift register \u00b7 2\u20136 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-208-74hc595.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-208-74hc595.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "74HC595",
      "Type / Function": "8-bit shift register",
      "Typical Voltage / Rating": "2\u20136 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x 74HC595 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine 74HC595 (8-bit shift register) rated for 2\u20136 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-209-cd4017",
    "name": "CD4017",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-209",
    "price": 20,
    "originalPrice": 27,
    "stock": "In Stock",
    "inStockCount": 257,
    "specs": "Decade counter \u00b7 3\u201318 V family range",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-209-cd4017.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-209-cd4017.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 20
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 19.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 18.0
      }
    ],
    "techSpecs": {
      "Model / Family": "CD4017",
      "Type / Function": "Decade counter",
      "Typical Voltage / Rating": "3\u201318 V family range",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x CD4017 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine CD4017 (Decade counter) rated for 3\u201318 V family range. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-210-pcf8574",
    "name": "PCF8574",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-210",
    "price": 120,
    "originalPrice": 162,
    "stock": "In Stock",
    "inStockCount": 268,
    "specs": "I/O expander \u00b7 2.5\u20136 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-210-pcf8574.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-210-pcf8574.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 120
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 113.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 106.0
      }
    ],
    "techSpecs": {
      "Model / Family": "PCF8574",
      "Type / Function": "I/O expander",
      "Typical Voltage / Rating": "2.5\u20136 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x PCF8574 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine PCF8574 (I/O expander) rated for 2.5\u20136 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-211-max485",
    "name": "MAX485",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-211",
    "price": 35,
    "originalPrice": 47,
    "stock": "In Stock",
    "inStockCount": 279,
    "specs": "RS-485 transceiver \u00b7 5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-211-max485.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-211-max485.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 35
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 33.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 31.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MAX485",
      "Type / Function": "RS-485 transceiver",
      "Typical Voltage / Rating": "5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MAX485 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MAX485 (RS-485 transceiver) rated for 5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-212-fuse-resettable-ptc",
    "name": "Fuse / resettable PTC",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-212",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 153,
    "specs": "Overcurrent protection \u00b7 Select current, voltage and interrupt rating",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-212-fuse-resettable-ptc.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-212-fuse-resettable-ptc.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Fuse / resettable PTC",
      "Type / Function": "Overcurrent protection",
      "Typical Voltage / Rating": "Select current, voltage and interrupt rating",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Fuse / resettable PTC (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Fuse / resettable PTC (Overcurrent protection) rated for Select current, voltage and interrupt rating. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-213-tvs-diode",
    "name": "TVS diode",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-213",
    "price": 15,
    "originalPrice": 22.5,
    "stock": "In Stock",
    "inStockCount": 164,
    "specs": "Transient suppression \u00b7 Standoff voltage selected for circuit",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-213-tvs-diode.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-213-tvs-diode.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 15
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 14.1
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 13.2
      }
    ],
    "techSpecs": {
      "Model / Family": "TVS diode",
      "Type / Function": "Transient suppression",
      "Typical Voltage / Rating": "Standoff voltage selected for circuit",
      "Unit of Sale": "Per pc",
      "Category Domain": "Discrete Components, ICs & Protection",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x TVS diode (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine TVS diode (Transient suppression) rated for Standoff voltage selected for circuit. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-214-breadboard-400830-point",
    "name": "Breadboard 400/830 point",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-214",
    "price": 140,
    "originalPrice": 189,
    "stock": "In Stock",
    "inStockCount": 175,
    "specs": "Solderless prototyping \u00b7 Low-voltage, low-current prototyping only",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-214-breadboard-400830-point.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-214-breadboard-400830-point.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 140
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 132.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 123.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Breadboard 400/830 point",
      "Type / Function": "Solderless prototyping",
      "Typical Voltage / Rating": "Low-voltage, low-current prototyping only",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Breadboard 400/830 point (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Breadboard 400/830 point (Solderless prototyping) rated for Low-voltage, low-current prototyping only. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-215-perfboard-stripboard-pcb",
    "name": "Perfboard / stripboard / PCB",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-215",
    "price": 75,
    "originalPrice": 101,
    "stock": "In Stock",
    "inStockCount": 186,
    "specs": "Prototyping board \u00b7 Track/current design dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-215-perfboard-stripboard-pcb.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-215-perfboard-stripboard-pcb.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 75
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 70.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 66.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Perfboard / stripboard / PCB",
      "Type / Function": "Prototyping board",
      "Typical Voltage / Rating": "Track/current design dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Perfboard / stripboard / PCB (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Perfboard / stripboard / PCB (Prototyping board) rated for Track/current design dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-216-jumper-wires-dupont",
    "name": "Jumper wires Dupont",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-216",
    "price": 85,
    "originalPrice": 115,
    "stock": "In Stock",
    "inStockCount": 197,
    "specs": "Male/female jumper \u00b7 Current rating depends on wire/gauge",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-216-jumper-wires-dupont.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-216-jumper-wires-dupont.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 85
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 80.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 75.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Jumper wires Dupont",
      "Type / Function": "Male/female jumper",
      "Typical Voltage / Rating": "Current rating depends on wire/gauge",
      "Unit of Sale": "Per pack of 40",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Jumper wires Dupont (pack of 40)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Jumper wires Dupont (Male/female jumper) rated for Current rating depends on wire/gauge. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee.",
    "badge": "Essential"
  },
  {
    "id": "prt-217-screw-terminal-blocks",
    "name": "Screw terminal blocks",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-217",
    "price": 13,
    "originalPrice": 19.5,
    "stock": "In Stock",
    "inStockCount": 208,
    "specs": "Wire termination \u00b7 Pitch and current rating specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-217-screw-terminal-blocks.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-217-screw-terminal-blocks.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 13
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 12.2
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 11.4
      }
    ],
    "techSpecs": {
      "Model / Family": "Screw terminal blocks",
      "Type / Function": "Wire termination",
      "Typical Voltage / Rating": "Pitch and current rating specific",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Screw terminal blocks (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Screw terminal blocks (Wire termination) rated for Pitch and current rating specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-218-jst-xh-ph-connectors",
    "name": "JST-XH / PH connectors",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-218",
    "price": 17,
    "originalPrice": 25.5,
    "stock": "In Stock",
    "inStockCount": 219,
    "specs": "Wire-to-board \u00b7 Current and pitch specific",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-218-jst-xh-ph-connectors.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-218-jst-xh-ph-connectors.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 17
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 16.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 15.0
      }
    ],
    "techSpecs": {
      "Model / Family": "JST-XH / PH connectors",
      "Type / Function": "Wire-to-board",
      "Typical Voltage / Rating": "Current and pitch specific",
      "Unit of Sale": "Per set",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x JST-XH / PH connectors (set)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine JST-XH / PH connectors (Wire-to-board) rated for Current and pitch specific. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-219-xt30-xt60-connectors",
    "name": "XT30 / XT60 connectors",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-219",
    "price": 73,
    "originalPrice": 99,
    "stock": "In Stock",
    "inStockCount": 230,
    "specs": "High-current DC \u00b7 Current rating by genuine connector and wire",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-219-xt30-xt60-connectors.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-219-xt30-xt60-connectors.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 73
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 69.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 64.0
      }
    ],
    "techSpecs": {
      "Model / Family": "XT30 / XT60 connectors",
      "Type / Function": "High-current DC",
      "Typical Voltage / Rating": "Current rating by genuine connector and wire",
      "Unit of Sale": "Per pair",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x XT30 / XT60 connectors (pair)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine XT30 / XT60 connectors (High-current DC) rated for Current rating by genuine connector and wire. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-220-usb-uart-cp2102-ch340-ft232",
    "name": "USB-UART CP2102 / CH340 / FT232",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-220",
    "price": 170,
    "originalPrice": 230,
    "stock": "In Stock",
    "inStockCount": 241,
    "specs": "USB serial bridge \u00b7 3.3/5 V logic options; verify jumper",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-220-usb-uart-cp2102-ch340-ft232.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-220-usb-uart-cp2102-ch340-ft232.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 170
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 160.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 150.0
      }
    ],
    "techSpecs": {
      "Model / Family": "USB-UART CP2102 / CH340 / FT232",
      "Type / Function": "USB serial bridge",
      "Typical Voltage / Rating": "3.3/5 V logic options; verify jumper",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x USB-UART CP2102 / CH340 / FT232 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine USB-UART CP2102 / CH340 / FT232 (USB serial bridge) rated for 3.3/5 V logic options; verify jumper. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-221-logic-level-shifter-bss138",
    "name": "Logic level shifter BSS138",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-221",
    "price": 65,
    "originalPrice": 88,
    "stock": "In Stock",
    "inStockCount": 252,
    "specs": "Bidirectional I2C shifter \u00b7 Low-voltage logic; board dependent",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-221-logic-level-shifter-bss138.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-221-logic-level-shifter-bss138.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 65
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 61.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 57.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Logic level shifter BSS138",
      "Type / Function": "Bidirectional I2C shifter",
      "Typical Voltage / Rating": "Low-voltage logic; board dependent",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Logic level shifter BSS138 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Logic level shifter BSS138 (Bidirectional I2C shifter) rated for Low-voltage logic; board dependent. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-222-microsd-module",
    "name": "MicroSD module",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-222",
    "price": 80,
    "originalPrice": 108,
    "stock": "In Stock",
    "inStockCount": 263,
    "specs": "Storage interface \u00b7 3.3 V card; level-shifted boards vary",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-222-microsd-module.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-222-microsd-module.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 80
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 75.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 70.0
      }
    ],
    "techSpecs": {
      "Model / Family": "MicroSD module",
      "Type / Function": "Storage interface",
      "Typical Voltage / Rating": "3.3 V card; level-shifted boards vary",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x MicroSD module (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine MicroSD module (Storage interface) rated for 3.3 V card; level-shifted boards vary. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-223-camera-ov2640-ov5640",
    "name": "Camera OV2640 / OV5640",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-223",
    "price": 975,
    "originalPrice": 1316,
    "stock": "In Stock",
    "inStockCount": 274,
    "specs": "Image sensor \u00b7 Module-specific; often 3.3 V domain",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-223-camera-ov2640-ov5640.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-223-camera-ov2640-ov5640.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 975
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 916.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 858.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Camera OV2640 / OV5640",
      "Type / Function": "Image sensor",
      "Typical Voltage / Rating": "Module-specific; often 3.3 V domain",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Camera OV2640 / OV5640 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Camera OV2640 / OV5640 (Image sensor) rated for Module-specific; often 3.3 V domain. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-224-rtc-ds3231",
    "name": "RTC DS3231",
    "category": "Tools & Accessories",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-224",
    "price": 215,
    "originalPrice": 290,
    "stock": "In Stock",
    "inStockCount": 285,
    "specs": "Real-time clock \u00b7 2.3\u20135.5 V",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-224-rtc-ds3231.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-224-rtc-ds3231.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 215
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 202.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 189.0
      }
    ],
    "techSpecs": {
      "Model / Family": "RTC DS3231",
      "Type / Function": "Real-time clock",
      "Typical Voltage / Rating": "2.3\u20135.5 V",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Maxim Integrated",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x RTC DS3231 (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine RTC DS3231 (Real-time clock) rated for 2.3\u20135.5 V. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-225-buzzer-activepassive",
    "name": "Buzzer active/passive",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-225",
    "price": 25,
    "originalPrice": 34,
    "stock": "In Stock",
    "inStockCount": 159,
    "specs": "Sounder \u00b7 3.3/5/12 V variants",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-225-buzzer-activepassive.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-225-buzzer-activepassive.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 25
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 24.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 22.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Buzzer active/passive",
      "Type / Function": "Sounder",
      "Typical Voltage / Rating": "3.3/5/12 V variants",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Buzzer active/passive (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Buzzer active/passive (Sounder) rated for 3.3/5/12 V variants. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-226-cooling-fan-51224-v",
    "name": "Cooling fan 5/12/24 V",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-226",
    "price": 360,
    "originalPrice": 486,
    "stock": "In Stock",
    "inStockCount": 170,
    "specs": "Brushless DC fan \u00b7 Rated voltage printed on fan",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-226-cooling-fan-51224-v.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-226-cooling-fan-51224-v.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 360
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 338.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 317.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Cooling fan 5/12/24 V",
      "Type / Function": "Brushless DC fan",
      "Typical Voltage / Rating": "Rated voltage printed on fan",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Cooling fan 5/12/24 V (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Cooling fan 5/12/24 V (Brushless DC fan) rated for Rated voltage printed on fan. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-227-heatsink-thermal-pad",
    "name": "Heatsink / thermal pad",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-227",
    "price": 55,
    "originalPrice": 74,
    "stock": "In Stock",
    "inStockCount": 181,
    "specs": "Thermal management \u00b7 No voltage; size and thermal resistance matter",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-227-heatsink-thermal-pad.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-227-heatsink-thermal-pad.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 55
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 52.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 48.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Heatsink / thermal pad",
      "Type / Function": "Thermal management",
      "Typical Voltage / Rating": "No voltage; size and thermal resistance matter",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Heatsink / thermal pad (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Heatsink / thermal pad (Thermal management) rated for No voltage; size and thermal resistance matter. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  },
  {
    "id": "prt-228-enclosure-ip-rated",
    "name": "Enclosure IP-rated",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Silicon",
    "sku": "PRT-228",
    "price": 575,
    "originalPrice": 776,
    "stock": "In Stock",
    "inStockCount": 192,
    "specs": "Mechanical protection \u00b7 No electrical rating; check IP rating",
    "rating": 0,
    "reviewCount": 0,
    "image": "/products/items/prt-228-enclosure-ip-rated.jpg",
    "datasheetUrl": "https://docs.partsly.in/datasheets/prt-228-enclosure-ip-rated.pdf",
    "volumeTiers": [
      {
        "minQty": 1,
        "maxQty": 9,
        "pricePerUnit": 575
      },
      {
        "minQty": 10,
        "maxQty": 49,
        "pricePerUnit": 540.0
      },
      {
        "minQty": 50,
        "maxQty": null,
        "pricePerUnit": 506.0
      }
    ],
    "techSpecs": {
      "Model / Family": "Enclosure IP-rated",
      "Type / Function": "Mechanical protection",
      "Typical Voltage / Rating": "No electrical rating; check IP rating",
      "Unit of Sale": "Per pc",
      "Category Domain": "Connectors, Prototyping & Common Modules",
      "Manufacturer": "Partsly Silicon",
      "Origin": "Authorized Distributor Import (India)",
      "Warranty": "7-Day Replacement Guarantee",
      "GST Invoice": "Included (18% Tax Invoice)"
    },
    "whatsIncluded": [
      "1x Enclosure IP-rated (pc)",
      "Anti-Static Sealed Moisture-Barrier Protective Packaging",
      "Partsly Quality Inspection QC Pass Stamp"
    ],
    "description": "Genuine Enclosure IP-rated (Mechanical protection) designed for rugged mechanical and environmental protection. Procured for Indian makers, engineering labs, and R&D prototyping. Dispatches locally across Hyderabad with same-day dispatch and 100% silicon authenticity guarantee."
  }
];

export function getProductById(id: string): ComponentItem | undefined {
  if (!id) return undefined;
  const normalized = id.toLowerCase().trim();

  // 1. Direct ID match
  const direct = COMPONENTS_CATALOG.find((p) => p.id === id);
  if (direct) return direct;

  // 2. Case-insensitive or SKU match
  const bySku = COMPONENTS_CATALOG.find(
    (p) => p.id.toLowerCase() === normalized || (p.sku && p.sku.toLowerCase() === normalized)
  );
  if (bySku) return bySku;

  // 3. Slug / alias match (e.g. "esp32-devkit-v1" matches "prt-007-esp32-devkit-v1-wroom-32")
  return COMPONENTS_CATALOG.find((p) => {
    const pSlug = p.id.replace(/^prt-\d+-/, "").toLowerCase();
    return pSlug === normalized || pSlug.startsWith(normalized) || normalized.includes(pSlug);
  });
}

export function calculateTierPrice(item: ComponentItem, quantity: number): number {
  if (!item.volumeTiers || item.volumeTiers.length === 0) {
    return item.price;
  }
  for (const tier of item.volumeTiers) {
    if (quantity >= tier.minQty && (tier.maxQty === null || quantity <= tier.maxQty)) {
      return tier.pricePerUnit;
    }
  }
  return item.price;
}

export function filterProducts(
  catalog: ComponentItem[],
  query: string,
  category: string,
  minPrice: number,
  maxPrice: number,
  inStockOnly: boolean,
  minRating: number,
  sortBy: string
): ComponentItem[] {
  const cleanQ = (query || "").trim().toLowerCase();
  const cleanCat = (category || "All Categories").trim().toLowerCase();
  const rawTokens = cleanQ.split(/\s+/).filter(Boolean);

  let result = (catalog || []).filter((item) => {
    if (!item) return false;

    const name = (item.name || "").toLowerCase();
    const mfr = (item.manufacturer || "").toLowerCase();
    const sku = (item.sku || "").toLowerCase();
    const specs = (item.specs || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const combined = `${name} ${mfr} ${sku} ${specs} ${desc}`;

    const matchesQuery =
      rawTokens.length === 0 ||
      rawTokens.every((token) => combined.includes(token));

    const itemCat = (item.category || (item as any).category_name || "").toLowerCase().trim();
    const normCleanCat = cleanCat.replace(/\+/g, " ").replace(/%26/g, "&").trim();
    const matchesCategory =
      normCleanCat === "all categories" ||
      normCleanCat === "all" ||
      normCleanCat === "" ||
      itemCat === normCleanCat ||
      (normCleanCat === "microcontrollers" && (itemCat === "development boards" || itemCat === "modules" || name.includes("atmega") || name.includes("rp2040") || name.includes("stm32") || name.includes("esp32")));

    const price = Number(item.price) || 0;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    const inStockCount = Number(item.inStockCount ?? (item.stock?.toLowerCase().includes("in stock") ? 10 : 0));
    const matchesStock = !inStockOnly || inStockCount > 0;

    const rating = Number(item.rating) || 0;
    const matchesRating = rating >= minRating;

    return (
      matchesQuery &&
      matchesCategory &&
      matchesPrice &&
      matchesStock &&
      matchesRating
    );
  });

  if (sortBy === "price-asc" || sortBy === "price_asc") {
    result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortBy === "price-desc" || sortBy === "price_desc") {
    result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sortBy === "rating") {
    result.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  } else if (cleanQ !== "") {
    // Relevance sort when a search query is active
    result.sort((a, b) => {
      const aName = (a.name || "").toLowerCase();
      const bName = (b.name || "").toLowerCase();

      const aExact = aName === cleanQ ? 100 : aName.startsWith(cleanQ) ? 60 : aName.includes(cleanQ) ? 30 : 0;
      const bExact = bName === cleanQ ? 100 : bName.startsWith(cleanQ) ? 60 : bName.includes(cleanQ) ? 30 : 0;

      if (aExact !== bExact) return bExact - aExact;
      return (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
    });
  } else if (sortBy === "popular") {
    result.sort((a, b) => (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0));
  }

  return result;
}
