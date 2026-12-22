import type { ComponentItem } from "@/lib/catalogTypes";

/**
 * High-intent SEO search keywords organized by user search intent
 * (transactional, commercial investigation, informational/project, local & B2B)
 * for broad organic discovery across India.
 */
export const SITE_SEO_KEYWORDS: string[] = [
  // Transactional ("buy / price / order online")
  "buy electronic components online India",
  "order electronic parts online with GST invoice",
  "buy Arduino Uno R3 online India",
  "buy Raspberry Pi 5 online India",
  "Raspberry Pi 4 price in India",
  "buy ESP32 WROOM development board India",
  "buy STM32 microcontroller board India",
  "buy L298N motor driver module India",
  "TowerPro MG90 servo motor price India",
  "0.96 inch I2C OLED display module India",
  "DWIN UART HMI touch LCD display India",
  "e-paper e-ink display module India",
  "buy HC-SR04 ultrasonic sensor India",
  "BME688 environmental sensor module India",
  "agricultural spray drone India price",
  "drone brushless motor ESC flight controller",
  "carbon fiber sheet 3mm drone frame India",
  "LiPo battery BMS buck boost power supply",
  "buy Bambu Lab 3D printer online India",
  "breadboard jumper wires soldering tools online",
  "genuine IC MOSFET relay supplier India",
  // Commercial investigation ("best / store / distributor / instant quote")
  "best website to buy electronic components in India",
  "online electronics components store India low shipping",
  "same day dispatch electronic components Hyderabad",
  "no minimum order electronic components India",
  "authentic semiconductors store with GST billing",
  "B2B electronics parts supplier with GST input tax credit",
  "fast delivery robotics parts store India",
  "custom PCB fabrication cost calculator India",
  "instant online 3D printing quote India",
  "reliable Arduino ESP32 supplier India",
  // Informational / project & use-case intent
  "college engineering project components",
  "final year IoT and robotics project kits",
  "smart home automation sensors and relays",
  "Raspberry Pi Home Assistant local server India",
  "ESP32 energy monitor CT clamp project",
  "LoRaWAN GPS gateway concentrator India",
  "line follower obstacle avoiding robot parts",
  "Wi-Fi Bluetooth IoT development boards",
  "temperature humidity gas motion sensors",
  "microcontrollers and development boards India",
  "electronic component datasheets and pinouts",
  // Local & B2B / procurement intent
  "electronics components store Hyderabad",
  "electronic components shop Hyderabad Koti",
  "electronic spare parts Telangana",
  "B2B electronics procurement desk India",
  "BOM sourcing and bulk electronics RFQ",
  "college lab electronics supplier Hyderabad",
  "IIT NIT engineering college lab electronics vendor",
  "ESD safe semiconductor shipping India",
];

export interface PopularSearchTopic {
  label: string;
  href: string;
  intent: string;
}

export const POPULAR_HARDWARE_SEARCHES: PopularSearchTopic[] = [
  {
    label: "Wi-Fi & Bluetooth IoT Boards",
    href: "/catalog?q=wifi",
    intent: "Smart home, telemetry & wireless nodes",
  },
  {
    label: "Temperature, Humidity & Gas Sensors",
    href: "/catalog?category=Sensors",
    intent: "Weather, air quality & automation",
  },
  {
    label: "Robot Motors, Servos & Drivers",
    href: "/catalog?category=Motors",
    intent: "Rover wheels, robotic arms & CNC",
  },
  {
    label: "Drone Motors, ESCs & Propellers",
    href: "/catalog?q=drone",
    intent: "Quadcopter & UAV builds",
  },
  {
    label: "LiPo Batteries, BMS & Chargers",
    href: "/catalog?q=battery",
    intent: "Portable power & charging circuits",
  },
  {
    label: "Voltage Regulators & Buck Converters",
    href: "/catalog?q=buck",
    intent: "5V, 3.3V & 12V DC-DC power rails",
  },
  {
    label: "OLED, LCD & TFT Displays",
    href: "/catalog?category=Displays",
    intent: "Dashboards, meters & touch UIs",
  },
  {
    label: "Ultrasonic & Obstacle Sensors",
    href: "/catalog?q=ultrasonic",
    intent: "Distance & line-following robots",
  },
  {
    label: "Relays & Smart Home Switches",
    href: "/catalog?q=relay",
    intent: "AC/DC load switching & IoT control",
  },
  {
    label: "Breadboards, Jumpers & Prototyping",
    href: "/catalog?category=Tools+%26+Accessories",
    intent: "Lab cables, headers & soldering",
  },
  {
    label: "Custom PCB Prototyping (1–6 Layers)",
    href: "/pcb",
    intent: "Gerber DRC & express FR4 boards",
  },
  {
    label: "3D Printing Enclosures (PLA / PETG / SLA)",
    href: "/3d-printing",
    intent: "STL/STEP CAD brackets & cases",
  },
  {
    label: "Raspberry Pi 5, 4 & Zero Boards",
    href: "/catalog?search=Raspberry+Pi",
    intent: "Official SBCs, HATs, cameras & kits",
  },
  {
    label: "Industrial HMI & Touch LCD Screens",
    href: "/catalog?q=HMI",
    intent: "DWIN UART, capacitive & resistive displays",
  },
  {
    label: "Agricultural & Heavy-Lift Drones",
    href: "/catalog?q=agricultural",
    intent: "VTOL, sprayer UAVs & carbon fiber parts",
  },
  {
    label: "E-Paper, OLED & DSI Displays",
    href: "/catalog?q=e-paper",
    intent: "Ultra-low-power e-ink & embedded UIs",
  },
];

