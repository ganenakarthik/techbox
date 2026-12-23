import type { FaqSchemaItem } from "@/lib/faqSchema";

export interface SeoHubConfig {
  slug: string;
  shortLabel: string;
  title: string;
  h1: string;
  metaDescription: string;
  keywords: string[];
  query?: string;
  category?: string;
  catalogHref: string;
  eyebrow: string;
  intro: string;
  guideHeading: string;
  guideSections: { title: string; body: string }[];
  faqs: FaqSchemaItem[];
}

export const SEO_HUBS: SeoHubConfig[] = [
  {
    slug: "buy-raspberry-pi-online-india",
    shortLabel: "Raspberry Pi Boards & HATs",
    title: "Buy Raspberry Pi 5, 4, Zero & Pico Online India | Partsly",
    h1: "Buy Raspberry Pi Boards, HATs & Accessories in India",
    metaDescription:
      "Shop genuine Raspberry Pi 5, Pi 4, Zero 2W, Pico RP2040, DSI displays, cameras & HATs in India. Fast Hyderabad dispatch & 18% GST invoice.",
    keywords: [
      "buy Raspberry Pi 5 online India",
      "Raspberry Pi 4 Model B price India",
      "Raspberry Pi Zero 2W India",
      "Raspberry Pi Pico RP2040 price",
      "Raspberry Pi Camera Module 3 India",
      "Home Assistant Raspberry Pi server India",
    ],
    query: "Raspberry Pi",
    catalogHref: "/catalog?search=Raspberry+Pi",
    eyebrow: "Single Board Computers & Linux Edge Compute",
    intro:
      "Order verified Raspberry Pi 5, Raspberry Pi 4 Model B, Zero, Pico, Compute Modules, official power supplies, DSI touchscreens, and Home Assistant servers with express pan-India delivery and 18% GST tax invoices.",
    guideHeading: "Choosing the Right Raspberry Pi & Accessories in India",
    guideSections: [
      {
        title: "Raspberry Pi 5 vs Pi 4 vs Zero 2W",
        body: "For desktop Linux, local LLMs, Home Assistant gateways, and computer vision, Raspberry Pi 5 (4GB/8GB) delivers PCIe Gen 2 NVMe speeds and dual 4K output. Raspberry Pi 4 Model B remains ideal for industrial kiosks, while Zero 2W and RP2040 Pico handle compact embedded telemetry.",
      },
      {
        title: "Genuine CSI Cameras, DSI Displays & HATs",
        body: "Pair your SBC directly with official Raspberry Pi Camera Module 3 NoIR sensors, Waveshare PoE+ NVMe HATs, RS485 CAN interfaces, and 5-inch to 10.1-inch IPS DSI touch displays tested for seamless Linux kernel compatibility.",
      },
      {
        title: "College Labs, Startups & Bulk GST Orders",
        body: "Zero minimum order quantity applies to single boards, while college labs and R&D startups can upload multi-line BOM spreadsheets for bulk Raspberry Pi kitting, ESD-safe packing, and commercial GST Input Tax Credit invoices.",
      },
    ],
    faqs: [
      {
        question: "Are Raspberry Pi boards on Partsly genuine and GST-billed?",
        answer:
          "Yes. Official Raspberry Pi and Core Raspberry Pi boards ship with verified sourcing, ESD protection, and an 18% GST tax invoice suitable for institutional reimbursement and business ITC.",
      },
      {
        question: "How fast is Raspberry Pi delivery from Hyderabad across India?",
        answer:
          "In-stock Raspberry Pi boards and HATs dispatch via tracked Bluedart, Delhivery, or DTDC express couriers with typical 1–2 day metro and 2–4 day pan-India delivery.",
      },
      {
        question: "Can I order a complete Raspberry Pi Home Assistant or Jetson vision kit?",
        answer:
          "Yes. Combine your Raspberry Pi board, aluminum cooling case, official power adapter, microSD card, or UL868 Home Assistant server in one cart or request a custom BOM quote.",
      },
    ],
  },
  {
    slug: "esp32-wifi-bluetooth-iot-boards-india",
    shortLabel: "ESP32 & Wi-Fi IoT Boards",
    title: "Buy ESP32, ESP8266 & Wi-Fi IoT Boards Online India | Partsly",
    h1: "Buy ESP32, ESP8266 & Wireless IoT Boards in India",
    metaDescription:
      "Order ESP32 WROOM, S3, C3, NodeMCU, CT clamp energy monitors & Wi-Fi BLE boards online in India. Genuine stock, fast courier & GST bill.",
    keywords: [
      "buy ESP32 online India",
      "ESP32 WROOM development board price",
      "ESP32 S3 AI camera board India",
      "NodeMCU ESP8266 price India",
      "ESP32 energy monitor CT clamp board",
      "Wi-Fi Bluetooth IoT microcontroller India",
    ],
    query: "ESP32",
    catalogHref: "/catalog?q=ESP32",
    eyebrow: "Wi-Fi, Bluetooth LE & Matter Connectivity",
    intro:
      "Source genuine ESP32-WROOM-32, ESP32-S3, ESP32-C3, NodeMCU ESP8266, 7Semi DevKit boards, and industrial 16-channel ESP32 CT clamp energy monitors for smart home automation and telemetry.",
    guideHeading: "Selecting ESP32 & Wireless MCUs for IoT Deployments",
    guideSections: [
      {
        title: "ESP32-WROOM vs ESP32-S3 vs ESP32-C3",
        body: "Classic ESP32-WROOM handles MQTT sensors, relays, and dual-core BLE tasks reliably. Upgrade to ESP32-S3 for USB OTG, LCD RGB interfaces, and edge voice AI, or choose RISC-V ESP32-C3 for ultra-low-cost battery telemetry nodes.",
      },
      {
        title: "Industrial All-in-One Relay & Energy Boards",
        body: "Beyond breadboard devkits, Partsly stocks ready DIN/panel ESP32 automation controllers and 16-channel CT clamp energy monitor boards engineered for commercial metering and Home Assistant MQTT pipelines.",
      },
      {
        title: "Custom PCB & Enclosure Turnkey Production",
        body: "Transition smoothly from breadboard prototypes to production: order custom FR4 carrier PCBs via our Gerber DRC desk and SLA/FDM enclosures printed directly in Hyderabad.",
      },
    ],
    faqs: [
      {
        question: "Do ESP32 boards work with Arduino IDE, ESP-IDF, and MicroPython?",
        answer:
          "Yes. Standard USB-C / Micro-USB CP2102 and CH340 ESP32 development boards work out of the box with Arduino IDE, PlatformIO, Espressif ESP-IDF, ESPHome, and MicroPython.",
      },
      {
        question: "Can startups order 50+ ESP32 modules with volume pricing?",
        answer:
          "Yes. Submit your target quantity on our BOM Sourcing Desk for lot-matched batch pricing, lead-time confirmation, and formal GST proforma invoices.",
      },
      {
        question: "Are custom antennas and U.FL cables stocked alongside ESP32 modules?",
        answer:
          "Yes, you can add external 2.4GHz SMA/IPEX antennas, 3.3V buck regulators, logic shifters, and relays into the same express shipment.",
      },
    ],
  },
  {
    slug: "arduino-boards-shields-india",
    shortLabel: "Arduino Boards & Shields",
    title: "Buy Arduino Uno R3, Nano, Mega & Shields India | Partsly",
    h1: "Buy Arduino Uno, Nano, Mega & Compatible Boards in India",
    metaDescription:
      "Shop original Arduino Uno R3 SMD, Nano V3, Mega 2560, UNO R4 WiFi, CNC shields & sensor kits in India. Fast Hyderabad dispatch & GST bill.",
    keywords: [
      "buy Arduino Uno R3 online India",
      "Arduino Nano price in India",
      "Arduino Mega 2560 price India",
      "Arduino UNO R4 WiFi India",
      "Arduino CNC motor shield India",
    ],
    query: "Arduino",
    catalogHref: "/catalog?search=Arduino",
    eyebrow: "Embedded Microcontrollers & Shield Ecosystem",
    intro:
      "Explore official Arduino boards, ATmega328P compatible controllers, Arduino UNO R4 WiFi, Nano USB-C variants, motor shields, and CNC expansion boards trusted by Indian labs and engineering students.",
    guideHeading: "Arduino Microcontroller Selection & Shield Compatibility",
    guideSections: [
      {
        title: "Uno R3, Uno R4 WiFi, Nano & Mega 2560",
        body: "Arduino Uno remains the gold standard for 5V rapid bench testing and shields. Choose Arduino Nano for compact breadboard and wearable builds, Arduino Mega 2560 when projects demand 54 digital I/O pins and 4 hardware UARTs, or UNO R4 WiFi for built-in Renesas 32-bit compute and Wi-Fi.",
      },
      {
        title: "Plug-and-Play Motor, CNC & Relay Shields",
        body: "Eliminate messy breadboard jumpers with stackable L293D motor shields, A4988 GRBL CNC shields, Ethernet W5100 shields, and data-logging SD RTC shields.",
      },
      {
        title: "ESD Safe Packaging & Replacement Guarantee",
        body: "Every microcontroller is shipped in anti-static ESD packaging with a 7-day Defective on Arrival (DOA) replacement policy and clear commercial GST documentation.",
      },
    ],
    faqs: [
      {
        question: "Are CH340 USB drivers required for some Arduino Nano compatibles?",
        answer:
          "Boards with ATmega16U2 or FT232 use native OS serial drivers, while CH340/CP2102 compatibles require standard Windows/macOS USB-UART drivers available cleanly online.",
      },
      {
        question: "Can I buy Arduino boards alongside breadboards and sensor packs in one order?",
        answer:
          "Yes, all items ship consolidated from our Hyderabad hub for a single flat courier fee with instant online checkout.",
      },
    ],
  },
  {
    slug: "iot-sensors-modules-india",
    shortLabel: "IoT & Industrial Sensors",
    title: "Buy IoT Sensors, Ultrasonic, Gas & IMU Modules India | Partsly",
    h1: "Buy Temperature, Ultrasonic, Gas & Motion Sensors in India",
    metaDescription:
      "Order BME280, DHT22, HC-SR04 ultrasonic, MQ gas, PIR motion, GPS, RFID & IMU sensors online India. Genuine modules with GST invoice.",
    keywords: [
      "buy electronic sensors online India",
      "HC-SR04 ultrasonic sensor price India",
      "BME280 DHT22 temperature humidity sensor India",
      "MQ135 air quality gas sensor India",
      "MPU6050 gyro accelerometer India",
      "NEO-6M GPS module price India",
    ],
    category: "Sensors",
    catalogHref: "/catalog?category=Sensors",
    eyebrow: "Environmental, Telemetry, Vision & Robotics Sensing",
    intro:
      "Browse hundreds of I2C, SPI, UART, and analog sensors including BME688/BME280 environmental probes, HC-SR04 & LiDAR ToF rangefinders, MQ air-quality modules, load cells, soil moisture probes, and IMUs.",
    guideHeading: "Sensor Interface Selection for Reliable Field Telemetry",
    guideSections: [
      {
        title: "Environmental, Air Quality & Agriculture Sensors",
        body: "Deploy precision BME280, SHT31, DS18B20 waterproof probes, NPK soil sensors, and MQ-series gas detectors for weather stations, cold-chain monitoring, and smart greenhouse IoT nodes.",
      },
      {
        title: "Robotics Navigation, Distance & Motion IMUs",
        body: "From HC-SR04 ultrasonic sonar and VL53L0X laser Time-of-Flight modules to 6-axis MPU6050 / BNO055 IMUs and NEO-M8N GNSS GPS receivers, build accurate obstacle-avoidance and drone stabilization loops.",
      },
      {
        title: "3.3V vs 5V Logic Safety",
        body: "When interfacing 5V ultrasonic or gas sensors to 3.3V ESP32 or Raspberry Pi GPIOs, pair them with bidirectional BSS138 logic level shifters from our Accessories catalog.",
      },
    ],
    faqs: [
      {
        question: "Do sensors include pinout attributes and technical specs?",
        answer:
          "Yes, every sensor SKU links to a technical attribute datasheet page covering operating voltage, interface protocol (I2C/SPI/UART/Analog), and part identifiers.",
      },
      {
        question: "Can labs request volume quotes for multi-sensor IoT kits?",
        answer:
          "Yes, upload your parts spreadsheet via the BOM Sourcing Desk to lock institutional slab discounts and consolidated dispatch.",
      },
    ],
  },
  {
    slug: "agricultural-drones-uav-parts-india",
    shortLabel: "Agricultural Drones & UAVs",
    title: "Agricultural Spray Drones, VTOL & Carbon Fiber India | Partsly",
    h1: "Agricultural Drones, Heavy-Lift UAVs & Carbon Fiber Parts India",
    metaDescription:
      "Shop 10L agricultural spray drones, X8 drones, VTOL fixed-wing UAVs, launchers, carbon fiber 3mm sheets & survey services in India.",
    keywords: [
      "agricultural spray drone price India",
      "10L agriculture drone India",
      "heavy lift drone India",
      "VTOL hybrid fixed wing drone India",
      "carbon fiber sheet 3mm drone India",
      "drone survey topographic multispectral India",
    ],
    query: "drone",
    catalogHref: "/catalog?q=drone",
    eyebrow: "Commercial UAVs, Agritech & Composite Airframes",
    intro:
      "Discover commercial 10L/20L/30L agricultural sprayer drones, heavy-lift X8 platforms, VTOL hybrid aircraft, fixed-wing catapult launchers, 3mm carbon fiber sheets, canopies, and survey drone packages.",
    guideHeading: "Commercial Agritech Drones & Composite Manufacturing",
    guideSections: [
      {
        title: "10L–30L Agricultural Sprayer & X8 Platforms",
        body: "Built for precision crop protection across Indian farmland, multi-rotor 10L and X8 sprayer bundles ship with high-capacity smart batteries, chargers, and rugged carbon fiber booms engineered for payload endurance.",
      },
      {
        title: "VTOL Fixed-Wing & Topographic Survey Systems",
        body: "Long-range mapping and corridor inspections benefit from VTOL hybrid airframes and fixed-wing launch systems carrying multispectral and photogrammetry payloads.",
      },
      {
        title: "Custom 3mm Carbon Fiber Sheets, Moulding & Spares",
        body: "Fabricate custom drone arms, canopy covers, ESC mounts, and landing skids using our precision 3mm carbon fiber plates, carbon fabric, BLDC propulsion, and 3D prototyping services.",
      },
    ],
    faqs: [
      {
        question: "Do high-value agricultural drones support GST billing and commercial invoices?",
        answer:
          "Yes, commercial orders and institutional agritech purchases receive GST-compliant invoices. Contact our desk or upload your RFQ for fleet pricing and delivery timelines.",
      },
      {
        question: "Can I order custom carbon fiber canopies and 3D printed UAV brackets?",
        answer:
          "Yes. Both off-the-shelf carbon fiber sheets/canopies and custom STL/STEP 3D printed parts (PETG/ABS/Tough Resin) can be quoted on Partsly.",
      },
    ],
  },
  {
    slug: "hmi-uart-tft-oled-displays-india",
    shortLabel: "HMI, TFT, E-Paper & OLED Screens",
    title: "DWIN UART HMI Touch LCD, E-Paper & OLED Displays India | Partsly",
    h1: "Industrial UART HMI Touch Displays, E-Paper & OLED Modules India",
    metaDescription:
      "Buy industrial DWIN DMG UART HMI LCD touchscreens (4.1\" to 10.1\"), SPI e-paper, Raspberry Pi DSI & 0.96\" OLED displays in India.",
    keywords: [
      "DWIN UART HMI display price India",
      "7 inch capacitive touch HMI LCD India",
      "e-paper e-ink display module India",
      "0.96 inch I2C OLED display India",
      "Raspberry Pi DSI touchscreen India",
      "industrial RS232 RS485 HMI LCD India",
    ],
    category: "Displays",
    catalogHref: "/catalog?category=Displays",
    eyebrow: "Embedded Dashboards & Industrial HMI Panels",
    intro:
      "Shop 4.1-inch to 10.1-inch industrial UART/RS232 HMI TFT-LCD touchscreens (DGUS/COF/IPS capacitive and resistive), ultra-low-power SPI e-paper modules, Raspberry Pi DSI panels, and I2C OLED displays.",
    guideHeading: "Choosing Embedded Displays for Industrial & Maker Projects",
    guideSections: [
      {
        title: "Smart UART HMI Touch Displays (DWIN / DMG Series)",
        body: "Offload heavy GUI graphics rendering from Arduino, STM32, or PLCs onto onboard-flash UART/RS232 HMI panels featuring capacitive or resistive touch, buzzer feedback, SD card updates, and wide-temperature IPS readability.",
      },
      {
        title: "Ultra-Low-Power E-Paper & Compact I2C OLEDs",
        body: "Build solar sensor tags, electronic shelf labels, and portable meters using sunlight-readable e-ink panels that retain images with zero standby power, or crisp 0.96\"/1.3\" SSD1306 OLED screens.",
      },
      {
        title: "Plug-and-Play Raspberry Pi DSI & HDMI Monitors",
        body: "Direct ribbon-cable DSI and fully laminated HDMI touch LCDs connect cleanly to Raspberry Pi 4/5 and Jetson Nano without external driver boards.",
      },
    ],
    faqs: [
      {
        question: "What is the advantage of UART HMI LCD displays over raw SPI TFTs?",
        answer:
          "UART HMI displays store fonts, icons, and pages in onboard flash memory (8MB–16MB) and communicate simple serial commands over TTL/RS232, saving microcontroller RAM and CPU cycles.",
      },
      {
        question: "Are commercial-grade and industrial-grade touchscreens stocked?",
        answer:
          "Yes, Partsly stocks both COF/commercial panels for indoor instruments and sealed industrial-grade capacitive HMI screens.",
      },
    ],
  },
  {
    slug: "robotics-motors-servos-drivers-india",
    shortLabel: "Robotics Motors, Servos & Drivers",
    title: "Buy Stepper Motors, Servos, DC Gear Motors & Drivers India | Partsly",
    h1: "Buy Robotics Motors, Servos, ESCs & Motor Drivers in India",
    metaDescription:
      "Order NEMA 17 stepper motors, MG90/MG995 servos, high-torque DC gear motors, L298N, TB6612, BLDC motors & wheels online in India.",
    keywords: [
      "buy NEMA 17 stepper motor India",
      "TowerPro MG90 SG90 servo price India",
      "L298N motor driver module price India",
      "12V DC gear motor robotics India",
      "BLDC brushless motor ESC price India",
    ],
    category: "Motors",
    catalogHref: "/catalog?category=Motors",
    eyebrow: "Actuators, CNC Drives & UAV Propulsion",
    intro:
      "Equip CNC builds, rovers, robotic arms, and drones with NEMA 17/23 stepper motors, metal-gear micro servos, planetary DC gear motors, L298N/TB6612/DRV8825 drivers, mecanum wheels, and ESCs.",
    guideHeading: "Matching Motors, Current Ratings & Drivers Correctly",
    guideSections: [
      {
        title: "DC Gear Motors, Stepper Drives & Micro Servos",
        body: "Select brushed Johnson/BO/metal-gear motors for autonomous wheeled chassis, NEMA 17 steppers with TMC2209 or A4988 drivers for quiet 3D printer & CNC motion, and MG90S/DS3218 metal-gear servos for high-torque robotic joints.",
      },
      {
        title: "Preventing Driver Overheating & Voltage Drop",
        body: "Always size H-bridge drivers (L298N, BTS7960 43A, Cytron MD10C) to continuous stall current rather than nominal load, and isolate logic 5V/3.3V rails from inductive motor back-EMF.",
      },
      {
        title: "Custom Brackets & Motor Mounts",
        body: "Need custom servo horns, NEMA faceplates, or rover chassis plates? Order PETG/ABS 3D prints alongside your motor shipment from our prototyping desk.",
      },
    ],
    faqs: [
      {
        question: "Which driver handles higher current than L298N for heavy robot motors?",
        answer:
          "Use MOSFET-based drivers such as TB6612FNG (for small dual DC motors), Cytron 10A/20A smart drivers, or BTS7960 43A half-bridge modules to minimize heat loss.",
      },
      {
        question: "Do stepper motors ship with connecting cables?",
        answer:
          "Check each product's What's Included section and specs table for shaft diameter, torque (kg-cm / N-m), and included JST harness cables.",
      },
    ],
  },
  {
    slug: "lipo-batteries-bms-buck-converters-india",
    shortLabel: "Batteries, BMS & Power Supplies",
    title: "Buy LiPo Batteries, 18650 BMS, Chargers & Buck Converters India | Partsly",
    h1: "Buy LiPo Batteries, 18650 Cells, BMS & DC-DC Converters in India",
    metaDescription:
      "Shop LiPo 3S/4S/6S packs, 18650 Li-Ion, LiFePO4 BMS protection boards, TP4056, LM2596 buck & boost power supplies online in India.",
    keywords: [
      "buy LiPo battery online India",
      "3S 4S BMS protection board price India",
      "18650 Li-Ion battery charger TP4056 India",
      "LM2596 buck converter price India",
      "SMPS 5V 12V 24V power supply India",
    ],
    category: "Power",
    catalogHref: "/catalog?category=Power",
    eyebrow: "Portable Energy Storage & Regulated Power Rails",
    intro:
      "Order genuine high-discharge LiPo packs, 18650 & LiFePO4 cells, 1S–6S BMS protection PCBs, Mornsun industrial AC-DC converters, LM2596/XL4015 buck regulators, USB-C PD triggers, and UPS HATs.",
    guideHeading: "Safe Lithium Pack Design & DC-DC Rail Regulation",
    guideSections: [
      {
        title: "Battery Packs, BMS Balancing & Safe Charging",
        body: "Always pair bare 18650 or pouch lithium cells with balanced 2S/3S/4S BMS protection modules and CC/CV chargers (TP4056, IMAX B6AC) matching cell chemistry (3.7V Li-Ion vs 3.2V LiFePO4).",
      },
      {
        title: "High-Efficiency Buck, Boost & Industrial Mornsun PSUs",
        body: "Replace hot linear 7805 regulators with switching buck/boost converters (LM2596, MP1584, MT3608) for >88% efficiency, or specify isolated Mornsun AC-DC bricks for DIN-rail industrial control cabinets.",
      },
      {
        title: "High-Current XT60, XT90 & Silicone Wiring",
        body: "Prevent voltage sag in drones and motor drivers with genuine Amass XT60 connectors and heat-resistant silicone AWG cables stocked alongside batteries.",
      },
    ],
    faqs: [
      {
        question: "Are LiPo batteries and power modules safe to ship across India?",
        answer:
          "Yes, batteries and cells are packed in protective ESD/insulated cushioning and dispatched via approved surface/express courier channels across India.",
      },
      {
        question: "How do I choose between a 3A buck module and an industrial SMPS?",
        answer:
          "For battery-powered 5V/3.3V rails choose synchronous buck regulators; for mains 230V AC to 12V/24V panels choose isolated Mornsun or enclosed SMPS units.",
      },
    ],
  },
  {
    slug: "3d-printers-filaments-india",
    shortLabel: "3D Printers, Filaments & Parts",
    title: "Buy Bambu Lab, Creality 3D Printers & Filaments India | Partsly",
    h1: "Buy Bambu Lab & Creality 3D Printers, Filaments & Spares India",
    metaDescription:
      "Shop Bambu Lab A1 Mini Combo, A1, X1C, Creality printers, eSun PLA+/PETG filaments, hotends & extruder gears in India with GST invoice.",
    keywords: [
      "Bambu Lab A1 Mini Combo price India",
      "Bambu Lab A1 Combo price India",
      "buy 3D printer online India",
      "eSun PLA+ filament 1.75mm India",
      "3D printer nozzles hotend extruder spares India",
    ],
    query: "Bambu",
    catalogHref: "/catalog?q=3D+Printer",
    eyebrow: "Desktop Additive Manufacturing & Consumables",
    intro:
      "Explore multi-color Bambu Lab A1 & A1 Mini Combo printers, Creality machines, hardened steel hotends, extruder gears, PEI build plates, and eSun PLA+/PETG/ABS filaments—plus on-demand STL printing.",
    guideHeading: "Choosing Desktop 3D Printers vs On-Demand 3D Printing",
    guideSections: [
      {
        title: "High-Speed Multi-Color Printers & Original Spares",
        body: "CoreXY and AMS Lite printers automate multi-material calibration, flow compensation, and rapid CAD iteration. Keep production humming with genuine Bambu Lab and Creality nozzles, thermistors, and hotend assemblies.",
      },
      {
        title: "Engineering Filaments: PLA+, PETG, ABS & Carbon Nylon",
        body: "Use PLA+ for rapid brackets and enclosures, PETG for moisture and thermal resilience in outdoor IoT housings, and reinforced composites for structural drone parts.",
      },
      {
        title: "Need Parts Printed Instead of Buying a Machine?",
        body: "Upload your STL or STEP file directly to Partsly's 3D Printing Desk for instant volumetric pricing in PLA+, PETG, ABS, or precision SLA Tough Resin.",
      },
    ],
    faqs: [
      {
        question: "Do 3D printers ship with 18% GST tax invoices in India?",
        answer:
          "Yes, businesses, colleges, and makers receive GST-compliant invoices on all printers, filaments, and spares.",
      },
      {
        question: "Do you carry original Bambu Lab extruder motors and hotend nozzles?",
        answer:
          "Yes, genuine replacement extruder motors, hotends, thermistor kits, and build plates are stocked ready for express courier dispatch.",
      },
    ],
  },
  {
    slug: "b2b-college-lab-bulk-electronics-india",
    shortLabel: "B2B & College Lab Procurement",
    title: "B2B & College Lab Bulk Electronics Procurement India | Partsly",
    h1: "B2B & College Lab Bulk Electronic Components Procurement India",
    metaDescription:
      "Streamlined BOM Excel quotes, bulk semiconductor pricing, lab kitting, custom PCBs & 18% GST ITC invoices for Indian startups & colleges.",
    keywords: [
      "B2B electronic components supplier India",
      "college lab electronics supplier Hyderabad",
      "bulk BOM procurement India",
      "startup hardware BOM sourcing GST invoice",
      "engineering college robotics lab equipment India",
    ],
    catalogHref: "/sourcing",
    eyebrow: "Institutional RFQ Desk & Commercial Billing",
    intro:
      "Built for R&D startups, IIT/NIT/engineering university labs, and EMS teams across India: upload Excel/CSV Bills of Materials, verify stock across 4,390+ SKUs, consolidate custom PCBs & 3D enclosures, and claim 18% GST Input Tax Credit.",
    guideHeading: "End-to-End Hardware Procurement Workflow for Teams",
    guideSections: [
      {
        title: "Automated BOM Matching & Consolidated Kitting",
        body: "Stop juggling five separate vendors for one prototype build. Upload your spreadsheet to our BOM Matcher to verify active warehouse lots across microcontrollers, passives, sensors, connectors, and power modules simultaneously.",
      },
      {
        title: "GST Input Tax Credit & Institutional Documentation",
        body: "Enter your organization GSTIN at signup or checkout to receive compliant commercial tax invoices ready for finance audits, grant reimbursements, and ITC claims.",
      },
      {
        title: "Integrated Prototype Manufacturing Under One PO",
        body: "Combine ready components with custom 1–6 layer FR4 circuit boards from our Gerber DRC desk and custom enclosures from our 3D Printing lab for unified tracking from our Hyderabad hub.",
      },
    ],
    faqs: [
      {
        question: "How quickly does Partsly respond to bulk BOM or institutional RFQs?",
        answer:
          "Automated BOM matching verifies in-stock catalog lines instantly, and formal custom sourcing quotes are handled directly by our Hyderabad engineering desk via WhatsApp (+91 82477 51290) or karthik@partsly.in.",
      },
      {
        question: "Can universities pay via official PO or Razorpay corporate cards/UPI?",
        answer:
          "Yes, instant checkout supports corporate cards, NetBanking, and UPI via Razorpay with downloadable GST receipts, while large institutional orders can coordinate proforma invoices through our RFQ desk.",
      },
    ],
  },
];

export function getSeoHubBySlug(slug: string): SeoHubConfig | undefined {
  return SEO_HUBS.find((h) => h.slug === slug);
}
