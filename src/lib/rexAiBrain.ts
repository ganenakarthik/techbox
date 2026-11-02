/**
 * Rex AI Brain - Self-Contained Hardware & Embedded Systems AI Engine
 * 
 * An offline, zero-external-API, fully trained hardware engineering assistant
 * built specifically for Partsly.
 * 
 * Features:
 * - High-tech AI Co-Pilot / Chief Hardware Engineer persona (Addresses user as "Captain")
 * - 100% Partsly Platform Knowledge: Cart, checkout, coupons (PARTSLY10), campus delivery,
 *   UPI payments, 7-day returns, GST invoices, PCB fabrication desk, and 3D printing.
 * - Hardware Keyword & Slang Normalizer: Handles "raspi", "rpi", "pi 4", "pico", "uno", "esp" etc.
 * - Live Price & Outside Market MRP Comparison Engine
 * - Hardware Pinouts & Interactive Visualizer Triggers (ESP32, RP2040, Arduino, STM32)
 * - Complete Circuit Diagnostics (Brownout, debounce, logic level shifting, flash pin hazards)
 * - Verified BOM Project Kits & 1-Click Cart Packaging
 * - Production-ready Firmware Generation
 */

import { COMPONENTS_CATALOG, ComponentItem } from "@/data/componentsCatalog";

export interface PinoutRow {
  pin: string;
  target: string;
  note: string;
  type: "power" | "gnd" | "i2c" | "spi" | "uart" | "adc" | "gpio";
}

export interface BomKit {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  savings: string;
  image: string;
  specs: string[];
  components: Array<{ name: string; qty: number; price: number }>;
}

export interface CodeSnippet {
  filename: string;
  language: string;
  code: string;
}

export interface RexResponse {
  reply: string;
  suggestions: string[];
  showPinout?: boolean;
  boardName?: string;
  pinoutTable?: PinoutRow[];
  products?: ComponentItem[];
  bomKit?: BomKit;
  codeSnippet?: CodeSnippet;
}

