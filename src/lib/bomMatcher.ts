import type { ComponentItem } from "@/lib/catalogTypes";

const MECHANICAL_OR_CUSTOM_PATTERN =
  /\b(wheel|chassis|linear.*actuator|spray|nozzle|pump|fastener|standoff|stencil|carbon\s*fiber|cnc\s*milled)\b/i;

export function isNonCatalogMechanicalLine(partNumber: string, description: string = ""): boolean {
  const combined = `${partNumber} ${description}`.trim();
  return MECHANICAL_OR_CUSTOM_PATTERN.test(combined);
}

function makeBaselineItem(item: {
  id: string;
  sku: string;
  name: string;
  category: ComponentItem["category"];
  manufacturer: string;
  price: number;
  inStockCount: number;
  image: string;
  specs: string;
}): ComponentItem {
  return {
    id: item.id,
    sku: item.sku,
    name: item.name,
    category: item.category,
    manufacturer: item.manufacturer,
    price: item.price,
    originalPrice: item.price,
    stock: item.inStockCount > 0 ? "In Stock" : "Out of Stock",
    inStockCount: item.inStockCount,
    specs: item.specs,
    rating: 4.8,
    reviewCount: 12,
    image: item.image,
    techSpecs: { SKU: item.sku, Category: item.specs },
    whatsIncluded: [`1x ${item.name}`],
    description: item.name,
  };
}