const CATEGORY_SEO_TAGS: Record<string, string[]> = {
  "Development Boards": [
    "microcontroller development board",
    "IoT prototyping board",
    "embedded systems board",
    "engineering student project board",
    "programmable controller India",
  ],
  Sensors: [
    "electronic sensor module",
    "IoT automation sensor",
    "Arduino & ESP32 compatible sensor",
    "robotics & telemetry sensor",
    "environmental & motion sensing",
  ],
  Modules: [
    "electronic breakout module",
    "wireless communication module",
    "smart home automation module",
    "IoT interface board",
  ],
  Microcontrollers: [
    "embedded microcontroller IC",
    "digital logic & switch component",
    "PCB assembly semiconductor",
    "industrial control component",
  ],
  Motors: [
    "robotics motor and actuator",
    "DC gear motor and servo",
    "CNC and automation drive",
    "robot car & drone propulsion",
  ],
  Displays: [
    "microcontroller display screen",
    "I2C SPI graphical display",
    "embedded dashboard screen",
    "digital readout display module",
  ],
  Power: [
    "DC power supply module",
    "battery charging & BMS protection",
    "voltage step-down step-up converter",
    "rechargeable battery pack India",
  ],
  "Tools & Accessories": [
    "electronics lab tools & connectors",
    "solderless prototyping accessories",
    "wires headers and PCB hardware",
    "maker workbench essentials",
  ],
};

interface KeywordRule {
  pattern: RegExp;
  tags: string[];
}