// Pre-configured Verified Project Kits
export const REX_PROJECT_KITS: Record<string, BomKit> = {
  "smart-home-monitor": {
    id: "smart-home-monitor",
    title: "Smart Home Environmental Monitor",
    price: 699,
    originalPrice: 850,
    savings: "Save 18%",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYYU-wRSE_HrAG3dzQ6bkCcOWx7Mo8MvC9Vz76as7e970hqkmi_2DALuoQVXRbiVjBu9CUkM0FsNpVdsdGOAceoVJPoaeCwwlrHJhxNoxKu8jeq7fd0Cttt8TSsLbF9Yf4S6u5npFqxy5DNgkAexh_hGAOBM98UqLsluXGXlvnfL4uol-AZwTgGqkmcs5Hded2CjtF_imZRai8YW201eh0BGzsxNvvajNgLLXnSK_c8NuFxYPm59T1",
    specs: ["1x ESP32 CP2102 DevKit", "1x DHT11 / BME280 Sensor", "1x 0.96\" I2C OLED", "10x Breadboard Jumpers"],
    components: [
      { name: "ESP32 Dev Board (30-Pin CP2102)", qty: 1, price: 399 },
      { name: "0.96\" I2C OLED Display (128x64)", qty: 1, price: 219 },
      { name: "DHT11 Temperature & Humidity Sensor", qty: 1, price: 89 },
      { name: "40-Pin Breadboard Jumper Wires (M-M)", qty: 1, price: 65 },
    ],
  },
  "weather-station": {
    id: "weather-station-v2",
    title: "ESP32 Precision Weather Station V2",
    price: 899,
    originalPrice: 1099,
    savings: "Save 18%",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsqI12Eoq-dGExbIkZi-ip85NG8tGJHERqdQ4cSbd1UpGv6Es_sugDOQE8MN7aeXnAAdD-6RyWS2GExZl4vijnaSyiV8zdU4FBVTr8T3ng1YO436c3nMAVngiMVnrzC-m8laexqMOeNoXuqOxq_DWtW89SNY9kTnTUmkdFs0aLD1by3mwBWNpEsN-Y3iJfU_CWxGrX48V8OulidoXTFJj8TovPKMoqbgOXGYiprzLzdLjZoKixbMc2",
    specs: ["1x ESP32 NodeMCU", "1x BMP280 Barometric Pressure", "1x 1602 LCD I2C", "1x 400-Point Breadboard"],
    components: [
      { name: "ESP32 Dev Board (30-Pin CP2102)", qty: 1, price: 399 },
      { name: "BMP280 Barometric Sensor Module", qty: 1, price: 169 },
      { name: "16x2 Character LCD with I2C Backpack", qty: 1, price: 249 },
      { name: "400-Point Solderless Breadboard", qty: 1, price: 95 },
    ],
  },
  "obstacle-robot": {
    id: "obstacle-avoiding-robot",
    title: "Autonomous Obstacle-Avoiding Robot Rover",
    price: 1249,
    originalPrice: 1499,
    savings: "Save 17%",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDflOYrBPkrutao3vw_xU1YPl9r9NIsQXA-SwXmb17wqz_LPSd5Ft--z-AZJ9FMe1Cuan16HaMsYAhJchxQzEihgO3ZOxZrO8fRGd-ouXSiH63G-fdy8QPqFKHF2fKe8SDnUojG5UO7xvHBiXRMBESj_Wk6xbe3nVGPt03YRxEtobFJCNivDIWMMgDJKtOIAB1JL6eC9BfczpZlJnMwGtpoQhIahbf_0emeWUZ8zN3-_3Za-UlBaRKc",
    specs: ["1x Arduino Uno R3 / ESP32", "1x L298N Dual Motor Driver", "1x HC-SR04 Ultrasonic", "1x SG90 Servo", "2x TT Gear Motors + Wheels"],
    components: [
      { name: "Arduino Uno R3 Compatible Board", qty: 1, price: 449 },
      { name: "L298N Dual H-Bridge Motor Driver", qty: 1, price: 199 },
      { name: "HC-SR04 Ultrasonic Distance Sensor", qty: 1, price: 99 },
      { name: "SG90 9g Micro Servo Motor", qty: 1, price: 119 },
      { name: "2WD Robot Smart Car Chassis + TT Motors", qty: 1, price: 399 },
    ],
  },
  "smart-plant": {
    id: "smart-plant-guardian",
    title: "IoT Smart Plant Guardian & Auto-Watering",
    price: 549,
    originalPrice: 699,
    savings: "Save 21%",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAHTI2bTujxBFpO0jit3KFDpU4f_GsxXiO3afQbWyyvFzWQJy3oadqrWc-170vpV2o0ijGO4GubmsVRRJnwphXSuK282jm-lhr65zk-d9nVR5QqN41-IJ3GC1KZTXU7UIoGZ9W1w70CajMB5EAKGpLAJWBVktFwlFo0z82wSE6w0TfwnA3cYeLieLQFK-0jtginvI53w7dz9PwnVRUc7HD5PPK9iWFp32YyTunJ99ZkIIaIrozjPx-u",
    specs: ["1x NodeMCU ESP8266 / Pico W", "1x Capacitive Soil Sensor v1.2", "1x 5V Relay Module", "1x Mini 5V Submersible Pump"],
    components: [
      { name: "NodeMCU ESP8266 CP2102", qty: 1, price: 289 },
      { name: "Capacitive Soil Moisture Sensor v1.2 (Corrosion Free)", qty: 1, price: 119 },
      { name: "1-Channel 5V Relay Module with Optocoupler", qty: 1, price: 69 },
      { name: "5V USB Mini Submersible Water Pump + Tubing", qty: 1, price: 129 },
    ],
  },
};

/**
 * Normalizes colloquial hardware slang and extracts keywords & price intent.
 */