export const BOM_BASELINE_CATALOG: Record<string, ComponentItem> = {
  ESP32: makeBaselineItem({
    id: "rc-0316-esp32-development-board-with-cp2102-wifi-bluetooth-dual-core",
    sku: "TIFCC0389",
    name: "ESP32 Development Board CP2102 WiFi Bluetooth Ultra-Low Power Consumption Dual Core (C-Type) (30 PIN)",
    category: "Development Boards",
    manufacturer: "Partsly",
    price: 440,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/ESP32_Development_Board_CP2102_WiFi_Bluetooth_Ultra-Low_Power_Consumption_Dual_Core_C-Type_30_PIN.png?v=1787810665",
    specs: "ESP Module",
  }),
  ESP32_CAM: makeBaselineItem({
    id: "rc-0280-esp32s-cam-wifi-development-board-with-rhyx-m21-45-camera-mo",
    sku: "TIFCC0392",
    name: "ESP32S CAM WiFi Development Board with RHYX-M21-45 Camera Module",
    category: "Development Boards",
    manufacturer: "Partsly",
    price: 838,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/ESP32S_CAM_WiFi_Development_Board_with_RHYX-M21-45_Camera_Module.png?v=1787817202",
    specs: "ESP Module",
  }),
  BME280: makeBaselineItem({
    id: "rc-0638-7semi-bme280-temperature-humidity-pressure-sensor-breakout-m",
    sku: "TIFSS0454",
    name: "7Semi BME280 Temperature Humidity Pressure Sensor Nano Breakout Module 2.54mm 4Pin",
    category: "Sensors",
    manufacturer: "7Semi",
    price: 500,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/7Semi_BME280_Temperature_Humidity_Pressure_Sensor_Nano_Breakout_Module_2.54mm_4Pin.png?v=1778846299",
    specs: "Temperature Sensors",
  }),
  BMP280: makeBaselineItem({
    id: "rc-4475-bmp280-sensor-module",
    sku: "TIFSS0025",
    name: "BMP280 Sensor Module",
    category: "Sensors",
    manufacturer: "Partsly",
    price: 32,
    inStockCount: 25,
    image: "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/BMP280_Sensor_Module.png?v=1743775469",
    specs: "Pressure Sensors",
  }),
  L298N: makeBaselineItem({
    id: "rc-4724-l298-motor-driver-module",
    sku: "TIFMC0103",
    name: "2A Dual L298N Motor Driver Module with PWM Control",
    category: "Motors",
    manufacturer: "Partsly",
    price: 130,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/L298_Motor_Driver_Module.png?v=1743775739",
    specs: "Motor Drivers",
  }),
  TB6600: makeBaselineItem({
    id: "rc-4342-tb6600-stepper-motor-driver",
    sku: "TIFMC0094",
    name: "TB6600 Stepper Motor Driver",
    category: "Motors",
    manufacturer: "Partsly",
    price: 429,
    inStockCount: 25,
    image: "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/124.jpg?v=1743775285",
    specs: "Motor Drivers",
  }),
  BTS7960: makeBaselineItem({
    id: "rc-4001-bts7960b-43a-h-bridge-motor-driver",
    sku: "TIFMC0057",
    name: "BTS7960 43A H-Bridge Motor Driver (IBT-2)",
    category: "Motors",
    manufacturer: "Partsly",
    price: 326,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/77_08bbb6a6-591a-45b1-bf93-4c99d24b947c.jpg?v=1743774841",
    specs: "Motor Drivers",
  }),
  LM2596: makeBaselineItem({
    id: "rc-2460-lm2596-dc-dc-step-down-buck-module-with-display",
    sku: "TIFPS0028",
    name: "LM2596 DC-DC Step-down Buck Module with Display",
    category: "Displays",
    manufacturer: "Partsly",
    price: 126,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/26_c90d4da7-4210-4c4a-8eab-71e265fe6c8d.png?v=1743773128",
    specs: "Buck/Boost",
  }),
  CELL_18650: makeBaselineItem({
    id: "rc-0019-neurofly-11-1v-2500mah-3s1p-3c-nmc-li-ion-battery-pack",
    sku: "TIFPS0702",
    name: "NeuroFLY 11.1V 2500mAh 3S1P 3C NMC Li-Ion Battery Pack (18650) with 4-Pin JST-XH Balance Connector & Nylon-T Power Connector",
    category: "Power",
    manufacturer: "NeuroFLY",
    price: 949,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/NeuroFLY_11.1V_2500mAh_3S1P_10C_NMC_Li-Ion_Battery_Pack_18650_with_4-Pin_JST_Female_DC_Jack_Amass_Connector.png?v=1794900285",
    specs: "Li-Ion Batteries",
  }),
  DHT22: makeBaselineItem({
    id: "rc-0649-7semi-am2302-dht22-humidity-temperature-sensor-module-with-3",
    sku: "TIFSS0459",
    name: "7Semi AM2302 DHT22 Humidity Temperature Sensor Module with 3Pin Connector",
    category: "Sensors",
    manufacturer: "7Semi",
    price: 561,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/7Semi_AM2302_DHT22_Humidity_Temperature_Sensor_Module_with_3Pin_Connector.png?v=1779174599",
    specs: "Temperature Sensors",
  }),
  DS18B20: makeBaselineItem({
    id: "rc-1190-7semi-ds18b20-2m-cable-waterproof-digital-temperature-probe",
    sku: "TIFSS0360",
    name: "7Semi DS18B20 2M Cable Waterproof Digital Temperature Probe",
    category: "Sensors",
    manufacturer: "7Semi",
    price: 303,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/7Semi_DS18B20_2M_Cable_Waterproof_Digital_Temperature_Probe.png?v=1764075404",
    specs: "Temperature Sensors",
  }),
  NEO6M: makeBaselineItem({
    id: "rc-4502-neo-6m-gps-module",
    sku: "TIFCC0042",
    name: "Ublox Neo-6M GPS Module With EEPROM",
    category: "Tools & Accessories",
    manufacturer: "Partsly",
    price: 285,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/Ublox_Neo_6M_GPS_Module_With_EEPROM.jpg?v=1743775500",
    specs: "GSM/GPS/GPRS",
  }),
  MPU6050: makeBaselineItem({
    id: "rc-0141-smartelex-mpu-6050-3-axis-accelerometer-gyro-sensor",
    sku: "TIFSS0537",
    name: "SmartElex MPU-6050 3-Axis Accelerometer & Gyro Sensor Module | 6-Axis IMU",
    category: "Sensors",
    manufacturer: "SmartElex",
    price: 429,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/SmartElex_MPU-6050_3-Axis_Accelerometer_Gyro_Sensor_Module_6-Axis_IMU.png?v=1786526029",
    specs: "Accelero/Gyro",
  }),
  MG996R: makeBaselineItem({
    id: "rc-0062-towerpro-mg996r-high-torque-digital-servo-motor-with-360-rot",
    sku: "TIFMC0347",
    name: "TowerPro MG996R High-Torque Digital Servo Motor with 360° Rotation",
    category: "Motors",
    manufacturer: "Partsly",
    price: 348,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/TowerPro_MG996R_High-Torque_Digital_Servo_Motor_with_360_Rotation.png?v=1791964151",
    specs: "Servo Motors/Controllers",
  }),
  OLED_096: makeBaselineItem({
    id: "rc-4580-0-96in-oled-display-module-4pin",
    sku: "TIFDP0001",
    name: "0.96 Inch OLED Display Module SPI/I2C 4pin Blue Color",
    category: "Displays",
    manufacturer: "Partsly",
    price: 177,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/0.96_Inch_OLED_Display_Module_SPI_I2C_4pin_Blue_Color.png?v=1775822123",
    specs: "OLED Display",
  }),
  ARDUINO_UNO: makeBaselineItem({
    id: "rc-0042-arduino-uno-smd-r3-development-board-with-atmega328pb-ft232-",
    sku: "TIFC00457",
    name: "Arduino UNO SMD R3 Development Board with ATmega328PB & FT232 – Compatible",
    category: "Development Boards",
    manufacturer: "Partsly",
    price: 309,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/Arduino_UNO_SMD_R3_Development_Board_with_ATmega328PB_FT232_Compatible.png?v=1793357665",
    specs: "Boards Compatible With Arduino",
  }),
  NEMA17: makeBaselineItem({
    id: "rc-4084-17hs4401s-nema-17-stepper-motor",
    sku: "TIFMC0127",
    name: "17HS4401S NEMA 17 Stepper Motor 40mm",
    category: "Motors",
    manufacturer: "Partsly",
    price: 523,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/1_454c7fc0-06ee-4b9b-8d32-9719c436d810.png?v=1743774939",
    specs: "Stepper Motors",
  }),
  PCA9685: makeBaselineItem({
    id: "rc-4033-pca9685-16-channel-servo-motor-driversoldered",
    sku: "TIFAC0033",
    name: "PCA9685 16 Channel Servo Motor Driver(Soldered)",
    category: "Motors",
    manufacturer: "Partsly",
    price: 249,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/PCA9685_16_Channel_Servo_Motor_Driver.jpg?v=1743774883",
    specs: "Servo Drivers",
  }),
  MAX485: makeBaselineItem({
    id: "rc-4396-max485-rs-485-module-ttl-module",
    sku: "TIFDC0010",
    name: "Max485 Rs-485 Module TTL Module",
    category: "Modules",
    manufacturer: "Partsly",
    price: 29,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/Max485_Rs-485_Module_TTL_Module.jpg?v=1743775356",
    specs: "Interface Modules",
  }),
  SX1278: makeBaselineItem({
    id: "rc-1274-smartelex-lora-module-ra-02-sx1278-433mhz-wireless-transmiss",
    sku: "TIFCC0271",
    name: "SmartElex LoRa Module Ra- 02 SX1278 433Mhz Wireless Transmission Breakout Board",
    category: "Modules",
    manufacturer: "SmartElex",
    price: 861,
    inStockCount: 25,
    image:
      "https://cdn.shopify.com/s/files/1/0559/1970/6265/files/SmartElex_LoRa_Module_Ra-_02_SX1278_433Mhz_Wireless_Transmission_Breakout_Board.png?v=1760442561",
    specs: "LoRa Modules",
  }),
  HCSR04: makeBaselineItem({
    id: "rc-2953-hc-sr04-ultrasonic-distance-sensor-module-pack-of-20",
    sku: "TIFCB1325",
    name: "HC-SR04 Ultrasonic Distance Sensor Module (Pack of 20)",
    category: "Sensors",
    manufacturer: "Partsly",
    price: 1545,
    inStockCount: 25,
    image: "https://cdn.shopify.com/s/files/1/0559/1970/6265/products/Ultrasonicsensor.png?v=1743773582",
    specs: "Ultrasonic Sensors",
  }),
};