const PRODUCT_INTENT_RULES: KeywordRule[] = [
  {
    pattern: /\b(esp32|esp8266|nodemcu|wroom|wifi|wi-fi)\b/i,
    tags: ["Wi-Fi IoT Board", "Smart Home Controller", "Wireless Microcontroller"],
  },
  {
    pattern: /\b(arduino|uno|nano|mega|atmega)\b/i,
    tags: ["Beginner Microcontroller", "College Robotics Board", "Arduino Project Kit Part"],
  },
  {
    pattern: /\b(raspberry|pico|rp2040|cm4)\b/i,
    tags: ["Single Board Computer", "Edge AI & Linux Board", "Python Hardware Controller"],
  },
  {
    pattern: /\b(stm32|arm|cortex)\b/i,
    tags: ["ARM Industrial MCU", "High-Speed Embedded Controller"],
  },
  {
    pattern: /\b(temp|humid|dht|bme|bmp|ds18b20|thermistor)\b/i,
    tags: ["Temperature & Humidity Sensor", "Weather Station Sensor", "Smart Agriculture Monitor"],
  },
  {
    pattern: /\b(ultrasonic|hc-sr04|tof|lidar|distance|ir|proximity|tcrt5000)\b/i,
    tags: ["Obstacle Avoidance Sensor", "Distance Measuring Module", "Line Follower Robot Sensor"],
  },
  {
    pattern: /\b(gas|mq-|air quality|co2|smoke)\b/i,
    tags: ["Air Quality & Gas Detector", "Safety Alarm Sensor"],
  },
  {
    pattern: /\b(imu|mpu|gyro|accel|compass)\b/i,
    tags: ["Motion & Tilt Sensor", "Drone Stabilization IMU", "Self-Balancing Robot Sensor"],
  },
  {
    pattern: /\b(gps|neo-6m|gnss)\b/i,
    tags: ["GPS Location Tracker", "Autonomous Vehicle Navigation"],
  },
  {
    pattern: /\b(rfid|nfc|pn532|rc522)\b/i,
    tags: ["Smart Access Control", "Attendance & Door Lock Reader"],
  },
  {
    pattern: /\b(lora|sx1278|nrf24|rf|433mhz|bluetooth|ble|hc-05|jdy)\b/i,
    tags: ["Long-Range Wireless Telemetry", "Remote Control RF Transceiver"],
  },
  {
    pattern: /\b(servo|sg90|mg995|stepper|nema|gearmotor|motor|bldc|esc|l298)\b/i,
    tags: ["Robot Wheel & Arm Drive", "Motor Speed & Direction Control", "RC & Mechatronics"],
  },
  {
    pattern: /\b(oled|lcd|tft|ssd1306|ili9341|st7735|display|7-segment|tm1637)\b/i,
    tags: ["Digital Readout Screen", "DIY Dashboard Display", "HMI Interface Screen"],
  },
  {
    pattern: /\b(battery|lipo|18650|lifepo4|bms|tp4056|charger|solar)\b/i,
    tags: ["Portable Battery Power", "Lithium Cell Charging & Protection", "Solar DIY Power"],
  },
  {
    pattern: /\b(buck|boost|lm2596|mt3608|ams1117|7805|regulator|power supply|usb-c pd)\b/i,
    tags: ["DC Voltage Converter", "Regulated 5V / 3.3V / 12V Supply", "Stable Power Rail"],
  },
  {
    pattern: /\b(relay|optocoupler|pc817|mosfet|irfz44|irlz44)\b/i,
    tags: ["High-Power Load Switching", "Home Automation Relay", "Motor & Light Control"],
  },
  {
    pattern: /\b(breadboard|jumper|dupont|connector|jst|xt60|terminal|solder|perfboard)\b/i,
    tags: ["Solderless Circuit Prototyping", "Wiring & Harness Assembly", "Electronics Lab Kit"],
  },
  {
    pattern: /\b(hmi|dwin|dmg|uart lcd|ips|capacitive touch|resistive touch)\b/i,
    tags: ["Industrial HMI Touch Display", "UART Smart TFT Screen", "Embedded Control Panel"],
  },
  {
    pattern: /\b(e-paper|epaper|e-ink|eink)\b/i,
    tags: ["Low-Power E-Paper Display", "Digital Shelf & Sensor Tag", "SPI E-Ink Screen"],
  },
  {
    pattern: /\b(agricultural|heavy lift|vtol|flying wing|carbon fiber|multispectral|sprayer)\b/i,
    tags: ["Agricultural & Industrial Drone", "Carbon Fiber UAV Hardware", "Commercial Survey Drone"],
  },
  {
    pattern: /\b(lorawan|energy monitor|ct clamp|home automation|home assistant|node-red)\b/i,
    tags: ["Industrial IoT Automation", "Smart Energy Telemetry", "LoRaWAN Gateway Hardware"],
  },
  {
    pattern: /\b(3d printer|bambu|creality|pla|petg|extruder|ams)\b/i,
    tags: ["Desktop 3D Printer & Parts", "Rapid CAD Prototyping", "Multi-Material FDM Printing"],
  },
];

/**
 * Generates clean, human-readable application & search-intent tags for a product.
 * Used both for <meta name="keywords"> and visible search-discovery links.
 */
export function getProductUseCaseTags(product: Pick<ComponentItem, "name" | "category" | "specs" | "manufacturer">): string[] {
  const haystack = `${product.name || ""} ${product.specs || ""} ${product.category || ""}`;
  const tags = new Set<string>();

  for (const rule of PRODUCT_INTENT_RULES) {
    if (rule.pattern.test(haystack)) {
      for (const t of rule.tags) {
        tags.add(t);
      }
    }
  }

  const catDefaults = CATEGORY_SEO_TAGS[product.category] || [];
  for (const t of catDefaults) {
    if (tags.size >= 6) break;
    tags.add(t);
  }

  return Array.from(tags).slice(0, 6);
}

/**
 * Builds rich SEO metadata keywords for /product/[id] without stuffing.
 */
