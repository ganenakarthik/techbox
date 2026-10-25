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
    "id": "esp32-devkit-v1",
    "name": "ESP32 Dev Board (30-Pin CP2102)",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-ESP32DEV",
    "price": 399,
    "originalPrice": 699,
    "badge": "Bestseller",
    "stock": "In Stock",
    "inStockCount": 150,
    "specs": "Dual-Core 240MHz, Wi-Fi 802.11b/g/n, BLE 4.2, 30 GPIOs",
    "rating": 4.8,
    "reviewCount": 2410,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-devkit-v1.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "esp32-devkit-v1",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32 Dev Board (30-Pin CP2102)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual-Core 240MHz, Wi-Fi 802.11b/g/n, BLE 4.2, 30 GPIOs. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "esp32-s3-devkit",
    "name": "ESP32-S3 DevKit N8R8 (AI Vector)",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-ESP32S3D",
    "price": 649,
    "originalPrice": 999,
    "badge": "High Performance",
    "stock": "In Stock",
    "inStockCount": 187,
    "specs": "Dual-Core LX7 240MHz, 8MB Flash, 8MB PSRAM, USB OTG",
    "rating": 4.9,
    "reviewCount": 780,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-s3-devkit.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "esp32-s3-devkit",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32-S3 DevKit N8R8 (AI Vector)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual-Core LX7 240MHz, 8MB Flash, 8MB PSRAM, USB OTG. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "esp32-cam-ov2640",
    "name": "ESP32-CAM Board with OV2640 Camera",
    "category": "Development Boards",
    "manufacturer": "Ai-Thinker",
    "sku": "PRT-ESP32CAM",
    "price": 489,
    "originalPrice": 750,
    "badge": "Camera IoT",
    "stock": "In Stock",
    "inStockCount": 224,
    "specs": "2MP OV2640 Camera, MicroSD Slot, Onboard Flash LED",
    "rating": 4.6,
    "reviewCount": 1320,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCYYU-wRSE_HrAG3dzQ6bkCcOWx7Mo8MvC9Vz76as7e970hqkmi_2DALuoQVXRbiVjBu9CUkM0FsNpVdsdGOAceoVJPoaeCwwlrHJhxNoxKu8jeq7fd0Cttt8TSsLbF9Yf4S6u5npFqxy5DNgkAexh_hGAOBM98UqLsluXGXlvnfL4uol-AZwTgGqkmcs5Hded2CjtF_imZRai8YW201eh0BGzsxNvvajNgLLXnSK_c8NuFxYPm59T1",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-cam-ov2640.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Ai-Thinker",
      "Model Reference": "esp32-cam-ov2640",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32-CAM Board with OV2640 Camera",
      "Anti-Static Sealed Pouch"
    ],
    "description": "2MP OV2640 Camera, MicroSD Slot, Onboard Flash LED. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "nodemcu-esp8266-v3",
    "name": "NodeMCU ESP8266 V3 CH340",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-NODEMCUE",
    "price": 249,
    "originalPrice": 399,
    "badge": "Budget IoT",
    "stock": "In Stock",
    "inStockCount": 261,
    "specs": "80MHz Wi-Fi SoC, 4MB Flash, Breadboard Friendly",
    "rating": 4.7,
    "reviewCount": 3100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAlAtGIpFs6NW4NRNaEiCOnSCURfJnXkI_SreFed10oMbjMqTVkNUzJBGyfxHwKqvajnbe2wBDtbvfN_gGms-wES_33QrT_vx5TADo_9afDNxyeV-XdbCPCUDB6hV4rcYSrDbSdn5OUV40f3k-hIsaT3fJ8X3skb3PqJnZnY2TG1vSw9WQ1shCkmkb2ogE-ODSoZpIgEIi_U_wyoebvtCqPzRCpJcK6I9KPXM1t-ym6P8OUAImuuz_A",
    "datasheetUrl": "https://docs.partsly.in/datasheets/nodemcu-esp8266-v3.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "nodemcu-esp8266-v3",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x NodeMCU ESP8266 V3 CH340",
      "Anti-Static Sealed Pouch"
    ],
    "description": "80MHz Wi-Fi SoC, 4MB Flash, Breadboard Friendly. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "arduino-uno-r3",
    "name": "Arduino Uno R3 (ATmega328P DIP)",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-ARDUINOU",
    "price": 499,
    "originalPrice": 750,
    "badge": "Bestseller",
    "stock": "In Stock",
    "inStockCount": 298,
    "specs": "16MHz ATmega328P, 14 Digital I/O, 6 Analog, 5V Logic",
    "rating": 4.8,
    "reviewCount": 4200,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
    "datasheetUrl": "https://docs.partsly.in/datasheets/arduino-uno-r3.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Arduino",
      "Model Reference": "arduino-uno-r3",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Arduino Uno R3 (ATmega328P DIP)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "16MHz ATmega328P, 14 Digital I/O, 6 Analog, 5V Logic. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "arduino-nano-v3",
    "name": "Arduino Nano V3 (Type-C / ATmega328P)",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-ARDUINON",
    "price": 299,
    "originalPrice": 450,
    "badge": "Compact",
    "stock": "In Stock",
    "inStockCount": 335,
    "specs": "Compact Breadboard Form-Factor, Type-C, 8 Analog Inputs",
    "rating": 4.7,
    "reviewCount": 2150,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/arduino-nano-v3.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Arduino",
      "Model Reference": "arduino-nano-v3",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Arduino Nano V3 (Type-C / ATmega328P)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Compact Breadboard Form-Factor, Type-C, 8 Analog Inputs. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "arduino-mega-2560",
    "name": "Arduino Mega 2560 R3 (54 I/O Pins)",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-ARDUINOM",
    "price": 899,
    "originalPrice": 1450,
    "badge": "Robotics Core",
    "stock": "In Stock",
    "inStockCount": 372,
    "specs": "ATmega2560 16MHz, 54 Digital I/O, 16 Analog Inputs",
    "rating": 4.8,
    "reviewCount": 1120,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
    "datasheetUrl": "https://docs.partsly.in/datasheets/arduino-mega-2560.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Arduino",
      "Model Reference": "arduino-mega-2560",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Arduino Mega 2560 R3 (54 I/O Pins)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "ATmega2560 16MHz, 54 Digital I/O, 16 Analog Inputs. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "arduino-pro-mini",
    "name": "Arduino Pro Mini 5V 16MHz",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-ARDUINOP",
    "price": 199,
    "originalPrice": 299,
    "badge": "Low Profile",
    "stock": "In Stock",
    "inStockCount": 409,
    "specs": "ATmega328P, Ultra-Thin Minimalist Board, 5V 16MHz",
    "rating": 4.6,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/arduino-pro-mini.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Arduino",
      "Model Reference": "arduino-pro-mini",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Arduino Pro Mini 5V 16MHz",
      "Anti-Static Sealed Pouch"
    ],
    "description": "ATmega328P, Ultra-Thin Minimalist Board, 5V 16MHz. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raspberry-pi-pico",
    "name": "Raspberry Pi Pico (RP2040 Dual ARM)",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-RASPBERR",
    "price": 379,
    "originalPrice": 499,
    "badge": "Official RP2040",
    "stock": "In Stock",
    "inStockCount": 446,
    "specs": "Dual Cortex-M0+ @ 133MHz, 2MB Flash, Programmable I/O",
    "rating": 4.9,
    "reviewCount": 1840,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raspberry-pi-pico.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Model Reference": "raspberry-pi-pico",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raspberry Pi Pico (RP2040 Dual ARM)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual Cortex-M0+ @ 133MHz, 2MB Flash, Programmable I/O. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raspberry-pi-pico-w",
    "name": "Raspberry Pi Pico W (Wi-Fi + BLE)",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-RASPBERR",
    "price": 549,
    "originalPrice": 799,
    "badge": "Wireless Pico",
    "stock": "In Stock",
    "inStockCount": 483,
    "specs": "RP2040 + CYW43439 2.4GHz Wi-Fi 4 & Bluetooth 5.2",
    "rating": 4.8,
    "reviewCount": 960,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raspberry-pi-pico-w.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Model Reference": "raspberry-pi-pico-w",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raspberry Pi Pico W (Wi-Fi + BLE)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "RP2040 + CYW43439 2.4GHz Wi-Fi 4 & Bluetooth 5.2. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raspberry-pi-4-4gb",
    "name": "Raspberry Pi 4 Model B (4GB RAM)",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-RASPBERR",
    "price": 4999,
    "originalPrice": 6500,
    "badge": "Official Pi",
    "stock": "In Stock",
    "inStockCount": 520,
    "specs": "Quad Cortex-A72 @ 1.5GHz, 4GB LPDDR4, Dual 4K HDMI",
    "rating": 4.9,
    "reviewCount": 3400,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raspberry-pi-4-4gb.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Model Reference": "raspberry-pi-4-4gb",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raspberry Pi 4 Model B (4GB RAM)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Quad Cortex-A72 @ 1.5GHz, 4GB LPDDR4, Dual 4K HDMI. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raspberry-pi-5-8gb",
    "name": "Raspberry Pi 5 (8GB RAM / 2.4GHz)",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-RASPBERR",
    "price": 7999,
    "originalPrice": 9999,
    "badge": "Flagship SBC",
    "stock": "In Stock",
    "inStockCount": 557,
    "specs": "Quad Cortex-A76 @ 2.4GHz (2-3x Speed), PCIe 2.0 Interface",
    "rating": 4.9,
    "reviewCount": 520,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raspberry-pi-5-8gb.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Model Reference": "raspberry-pi-5-8gb",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raspberry Pi 5 (8GB RAM / 2.4GHz)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Quad Cortex-A76 @ 2.4GHz (2-3x Speed), PCIe 2.0 Interface. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raspberry-pi-zero-2w",
    "name": "Raspberry Pi Zero 2 W",
    "category": "Development Boards",
    "manufacturer": "Raspberry Pi",
    "sku": "PRT-RASPBERR",
    "price": 1699,
    "originalPrice": 2200,
    "badge": "Ultra Small",
    "stock": "In Stock",
    "inStockCount": 594,
    "specs": "Quad 64-bit Cortex-A53 @ 1GHz, Wi-Fi & BLE, Mini HDMI",
    "rating": 4.8,
    "reviewCount": 820,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raspberry-pi-zero-2w.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Raspberry Pi",
      "Model Reference": "raspberry-pi-zero-2w",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raspberry Pi Zero 2 W",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Quad 64-bit Cortex-A53 @ 1GHz, Wi-Fi & BLE, Mini HDMI. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "stm32-blue-pill",
    "name": "STM32F103C8T6 Minimum Dev Board (Blue Pill)",
    "category": "Development Boards",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-STM32BLU",
    "price": 249,
    "originalPrice": 380,
    "badge": "ARM Core",
    "stock": "In Stock",
    "inStockCount": 631,
    "specs": "32-bit ARM Cortex-M3 @ 72MHz, 64KB Flash, 20KB SRAM",
    "rating": 4.6,
    "reviewCount": 1420,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/stm32-blue-pill.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "STMicroelectronics",
      "Model Reference": "stm32-blue-pill",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x STM32F103C8T6 Minimum Dev Board (Blue Pill)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "32-bit ARM Cortex-M3 @ 72MHz, 64KB Flash, 20KB SRAM. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "stm32-black-pill-f401",
    "name": "STM32F401 Black Pill Dev Board",
    "category": "Development Boards",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-STM32BLA",
    "price": 399,
    "originalPrice": 550,
    "badge": "DSP & FPU",
    "stock": "In Stock",
    "inStockCount": 168,
    "specs": "ARM Cortex-M4 @ 84MHz, 256KB Flash, Type-C USB",
    "rating": 4.8,
    "reviewCount": 670,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/stm32-black-pill-f401.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "STMicroelectronics",
      "Model Reference": "stm32-black-pill-f401",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x STM32F401 Black Pill Dev Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "ARM Cortex-M4 @ 84MHz, 256KB Flash, Type-C USB. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "teensy-4-0",
    "name": "Teensy 4.0 (ARM Cortex-M7 @ 600MHz)",
    "category": "Development Boards",
    "manufacturer": "PJRC",
    "sku": "PRT-TEENSY40",
    "price": 2499,
    "originalPrice": 3200,
    "badge": "Ultra Fast",
    "stock": "In Stock",
    "inStockCount": 205,
    "specs": "NXP iMXRT1062 @ 600MHz, 1024K RAM, FPU, Real-Time Audio",
    "rating": 4.9,
    "reviewCount": 310,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/teensy-4-0.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "PJRC",
      "Model Reference": "teensy-4-0",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Teensy 4.0 (ARM Cortex-M7 @ 600MHz)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "NXP iMXRT1062 @ 600MHz, 1024K RAM, FPU, Real-Time Audio. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "wemos-d1-mini",
    "name": "Wemos D1 Mini ESP8266 Board",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-WEMOSD1M",
    "price": 220,
    "originalPrice": 320,
    "badge": "Micro IoT",
    "stock": "In Stock",
    "inStockCount": 242,
    "specs": "Thumb-Sized Wi-Fi Dev Board, 4MB Flash, Micro-USB",
    "rating": 4.7,
    "reviewCount": 940,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAlAtGIpFs6NW4NRNaEiCOnSCURfJnXkI_SreFed10oMbjMqTVkNUzJBGyfxHwKqvajnbe2wBDtbvfN_gGms-wES_33QrT_vx5TADo_9afDNxyeV-XdbCPCUDB6hV4rcYSrDbSdn5OUV40f3k-hIsaT3fJ8X3skb3PqJnZnY2TG1vSw9WQ1shCkmkb2ogE-ODSoZpIgEIi_U_wyoebvtCqPzRCpJcK6I9KPXM1t-ym6P8OUAImuuz_A",
    "datasheetUrl": "https://docs.partsly.in/datasheets/wemos-d1-mini.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "wemos-d1-mini",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Wemos D1 Mini ESP8266 Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Thumb-Sized Wi-Fi Dev Board, 4MB Flash, Micro-USB. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "esp32-c3-supermini",
    "name": "ESP32-C3 SuperMini (RISC-V Architecture)",
    "category": "Development Boards",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-ESP32C3S",
    "price": 289,
    "originalPrice": 420,
    "badge": "RISC-V",
    "stock": "In Stock",
    "inStockCount": 279,
    "specs": "Single-Core 32-bit RISC-V @ 160MHz, Wi-Fi 4 + BLE 5",
    "rating": 4.8,
    "reviewCount": 460,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-c3-supermini.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "esp32-c3-supermini",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32-C3 SuperMini (RISC-V Architecture)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Single-Core 32-bit RISC-V @ 160MHz, Wi-Fi 4 + BLE 5. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "bbc-microbit-v2",
    "name": "BBC micro:bit V2 with Speaker & Mic",
    "category": "Development Boards",
    "manufacturer": "BBC",
    "sku": "PRT-BBCMICRO",
    "price": 2199,
    "originalPrice": 2799,
    "badge": "STEM Core",
    "stock": "In Stock",
    "inStockCount": 316,
    "specs": "Nordic nRF52833, 5x5 LED Matrix, Built-in Speaker & Mic",
    "rating": 4.9,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/bbc-microbit-v2.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "BBC",
      "Model Reference": "bbc-microbit-v2",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x BBC micro:bit V2 with Speaker & Mic",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Nordic nRF52833, 5x5 LED Matrix, Built-in Speaker & Mic. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "arduino-leonardo-r3",
    "name": "Arduino Leonardo R3 (ATmega32u4 Native USB)",
    "category": "Development Boards",
    "manufacturer": "Arduino",
    "sku": "PRT-ARDUINOL",
    "price": 549,
    "originalPrice": 799,
    "badge": "HID Maker",
    "stock": "In Stock",
    "inStockCount": 353,
    "specs": "Native USB Support, Acts as USB Mouse/Keyboard (HID)",
    "rating": 4.7,
    "reviewCount": 610,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBIg3io-HtqloA_42l1pVdiUwKwkTlDEwpRb8lXeRQQdOumJ-xhVdU5V7_SZnqBJ4tXtWL44xgMqiOmVgQPx3Q3rq33JDhiVvp38-8Yp1o5hXNHihz-Y5BngWaKwZYy8bXFxAnXI_d-qrUtpmZ0lhFitq7sWLLqhRM3aRu50o7MDZ_xeqGUBOdCKHXnf-DKiYJRVw8oNRxo7a-rO-qV2lnypIY4GuZfvi2dFruureonE1AZ4JYrOZ1H",
    "datasheetUrl": "https://docs.partsly.in/datasheets/arduino-leonardo-r3.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Arduino",
      "Model Reference": "arduino-leonardo-r3",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Arduino Leonardo R3 (ATmega32u4 Native USB)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Native USB Support, Acts as USB Mouse/Keyboard (HID). Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "hc-sr04-ultrasonic",
    "name": "HC-SR04 Ultrasonic Distance Sensor",
    "category": "Sensors",
    "manufacturer": "ElecFreaks",
    "sku": "PRT-HCSR04UL",
    "price": 149,
    "originalPrice": 220,
    "badge": "Bestseller",
    "stock": "In Stock",
    "inStockCount": 390,
    "specs": "Range: 2cm to 400cm, Accuracy: 3mm, 5V DC Trigger/Echo",
    "rating": 4.6,
    "reviewCount": 2800,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCWsOLCKmJTeYoSLC3NI1nPvH220K7hrEg77ZXullHMkd0IPBatn7Hglqf9SFjYN7JcSX596c9X6EX_CHummOHIb4Mwn0ovjo83SOm5Uw7MVCW2-xdweZQ0CFfjQtbJzZaue7-8oZ9Jq4vSl5k9e9kw5AeqKDdVIX2TVKhtwhQlcsYudh7JtIZ1_CGj6fUhokiigvm31AGWI0uoExKkZ1twK1oSQMQy8VQo1UVgCUmROhNqxlvQlqUU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/hc-sr04-ultrasonic.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "ElecFreaks",
      "Model Reference": "hc-sr04-ultrasonic",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x HC-SR04 Ultrasonic Distance Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Range: 2cm to 400cm, Accuracy: 3mm, 5V DC Trigger/Echo. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "dht11-sensor-module",
    "name": "DHT11 Temperature & Humidity Sensor",
    "category": "Sensors",
    "manufacturer": "Aosong Electronics",
    "sku": "PRT-DHT11SEN",
    "price": 79,
    "originalPrice": 120,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 427,
    "specs": "Temp: 0-50°C, Humidity: 20-90% RH, 1-Wire Digital",
    "rating": 4.5,
    "reviewCount": 3200,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDVzcXFoNAoWfgekOhCfWxG4MLZ96UYilVf3-xQTga5oN2dkwYAFMikSgEUTNr73byYLo4cUG-DDoXVP727vr-bTa-CoUTGyLT-Moj5m-MFwCQFjJinLTVYwQuez0wW0xSEAxL9jW6Q_ZegHU2i-7TXSxGKxG8Y88ssgYLu5TO56tWdVEKcHDfWeJCsjWcjygodJMR9P39Gjw0u9Hu28thrPXpayhTIw5I-WSZN6Q_ZaQzAfaZbQ9fs",
    "datasheetUrl": "https://docs.partsly.in/datasheets/dht11-sensor-module.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Aosong Electronics",
      "Model Reference": "dht11-sensor-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x DHT11 Temperature & Humidity Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Temp: 0-50°C, Humidity: 20-90% RH, 1-Wire Digital. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "dht22-am2302",
    "name": "DHT22 / AM2302 High-Precision Sensor",
    "category": "Sensors",
    "manufacturer": "Aosong Electronics",
    "sku": "PRT-DHT22AM2",
    "price": 249,
    "originalPrice": 380,
    "badge": "High Accuracy",
    "stock": "In Stock",
    "inStockCount": 464,
    "specs": "Temp: -40 to 80°C (±0.5°C), Humidity: 0-100% RH",
    "rating": 4.8,
    "reviewCount": 1100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDVzcXFoNAoWfgekOhCfWxG4MLZ96UYilVf3-xQTga5oN2dkwYAFMikSgEUTNr73byYLo4cUG-DDoXVP727vr-bTa-CoUTGyLT-Moj5m-MFwCQFjJinLTVYwQuez0wW0xSEAxL9jW6Q_ZegHU2i-7TXSxGKxG8Y88ssgYLu5TO56tWdVEKcHDfWeJCsjWcjygodJMR9P39Gjw0u9Hu28thrPXpayhTIw5I-WSZN6Q_ZaQzAfaZbQ9fs",
    "datasheetUrl": "https://docs.partsly.in/datasheets/dht22-am2302.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Aosong Electronics",
      "Model Reference": "dht22-am2302",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x DHT22 / AM2302 High-Precision Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Temp: -40 to 80°C (±0.5°C), Humidity: 0-100% RH. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "bme280-pressure-temp-humidity",
    "name": "BME280 Atmospheric Sensor (I2C / SPI)",
    "category": "Sensors",
    "manufacturer": "Bosch Sensortec",
    "sku": "PRT-BME280PR",
    "price": 349,
    "originalPrice": 499,
    "badge": "Bosch Sensor",
    "stock": "In Stock",
    "inStockCount": 501,
    "specs": "Barometric Pressure (Altitude), Temp, and Humidity",
    "rating": 4.9,
    "reviewCount": 1540,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAsqI12Eoq-dGExbIkZi-ip85NG8tGJHERqdQ4cSbd1UpGv6Es_sugDOQE8MN7aeXnAAdD-6RyWS2GExZl4vijnaSyiV8zdU4FBVTr8T3ng1YO436c3nMAVngiMVnrzC-m8laexqMOeNoXuqOxq_DWtW89SNY9kTnTUmkdFs0aLD1by3mwBWNpEsN-Y3iJfU_CWxGrX48V8OulidoXTFJj8TovPKMoqbgOXGYiprzLzdLjZoKixbMc2",
    "datasheetUrl": "https://docs.partsly.in/datasheets/bme280-pressure-temp-humidity.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Bosch Sensortec",
      "Model Reference": "bme280-pressure-temp-humidity",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x BME280 Atmospheric Sensor (I2C / SPI)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Barometric Pressure (Altitude), Temp, and Humidity. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "bmp280-barometer",
    "name": "BMP280 Barometric Pressure Sensor",
    "category": "Sensors",
    "manufacturer": "Bosch Sensortec",
    "sku": "PRT-BMP280BA",
    "price": 149,
    "originalPrice": 220,
    "badge": "Altimeter",
    "stock": "In Stock",
    "inStockCount": 538,
    "specs": "Pressure & Temperature Sensor for Altimeter / Weather",
    "rating": 4.7,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAsqI12Eoq-dGExbIkZi-ip85NG8tGJHERqdQ4cSbd1UpGv6Es_sugDOQE8MN7aeXnAAdD-6RyWS2GExZl4vijnaSyiV8zdU4FBVTr8T3ng1YO436c3nMAVngiMVnrzC-m8laexqMOeNoXuqOxq_DWtW89SNY9kTnTUmkdFs0aLD1by3mwBWNpEsN-Y3iJfU_CWxGrX48V8OulidoXTFJj8TovPKMoqbgOXGYiprzLzdLjZoKixbMc2",
    "datasheetUrl": "https://docs.partsly.in/datasheets/bmp280-barometer.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Bosch Sensortec",
      "Model Reference": "bmp280-barometer",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x BMP280 Barometric Pressure Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Pressure & Temperature Sensor for Altimeter / Weather. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mpu6050-gyro-accel",
    "name": "MPU-6050 6-DOF Gyro & Accelerometer",
    "category": "Sensors",
    "manufacturer": "InvenSense",
    "sku": "PRT-MPU6050G",
    "price": 199,
    "originalPrice": 320,
    "badge": "IMU Core",
    "stock": "In Stock",
    "inStockCount": 575,
    "specs": "3-Axis Gyro + 3-Axis Accel, Digital Motion Processor",
    "rating": 4.7,
    "reviewCount": 2450,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mpu6050-gyro-accel.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "InvenSense",
      "Model Reference": "mpu6050-gyro-accel",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MPU-6050 6-DOF Gyro & Accelerometer",
      "Anti-Static Sealed Pouch"
    ],
    "description": "3-Axis Gyro + 3-Axis Accel, Digital Motion Processor. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "pir-motion-sensor-hcsr501",
    "name": "HC-SR501 PIR Human Motion Detector",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-PIRMOTIO",
    "price": 89,
    "originalPrice": 150,
    "badge": "Security",
    "stock": "In Stock",
    "inStockCount": 612,
    "specs": "Detection Angle: <120°, Distance: 3m-7m Adjustable",
    "rating": 4.6,
    "reviewCount": 1680,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/pir-motion-sensor-hcsr501.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "pir-motion-sensor-hcsr501",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x HC-SR501 PIR Human Motion Detector",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detection Angle: <120°, Distance: 3m-7m Adjustable. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "soil-moisture-capacitive-v12",
    "name": "Capacitive Soil Moisture Sensor V1.2",
    "category": "Sensors",
    "manufacturer": "DFRobot",
    "sku": "PRT-SOILMOIS",
    "price": 119,
    "originalPrice": 199,
    "badge": "AgriTech",
    "stock": "In Stock",
    "inStockCount": 649,
    "specs": "Corrosion-Free Capacitive Probe, Analog Output",
    "rating": 4.8,
    "reviewCount": 1390,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAHTI2bTujxBFpO0jit3KFDpU4f_GsxXiO3afQbWyyvFzWQJy3oadqrWc-170vpV2o0ijGO4GubmsVRRJnwphXSuK282jm-lhr65zk-d9nVR5QqN41-IJ3GC1KZTXU7UIoGZ9W1w70CajMB5EAKGpLAJWBVktFwlFo0z82wSE6w0TfwnA3cYeLieLQFK-0jtginvI53w7dz9PwnVRUc7HD5PPK9iWFp32YyTunJ99ZkIIaIrozjPx-u",
    "datasheetUrl": "https://docs.partsly.in/datasheets/soil-moisture-capacitive-v12.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "DFRobot",
      "Model Reference": "soil-moisture-capacitive-v12",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Capacitive Soil Moisture Sensor V1.2",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Corrosion-Free Capacitive Probe, Analog Output. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mq2-gas-smoke-sensor",
    "name": "MQ-2 Gas / Smoke / LPG Sensor Module",
    "category": "Sensors",
    "manufacturer": "Zhengzhou Winsen",
    "sku": "PRT-MQ2GASSM",
    "price": 129,
    "originalPrice": 199,
    "badge": "Safety",
    "stock": "In Stock",
    "inStockCount": 186,
    "specs": "Detects LPG, Methane, Butane, Smoke, Hydrogen",
    "rating": 4.5,
    "reviewCount": 920,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mq2-gas-smoke-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Zhengzhou Winsen",
      "Model Reference": "mq2-gas-smoke-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MQ-2 Gas / Smoke / LPG Sensor Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detects LPG, Methane, Butane, Smoke, Hydrogen. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mq135-air-quality-sensor",
    "name": "MQ-135 Hazardous Gas & AQI Sensor",
    "category": "Sensors",
    "manufacturer": "Zhengzhou Winsen",
    "sku": "PRT-MQ135AIR",
    "price": 139,
    "originalPrice": 210,
    "badge": "Air Quality",
    "stock": "In Stock",
    "inStockCount": 223,
    "specs": "Detects NH3, NOx, Alcohol, Benzene, Smoke, CO2",
    "rating": 4.6,
    "reviewCount": 840,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mq135-air-quality-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Zhengzhou Winsen",
      "Model Reference": "mq135-air-quality-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MQ-135 Hazardous Gas & AQI Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detects NH3, NOx, Alcohol, Benzene, Smoke, CO2. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "max30102-pulse-oximeter",
    "name": "MAX30102 Pulse Oximeter & Heart Rate",
    "category": "Sensors",
    "manufacturer": "Analog Devices",
    "sku": "PRT-MAX30102",
    "price": 289,
    "originalPrice": 420,
    "badge": "Bio-Medical",
    "stock": "In Stock",
    "inStockCount": 260,
    "specs": "Photodetector with Red & IR LEDs for SpO2 via I2C",
    "rating": 4.7,
    "reviewCount": 760,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/max30102-pulse-oximeter.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Analog Devices",
      "Model Reference": "max30102-pulse-oximeter",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MAX30102 Pulse Oximeter & Heart Rate",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Photodetector with Red & IR LEDs for SpO2 via I2C. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "vl53l0x-tof-laser",
    "name": "VL53L0X Time-of-Flight Laser Sensor",
    "category": "Sensors",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-VL53L0XT",
    "price": 349,
    "originalPrice": 499,
    "badge": "Laser Precision",
    "stock": "In Stock",
    "inStockCount": 297,
    "specs": "Millimeter Laser Ranging up to 2m, 940nm VCSEL",
    "rating": 4.8,
    "reviewCount": 680,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/vl53l0x-tof-laser.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "STMicroelectronics",
      "Model Reference": "vl53l0x-tof-laser",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x VL53L0X Time-of-Flight Laser Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Millimeter Laser Ranging up to 2m, 940nm VCSEL. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "rc522-rfid-reader",
    "name": "RC522 RFID 13.56MHz Reader Kit",
    "category": "Sensors",
    "manufacturer": "NXP Semiconductors",
    "sku": "PRT-RC522RFI",
    "price": 189,
    "originalPrice": 280,
    "badge": "Security",
    "stock": "In Stock",
    "inStockCount": 334,
    "specs": "Contactless RFID/NFC, SPI, includes Card & Fob",
    "rating": 4.7,
    "reviewCount": 2200,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/rc522-rfid-reader.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "NXP Semiconductors",
      "Model Reference": "rc522-rfid-reader",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x RC522 RFID 13.56MHz Reader Kit",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Contactless RFID/NFC, SPI, includes Card & Fob. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ir-flame-sensor",
    "name": "IR Flame / Fire Detection Sensor",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-IRFLAMES",
    "price": 59,
    "originalPrice": 99,
    "badge": "Fire Alarm",
    "stock": "In Stock",
    "inStockCount": 371,
    "specs": "Detects 760nm - 1100nm Fire Waveband, 60° Angle",
    "rating": 4.6,
    "reviewCount": 540,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ir-flame-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "ir-flame-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x IR Flame / Fire Detection Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detects 760nm - 1100nm Fire Waveband, 60° Angle. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "raindrop-weather-sensor",
    "name": "Raindrop & Snow Water Level Board",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-RAINDROP",
    "price": 69,
    "originalPrice": 110,
    "badge": "Weather",
    "stock": "In Stock",
    "inStockCount": 408,
    "specs": "Nickel Plated Sensing Grid + LM393 Comparator Module",
    "rating": 4.5,
    "reviewCount": 610,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/raindrop-weather-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "raindrop-weather-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Raindrop & Snow Water Level Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Nickel Plated Sensing Grid + LM393 Comparator Module. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ds18b20-waterproof-temp",
    "name": "DS18B20 Waterproof Stainless Temp Probe",
    "category": "Sensors",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-DS18B20W",
    "price": 179,
    "originalPrice": 260,
    "badge": "Waterproof",
    "stock": "In Stock",
    "inStockCount": 445,
    "specs": "1-Meter Waterproof Cable, -55°C to +125°C, 1-Wire",
    "rating": 4.8,
    "reviewCount": 930,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ds18b20-waterproof-temp.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Maxim Integrated",
      "Model Reference": "ds18b20-waterproof-temp",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x DS18B20 Waterproof Stainless Temp Probe",
      "Anti-Static Sealed Pouch"
    ],
    "description": "1-Meter Waterproof Cable, -55°C to +125°C, 1-Wire. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tcs3200-color-sensor",
    "name": "TCS3200 RGB Color Recognition Sensor",
    "category": "Sensors",
    "manufacturer": "TAOS",
    "sku": "PRT-TCS3200C",
    "price": 289,
    "originalPrice": 420,
    "badge": "Color Vision",
    "stock": "In Stock",
    "inStockCount": 482,
    "specs": "Programmable Color Light-to-Frequency Converter",
    "rating": 4.7,
    "reviewCount": 490,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tcs3200-color-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "TAOS",
      "Model Reference": "tcs3200-color-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TCS3200 RGB Color Recognition Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Programmable Color Light-to-Frequency Converter. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "sound-mic-detection-sensor",
    "name": "Sound Microphone Acoustic Sensor Module",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-SOUNDMIC",
    "price": 59,
    "originalPrice": 99,
    "badge": "Acoustics",
    "stock": "In Stock",
    "inStockCount": 519,
    "specs": "High Sensitivity Electret Mic with Potentiometer",
    "rating": 4.5,
    "reviewCount": 720,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/sound-mic-detection-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "sound-mic-detection-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Sound Microphone Acoustic Sensor Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "High Sensitivity Electret Mic with Potentiometer. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "hall-effect-magnetic-sensor",
    "name": "A3144 Hall Effect Magnetic Sensor",
    "category": "Sensors",
    "manufacturer": "Allegro",
    "sku": "PRT-HALLEFFE",
    "price": 49,
    "originalPrice": 80,
    "badge": "Speed Sensor",
    "stock": "In Stock",
    "inStockCount": 556,
    "specs": "Detects Magnetic Flux, Tachometer & RPM Measurement",
    "rating": 4.6,
    "reviewCount": 480,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/hall-effect-magnetic-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Allegro",
      "Model Reference": "hall-effect-magnetic-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x A3144 Hall Effect Magnetic Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detects Magnetic Flux, Tachometer & RPM Measurement. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ttp223-touch-switch",
    "name": "TTP223 Capacitive Digital Touch Sensor",
    "category": "Sensors",
    "manufacturer": "Tontek",
    "sku": "PRT-TTP223TO",
    "price": 39,
    "originalPrice": 70,
    "badge": "Touch Key",
    "stock": "In Stock",
    "inStockCount": 593,
    "specs": "Single-Key Touch Switch, Jog/Self-locking Mode",
    "rating": 4.8,
    "reviewCount": 1150,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ttp223-touch-switch.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Tontek",
      "Model Reference": "ttp223-touch-switch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TTP223 Capacitive Digital Touch Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Single-Key Touch Switch, Jog/Self-locking Mode. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "acs712-20a-current-sensor",
    "name": "ACS712 20A Hall Current Sensor Module",
    "category": "Sensors",
    "manufacturer": "Allegro",
    "sku": "PRT-ACS71220",
    "price": 169,
    "originalPrice": 260,
    "badge": "Current Meter",
    "stock": "In Stock",
    "inStockCount": 630,
    "specs": "Linear Hall Sensor, Measures AC/DC Current up to 20A",
    "rating": 4.7,
    "reviewCount": 830,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/acs712-20a-current-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Allegro",
      "Model Reference": "acs712-20a-current-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ACS712 20A Hall Current Sensor Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Linear Hall Sensor, Measures AC/DC Current up to 20A. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ldr-light-sensor-module",
    "name": "LDR Photoresistor Light Sensor Module",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-LDRLIGHT",
    "price": 49,
    "originalPrice": 85,
    "badge": "Light Meter",
    "stock": "In Stock",
    "inStockCount": 167,
    "specs": "Light Dependent Resistor with Digital Comparator Out",
    "rating": 4.7,
    "reviewCount": 1420,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ldr-light-sensor-module.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "ldr-light-sensor-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x LDR Photoresistor Light Sensor Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Light Dependent Resistor with Digital Comparator Out. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ir-obstacle-avoidance",
    "name": "IR Infrared Obstacle Avoidance Sensor",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-IROBSTAC",
    "price": 49,
    "originalPrice": 80,
    "badge": "Robo Sensor",
    "stock": "In Stock",
    "inStockCount": 204,
    "specs": "2cm-30cm Detection, Active High/Low for Line Rovers",
    "rating": 4.6,
    "reviewCount": 2100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ir-obstacle-avoidance.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "ir-obstacle-avoidance",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x IR Infrared Obstacle Avoidance Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "2cm-30cm Detection, Active High/Low for Line Rovers. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "vibration-sw420-sensor",
    "name": "SW-420 High Sensitivity Vibration Sensor",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-VIBRATIO",
    "price": 59,
    "originalPrice": 95,
    "badge": "Impact Alarm",
    "stock": "In Stock",
    "inStockCount": 241,
    "specs": "Detects Physical Impacts, Shakes, and Anti-theft Alarms",
    "rating": 4.5,
    "reviewCount": 410,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/vibration-sw420-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "vibration-sw420-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x SW-420 High Sensitivity Vibration Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Detects Physical Impacts, Shakes, and Anti-theft Alarms. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "water-liquid-level-sensor",
    "name": "Analog Liquid Water Depth Level Sensor",
    "category": "Sensors",
    "manufacturer": "Partsly Sensors",
    "sku": "PRT-WATERLIQ",
    "price": 59,
    "originalPrice": 95,
    "badge": "Liquid Level",
    "stock": "In Stock",
    "inStockCount": 278,
    "specs": "Parallel Copper Trace Resistance Measurement",
    "rating": 4.5,
    "reviewCount": 670,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDdiQGWCyHn22Rok0s5xQfwdHugiKVv-2YlqmmQhQBUIJs4o5stIxeVIQDpKiVyIQ9iNpb7xElKB8JRYbqXYt58Mo4N6ATGxedDTgEfkW9eCRQwm-CC2tGUQGOT3VnIkndZqufXWe3LhBV8gzdze0yW9rXQEk7J-YmBsELi1eARsl3S0oWLtqwayQ-acHHz_KMSkNLSfMRa6eIpu9swBZMnGPhrGi5UfstqeANw50O9O6-7IH_5hsoU",
    "datasheetUrl": "https://docs.partsly.in/datasheets/water-liquid-level-sensor.pdf",
    "techSpecs": {
      "Category": "Sensors",
      "Manufacturer": "Partsly Sensors",
      "Model Reference": "water-liquid-level-sensor",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Analog Liquid Water Depth Level Sensor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Parallel Copper Trace Resistance Measurement. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "relay-module-5v-1ch",
    "name": "1-Channel 5V Relay Module (10A 250VAC)",
    "category": "Modules",
    "manufacturer": "Songle",
    "sku": "PRT-RELAYMOD",
    "price": 69,
    "originalPrice": 110,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 315,
    "specs": "Optocoupler Isolated, 10A 250VAC Switching Capacity",
    "rating": 4.8,
    "reviewCount": 3100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/relay-module-5v-1ch.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Songle",
      "Model Reference": "relay-module-5v-1ch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 1-Channel 5V Relay Module (10A 250VAC)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Optocoupler Isolated, 10A 250VAC Switching Capacity. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "relay-module-5v-2ch",
    "name": "2-Channel 5V Relay Module with Opto",
    "category": "Modules",
    "manufacturer": "Songle",
    "sku": "PRT-RELAYMOD",
    "price": 119,
    "originalPrice": 180,
    "badge": "Dual Relay",
    "stock": "In Stock",
    "inStockCount": 352,
    "specs": "Dual Relays for 2 Mains Appliances, 10A @ 250V",
    "rating": 4.8,
    "reviewCount": 1450,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/relay-module-5v-2ch.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Songle",
      "Model Reference": "relay-module-5v-2ch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 2-Channel 5V Relay Module with Opto",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual Relays for 2 Mains Appliances, 10A @ 250V. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "relay-module-5v-4ch",
    "name": "4-Channel 5V Relay Module with Opto",
    "category": "Modules",
    "manufacturer": "Songle",
    "sku": "PRT-RELAYMOD",
    "price": 189,
    "originalPrice": 299,
    "badge": "Automation",
    "stock": "In Stock",
    "inStockCount": 389,
    "specs": "4 Independent Relays, Active LOW Trigger",
    "rating": 4.8,
    "reviewCount": 1980,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/relay-module-5v-4ch.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Songle",
      "Model Reference": "relay-module-5v-4ch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 4-Channel 5V Relay Module with Opto",
      "Anti-Static Sealed Pouch"
    ],
    "description": "4 Independent Relays, Active LOW Trigger. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "relay-module-5v-8ch",
    "name": "8-Channel 5V Relay Board with Optocoupler",
    "category": "Modules",
    "manufacturer": "Songle",
    "sku": "PRT-RELAYMOD",
    "price": 349,
    "originalPrice": 520,
    "badge": "8 Channels",
    "stock": "In Stock",
    "inStockCount": 426,
    "specs": "Full Home Distribution Board Controller, 8x 10A Relays",
    "rating": 4.9,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/relay-module-5v-8ch.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Songle",
      "Model Reference": "relay-module-5v-8ch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 8-Channel 5V Relay Board with Optocoupler",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Full Home Distribution Board Controller, 8x 10A Relays. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "hc05-bluetooth-module",
    "name": "HC-05 Bluetooth Serial Transceiver Module",
    "category": "Modules",
    "manufacturer": "Waveshare",
    "sku": "PRT-HC05BLUE",
    "price": 279,
    "originalPrice": 420,
    "badge": "Bluetooth",
    "stock": "In Stock",
    "inStockCount": 463,
    "specs": "Bluetooth V2.0+EDR Master/Slave via AT Commands",
    "rating": 4.7,
    "reviewCount": 2100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/hc05-bluetooth-module.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Waveshare",
      "Model Reference": "hc05-bluetooth-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x HC-05 Bluetooth Serial Transceiver Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Bluetooth V2.0+EDR Master/Slave via AT Commands. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "hc06-bluetooth-slave",
    "name": "HC-06 Bluetooth Slave Serial Module",
    "category": "Modules",
    "manufacturer": "Waveshare",
    "sku": "PRT-HC06BLUE",
    "price": 249,
    "originalPrice": 380,
    "badge": "Bluetooth",
    "stock": "In Stock",
    "inStockCount": 500,
    "specs": "Dedicated Smartphone SPP Serial Bluetooth Slave",
    "rating": 4.6,
    "reviewCount": 740,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/hc06-bluetooth-slave.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Waveshare",
      "Model Reference": "hc06-bluetooth-slave",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x HC-06 Bluetooth Slave Serial Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dedicated Smartphone SPP Serial Bluetooth Slave. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "nrf24l01-transceiver-pa-lna",
    "name": "NRF24L01+ PA/LNA Long-Range 2.4GHz RF",
    "category": "Modules",
    "manufacturer": "Nordic Semiconductor",
    "sku": "PRT-NRF24L01",
    "price": 249,
    "originalPrice": 380,
    "badge": "1100m RF",
    "stock": "In Stock",
    "inStockCount": 537,
    "specs": "Up to 1100m Range with SMA Whip Antenna, 2Mbps",
    "rating": 4.8,
    "reviewCount": 1650,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/nrf24l01-transceiver-pa-lna.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Nordic Semiconductor",
      "Model Reference": "nrf24l01-transceiver-pa-lna",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x NRF24L01+ PA/LNA Long-Range 2.4GHz RF",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Up to 1100m Range with SMA Whip Antenna, 2Mbps. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "neo6m-gps-module",
    "name": "NEO-6M GPS Module with Patch Antenna",
    "category": "Modules",
    "manufacturer": "u-blox",
    "sku": "PRT-NEO6MGPS",
    "price": 399,
    "originalPrice": 599,
    "badge": "GPS Satellite",
    "stock": "In Stock",
    "inStockCount": 574,
    "specs": "50-Channel Satellite Engine, EEPROM, NMEA UART",
    "rating": 4.7,
    "reviewCount": 1220,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/neo6m-gps-module.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "u-blox",
      "Model Reference": "neo6m-gps-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x NEO-6M GPS Module with Patch Antenna",
      "Anti-Static Sealed Pouch"
    ],
    "description": "50-Channel Satellite Engine, EEPROM, NMEA UART. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ds3231-rtc-clock",
    "name": "DS3231 High-Precision Real Time Clock",
    "category": "Modules",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-DS3231RT",
    "price": 139,
    "originalPrice": 220,
    "badge": "Timekeeper",
    "stock": "In Stock",
    "inStockCount": 611,
    "specs": "Extremely Accurate TCXO Crystal (±2ppm), 32KB EEPROM",
    "rating": 4.8,
    "reviewCount": 880,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ds3231-rtc-clock.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Maxim Integrated",
      "Model Reference": "ds3231-rtc-clock",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x DS3231 High-Precision Real Time Clock",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Extremely Accurate TCXO Crystal (±2ppm), 32KB EEPROM. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "sim800l-gsm-gprs",
    "name": "SIM800L GPRS / GSM Micro Cellular Module",
    "category": "Modules",
    "manufacturer": "SIMCom",
    "sku": "PRT-SIM800LG",
    "price": 399,
    "originalPrice": 620,
    "badge": "Cellular IoT",
    "stock": "In Stock",
    "inStockCount": 648,
    "specs": "Quad-Band 850/900/1800/1900MHz, SMS, Calls, GPRS IP",
    "rating": 4.6,
    "reviewCount": 980,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/sim800l-gsm-gprs.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "SIMCom",
      "Model Reference": "sim800l-gsm-gprs",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x SIM800L GPRS / GSM Micro Cellular Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Quad-Band 850/900/1800/1900MHz, SMS, Calls, GPRS IP. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "lora-sx1278-433mhz",
    "name": "SX1278 LoRa 433MHz Long Range Module",
    "category": "Modules",
    "manufacturer": "Semtech",
    "sku": "PRT-LORASX12",
    "price": 349,
    "originalPrice": 520,
    "badge": "5km LoRa",
    "stock": "In Stock",
    "inStockCount": 185,
    "specs": "Spread Spectrum Communication up to 5km, SPI",
    "rating": 4.8,
    "reviewCount": 450,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/lora-sx1278-433mhz.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Semtech",
      "Model Reference": "lora-sx1278-433mhz",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x SX1278 LoRa 433MHz Long Range Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Spread Spectrum Communication up to 5km, SPI. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "microsd-spi-module",
    "name": "MicroSD Card Reader Module (SPI Interface)",
    "category": "Modules",
    "manufacturer": "Partsly Modules",
    "sku": "PRT-MICROSDS",
    "price": 69,
    "originalPrice": 110,
    "badge": "Data Logger",
    "stock": "In Stock",
    "inStockCount": 222,
    "specs": "Onboard Level Shifter 5V to 3.3V, Supports SD & SDHC",
    "rating": 4.7,
    "reviewCount": 1120,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/microsd-spi-module.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Partsly Modules",
      "Model Reference": "microsd-spi-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MicroSD Card Reader Module (SPI Interface)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Onboard Level Shifter 5V to 3.3V, Supports SD & SDHC. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "logic-level-converter-4ch",
    "name": "4-Channel Bi-Directional Logic Level Shifter",
    "category": "Modules",
    "manufacturer": "SparkFun Design",
    "sku": "PRT-LOGICLEV",
    "price": 49,
    "originalPrice": 85,
    "badge": "Level Shifter",
    "stock": "In Stock",
    "inStockCount": 259,
    "specs": "Safely converts 5V signals to 3.3V for I2C & SPI",
    "rating": 4.8,
    "reviewCount": 1890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/logic-level-converter-4ch.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "SparkFun Design",
      "Model Reference": "logic-level-converter-4ch",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 4-Channel Bi-Directional Logic Level Shifter",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Safely converts 5V signals to 3.3V for I2C & SPI. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "pcf8574-i2c-expander",
    "name": "PCF8574 8-Bit I2C GPIO Expansion Board",
    "category": "Modules",
    "manufacturer": "NXP Semiconductors",
    "sku": "PRT-PCF8574I",
    "price": 89,
    "originalPrice": 140,
    "badge": "GPIO Expander",
    "stock": "In Stock",
    "inStockCount": 296,
    "specs": "Adds 8 digital I/O pins using just 2 I2C wires",
    "rating": 4.7,
    "reviewCount": 410,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/pcf8574-i2c-expander.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "NXP Semiconductors",
      "Model Reference": "pcf8574-i2c-expander",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x PCF8574 8-Bit I2C GPIO Expansion Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Adds 8 digital I/O pins using just 2 I2C wires. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "pam8403-mini-amplifier",
    "name": "PAM8403 2x3W Class D Mini Audio Amplifier",
    "category": "Modules",
    "manufacturer": "Diodes Inc",
    "sku": "PRT-PAM8403M",
    "price": 49,
    "originalPrice": 80,
    "badge": "Audio",
    "stock": "In Stock",
    "inStockCount": 333,
    "specs": "High Efficiency 3W+3W Stereo, 5V USB Powered",
    "rating": 4.6,
    "reviewCount": 1340,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBq1Hf8SXXjL6_lrW1oQA-3hVqNSDWJft-mHpqesN11hMb3q-X_RMlGFvCE20z6HRTpzr0AxJsf-d227Iemy_4lqrIDwj4avRVMLtHIoFxEdsTMFYifQO28Hb2DFaptnkcb8kBUSpK6erPIio7-mOGkqBhr_J_TAQz8qP-lxqAKwJJp9Bwljk3zotSDTZsb6RNG7p8tQ3-TgK8G0ANl5Gtkze4OVWjtUowdU-9X0TEUGVizu4QG_tUn",
    "datasheetUrl": "https://docs.partsly.in/datasheets/pam8403-mini-amplifier.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Diodes Inc",
      "Model Reference": "pam8403-mini-amplifier",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x PAM8403 2x3W Class D Mini Audio Amplifier",
      "Anti-Static Sealed Pouch"
    ],
    "description": "High Efficiency 3W+3W Stereo, 5V USB Powered. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "l298n-motor-driver",
    "name": "L298N Dual H-Bridge Motor Driver Module",
    "category": "Motors",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-L298NMOT",
    "price": 189,
    "originalPrice": 280,
    "badge": "Robotics Core",
    "stock": "In Stock",
    "inStockCount": 370,
    "specs": "Controls 2 DC Motors or 1 Stepper, 2A/channel",
    "rating": 4.7,
    "reviewCount": 3400,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/l298n-motor-driver.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "STMicroelectronics",
      "Model Reference": "l298n-motor-driver",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x L298N Dual H-Bridge Motor Driver Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Controls 2 DC Motors or 1 Stepper, 2A/channel. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "sg90-micro-servo",
    "name": "TowerPro SG90 9g Micro Servo Motor",
    "category": "Motors",
    "manufacturer": "TowerPro",
    "sku": "PRT-SG90MICR",
    "price": 99,
    "originalPrice": 160,
    "badge": "Bestseller",
    "stock": "In Stock",
    "inStockCount": 407,
    "specs": "Torque: 1.8 kg-cm @ 4.8V, 180° Rotation, Weight: 9g",
    "rating": 4.6,
    "reviewCount": 4100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/sg90-micro-servo.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "TowerPro",
      "Model Reference": "sg90-micro-servo",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TowerPro SG90 9g Micro Servo Motor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Torque: 1.8 kg-cm @ 4.8V, 180° Rotation, Weight: 9g. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mg996r-metal-servo",
    "name": "MG996R High-Torque Metal Gear Servo (55g)",
    "category": "Motors",
    "manufacturer": "TowerPro",
    "sku": "PRT-MG996RME",
    "price": 349,
    "originalPrice": 520,
    "badge": "Heavy Duty",
    "stock": "In Stock",
    "inStockCount": 444,
    "specs": "Torque: 11 kg-cm @ 6V, Solid Metal Brass Gears",
    "rating": 4.8,
    "reviewCount": 1480,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mg996r-metal-servo.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "TowerPro",
      "Model Reference": "mg996r-metal-servo",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MG996R High-Torque Metal Gear Servo (55g)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Torque: 11 kg-cm @ 6V, Solid Metal Brass Gears. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mg90s-metal-micro-servo",
    "name": "MG90S Metal Gear Micro Servo 14g",
    "category": "Motors",
    "manufacturer": "TowerPro",
    "sku": "PRT-MG90SMET",
    "price": 169,
    "originalPrice": 240,
    "badge": "Metal Micro",
    "stock": "In Stock",
    "inStockCount": 481,
    "specs": "Full Metal Gears in SG90 Form Factor, 2.2 kg-cm",
    "rating": 4.8,
    "reviewCount": 1120,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mg90s-metal-micro-servo.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "TowerPro",
      "Model Reference": "mg90s-metal-micro-servo",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MG90S Metal Gear Micro Servo 14g",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Full Metal Gears in SG90 Form Factor, 2.2 kg-cm. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "nema17-stepper-motor",
    "name": "NEMA 17 Stepper Motor 42N.cm (1.8° Step)",
    "category": "Motors",
    "manufacturer": "StepperOnline",
    "sku": "PRT-NEMA17ST",
    "price": 389,
    "originalPrice": 550,
    "badge": "3D & CNC",
    "stock": "In Stock",
    "inStockCount": 518,
    "specs": "Holding Torque: 42N.cm, 1.5A Phase, 4-Wire Bipolar",
    "rating": 4.8,
    "reviewCount": 920,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAWVF2urW2ijaygiVVeOlx3o__Hty8FKjoQeMgs6BsTyeKtwJZAGyucI6EAwZGP2v8S6Pr-MbWy-hf71-iSVhtqFc-_zDSM86Ssu4D7mNvL9V4eQZhv66V-tfViCZS3a8G3ID9DamC1HA8g1IjhckXIylTLwNZl6jcdxp3YUjSSx5fHOauYeJ_mVPrq30dDkc-CoBk4JVqy_ndqbDnDmDfjM658m8t1IsyAlJXCntBT4Tn-es9-FqkR",
    "datasheetUrl": "https://docs.partsly.in/datasheets/nema17-stepper-motor.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "StepperOnline",
      "Model Reference": "nema17-stepper-motor",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x NEMA 17 Stepper Motor 42N.cm (1.8° Step)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Holding Torque: 42N.cm, 1.5A Phase, 4-Wire Bipolar. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tt-gear-motor-dual-shaft",
    "name": "TT Dual-Shaft BO Motor (1:48) with Wheel",
    "category": "Motors",
    "manufacturer": "Partsly Robotics",
    "sku": "PRT-TTGEARMO",
    "price": 89,
    "originalPrice": 140,
    "badge": "Robo Wheel",
    "stock": "In Stock",
    "inStockCount": 555,
    "specs": "3V-6V DC, 200 RPM with 65mm High-Grip Rubber Tire",
    "rating": 4.7,
    "reviewCount": 2300,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDflOYrBPkrutao3vw_xU1YPl9r9NIsQXA-SwXmb17wqz_LPSd5Ft--z-AZJ9FMe1Cuan16HaMsYAhJchxQzEihgO3ZOxZrO8fRGd-ouXSiH63G-fdy8QPqFKHF2fKe8SDnUojG5UO7xvHBiXRMBESj_Wk6xbe3nVGPt03YRxEtobFJCNivDIWMMgDJKtOIAB1JL6eC9BfczpZlJnMwGtpoQhIahbf_0emeWUZ8zN3-_3Za-UlBaRKc",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tt-gear-motor-dual-shaft.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Partsly Robotics",
      "Model Reference": "tt-gear-motor-dual-shaft",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TT Dual-Shaft BO Motor (1:48) with Wheel",
      "Anti-Static Sealed Pouch"
    ],
    "description": "3V-6V DC, 200 RPM with 65mm High-Grip Rubber Tire. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "a4988-stepper-driver",
    "name": "A4988 Stepper Driver with Heatsink",
    "category": "Motors",
    "manufacturer": "Allegro",
    "sku": "PRT-A4988STE",
    "price": 89,
    "originalPrice": 140,
    "badge": "Driver",
    "stock": "In Stock",
    "inStockCount": 592,
    "specs": "Up to 2A Output, Microstepping down to 1/16 Step",
    "rating": 4.7,
    "reviewCount": 1650,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/a4988-stepper-driver.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Allegro",
      "Model Reference": "a4988-stepper-driver",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x A4988 Stepper Driver with Heatsink",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Up to 2A Output, Microstepping down to 1/16 Step. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "drv8825-stepper-driver",
    "name": "DRV8825 High-Current Stepper Driver (1/32)",
    "category": "Motors",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-DRV8825S",
    "price": 119,
    "originalPrice": 180,
    "badge": "Smooth CNC",
    "stock": "In Stock",
    "inStockCount": 629,
    "specs": "Up to 2.5A, Ultra-Quiet 1/32 Microstepping",
    "rating": 4.8,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/drv8825-stepper-driver.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Texas Instruments",
      "Model Reference": "drv8825-stepper-driver",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x DRV8825 High-Current Stepper Driver (1/32)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Up to 2.5A, Ultra-Quiet 1/32 Microstepping. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "l293d-motor-shield-arduino",
    "name": "L293D Motor Drive Shield for Arduino Uno",
    "category": "Motors",
    "manufacturer": "STMicroelectronics",
    "sku": "PRT-L293DMOT",
    "price": 179,
    "originalPrice": 260,
    "badge": "Uno Shield",
    "stock": "In Stock",
    "inStockCount": 166,
    "specs": "Drives 4 DC Motors or 2 Steppers + 2 Servos",
    "rating": 4.7,
    "reviewCount": 1340,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/l293d-motor-shield-arduino.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "STMicroelectronics",
      "Model Reference": "l293d-motor-shield-arduino",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x L293D Motor Drive Shield for Arduino Uno",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Drives 4 DC Motors or 2 Steppers + 2 Servos. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "775-dc-motor-12v",
    "name": "775 High-Torque 12V DC Ball Bearing Motor",
    "category": "Motors",
    "manufacturer": "Partsly Motors",
    "sku": "PRT-775DCMOT",
    "price": 399,
    "originalPrice": 599,
    "badge": "Heavy Power",
    "stock": "In Stock",
    "inStockCount": 203,
    "specs": "12V-24V DC, 12,000 RPM, Built-in Cooling Fan",
    "rating": 4.8,
    "reviewCount": 810,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/775-dc-motor-12v.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Partsly Motors",
      "Model Reference": "775-dc-motor-12v",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 775 High-Torque 12V DC Ball Bearing Motor",
      "Anti-Static Sealed Pouch"
    ],
    "description": "12V-24V DC, 12,000 RPM, Built-in Cooling Fan. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "stepper-28byj48-uln2003",
    "name": "28BYJ-48 Stepper Motor + ULN2003 Driver Board",
    "category": "Motors",
    "manufacturer": "Partsly Motors",
    "sku": "PRT-STEPPER2",
    "price": 119,
    "originalPrice": 180,
    "badge": "Starter Stepper",
    "stock": "In Stock",
    "inStockCount": 240,
    "specs": "5V 4-Phase Reduction Stepper with LED Indicator Board",
    "rating": 4.7,
    "reviewCount": 1560,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuADaBo0Kqr4P5TWijj27Sjq5bbZXpsieqttEmWRtveeO_fAG6Vtr5uthWNId83cxZhRrvKN1Co7Tzial2DIGN0sB-MPpyeWVriMQq6nZTjPkEMn7MYl5ekXcXcDAQgJC_V4KXv6TkhLPlo89YlhUwWpY3g3E-h52eiCN2jm0Fftu4tz33Qh_1Q8F446q80OKvJHc6hcJHdV8ujDeyHajpp7uXVCBetNxmlk1q-rne3wEFC_IgybXThu",
    "datasheetUrl": "https://docs.partsly.in/datasheets/stepper-28byj48-uln2003.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Partsly Motors",
      "Model Reference": "stepper-28byj48-uln2003",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 28BYJ-48 Stepper Motor + ULN2003 Driver Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "5V 4-Phase Reduction Stepper with LED Indicator Board. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "submersible-mini-water-pump-5v",
    "name": "5V DC Submersible Mini Water Pump",
    "category": "Motors",
    "manufacturer": "Partsly Pumps",
    "sku": "PRT-SUBMERSI",
    "price": 99,
    "originalPrice": 160,
    "badge": "AgriTech",
    "stock": "In Stock",
    "inStockCount": 277,
    "specs": "Flow Rate: 120L/H, Ultra-Quiet Brushless Submersible",
    "rating": 4.6,
    "reviewCount": 1820,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAHTI2bTujxBFpO0jit3KFDpU4f_GsxXiO3afQbWyyvFzWQJy3oadqrWc-170vpV2o0ijGO4GubmsVRRJnwphXSuK282jm-lhr65zk-d9nVR5QqN41-IJ3GC1KZTXU7UIoGZ9W1w70CajMB5EAKGpLAJWBVktFwlFo0z82wSE6w0TfwnA3cYeLieLQFK-0jtginvI53w7dz9PwnVRUc7HD5PPK9iWFp32YyTunJ99ZkIIaIrozjPx-u",
    "datasheetUrl": "https://docs.partsly.in/datasheets/submersible-mini-water-pump-5v.pdf",
    "techSpecs": {
      "Category": "Motors",
      "Manufacturer": "Partsly Pumps",
      "Model Reference": "submersible-mini-water-pump-5v",
      "Operating Voltage": "5V-12V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 5V DC Submersible Mini Water Pump",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Flow Rate: 120L/H, Ultra-Quiet Brushless Submersible. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "oled-096-i2c-blue",
    "name": "0.96\" I2C OLED Display (128x64 Blue)",
    "category": "Displays",
    "manufacturer": "Solomon Systech",
    "sku": "PRT-OLED096I",
    "price": 199,
    "originalPrice": 280,
    "badge": "Bestseller",
    "stock": "In Stock",
    "inStockCount": 314,
    "specs": "SSD1306 Controller, 128x64 Pixels, 4-Pin I2C",
    "rating": 4.8,
    "reviewCount": 3100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516",
    "datasheetUrl": "https://docs.partsly.in/datasheets/oled-096-i2c-blue.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Solomon Systech",
      "Model Reference": "oled-096-i2c-blue",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 0.96\" I2C OLED Display (128x64 Blue)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "SSD1306 Controller, 128x64 Pixels, 4-Pin I2C. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "oled-096-i2c-white",
    "name": "0.96\" I2C OLED Display (128x64 Crisp White)",
    "category": "Displays",
    "manufacturer": "Solomon Systech",
    "sku": "PRT-OLED096I",
    "price": 219,
    "originalPrice": 299,
    "badge": "Crisp White",
    "stock": "In Stock",
    "inStockCount": 351,
    "specs": "SSD1306 Crisp White Phosphor, Ultra-High Contrast",
    "rating": 4.9,
    "reviewCount": 920,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDVbqkSTM1Ly5Vxq4g7G1uXHhWRVnxG9WYppeeFoz7tCA-JtPzVXYGNISEM_QEPxRR2mQyFnswN950Z22gG1GBlryExr6Zgnn8PZdnc5On_33zEmL4hVZ8cUGqfA1BWjBmys5oMS7t2nnZ3Qm5uxh7O8ELK8OoEWh1Y8Yh6yCtZfORmjOsUOUNdtWDrsKwaQ2o6kl_U3ZTFEklVZKRMHUcrnaDo4hMbGGwtvddjpqIXKbNyPp2RF516",
    "datasheetUrl": "https://docs.partsly.in/datasheets/oled-096-i2c-white.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Solomon Systech",
      "Model Reference": "oled-096-i2c-white",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 0.96\" I2C OLED Display (128x64 Crisp White)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "SSD1306 Crisp White Phosphor, Ultra-High Contrast. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "lcd-1602-i2c-blue",
    "name": "16x2 Character LCD with I2C Backpack",
    "category": "Displays",
    "manufacturer": "Hitachi",
    "sku": "PRT-LCD1602I",
    "price": 199,
    "originalPrice": 299,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 388,
    "specs": "16 Char x 2 Lines, Blue Backlit, Pre-soldered I2C",
    "rating": 4.7,
    "reviewCount": 2800,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/lcd-1602-i2c-blue.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Hitachi",
      "Model Reference": "lcd-1602-i2c-blue",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 16x2 Character LCD with I2C Backpack",
      "Anti-Static Sealed Pouch"
    ],
    "description": "16 Char x 2 Lines, Blue Backlit, Pre-soldered I2C. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "lcd-2004-i2c-yellow",
    "name": "20x4 Character LCD Display with I2C Backpack",
    "category": "Displays",
    "manufacturer": "Hitachi",
    "sku": "PRT-LCD2004I",
    "price": 349,
    "originalPrice": 499,
    "badge": "Large LCD",
    "stock": "In Stock",
    "inStockCount": 425,
    "specs": "20 Characters x 4 Lines, Yellow-Green High Visibility",
    "rating": 4.8,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/lcd-2004-i2c-yellow.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Hitachi",
      "Model Reference": "lcd-2004-i2c-yellow",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 20x4 Character LCD Display with I2C Backpack",
      "Anti-Static Sealed Pouch"
    ],
    "description": "20 Characters x 4 Lines, Yellow-Green High Visibility. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tft-18-st7735",
    "name": "1.8\" Color TFT LCD Display (128x160 SPI)",
    "category": "Displays",
    "manufacturer": "Sitronix",
    "sku": "PRT-TFT18ST7",
    "price": 349,
    "originalPrice": 480,
    "badge": "Color TFT",
    "stock": "In Stock",
    "inStockCount": 462,
    "specs": "65K RGB Colors, ST7735 Driver, SPI + MicroSD slot",
    "rating": 4.6,
    "reviewCount": 640,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tft-18-st7735.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Sitronix",
      "Model Reference": "tft-18-st7735",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 1.8\" Color TFT LCD Display (128x160 SPI)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "65K RGB Colors, ST7735 Driver, SPI + MicroSD slot. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tft-24-touch-shield",
    "name": "2.4\" TFT Touch Screen Shield for Arduino",
    "category": "Displays",
    "manufacturer": "ILI Technology",
    "sku": "PRT-TFT24TOU",
    "price": 599,
    "originalPrice": 850,
    "badge": "Touch Screen",
    "stock": "In Stock",
    "inStockCount": 499,
    "specs": "240x320 RGB, Resistive Touch Panel with Stylus",
    "rating": 4.7,
    "reviewCount": 720,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tft-24-touch-shield.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "ILI Technology",
      "Model Reference": "tft-24-touch-shield",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 2.4\" TFT Touch Screen Shield for Arduino",
      "Anti-Static Sealed Pouch"
    ],
    "description": "240x320 RGB, Resistive Touch Panel with Stylus. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "max7219-dot-matrix",
    "name": "MAX7219 8x8 Red LED Dot Matrix Module",
    "category": "Displays",
    "manufacturer": "Maxim Integrated",
    "sku": "PRT-MAX7219D",
    "price": 119,
    "originalPrice": 180,
    "badge": "LED Matrix",
    "stock": "In Stock",
    "inStockCount": 536,
    "specs": "Cascadable 64-LED Matrix with Driver, 3-Wire SPI",
    "rating": 4.7,
    "reviewCount": 1120,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/max7219-dot-matrix.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Maxim Integrated",
      "Model Reference": "max7219-dot-matrix",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MAX7219 8x8 Red LED Dot Matrix Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Cascadable 64-LED Matrix with Driver, 3-Wire SPI. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tm1637-4digit-display",
    "name": "TM1637 4-Digit 7-Segment Clock Display",
    "category": "Displays",
    "manufacturer": "Titan Micro",
    "sku": "PRT-TM16374D",
    "price": 89,
    "originalPrice": 140,
    "badge": "Clock Display",
    "stock": "In Stock",
    "inStockCount": 573,
    "specs": "0.36-inch Red 7-Segment with Center Colon, 2-Wire",
    "rating": 4.8,
    "reviewCount": 1450,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBCX3Pd_aohlWrHznV5u9_cBOOQ3hkomk_QPw4OOxFKQaEC66uYHuT9gnkMTPakdrMHanF-CucHasb8PedRG3frb0cziHfPLE2rXgpNrNbzyWd2bbrytZp0tGe4rWoNWDTWlCS2z54gleNKP3hblnfV2o8mwUJWE5mEYkzM3b5FRdgJS9JyURsbo2HvEQd3vOh3JvPzjk8rYkUgqW_btHXCFPQQjxVBLNw3IYXk8B7oZNwVnRvQv6hT",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tm1637-4digit-display.pdf",
    "techSpecs": {
      "Category": "Displays",
      "Manufacturer": "Titan Micro",
      "Model Reference": "tm1637-4digit-display",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TM1637 4-Digit 7-Segment Clock Display",
      "Anti-Static Sealed Pouch"
    ],
    "description": "0.36-inch Red 7-Segment with Center Colon, 2-Wire. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "tp4056-battery-charger",
    "name": "TP4056 1A 18650 Battery Charger Type-C",
    "category": "Power",
    "manufacturer": "Top Power AS",
    "sku": "PRT-TP4056BA",
    "price": 49,
    "originalPrice": 85,
    "badge": "Power Core",
    "stock": "In Stock",
    "inStockCount": 610,
    "specs": "Type-C Input, 1A Constant Current with Dual Protection",
    "rating": 4.8,
    "reviewCount": 2900,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/tp4056-battery-charger.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Top Power AS",
      "Model Reference": "tp4056-battery-charger",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x TP4056 1A 18650 Battery Charger Type-C",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Type-C Input, 1A Constant Current with Dual Protection. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "lm2596-buck-converter",
    "name": "LM2596 DC-DC Step-Down Buck Converter (3A)",
    "category": "Power",
    "manufacturer": "Texas Instruments",
    "sku": "PRT-LM2596BU",
    "price": 99,
    "originalPrice": 160,
    "badge": "Regulator",
    "stock": "In Stock",
    "inStockCount": 647,
    "specs": "Input: 4V-35V, Output: 1.23V-30V Adjustable, 3A Max",
    "rating": 4.7,
    "reviewCount": 1850,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/lm2596-buck-converter.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Texas Instruments",
      "Model Reference": "lm2596-buck-converter",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x LM2596 DC-DC Step-Down Buck Converter (3A)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Input: 4V-35V, Output: 1.23V-30V Adjustable, 3A Max. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "mt3608-boost-converter",
    "name": "MT3608 DC-DC Step-Up Boost Converter (2A)",
    "category": "Power",
    "manufacturer": "Aerosemi",
    "sku": "PRT-MT3608BO",
    "price": 69,
    "originalPrice": 110,
    "badge": "Step Up",
    "stock": "In Stock",
    "inStockCount": 184,
    "specs": "Input: 2V-24V, Output: up to 28V Adjustable, 2A Peak",
    "rating": 4.6,
    "reviewCount": 1320,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/mt3608-boost-converter.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Aerosemi",
      "Model Reference": "mt3608-boost-converter",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MT3608 DC-DC Step-Up Boost Converter (2A)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Input: 2V-24V, Output: up to 28V Adjustable, 2A Peak. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "breadboard-power-module",
    "name": "MB102 Breadboard Power Supply Module",
    "category": "Power",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-BREADBOA",
    "price": 89,
    "originalPrice": 140,
    "badge": "Lab Essential",
    "stock": "In Stock",
    "inStockCount": 221,
    "specs": "Plugs into 830/400 tie breadboards, Dual 3.3V/5V Rails",
    "rating": 4.8,
    "reviewCount": 2240,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/breadboard-power-module.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "breadboard-power-module",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x MB102 Breadboard Power Supply Module",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Plugs into 830/400 tie breadboards, Dual 3.3V/5V Rails. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "18650-dual-battery-holder",
    "name": "Dual 18650 Battery Holder with Leads",
    "category": "Power",
    "manufacturer": "Partsly Power",
    "sku": "PRT-18650DUA",
    "price": 49,
    "originalPrice": 80,
    "badge": "Battery Tray",
    "stock": "In Stock",
    "inStockCount": 258,
    "specs": "Series Connection (7.4V Output), High Grade Springs",
    "rating": 4.7,
    "reviewCount": 910,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/18650-dual-battery-holder.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Partsly Power",
      "Model Reference": "18650-dual-battery-holder",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Dual 18650 Battery Holder with Leads",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Series Connection (7.4V Output), High Grade Springs. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "12v-2a-power-adapter",
    "name": "12V 2A DC Power Adapter (5.5x2.1mm Jack)",
    "category": "Power",
    "manufacturer": "Partsly Power",
    "sku": "PRT-12V2APOW",
    "price": 249,
    "originalPrice": 380,
    "badge": "Power Brick",
    "stock": "In Stock",
    "inStockCount": 295,
    "specs": "Regulated 12V 2000mA Power Supply, Indian 2-Pin Plug",
    "rating": 4.8,
    "reviewCount": 1450,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDiPz5-ZgBTegM6srTzAv-_TpWlhoGT87JePWm1UsP1FARxrCLKQfdiuC4Y-0bOUAmY58rzUVCSrQT6y3qajLhvW5NpYCOTBR_O3x01l361XrX-YoAi0WtuWkQdzDjrQCnMN0_6GHbXCJLX_jsoTD4m79xqIPBXrOzJg3ayaAwl_xVE-dfHP_YbYWMWdrcg9dij6c7_r-gT7GDoNTLLv8CDG0vbnRIBrzZ8fQ75Y_phSVFuoomgXP2-",
    "datasheetUrl": "https://docs.partsly.in/datasheets/12v-2a-power-adapter.pdf",
    "techSpecs": {
      "Category": "Power",
      "Manufacturer": "Partsly Power",
      "Model Reference": "12v-2a-power-adapter",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 12V 2A DC Power Adapter (5.5x2.1mm Jack)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Regulated 12V 2000mA Power Supply, Indian 2-Pin Plug. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "breadboard-830-tie",
    "name": "Solderless Breadboard 830 Points",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-BREADBOA",
    "price": 120,
    "originalPrice": 199,
    "badge": "Prototyping",
    "stock": "In Stock",
    "inStockCount": 332,
    "specs": "830 Tie Points with Colored Power Bus Lines",
    "rating": 4.8,
    "reviewCount": 4200,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBrXTtEVA9YVl9neh9k6y3wH5Ij19QuRB1FnUX341vhih4fvbc_VmS3j0wEVrdJANoprVvw44f-w2oYFevVHLFdV-QcguwuKKAOyCnk28k3xDi7gZXoPC7AYBv8_MZ7Upqz2aBvWmjxL3gkTFFhbHEL04M0LOd0bAbYkdjt7TCeNo8NUNatWUDi7t8MPUN1tCUPAfGsjADF2aSiI1TSH3dCb-gO5_5dCPEj4ANWNofkzK2w0KAPzm_8",
    "datasheetUrl": "https://docs.partsly.in/datasheets/breadboard-830-tie.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "breadboard-830-tie",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Solderless Breadboard 830 Points",
      "Anti-Static Sealed Pouch"
    ],
    "description": "830 Tie Points with Colored Power Bus Lines. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "breadboard-mini-400",
    "name": "Mini Solderless Breadboard 400 Points",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-BREADBOA",
    "price": 79,
    "originalPrice": 120,
    "badge": "Mini Board",
    "stock": "In Stock",
    "inStockCount": 369,
    "specs": "Compact 400 Tie Points, Interlocking Side Rails",
    "rating": 4.7,
    "reviewCount": 1890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBrXTtEVA9YVl9neh9k6y3wH5Ij19QuRB1FnUX341vhih4fvbc_VmS3j0wEVrdJANoprVvw44f-w2oYFevVHLFdV-QcguwuKKAOyCnk28k3xDi7gZXoPC7AYBv8_MZ7Upqz2aBvWmjxL3gkTFFhbHEL04M0LOd0bAbYkdjt7TCeNo8NUNatWUDi7t8MPUN1tCUPAfGsjADF2aSiI1TSH3dCb-gO5_5dCPEj4ANWNofkzK2w0KAPzm_8",
    "datasheetUrl": "https://docs.partsly.in/datasheets/breadboard-mini-400.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "breadboard-mini-400",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Mini Solderless Breadboard 400 Points",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Compact 400 Tie Points, Interlocking Side Rails. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "jumper-wires-40pcs-mf",
    "name": "40-Pin Ribbon Dupont Jumpers (M-to-F 20cm)",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-JUMPERWI",
    "price": 89,
    "originalPrice": 140,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 406,
    "specs": "40 Wires Separable, Male to Female 20cm",
    "rating": 4.7,
    "reviewCount": 3800,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDJkH48jXxev7OcdkZ7e8oV3lpvbhEFOFsFAN3DrArwjIwBilFECc4VoK2l_-TGOoP0xkHDu7FScU2OUwLJQ3mgbs-dxILZOTFgA_15FuLXOKxx3jgiN3fHY34GdQavxvCKYQDmlHxE75g-S0io0siLxS8DOhz2lhbePeaYqevoq-SmQHHi8DAG54jnNejC_dhE6ofb37E7nIhVDZwgSqK-0ze-Gn6_ynJ1kUNVyiYuQbp1CGe3FEFP",
    "datasheetUrl": "https://docs.partsly.in/datasheets/jumper-wires-40pcs-mf.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "jumper-wires-40pcs-mf",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 40-Pin Ribbon Dupont Jumpers (M-to-F 20cm)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "40 Wires Separable, Male to Female 20cm. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "jumper-wires-40pcs-mm",
    "name": "40-Pin Ribbon Dupont Jumpers (M-to-M 20cm)",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-JUMPERWI",
    "price": 89,
    "originalPrice": 140,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 443,
    "specs": "40 Wires Separable, Male to Male Breadboard Jumpers",
    "rating": 4.8,
    "reviewCount": 2900,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDJkH48jXxev7OcdkZ7e8oV3lpvbhEFOFsFAN3DrArwjIwBilFECc4VoK2l_-TGOoP0xkHDu7FScU2OUwLJQ3mgbs-dxILZOTFgA_15FuLXOKxx3jgiN3fHY34GdQavxvCKYQDmlHxE75g-S0io0siLxS8DOhz2lhbePeaYqevoq-SmQHHi8DAG54jnNejC_dhE6ofb37E7nIhVDZwgSqK-0ze-Gn6_ynJ1kUNVyiYuQbp1CGe3FEFP",
    "datasheetUrl": "https://docs.partsly.in/datasheets/jumper-wires-40pcs-mm.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "jumper-wires-40pcs-mm",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 40-Pin Ribbon Dupont Jumpers (M-to-M 20cm)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "40 Wires Separable, Male to Male Breadboard Jumpers. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "jumper-wires-40pcs-ff",
    "name": "40-Pin Ribbon Dupont Jumpers (F-to-F 20cm)",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Lab",
    "sku": "PRT-JUMPERWI",
    "price": 89,
    "originalPrice": 140,
    "badge": "Essential",
    "stock": "In Stock",
    "inStockCount": 480,
    "specs": "40 Wires Separable, Female to Female Header Jumpers",
    "rating": 4.7,
    "reviewCount": 2100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDJkH48jXxev7OcdkZ7e8oV3lpvbhEFOFsFAN3DrArwjIwBilFECc4VoK2l_-TGOoP0xkHDu7FScU2OUwLJQ3mgbs-dxILZOTFgA_15FuLXOKxx3jgiN3fHY34GdQavxvCKYQDmlHxE75g-S0io0siLxS8DOhz2lhbePeaYqevoq-SmQHHi8DAG54jnNejC_dhE6ofb37E7nIhVDZwgSqK-0ze-Gn6_ynJ1kUNVyiYuQbp1CGe3FEFP",
    "datasheetUrl": "https://docs.partsly.in/datasheets/jumper-wires-40pcs-ff.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Lab",
      "Model Reference": "jumper-wires-40pcs-ff",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 40-Pin Ribbon Dupont Jumpers (F-to-F 20cm)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "40 Wires Separable, Female to Female Header Jumpers. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "soldering-iron-kit-60w",
    "name": "60W Adjustable Temperature Soldering Iron Kit",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Tools",
    "sku": "PRT-SOLDERIN",
    "price": 499,
    "originalPrice": 799,
    "badge": "Maker Tool",
    "stock": "In Stock",
    "inStockCount": 517,
    "specs": "200°C-450°C Dial, 5 Interchangeable Tips, Stand & Wire",
    "rating": 4.7,
    "reviewCount": 1650,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/soldering-iron-kit-60w.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Tools",
      "Model Reference": "soldering-iron-kit-60w",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 60W Adjustable Temperature Soldering Iron Kit",
      "Anti-Static Sealed Pouch"
    ],
    "description": "200°C-450°C Dial, 5 Interchangeable Tips, Stand & Wire. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "digital-multimeter-dt830d",
    "name": "Digital Multimeter DT830D with Buzzer",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Tools",
    "sku": "PRT-DIGITALM",
    "price": 249,
    "originalPrice": 399,
    "badge": "Diagnostics",
    "stock": "In Stock",
    "inStockCount": 554,
    "specs": "Measures AC/DC Voltage, Current, Continuity Buzzer",
    "rating": 4.6,
    "reviewCount": 2900,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/digital-multimeter-dt830d.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Tools",
      "Model Reference": "digital-multimeter-dt830d",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Digital Multimeter DT830D with Buzzer",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Measures AC/DC Voltage, Current, Continuity Buzzer. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "resistor-kit-600pcs",
    "name": "600-Piece 1/4W Metal Film Resistor Assortment Kit",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Components",
    "sku": "PRT-RESISTOR",
    "price": 249,
    "originalPrice": 380,
    "badge": "Lab Pack",
    "stock": "In Stock",
    "inStockCount": 591,
    "specs": "30 Values (10 ohm to 1M ohm), 20pcs each, 1% Precision",
    "rating": 4.8,
    "reviewCount": 1820,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/resistor-kit-600pcs.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Components",
      "Model Reference": "resistor-kit-600pcs",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 600-Piece 1/4W Metal Film Resistor Assortment Kit",
      "Anti-Static Sealed Pouch"
    ],
    "description": "30 Values (10 ohm to 1M ohm), 20pcs each, 1% Precision. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "led-kit-100pcs",
    "name": "100-Piece 5mm Diffused LED Assortment (5 Colors)",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Components",
    "sku": "PRT-LEDKIT10",
    "price": 149,
    "originalPrice": 220,
    "badge": "Starter LEDs",
    "stock": "In Stock",
    "inStockCount": 628,
    "specs": "20x Red, 20x Green, 20x Blue, 20x Yellow, 20x White",
    "rating": 4.7,
    "reviewCount": 2150,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/led-kit-100pcs.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Components",
      "Model Reference": "led-kit-100pcs",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x 100-Piece 5mm Diffused LED Assortment (5 Colors)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "20x Red, 20x Green, 20x Blue, 20x Yellow, 20x White. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "wire-stripper-cutter",
    "name": "Multi-Function Wire Stripper and Cutter (8-22 AWG)",
    "category": "Tools & Accessories",
    "manufacturer": "Partsly Tools",
    "sku": "PRT-WIRESTRI",
    "price": 199,
    "originalPrice": 299,
    "badge": "Hand Tool",
    "stock": "In Stock",
    "inStockCount": 165,
    "specs": "High Carbon Steel Blades, Ergonomic Rubberized Grips",
    "rating": 4.8,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/wire-stripper-cutter.pdf",
    "techSpecs": {
      "Category": "Tools & Accessories",
      "Manufacturer": "Partsly Tools",
      "Model Reference": "wire-stripper-cutter",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Multi-Function Wire Stripper and Cutter (8-22 AWG)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "High Carbon Steel Blades, Ergonomic Rubberized Grips. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "esp32-wroom-32d",
    "name": "ESP32-WROOM-32D Wi-Fi & BLE Microcontroller",
    "category": "Microcontrollers",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-ESP32WRO",
    "price": 299,
    "originalPrice": 450,
    "badge": "Flagship SoC",
    "stock": "In Stock",
    "inStockCount": 202,
    "specs": "Dual-Core 240MHz, 4MB Flash, Wi-Fi 802.11 b/g/n, BLE 4.2",
    "rating": 4.9,
    "reviewCount": 3100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-wroom-32d.pdf",
    "techSpecs": {
      "Category": "Microcontrollers",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "esp32-wroom-32d",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32-WROOM-32D Wi-Fi & BLE Microcontroller",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual-Core 240MHz, 4MB Flash, Wi-Fi 802.11 b/g/n, BLE 4.2. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "attiny85-digispark",
    "name": "Digispark ATTiny85 USB Dev Board",
    "category": "Microcontrollers",
    "manufacturer": "Microchip",
    "sku": "PRT-ATTINY85",
    "price": 149,
    "originalPrice": 220,
    "badge": "Micro AVR",
    "stock": "In Stock",
    "inStockCount": 239,
    "specs": "8-bit AVR 20MHz, 6 I/O Pins, Micro USB Onboard Bootloader",
    "rating": 4.7,
    "reviewCount": 1420,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/attiny85-digispark.pdf",
    "techSpecs": {
      "Category": "Microcontrollers",
      "Manufacturer": "Microchip",
      "Model Reference": "attiny85-digispark",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Digispark ATTiny85 USB Dev Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "8-bit AVR 20MHz, 6 I/O Pins, Micro USB Onboard Bootloader. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "atmega328p-pu-ic",
    "name": "ATmega328P-PU DIP-28 Microcontroller IC (Optiboot)",
    "category": "Microcontrollers",
    "manufacturer": "Microchip",
    "sku": "PRT-ATMEGA32",
    "price": 199,
    "originalPrice": 299,
    "badge": "Standalone IC",
    "stock": "In Stock",
    "inStockCount": 276,
    "specs": "32KB Flash, 2KB SRAM, Pre-flashed with Arduino Bootloader",
    "rating": 4.9,
    "reviewCount": 2100,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/atmega328p-pu-ic.pdf",
    "techSpecs": {
      "Category": "Microcontrollers",
      "Manufacturer": "Microchip",
      "Model Reference": "atmega328p-pu-ic",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ATmega328P-PU DIP-28 Microcontroller IC (Optiboot)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "32KB Flash, 2KB SRAM, Pre-flashed with Arduino Bootloader. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "pic16f877a-dip40",
    "name": "PIC16F877A 8-Bit Flash Microcontroller DIP-40",
    "category": "Microcontrollers",
    "manufacturer": "Microchip",
    "sku": "PRT-PIC16F87",
    "price": 289,
    "originalPrice": 399,
    "badge": "Classic PIC",
    "stock": "In Stock",
    "inStockCount": 313,
    "specs": "20MHz, 14KB Flash, 368 Bytes RAM, 33 I/O Pins",
    "rating": 4.6,
    "reviewCount": 740,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBfCl0fd_eMZXFUvW5nyiDQKck_SOEMhjvp5W-JSLqrUD4dWQll23TA4Aap3sN6VE5f5RAdYOZW3kYk22CXvUUk2vmf0NrVQPXNBOr3cFmCtxJlb3eDtgsUl2GAErW0QKvVp59UAJQzHGBWg-7-XusDpIRfw6JS0fg5cNQ4JtqwzsD4SzD403LtlPZsjJ4x9TR36yKaZrHxDwxprV62A8sqAHzWujHtQCSccZCqlebxHxKGPkVP2bVS",
    "datasheetUrl": "https://docs.partsly.in/datasheets/pic16f877a-dip40.pdf",
    "techSpecs": {
      "Category": "Microcontrollers",
      "Manufacturer": "Microchip",
      "Model Reference": "pic16f877a-dip40",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x PIC16F877A 8-Bit Flash Microcontroller DIP-40",
      "Anti-Static Sealed Pouch"
    ],
    "description": "20MHz, 14KB Flash, 368 Bytes RAM, 33 I/O Pins. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "ch32v003-riscv",
    "name": "WCH CH32V003 RISC-V 32-bit Microcontroller Dev Board",
    "category": "Microcontrollers",
    "manufacturer": "WCH",
    "sku": "PRT-CH32V003",
    "price": 99,
    "originalPrice": 160,
    "badge": "Super Cheap",
    "stock": "In Stock",
    "inStockCount": 350,
    "specs": "48MHz RISC-V2A Core, 16KB Flash, 2KB SRAM, 18 I/O",
    "rating": 4.8,
    "reviewCount": 890,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAD_bGlmTjeYkGw_vpgpZ4HtsVPZU61J7Go8oBONZPHwjsbRxlgOHvfuo5QN_NdtJbSS1LHnMBwlnaTSXHVbLUp8DrtrOHZzFHwAei6_RItmKySKqMDZvtNS-MI3i979fhyVFefDlDOL6V03Zd5EFp3qDCHkm1pKhme3O-7PLlqv7wI6wXKYrsTWvs1SU0HlQEMR01_HXqwPt0h72h9DJWnHmWfQRa31XIUCWEWyP6hakKPfduww2jI",
    "datasheetUrl": "https://docs.partsly.in/datasheets/ch32v003-riscv.pdf",
    "techSpecs": {
      "Category": "Microcontrollers",
      "Manufacturer": "WCH",
      "Model Reference": "ch32v003-riscv",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x WCH CH32V003 RISC-V 32-bit Microcontroller Dev Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "48MHz RISC-V2A Core, 16KB Flash, 2KB SRAM, 18 I/O. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "rp2040-zero-mini",
    "name": "Waveshare RP2040-Zero Mini Dev Board",
    "category": "Development Boards",
    "manufacturer": "Waveshare",
    "sku": "PRT-RP2040ZE",
    "price": 349,
    "originalPrice": 499,
    "badge": "Tiny RP2040",
    "stock": "In Stock",
    "inStockCount": 387,
    "specs": "Dual Cortex-M0+ 133MHz, 29 Multi-Function GPIOs, Type-C",
    "rating": 4.9,
    "reviewCount": 670,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuAcCvtTsJ8TYi4drvJmTB2VQPC50IjYQIW3nnyzwjNfIf7ftTSca3hZ7oyT--1IQeM9SV34TWDpAa2C3uNqGWrwLVLKmNFMk8yjvbv-yjVxohN6hO7wjQqwlC3VTLr-IO64Wz4hRUn-ZQF2ew1iyZRaaTFCyVqnfGQ8KlXCHOjpfZ3K5a_x9uAryXOEeNWk0yueD_XXzQ-SXkqud67OdZqRwA4-OVekVctx9TRM4ieGNriLZ3lUmlgO",
    "datasheetUrl": "https://docs.partsly.in/datasheets/rp2040-zero-mini.pdf",
    "techSpecs": {
      "Category": "Development Boards",
      "Manufacturer": "Waveshare",
      "Model Reference": "rp2040-zero-mini",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x Waveshare RP2040-Zero Mini Dev Board",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual Cortex-M0+ 133MHz, 29 Multi-Function GPIOs, Type-C. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  },
  {
    "id": "esp32-wroom-32u",
    "name": "ESP32-WROOM-32U SMD Module (IPEX U.FL Connector)",
    "category": "Modules",
    "manufacturer": "Espressif Systems",
    "sku": "PRT-ESP32WRO",
    "price": 299,
    "originalPrice": 420,
    "badge": "SMD Module",
    "stock": "In Stock",
    "inStockCount": 424,
    "specs": "Dual-Core 240MHz, External Antenna IPEX Socket, 4MB Flash",
    "rating": 4.8,
    "reviewCount": 910,
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBsUrpGYkwglWYMfXJ4IrG1dLRMJeKQE8Z-erH_WXemLnGfWlAlr8lqKsH96Y_uAbASr5NitfUXH0rcFf5amWPIwy5j_FWXowZ3XamOLod4Ht0HuCjctAoLIjKXhjGaSLEXtkSeONLx0tcFN-iQohs4fteBDPAk56rjLVOuWpZYvc4My9rWFqgwryreM0ACPZXymNCu4phSz6X6jFcYou3EmBaWUFwrgUF4exqjxf7o86kdhXPuGJdq",
    "datasheetUrl": "https://docs.partsly.in/datasheets/esp32-wroom-32u.pdf",
    "techSpecs": {
      "Category": "Modules",
      "Manufacturer": "Espressif Systems",
      "Model Reference": "esp32-wroom-32u",
      "Operating Voltage": "3.3V-5V",
      "Origin": "Authorized Reel Import",
      "Warranty": "7-Day Replacement"
    },
    "whatsIncluded": [
      "1x ESP32-WROOM-32U SMD Module (IPEX U.FL Connector)",
      "Anti-Static Sealed Pouch"
    ],
    "description": "Dual-Core 240MHz, External Antenna IPEX Socket, 4MB Flash. Backed by Partsly 100% Genuine Silicon Guarantee and fast Pan-India express dispatch."
  }
];

export function getProductById(id: string): ComponentItem | undefined {
  return COMPONENTS_CATALOG.find((p) => p.id === id);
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
  let result = catalog.filter((item) => {
    const matchesQuery =
      query === "" ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(query.toLowerCase()) ||
      item.sku.toLowerCase().includes(query.toLowerCase()) ||
      item.specs.toLowerCase().includes(query.toLowerCase());

    const matchesCategory =
      category === "All Categories" || item.category === category;

    const matchesPrice = item.price >= minPrice && item.price <= maxPrice;

    const matchesStock = !inStockOnly || item.inStockCount > 0;

    const matchesRating = item.rating >= minRating;

    return (
      matchesQuery &&
      matchesCategory &&
      matchesPrice &&
      matchesStock &&
      matchesRating
    );
  });

  if (sortBy === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "popular") {
    result.sort((a, b) => b.reviewCount - a.reviewCount);
  }

  return result;
}