const STRICT_BOM_ALIASES: Array<{ pattern: RegExp; key: keyof typeof BOM_BASELINE_CATALOG }> = [
  { pattern: /\b(esp32[- ]?cam|ov2640)\b/i, key: "ESP32_CAM" },
  { pattern: /\b(esp[- ]?32|esp32[- ]?devkit|wroom[- ]?32|nodemcu[- ]?32)\b/i, key: "ESP32" },
  { pattern: /\b(bme[- ]?280)\b/i, key: "BME280" },
  { pattern: /\b(bmp[- ]?280)\b/i, key: "BMP280" },
  { pattern: /\b(l298n?)\b/i, key: "L298N" },
  { pattern: /\b(tb6600)\b/i, key: "TB6600" },
  { pattern: /\b(bts7960|ibt[- ]?2)\b/i, key: "BTS7960" },
  { pattern: /\b(lm2596|buck\s*converter\s*12v\s*to\s*5v)\b/i, key: "LM2596" },
  { pattern: /\b(18650|li[- ]?ion\s*cell)\b/i, key: "CELL_18650" },
  { pattern: /\b(dht22|am2302)\b/i, key: "DHT22" },
  { pattern: /\b(ds18b20)\b/i, key: "DS18B20" },
  { pattern: /\b(neo[- ]?6m|ublox.*gps)\b/i, key: "NEO6M" },
  { pattern: /\b(mpu[- ]?6050)\b/i, key: "MPU6050" },
  { pattern: /\b(hc[- ]?sr04)\b/i, key: "HCSR04" },
  { pattern: /\b(mg996r)\b/i, key: "MG996R" },
  { pattern: /\b(ssd1306|0\.96\s*(?:in|inch)?\s*(?:i2c\s*)?oled|oled.*0\.96)\b/i, key: "OLED_096" },
  { pattern: /\b(arduino[- ]?uno[- ]?(?:r3)?|uno[- ]?r3|atmega328p.*uno)\b/i, key: "ARDUINO_UNO" },
  { pattern: /\b(nema\s*17|17hs4401)\b/i, key: "NEMA17" },
  { pattern: /\b(pca9685)\b/i, key: "PCA9685" },
  { pattern: /\b(max485|rs485\s*to\s*ttl)\b/i, key: "MAX485" },
  { pattern: /\b(sx1278|lora\s*433)\b/i, key: "SX1278" },
];

export function matchCatalogItemBaseline(
  query: string,
  desc: string = ""
): ComponentItem | undefined {
  if (!query && !desc) return undefined;
  if (isNonCatalogMechanicalLine(query, desc)) {
    return undefined;
  }

  const cleanQuery = query.trim().toLowerCase();
  const baselineValues = Object.values(BOM_BASELINE_CATALOG);

  if (cleanQuery) {
    const exactSkuOrId = baselineValues.find(
      (c) => c.sku.toLowerCase() === cleanQuery || c.id.toLowerCase() === cleanQuery
    );
    if (exactSkuOrId) return exactSkuOrId;
  }

  const combined = `${query} ${desc}`.trim();
  for (const entry of STRICT_BOM_ALIASES) {
    if (entry.pattern.test(combined)) {
      return BOM_BASELINE_CATALOG[entry.key];
    }
  }

  return undefined;
}