export function getProductSeoKeywords(product: Pick<ComponentItem, "name" | "category" | "specs" | "manufacturer" | "sku">): string[] {
  const base = [
    product.name,
    product.sku,
    product.category,
    product.manufacturer,
    `buy ${product.name} online India`,
    `${product.name} price in India`,
    `${product.name} specifications datasheet`,
    `${product.name} GST invoice`,
    `buy ${product.category} online India`,
    ...getProductUseCaseTags(product),
  ];
  return Array.from(new Set(base.map((s) => (s || "").trim()).filter(Boolean)));
}

/**
 * Broad search-intent synonyms so users don't need to know exact model names
 * (e.g., searching "screen" finds OLED/LCD/TFT, "temp" finds temperature/DHT/BME).
 */
const SEARCH_SYNONYMS: Record<string, string[]> = {
  wifi: ["wi-fi", "esp32", "esp8266", "nodemcu", "wireless"],
  bluetooth: ["ble", "hc-05", "hc-06", "jdy", "esp32"],
  screen: ["display", "oled", "lcd", "tft", "ssd1306"],
  display: ["oled", "lcd", "tft", "screen", "tm1637"],
  temp: ["temperature", "dht", "bme280", "bmp280", "ds18b20", "lm35"],
  temperature: ["temp", "dht11", "dht22", "ds18b20", "bme280", "thermistor"],
  humidity: ["dht11", "dht22", "bme280", "am2302"],
  distance: ["ultrasonic", "hc-sr04", "tof", "lidar", "vl53l0x"],
  obstacle: ["ultrasonic", "ir", "proximity", "tcrt5000"],
  motion: ["pir", "imu", "mpu6050", "accelerometer", "gyro"],
  drone: ["bldc", "brushless", "esc", "propeller", "lipo", "flight"],
  robot: ["motor", "servo", "chassis", "wheel", "l298n", "ultrasonic"],
  robotics: ["motor", "servo", "stepper", "driver", "chassis"],
  charger: ["tp4056", "bms", "charging", "battery"],
  battery: ["lipo", "18650", "li-ion", "lifepo4", "bms", "cell"],
  regulator: ["buck", "boost", "lm2596", "ams1117", "lm7805", "ldo"],
  converter: ["buck", "boost", "step-down", "step-up", "lm2596", "mt3608"],
  switch: ["relay", "mosfet", "button", "tact", "toggle"],
  wire: ["jumper", "dupont", "cable", "connector", "jst"],
  wires: ["jumper", "dupont", "cable", "connector"],
  oled: ["display", "ssd1306", "i2c", "screen"],
  servo: ["sg90", "mg90", "mg995", "motor", "actuator"],
  driver: ["l298n", "l293d", "a4988", "tb6612", "motor driver"],
  sensor: ["dht", "bme", "ultrasonic", "hc-sr04", "pir", "mq", "mpu6050"],
  iot: ["esp32", "esp8266", "nodemcu", "wifi", "mqtt", "ble"],
  motor: ["dc", "stepper", "nema", "servo", "bldc", "gearmotor"],
  project: ["kit", "arduino", "esp32", "sensor", "breadboard", "jumper"],
  hmi: ["uart", "tft", "lcd", "touch", "dwin", "display"],
  uart: ["hmi", "serial", "rs232", "rs485", "ttl", "display"],
  touch: ["capacitive", "resistive", "ips", "hmi", "lcd", "tft"],
  epaper: ["e-paper", "eink", "e-ink", "display"],
  "e-paper": ["epaper", "eink", "e-ink", "display"],
  agricultural: ["spray", "sprayer", "drone", "multispectral", "uav"],
  uav: ["drone", "vtol", "bldc", "esc", "flight"],
  carbon: ["carbon fiber", "sheet", "canopy", "moulding", "drone"],
  lorawan: ["lora", "sx1278", "gateway", "concentrator", "iot"],
  energy: ["ct clamp", "monitor", "power", "watt", "current"],
  automation: ["home assistant", "relay", "server", "esp32", "smart home"],
  printer: ["3d printer", "bambu", "creality", "extruder", "filament"],
  filament: ["pla", "petg", "abs", "3d printer", "spool"],
};

export function expandSearchToken(token: string): string[] {
  const clean = token.trim().toLowerCase();
  if (!clean) return [];
  const syns = SEARCH_SYNONYMS[clean];
  return syns ? [clean, ...syns] : [clean];
}