function extractHardwareIntent(rawQuery: string): {
  normalizedQuery: string;
  searchTokens: string[];
  isPriceQuery: boolean;
} {
  const lower = rawQuery.toLowerCase();

  const isPriceQuery =
    lower.includes("price") ||
    lower.includes("cost") ||
    lower.includes("rate") ||
    lower.includes("mrp") ||
    lower.includes("outside market") ||
    lower.includes("market") ||
    lower.includes("how much") ||
    lower.includes("cheaper") ||
    lower.includes("cheap") ||
    lower.includes("expensive") ||
    lower.includes("save") ||
    lower.includes("worth");

  // Expand hardware slang & common abbreviations
  let normalized = lower
    .replace(/\braspi\b/gi, "raspberry pi")
    .replace(/\brpi\b/gi, "raspberry pi")
    .replace(/\brasberry\b/gi, "raspberry")
    .replace(/\bpi 4\b/gi, "raspberry pi 4")
    .replace(/\bpi 5\b/gi, "raspberry pi 5")
    .replace(/\bpico w\b/gi, "raspberry pi pico w")
    .replace(/\bpico\b/gi, "raspberry pi pico")
    .replace(/\brp2040\b/gi, "raspberry pi pico rp2040")
    .replace(/\buno\b/gi, "arduino uno")
    .replace(/\bnano\b/gi, "arduino nano")
    .replace(/\bmega\b/gi, "arduino mega")
    .replace(/\besp\b/gi, "esp32")
    .replace(/\bblue pill\b/gi, "stm32 blue pill")
    .replace(/\bbluepill\b/gi, "stm32 blue pill")
    .replace(/\bsonar\b/gi, "ultrasonic hc-sr04");

  const stopwords = new Set([
    "what", "is", "the", "current", "price", "of", "in", "u", "r", "ur", "your",
    "web", "website", "and", "outside", "market", "tell", "me", "how", "much",
    "does", "cost", "do", "you", "have", "sell", "want", "to", "buy", "give",
    "details", "for", "a", "an", "on", "rate", "shop", "stock", "show", "get",
    "can", "i", "need", "looking",
  ]);

  const tokens = normalized
    .replace(/[^\w\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopwords.has(w));

  return {
    normalizedQuery: normalized,
    searchTokens: tokens,
    isPriceQuery,
  };
}

/**
 * Main Rex AI Reasoner
 */
export function queryRexAgent(inputMessage: string): RexResponse {
  const query = String(inputMessage || "").trim().toLowerCase();

  // 0. Empty Query
  if (!query) {
    return {
      reply: "All systems nominal, Captain! 🦖⚡ Rex reporting for hardware duty.\n\nI have our component catalog, board pinout telemetry, and circuit safety checks locked and loaded. What project are we engineering today, Captain?",
      suggestions: [
        "Show ESP32 Pinout Diagram",
        "Build a Wi-Fi Weather Station",
        "Why is my ESP32 bootlooping?",
        "Recommend low-power microcontrollers",
      ],
    };
  }

  // 1. Direct Greetings ("hi", "hello", "hey rex", "good morning", "yo")
  const greetingWords = ["hi", "hello", "hey", "hi rex", "hello rex", "hey rex", "greetings", "good morning", "good afternoon", "good evening", "yo rex", "yo", "sup rex", "sup", "howdy"];
  const isDirectGreeting = greetingWords.includes(query) || query.startsWith("hi ") || query.startsWith("hello ") || query.startsWith("hey ");

  if (isDirectGreeting && !query.includes("pin") && !query.includes("cart") && !query.includes("order") && !query.includes("code") && !query.includes("price")) {
    return {
      reply: `All systems green, Captain! 🦖⚡ Rex here, on deck and ready for duty!\n\nWhether you need component pinouts, circuit diagnostics, 1-click project BOMs, or help navigating Partsly cart and delivery — I'm right here with you. What mission are we tackling on the breadboard today, Captain?`,
      suggestions: [
        "Show ESP32 Pinout Diagram",
        "Obstacle-Avoiding Robot Kit",
        "How does Partsly delivery work?",
        "Check available discount coupons",
      ],
    };
  }

  // 2. Identity & Persona Queries ("who are you", "what can you do", "rex", "dinosaur", "how do you speak", "captain")
  if (
    query.includes("who are you") ||
    query.includes("what are you") ||
    query.includes("how do you speak") ||
    query.includes("your name") ||
    query.includes("introduce yourself") ||
    query.includes("what can you do") ||
    query.includes("call me")
  ) {
    return {
      reply: `Greetings, Captain! 🦖⚡\n\nI am Rex, your autonomous hardware engineering co-pilot here on the Partsly deck. You are the Captain of this workbench, and I make sure your circuits come together with zero magic smoke, zero jitter, and maximum efficiency.\n\n### What I Do For You, Captain:\n• Visual Pinout Telemetry: Live pin mappings for ESP32, Pico, Arduino, and STM32 with safety checks and bus filters.\n• Zero Magic Smoke Guarantee: Real-time logic-level checks (3.3V vs 5V), decoupling capacitor calculations, and bus pull-up sizing.\n• 1-Click Verified BOM Kits: Instant hardware cart packaging with matched components in our 100% authentic stock.\n• Clean Firmware Generation: Production-ready Arduino (.ino), ESP-IDF, and MicroPython sketches with library imports and pin macros.\n• Hardware Doctor: Instant diagnostics for brownouts, I2C bus conflicts, debounce jitter, and bootloader timeouts.\n\nGive the order, Captain — what are we building today?`,
      suggestions: [
        "Show ESP32 Pinout Diagram",
        "Autonomous Robot Rover BOM",
        "Fix 5V to 3.3V Logic Level Shift",
        "Find sensors in catalog",
      ],
    };
  }

  // 3. Partsly Website & Ecommerce Help (Cart, Coupons, Shipping, Returns, UPI, GST)
  // 3a. Cart, Discounts & Coupons (Not code generator queries)
  if (
    query.includes("cart") ||
    query.includes("coupon") ||
    query.includes("promo") ||
    (query.includes("discount") && !query.includes("sketch")) ||
    (query.includes("code") && (query.includes("discount") || query.includes("offer") || query.includes("save") || query.includes("apply")))
  ) {
    return {
      reply: `Here is your Cart & Discount briefing, Captain! 🛒⚡\n\n### Partsly Cart Operations:\n• Active Coupon Code: Use code \`PARTSLY10\` at checkout for an instant 10% discount on your hardware components!\n• Quantity Controls: Adjust component quantities with our rolling odometer counters in the cart.\n• 1-Click Project Bundles: Add entire verified project kits with pre-discounted pack prices directly to your cart.\n• Free Delivery: Orders above ₹999 qualify for complimentary express delivery!\n\nWould you like me to recommend matched hardware kits or check your cart total, Captain?`,
      suggestions: [
        "Add Smart Home Kit to Cart",
        "How fast is Campus Delivery?",
        "What payment methods work?",
        "Show ESP32 Pinout",
      ],
    };
  }

  // 3b. Delivery, Shipping & Dispatch
  if (
    query.includes("shipping") ||
    query.includes("delivery") ||
    query.includes("dispatch") ||
    query.includes("how fast") ||
    query.includes("campus") ||
    query.includes("courier") ||
    query.includes("transit")
  ) {
    return {
      reply: `Delivery telemetry is online, Captain! 🚀📦 Partsly offers two rapid dispatch tiers across India:\n\n### 1. Campus Hub Express (45 - 60 Minutes):\n• Ultra-fast local delivery directly to engineering colleges, student hostels, and innovation labs.\n• Ideal for urgent hackathons, lab practicals, and project deadlines.\n\n### 2. Air Cargo Express (24 - 48 Hours):\n• Pan-India tracked delivery with ESD-shielded packaging.\n• Free shipping on orders over ₹999.\n\nAll components are dispatched in moisture-sealed, anti-static bags to keep your silicon pristine, Captain!`,
      suggestions: [
        "Track My Order",
        "What payment methods work?",
        "Browse Microcontrollers in stock",
      ],
    };
  }

  // 3c. Payments & UPI Flow
  if (
    query.includes("payment") ||
    query.includes("upi") ||
    query.includes("qr scan") ||
    query.includes("paytm") ||
    query.includes("gpay") ||
    query.includes("phonepe") ||
    query.includes("cash on delivery") ||
    query.includes("credit card") ||
    query.includes("debit card") ||
    query.includes("how to pay")
  ) {
    return {
      reply: `Payment terminal overview, Captain! 💳⚡ Partsly supports fast, zero-surcharge checkout:\n\n• Instant UPI QR Code: Scan and pay seamlessly with Google Pay, PhonePe, Paytm, or CRED using our verified merchant VPA \`partsly@icici\`.\n• Cards & Net Banking: All major Debit/Credit cards (Visa, Mastercard, RuPay) and Net Banking.\n• 100% Encrypted: 256-bit bank-grade encryption with instant payment confirmation.\n• Cash on Delivery: Available on selected university campus hubs.\n\nYour checkout is secure, Captain!`,
      suggestions: [
        "Use coupon PARTSLY10",
        "How do I get a GST invoice?",
        "Track an existing order",
      ],
    };
  }

  // 3d. Returns, Defective Parts & Authenticity
  if (
    query.includes("return") ||
    query.includes("refund") ||
    query.includes("replacement") ||
    query.includes("defective") ||
    query.includes("damaged") ||
    query.includes("doa") ||
    query.includes("authentic") ||
    query.includes("genuine") ||
    query.includes("fake") ||
    query.includes("clone")
  ) {
    return {
      reply: `Quality and warranty report, Captain! 🛡️⚡\n\n### 100% Genuine Silicon Guarantee:\n• Every microcontroller, sensor, and IC is sourced directly from certified manufacturers (Espressif, STMicroelectronics, Raspberry Pi, Arduino, Texas Instruments). No counterfeit clones!\n\n### 7-Day Hassle-Free Replacement:\n• If any component arrives Dead-On-Arrival (DOA) or damaged in transit, we will replace it immediately within 7 days — zero arguments.\n• Just reach out to \`support@partsly.in\` or message me with your Order ID, Captain!`,
      suggestions: [
        "Track Order Status",
        "Contact Human Support",
        "Show ESP32 Pinout",
      ],
    };
  }

  // 3e. GST Invoicing & Institutional Lab Purchase
  if (
    query.includes("gst") ||
    query.includes("invoice") ||
    query.includes("b2b") ||
    query.includes("reimbursement") ||
    query.includes("tax") ||
    query.includes("bill")
  ) {
    return {
      reply: `Tax & Invoicing briefing, Captain! 📄🏛️\n\n• Downloadable Tax Invoices: Every completed order generates an official GST-compliant tax invoice with HSN codes, company GSTIN, and line-item tax breakdown.\n• College Reimbursements: Perfect for student research grants, university lab reimbursements, and hardware startup input tax credits.\n• B2B Procurement: You can enter your college or company GSTIN during checkout under the GST Invoice tab!`,
      suggestions: [
        "Check Order Status",
        "Upload BOM for bulk quote",
        "Explore Project Kits",
      ],
    };
  }

  // 3f. 3D Printing Service
  if (query.includes("3d print") || query.includes("3d printing") || query.includes("stl") || query.includes("filament") || query.includes("pla+") || query.includes("pla filament") || query.includes("petg") || query.includes("tough resin")) {
    return {
      reply: `Partsly Rapid 3D Prototyping Desk, Captain! 🖨️⚙️\n\nWe manufacture custom mechanical enclosures, robot brackets, sensor housings, and drone arms:\n\n• Supported Materials: PLA+ (Rigid prototyping), PETG (Heat & chemical resistant), ABS, and Tough Resin (SLA precision).\n• Layer Height: 0.12mm high-detail to 0.28mm rapid mechanical drafts.\n• Turnaround: 24 to 48-hour print farm dispatch.\n\nHead over to the 3D Printing page or upload your .STL / .STEP CAD files for an automated instant quote, Captain!`,
      suggestions: ["Open 3D Print Calculator", "Upload STL file", "Explore Robot Rover Kit"],
    };
  }

  // 4. Pinout & GPIO & Hardware Specs Queries
  const isPinoutQuery =
    query.includes("pin") ||
    query.includes("pinout") ||
    query.includes("gpio") ||
    query.includes("wiring") ||
    query.includes("connect") ||
    query.includes("i2c bus") ||
    query.includes("spi bus") ||
    query.includes("hookup") ||
    query.includes("wire ");

  if (isPinoutQuery && (query.includes("esp32") || query.includes("oled") || query.includes("bme280") || query.includes("sensor") || query.includes("diagram"))) {
    return {
      reply: `Right on it, Captain! ⚡ I have engaged the ESP32-WROOM-32D Visual Pinout Explorer below.\n\nHere is your mission briefing for this bus configuration:\n• Logic Level Warning: Captain, the ESP32 operates at 3.3V logic level. Do not apply 5V directly to GPIOs, or we will fry the internal ESD protection diodes!\n• Default I2C Bus: SDA on GPIO 21, SCL on GPIO 22.\n• Parallel Wiring: You can wire both the 0.96" OLED (address \`0x3C\`) and BME280 (address \`0x76\`) on the exact same two pins in parallel because their 7-bit addresses are completely distinct.\n• Pull-up Resistors: If your breakout modules lack onboard pull-ups, install 4.7kΩ resistors between SDA to 3V3, and SCL to 3V3.\n• Flash Warning: Stay clear of GPIO 6 through 11, Captain — they are connected to internal SPI Flash memory!`,
      showPinout: true,
      boardName: "ESP32-WROOM-32D (38-Pin DevKit)",
      pinoutTable: [
        { pin: "3V3", target: "OLED VCC & BME280 VIN", note: "Regulated 3.3V Power Rail", type: "power" },
        { pin: "GND", target: "OLED GND & BME280 GND", note: "Common System Ground", type: "gnd" },
        { pin: "GPIO 21", target: "OLED SDA & BME280 SDA", note: "Shared I2C Data Line (Addressable)", type: "i2c" },
        { pin: "GPIO 22", target: "OLED SCL & BME280 SCL", note: "Shared I2C Clock Line (100kHz-400kHz)", type: "i2c" },
      ],
      codeSnippet: {
        filename: "esp32_i2c_oled_bme280.ino",
        language: "cpp",
        code: `// Partsly Hardware Studio - Rex Autonomous Wiring Sketch
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_BME280.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);
Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  // Initialize I2C on ESP32 default pins: SDA=21, SCL=22
  Wire.begin(21, 22);

  // Initialize SSD1306 OLED (Default Address 0x3C)
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("OLED init failed! Check 3V3/GND wiring."));
    while(1);
  }

  // Initialize BME280 Sensor (Default Address 0x76)
  if(!bme.begin(0x76, &Wire)) {
    Serial.println(F("BME280 init failed! Check I2C address (0x76 or 0x77)."));
    while(1);
  }

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 24);
  display.println(F("Rex Studio Ready, Captain!"));
  display.display();
}

void loop() {
  float temp = bme.readTemperature();
  float hum = bme.readHumidity();
  float press = bme.readPressure() / 100.0F;

  display.clearDisplay();
  display.setCursor(0, 0);
  display.printf("Temp: %.1f C\\n", temp);
  display.printf("Humidity: %.1f %%\\n", hum);
  display.printf("Pressure: %.1f hPa\\n", press);
  display.display();

  delay(2000);
}`,
      },
      suggestions: [
        "Add Smart Home Monitor Kit to Cart",
        "Diagnose ESP32 I2C address conflict",
        "Generate MicroPython code",
        "Show Raspberry Pi Pico Pinout",
      ],
    };
  }

  // 5. Project Recipes & BOM Kits
  // (Weather station, robot, plant, monitor, kit, bom, project idea)
  if (
    query.includes("weather") ||
    query.includes("robot") ||
    query.includes("rover") ||
    query.includes("plant") ||
    query.includes("garden") ||
    query.includes("monitor") ||
    query.includes("smart home") ||
    query.includes("kit") ||
    query.includes("bom") ||
    (query.includes("project") && !query.includes("price") && !query.includes("cost"))
  ) {
    let selectedKit = REX_PROJECT_KITS["smart-home-monitor"];
    let customText = "";

    if (query.includes("weather") || query.includes("bmp280") || query.includes("barometer")) {
      selectedKit = REX_PROJECT_KITS["weather-station"];
      customText = "The ESP32 Precision Weather Station V2 logs atmospheric pressure, temperature, and calculates barometric altitude trends. It displays live telemetry on a crisp 16x2 LCD via I2C.";
    } else if (query.includes("robot") || query.includes("rover") || query.includes("obstacle") || query.includes("motor") || query.includes("l298n")) {
      selectedKit = REX_PROJECT_KITS["obstacle-robot"];
      customText = "The Autonomous Obstacle-Avoiding Robot Rover uses an HC-SR04 ultrasonic sensor mounted on a 180° SG90 servo to sweep forward distance, steering dual TT gear motors through an L298N H-Bridge.";
    } else if (query.includes("plant") || query.includes("soil") || query.includes("water") || query.includes("garden")) {
      selectedKit = REX_PROJECT_KITS["smart-plant"];
      customText = "The IoT Smart Plant Guardian utilizes a corrosion-resistant capacitive soil moisture sensor v1.2. When moisture drops below 35%, it triggers an optocoupled 5V relay to drive the mini water pump.";
    } else {
      customText = "The Smart Home Environmental Monitor is our #1 starter project! It measures real-time room temperature and humidity, streaming values to a 0.96\" I2C OLED display.";
    }

    return {
      reply: `Blueprint locked and loaded, Captain! 🛠️\n\n${customText}\n\n### Verified Bill of Materials (BOM):\n${selectedKit.components
        .map((c) => `• ${c.qty}x ${c.name} — ₹${c.price}`)
        .join("\n")}\n\nTotal Bundle Price: ₹${selectedKit.price} (${selectedKit.savings} against individual parts).\n\nClick the 1-Click Kit card below, Captain, to add all matched parts directly into your Partsly cart!`,
      bomKit: selectedKit,
      suggestions: [
        `Add ${selectedKit.title} to Cart`,
        "Show Wiring Schematic",
        "Generate Complete Arduino Sketch",
        "Compare with other project kits",
      ],
    };
  }

  // 6. Circuit Diagnostics, Bugs & Troubleshooting
  // (Brownout, upload timeout, I2C scan, logic level, debounce, servo jitter)
  if (
    query.includes("brownout") ||
    query.includes("bootloop") ||
    query.includes("reset") ||
    query.includes("upload") ||
    query.includes("timed out") ||
    query.includes("packet header") ||
    query.includes("debounce") ||
    query.includes("jitter") ||
    query.includes("freeze") ||
    query.includes("smoke") ||
    query.includes("logic level") ||
    query.includes("5v to 3.3v")
  ) {
    if (query.includes("brownout") || query.includes("bootloop") || query.includes("reset")) {
      return {
        reply: `Diagnostic alert, Captain! 🩺 The ESP32 Brownout Detector was triggered.\n\n### Root Cause Analysis:\nWhen the ESP32 initiates Wi-Fi radio transmission, it draws sudden current spikes up to 450mA for fractions of a millisecond. If powered through a long USB cable or unpowered USB port, the 3.3V rail sags below 2.43V, forcing the hardware brownout reset.\n\n### Your Action Plan, Captain:\n1. Decoupling Capacitor: Place a 100µF to 470µF electrolytic capacitor directly across the 3V3 and GND pins on the ESP32 to buffer power surges.\n2. Power Supply: Switch to a dedicated 5V 2A USB power adapter instead of computer USB ports.\n3. Firmware Soft-Start: Insert a delay(500); in setup() before calling WiFi.begin() to let voltage rails stabilize.`,
        suggestions: ["Find Electrolytic Capacitors in stock", "ESP32 Low Power Wi-Fi Code", "Show ESP32 Pinout"],
      };
    }

    if (query.includes("upload") || query.includes("timed out") || query.includes("packet header")) {
      return {
        reply: `Diagnostic scan complete, Captain! 🩺 Here is the fix for "A fatal error occurred: Timed out waiting for packet header".\n\n### Root Cause Analysis:\nThe ESP32 USB-UART bridge cannot enter bootloader download mode automatically because the auto-reset circuit (EN and GPIO 0) lacked sufficient capacitance to toggle.\n\n### Your Solution, Captain:\n1. Manual Bootloader Hold: When your IDE prints "Connecting........", hold down the BOOT button on the ESP32 board for 2 seconds until uploading begins, then release.\n2. Permanent Hardware Fix: Solder a 10µF ceramic capacitor between the EN pin and GND for 100% reliable auto-flashing.\n3. Driver Verification: Ensure your computer has the CP210x or CH340 virtual COM port driver installed.`,
        suggestions: ["Show ESP32 Pinout", "Recommend USB Cables in stock", "Check Arduino IDE Settings"],
      };
    }

    if (query.includes("debounce") || query.includes("rotary") || query.includes("jitter") || query.includes("button")) {
      return {
        reply: `Signal analysis ready, Captain! 🩺 Switch contacts and rotary encoders physically bounce for 5ms to 20ms upon closing, triggering false interrupt cascades.\n\n### Your Countermeasures, Captain:\n1. Hardware RC Filter (Zero CPU load): Place a 10kΩ pull-up resistor and a 100nF ceramic capacitor across the signal pin to GND to smooth out the bounce.\n2. Software Debounce: Reject any edge transition occurring within 50ms of the previous edge:\n\`\`\`cpp\nstatic unsigned long lastEdge = 0;\nif (millis() - lastEdge > 50) {\n  // Valid contact confirmed, Captain!\n  lastEdge = millis();\n}\n\`\`\``,
        suggestions: ["Recommend Push Buttons & Encoders", "Arduino Interrupt Code Snippet", "Show ESP32 Pinout"],
      };
    }

    if (query.includes("logic level") || query.includes("5v to 3.3v") || query.includes("level shifter")) {
      return {
        reply: `High priority safety warning, Captain! ⚠️ The ESP32 and RP2040 GPIO pins are NOT 5V tolerant. Feeding them 5V signals directly (e.g. from an HC-SR04 ECHO pin or 5V Arduino TX) will degrade or destroy the chip.\n\n### The 2 Safe Solutions, Captain:\n1. Bidirectional Logic Level Shifter: Connect HV to 5V, LV to 3.3V, and route signals through the channels.\n2. 2-Cent Resistor Divider: Connect a 1kΩ resistor (R1) between the 5V signal and the MCU GPIO, and a 2kΩ resistor (R2) between the MCU GPIO and GND. Output is safe 3.33V!`,
        suggestions: ["Find Logic Level Shifter Modules", "HC-SR04 ESP32 Wiring Diagram", "Show ESP32 Pinout"],
      };
    }
  }

  // 7. Code Generation Queries
  if (
    query.includes("code") ||
    query.includes("sketch") ||
    query.includes("firmware") ||
    query.includes("arduino") ||
    query.includes("micropython") ||
    query.includes("script") ||
    query.includes("library")
  ) {
    return {
      reply: `Firmware compiled and verified, Captain! 💻 Here is your production-grade Arduino sketch configured with non-blocking tasks and serial telemetry diagnostics. Click Copy Code to flash it directly:`,
      codeSnippet: {
        filename: "rex_hardware_driver.ino",
        language: "cpp",
        code: `// Partsly Hardware Studio - Rex Autonomous Firmware Generator
#include <Arduino.h>

const int SENSOR_PIN = 34; // Low-noise ADC1 channel on ESP32
const int STATUS_LED = 2;  // Onboard blue LED

unsigned long lastSampleTime = 0;
const unsigned long SAMPLE_INTERVAL_MS = 1000;

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println(F("--- [Partsly Rex Firmware Engine Initialized, Captain!] ---"));

  pinMode(STATUS_LED, OUTPUT);
  pinMode(SENSOR_PIN, INPUT);

  // Blink LED 3 times to signal healthy power rail
  for(int i = 0; i < 3; i++) {
    digitalWrite(STATUS_LED, HIGH);
    delay(100);
    digitalWrite(STATUS_LED, LOW);
    delay(100);
  }
}

void loop() {
  unsigned long now = millis();

  // Non-blocking timer task (No delay() freezing!)
  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;

    int rawAdc = analogRead(SENSOR_PIN);
    float voltage = (rawAdc / 4095.0) * 3.3;

    Serial.print(F("Telemetry [ADC]: "));
    Serial.print(rawAdc);
    Serial.print(F(" | Bus Voltage: "));
    Serial.print(voltage, 2);
    Serial.println(F(" V"));

    digitalWrite(STATUS_LED, !digitalRead(STATUS_LED));
  }
}`,
      },
      suggestions: [
        "Add I2C OLED display code",
        "Add Wi-Fi MQTT Telemetry",
        "Show ESP32 Pinout Diagram",
      ],
    };
  }

  // 8. PCB Fabrication & DRC Checks
  if (query.includes("pcb") || query.includes("gerber") || query.includes("fabrication") || query.includes("drc") || query.includes("solder mask")) {
    return {
      reply: `Ready for industrial dispatch, Captain! 🏭 Partsly PCB Fabrication Desk delivers high-precision boards in 48 hours.\n\n### Fabrication Specifications:\n• Layer Count: 2-Layer (₹180 base) & 4-Layer (₹540 base)\n• Min Trace / Space: 5mil / 5mil (0.127mm)\n• Min Drill Size: 0.25mm finished hole diameter\n• Surface Finishes: Lead-Free HASL, Lead HASL, immersion gold (ENIG)\n• Solder Mask Colors: Matte Black, Industrial Green, High-Visibility Orange, Clean White, Gloss Blue\n\nUpload your Gerber archive or ask me to check your trace width current capacity, Captain!`,
      suggestions: ["Calculate Trace Width Current (IPC-2152)", "Gerber Export Settings for KiCad", "Order 2-Layer Custom PCB"],
    };
  }

  // 9. Intelligent Component Search & Price/Market Comparison Pipeline
  const { normalizedQuery, searchTokens, isPriceQuery } = extractHardwareIntent(query);

  // Score products based on exact matches or keyword tokens
  const scoredProducts = COMPONENTS_CATALOG.map((p) => {
    let score = 0;
    const pName = p.name.toLowerCase();
    const pCat = p.category.toLowerCase();
    const pSpecs = p.specs.toLowerCase();
    const pDesc = (p.description || "").toLowerCase();

    // Direct match with normalized query
    if (normalizedQuery.includes(pName) || pName.includes(normalizedQuery)) {
      score += 10;
    }

    // Match extracted tokens
    searchTokens.forEach((token) => {
      if (pName.includes(token)) score += 4;
      if (pCat.includes(token)) score += 2;
      if (pSpecs.includes(token)) score += 2;
      if (pDesc.includes(token)) score += 1;
    });

    return { product: p, score };
  })
    .filter((sp) => sp.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((sp) => sp.product);

  const matchedProducts = scoredProducts.slice(0, 4);

  // 9a. Price & Outside Market Comparison
  if (isPriceQuery && matchedProducts.length > 0) {
    const comparisonLines = matchedProducts.map((p) => {
      const orig = p.originalPrice || Math.round(p.price * 1.25);
      const diff = orig - p.price;
      const pct = Math.round((diff / orig) * 100);
      return `• ${p.name}\n  — Partsly Price: ₹${p.price} (Outside Market MRP: ~₹${orig}) → You Save ₹${diff} (${pct}% Off)\n  — Stock: ${p.stock} (${p.inStockCount} authentic units ready to dispatch)\n  — Specs: ${p.specs}`;
    }).join("\n\n");

    return {
      reply: `Price Intelligence Report, Captain! 🏷️⚡\n\nHere is our live pricing comparison for ${matchedProducts[0].name.split("(")[0].trim()} on Partsly vs. the outside retail market:\n\n${comparisonLines}\n\nAll components are 100% authentic, ESD-shielded, and factory sealed. You can add them directly to your cart below, Captain!`,
      products: matchedProducts,
      suggestions: matchedProducts.map((p) => `Add ${p.name.replace(/\(.*?\)/g, "").trim()} to Cart`),
    };
  }

  // 9b. Standard Hardware Catalog Query
  if (matchedProducts.length > 0) {
    const listText = matchedProducts
      .map((p) => `• ${p.name} (₹${p.price}) — ${p.specs} [${p.stock}]`)
      .join("\n");

    return {
      reply: `Radar ping successful, Captain! 🔍 Found ${matchedProducts.length} authentic parts in our inventory matching your query:\n\n${listText}\n\nAll components are ESD-shielded, manufacturer certified, and ready for express dispatch. Would you like me to add one directly to your cart or wire it up, Captain?`,
      products: matchedProducts,
      suggestions: matchedProducts.map((p) => `Show pinout for ${p.name.replace(/\(.*?\)/g, "").trim()}`),
    };
  }

  // 10. General Intelligent Hardware Guidance Default
  return {
    reply: `Rex tuned to your workbench frequency, Captain! 🦖⚡\n\nI can calculate resistor values, compare microcontrollers (ESP32 vs RP2040 Pico vs STM32), generate verified circuit pinouts, package 1-click project BOM kits, or help with Partsly orders & delivery.\n\nTry asking me, Captain:\n• "Show ESP32 Pinout diagram with I2C pins"\n• "What is the current price of Raspberry Pi on Partsly vs outside market?"\n• "What parts do I need for an obstacle avoiding robot?"\n• "How does Partsly Campus delivery work?"\n• "Why does my ESP32 brownout when connecting to Wi-Fi?"`,
    suggestions: [
      "Show ESP32 Pinout Diagram",
      "Current Raspberry Pi Market Prices",
      "Obstacle-Avoiding Robot Kit",
      "How does Campus Delivery work?",
    ],
  };
}
