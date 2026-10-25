export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  pricePerUnit: number;
}

export interface ComponentItem {
  id: string;
  name: string;
  category: "ICs & Semiconductors" | "Microcontrollers" | "Sensors" | "Motors" | "Development Boards" | "3D Printing" | "Laptop Parts" | "Power Supplies" | "Display Modules" | "Passives & Connectors";
  manufacturer: string;
  sku: string;
  price: number;
  originalPrice?: number;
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
  compatibleWith: string[];
  description: string;
}

export const COMPONENTS_CATALOG: ComponentItem[] = [
  {
    id: "esp32-devkit-v1",
    name: "ESP32 Dev Board",
    category: "Development Boards",
    manufacturer: "Espressif Systems",
    sku: "ESP32-DEV-30PIN",
    price: 399,
    originalPrice: 699,
    badge: "Bestseller",
    stock: "In Stock",
    inStockCount: 350,
    specs: "Dual-Core 240MHz, Wi-Fi + Bluetooth, Low Power, 38 GPIO Pins",
    rating: 4.8,
    reviewCount: 2400,
    image: "/products/esp32-trending-hd.png",
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32d_esp32-wroom-32u_datasheet_en.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 399 },
      { minQty: 10, maxQty: 49, pricePerUnit: 360 },
      { minQty: 50, maxQty: null, pricePerUnit: 320 },
    ],
    techSpecs: {
      processor: "ESP32-D0WDQ6 Dual-Core Xtensa LX6",
      clockSpeed: "240 MHz",
      wifi: "802.11 b/g/n (up to 150 Mbps)",
      bluetooth: "v4.2 BR/EDR & BLE",
      operatingVoltage: "3.0V ~ 3.6V (5V via USB)",
      flashMemory: "4MB SPI Flash",
      gpio: "38 Multi-Function Header Pins",
    },
    whatsIncluded: ["1x ESP32 NodeMCU-32S Dev Board (Pre-soldered Pin Headers)"],
    compatibleWith: ["Arduino IDE", "ESP-IDF", "MicroPython", "PlatformIO", "FreeRTOS"],
    description: "The ESP32 Dev Board is a versatile microcontroller featuring dual-core processor, Wi-Fi and Bluetooth connectivity, and a rich set of peripherals. Ideal for IoT projects, smart devices, and embedded systems."
  },
  {
    id: "hc-sr04-ultrasonic",
    name: "HC-SR04 Ultrasonic Sensor",
    category: "Sensors",
    manufacturer: "ElecFreaks",
    sku: "HC-SR04-DIST",
    price: 149,
    originalPrice: 199,
    badge: "Popular",
    stock: "In Stock",
    inStockCount: 420,
    specs: "Distance Measurement 2cm - 400cm, 5V DC, 15-degree measuring angle",
    rating: 4.6,
    reviewCount: 1300,
    image: "/products/ultrasonic-trending-hd.png",
    datasheetUrl: "https://www.sparkfun.com/datasheets/Sensors/Proximity/HC-SR04.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 149 },
      { minQty: 10, maxQty: 49, pricePerUnit: 129 },
      { minQty: 50, maxQty: null, pricePerUnit: 109 },
    ],
    techSpecs: {
      operatingVoltage: "5V DC",
      quiescentCurrent: "< 2mA",
      workingCurrent: "15mA",
      effectualAngle: "< 15°",
      rangingDistance: "2cm – 400 cm",
      resolution: "0.3 cm",
    },
    whatsIncluded: ["1x HC-SR04 Ultrasonic Transducer Module"],
    compatibleWith: ["Arduino", "Raspberry Pi", "ESP32", "STM32"],
    description: "Industry-standard non-contact distance measurement module. Provides 2cm to 400cm range with millimeter accuracy for robots and obstacle avoidance."
  },
  {
    id: "nodemcu-esp8266",
    name: "NodeMCU ESP8266",
    category: "Development Boards",
    manufacturer: "AI-Thinker",
    sku: "NODEMCU-V3-CH340",
    price: 299,
    originalPrice: 399,
    badge: "Budget IoT",
    stock: "In Stock",
    inStockCount: 260,
    specs: "ESP-12E module, 80MHz/160MHz, 4MB Flash, Integrated 802.11 b/g/n Wi-Fi",
    rating: 4.7,
    reviewCount: 940,
    image: "/products/rec-nodemcu-hd.png",
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/0a-esp8266ex_datasheet_en.pdf",
    techSpecs: {
      mcu: "Tensilica L106 32-bit @ 80MHz",
      flash: "4MB SPI Flash",
      gpio: "11 Digital I/O, 1 Analog ADC",
      usb: "Micro-USB with CH340 / CP2102",
    },
    whatsIncluded: ["1x NodeMCU ESP8266 V3 Board"],
    compatibleWith: ["Arduino IDE", "NodeMCU Lua", "MicroPython"],
    description: "Compact, breadboard-friendly IoT board featuring the ESP8266 Wi-Fi chip for connected home automation and sensor telemetry."
  },
  {
    id: "arduino-nano",
    name: "Arduino Nano",
    category: "Development Boards",
    manufacturer: "Arduino",
    sku: "ARD-NANO-V3",
    price: 349,
    originalPrice: 449,
    badge: "Compact",
    stock: "In Stock",
    inStockCount: 310,
    specs: "ATmega328P 16MHz, 14 Digital I/O, 8 Analog Inputs, Breadboard Ready",
    rating: 4.8,
    reviewCount: 1100,
    image: "/products/rec-nano-hd.png",
    datasheetUrl: "https://docs.arduino.cc/hardware/nano",
    techSpecs: {
      microcontroller: "ATmega328P 8-bit AVR",
      operatingVoltage: "5V (7-12V VIN)",
      clockSpeed: "16 MHz",
      flashMemory: "32 KB",
    },
    whatsIncluded: ["1x Arduino Nano V3.0 Board (Pre-soldered headers)"],
    compatibleWith: ["Arduino IDE", "PlatformIO"],
    description: "Miniature microcontroller development board offering all the power of Arduino Uno in an ultra-compact breadboard-friendly form factor."
  },
  {
    id: "wemos-d1-mini",
    name: "Wemos D1 Mini",
    category: "Development Boards",
    manufacturer: "Wemos",
    sku: "WEMOS-D1-MINI-V4",
    price: 279,
    originalPrice: 350,
    badge: "Miniature",
    stock: "In Stock",
    inStockCount: 195,
    specs: "ESP8266EX, 4MB Flash, USB-C / Micro-USB, 11 Digital Pins",
    rating: 4.8,
    reviewCount: 780,
    image: "/products/rec-wemos-hd.png",
    datasheetUrl: "https://www.wemos.cc/en/latest/d1/d1_mini.html",
    techSpecs: {
      processor: "ESP8266 @ 80MHz/160MHz",
      memory: "4MB Flash",
      wifi: "802.11 b/g/n",
    },
    whatsIncluded: ["1x Wemos D1 Mini Board", "1x Pin Header Set"],
    compatibleWith: ["Arduino IDE", "MicroPython", "ESPHome"],
    description: "Ultra-small Wi-Fi development board compatible with a wide ecosystem of stackable shields for rapid IoT prototyping."
  },
  {
    id: "esp32-wroom-32d",
    name: "ESP32-WROOM-32D Wi-Fi + BT / BLE Module (4MB Flash)",
    category: "Microcontrollers",
    manufacturer: "Espressif Systems",
    sku: "ESP32-WROOM-32D-4MB",
    price: 249,
    originalPrice: 320,
    badge: "Bestseller",
    stock: "In Stock",
    inStockCount: 450,
    specs: "Dual-core Xtensa LX6, 240MHz, 520KB SRAM, Wi-Fi 802.11 b/g/n, BLE 4.2",
    rating: 4.9,
    reviewCount: 412,
    image: "/products/rec-wemos-hd.png",
    datasheetUrl: "https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32d_esp32-wroom-32u_datasheet_en.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 249 },
      { minQty: 10, maxQty: 49, pricePerUnit: 225 },
      { minQty: 50, maxQty: null, pricePerUnit: 199 },
    ],
    techSpecs: {
      mcu: "Xtensa 32-bit LX6 Dual-Core @ 240MHz",
      memory: "4MB SPI Flash, 520KB SRAM",
      wireless: "Wi-Fi 802.11 b/g/n (up to 150 Mbps) + Bluetooth v4.2 BR/EDR & BLE",
      operatingVoltage: "3.0V ~ 3.6V (Typical 3.3V)",
      antenna: "On-board PCB Trace Antenna",
    },
    whatsIncluded: ["1x ESP32-WROOM-32D Surface Mount Module (Sealed Reel Cut)"],
    compatibleWith: ["ESP-IDF", "Arduino IDE", "MicroPython", "FreeRTOS"],
    description: "The gold standard for IoT devices. Delivers robust 2.4 GHz dual-mode Wi-Fi and Bluetooth connectivity with ultra-low sleep current."
  },
  {
    id: "arduino-uno-r3",
    name: "Arduino Uno R3 DIP Microcontroller Development Board (ATmega328P)",
    category: "Development Boards",
    manufacturer: "Arduino",
    sku: "ARD-UNO-R3-DIP",
    price: 649,
    originalPrice: 799,
    badge: "Student Favorite",
    stock: "In Stock",
    inStockCount: 290,
    specs: "ATmega328P MCU, 16MHz, 14 Digital I/O (6 PWM), 6 Analog Inputs, USB Interface",
    rating: 4.8,
    reviewCount: 290,
    image: "/products/arduino-trending-hd.png",
    datasheetUrl: "https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 649 },
      { minQty: 10, maxQty: 49, pricePerUnit: 599 },
      { minQty: 50, maxQty: null, pricePerUnit: 549 },
    ],
    techSpecs: {
      microcontroller: "ATmega328P 8-bit AVR RISC",
      operatingVoltage: "5V (Input Voltage 7-12V via DC Barrel)",
      flashMemory: "32 KB (0.5 KB used by bootloader)",
      clockSpeed: "16 MHz Ceramic Resonator",
      ioPins: "14 Digital Pins, 6 Analog Inputs (10-bit ADC)",
    },
    whatsIncluded: ["1x Arduino Uno R3 Board", "1x USB Type-A to Type-B Cable"],
    compatibleWith: ["Arduino IDE", "PlatformIO", "MATLAB", "LabVIEW"],
    description: "The classic maker development board. Durable, easy to program, and supported by thousands of open-source libraries and shields."
  },
  {
    id: "raspberry-pi-pico-w",
    name: "Raspberry Pi Pico W Board with Header Pins (RP2040 Dual ARM Cortex-M0+)",
    category: "Microcontrollers",
    manufacturer: "Raspberry Pi",
    sku: "RPI-PICO-W-H",
    price: 499,
    originalPrice: 620,
    badge: "Official RP2040",
    stock: "In Stock",
    inStockCount: 220,
    specs: "RP2040 @ 133MHz, 264KB SRAM, 2MB Flash, CYW43439 2.4GHz Wi-Fi + BLE 5.2",
    rating: 4.9,
    reviewCount: 185,
    image: "/products/raspberry-pi-pico.jpg",
    datasheetUrl: "https://datasheets.raspberrypi.com/picow/pico-w-datasheet.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 499 },
      { minQty: 10, maxQty: 49, pricePerUnit: 450 },
      { minQty: 50, maxQty: null, pricePerUnit: 410 },
    ],
    techSpecs: {
      silicon: "RP2040 Dual ARM Cortex-M0+ @ 133MHz",
      wireless: "Infineon CYW43439 802.11n Wi-Fi + Bluetooth 5.2",
      memory: "264KB on-chip SRAM, 2MB on-board QSPI Flash",
      gpio: "26 Multi-Function GPIO (3 Analog Inputs)",
      programmableIO: "8x Programmable I/O (PIO) state machines",
    },
    whatsIncluded: ["1x Raspberry Pi Pico W Board (Pre-soldered headers)"],
    compatibleWith: ["MicroPython", "C/C++ SDK", "CircuitPython", "Arduino"],
    description: "High-performance silicon from Raspberry Pi Foundation featuring dual-core ARM Cortex-M0+ and on-board wireless connectivity."
  },
  {
    id: "raspberry-pi-4-model-b",
    name: "Raspberry Pi 4 Model B Single Board Computer (4GB RAM)",
    category: "Development Boards",
    manufacturer: "Raspberry Pi",
    sku: "RPI4-MOD-4GB",
    price: 4499,
    originalPrice: 4999,
    badge: "Flagship SBC",
    stock: "In Stock",
    inStockCount: 45,
    specs: "Broadcom BCM2711 Quad-core Cortex-A72 @ 1.5GHz, 4GB LPDDR4, Dual 4K HDMI",
    rating: 4.9,
    reviewCount: 520,
    image: "/products/raspberry-pi-4.jpg",
    datasheetUrl: "https://datasheets.raspberrypi.com/rpi4/raspberry-pi-4-datasheet.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 4, pricePerUnit: 4499 },
      { minQty: 5, maxQty: null, pricePerUnit: 4299 },
    ],
    techSpecs: {
      processor: "Broadcom BCM2711, Quad-core Cortex-A72 (ARM v8) 64-bit SoC @ 1.5GHz",
      ram: "4GB LPDDR4-3200 SDRAM",
      connectivity: "2.4 GHz and 5.0 GHz IEEE 802.11ac wireless, Bluetooth 5.0, Gigabit Ethernet",
      ports: "2x USB 3.0, 2x USB 2.0, 2x micro-HDMI (up to 4kp60)",
    },
    whatsIncluded: ["1x Raspberry Pi 4 Model B 4GB Board", "1x Quick Start Guide"],
    compatibleWith: ["Raspberry Pi OS", "Ubuntu Linux", "Home Assistant", "ROS 2"],
    description: "Full desktop computer performance in a credit-card form factor. Capable of dual-display 4K output, machine learning inference, and edge robotics."
  },
  {
    id: "esp32-cam-ov2640",
    name: "ESP32-CAM WiFi + Bluetooth Board with OV2640 2MP Camera",
    category: "Development Boards",
    manufacturer: "Ai-Thinker",
    sku: "ESP32-CAM-OV2640",
    price: 549,
    originalPrice: 699,
    badge: "Vision AI",
    stock: "In Stock",
    inStockCount: 135,
    specs: "2MP OV2640 Camera Module, MicroSD Slot, Built-in Flash LED, 4MB PSRAM",
    rating: 4.7,
    reviewCount: 276,
    image: "/products/esp32-cam.jpg",
    datasheetUrl: "https://docs.ai-thinker.com/_media/esp32/docs/esp32-cam_product_specification.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 549 },
      { minQty: 10, maxQty: 49, pricePerUnit: 499 },
      { minQty: 50, maxQty: null, pricePerUnit: 449 },
    ],
    techSpecs: {
      mcu: "ESP32-S Dual Core 240MHz",
      camera: "OV2640 2-Megapixel Sensor (UXGA 1600x1200)",
      ram: "4MB External PSRAM + 520KB Internal SRAM",
      storage: "Onboard MicroSD Card Slot (up to 4GB)",
      operatingVoltage: "5V DC (at least 2A recommended)",
    },
    whatsIncluded: ["1x ESP32-CAM Development Board", "1x OV2640 Camera Module (75mm ribbon cable)"],
    compatibleWith: ["Arduino IDE", "ESP-WHO Face Recognition Framework", "Home Assistant ESPHome"],
    description: "Low-cost AI vision board capable of streaming real-time JPEG video, face recognition, and motion-triggered surveillance over Wi-Fi."
  },
  {
    id: "dht11-sensor-module",
    name: "DHT11 Digital Temperature & Humidity Sensor Module with PCB Breakout",
    category: "Sensors",
    manufacturer: "Aosong Electronics",
    sku: "SNS-DHT11-MOD",
    price: 79,
    originalPrice: 120,
    badge: "Essential",
    stock: "In Stock",
    inStockCount: 520,
    specs: "20-90% RH Humidity Range, 0-50°C Temp Range, 1-Wire Single Bus Digital Output",
    rating: 4.6,
    reviewCount: 180,
    image: "/products/dht11-trending-hd.png",
    datasheetUrl: "https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 79 },
      { minQty: 10, maxQty: 49, pricePerUnit: 69 },
      { minQty: 50, maxQty: null, pricePerUnit: 59 },
    ],
    techSpecs: {
      humidityRange: "20% to 90% RH (±5% RH accuracy)",
      tempRange: "0°C to 50°C (±2°C accuracy)",
      operatingVoltage: "3.3V to 5.5V DC",
      outputProtocol: "Single-wire digital pulse signal",
    },
    whatsIncluded: ["1x DHT11 3-Pin Sensor Breakout Module with Built-in Pullup Resistor"],
    compatibleWith: ["Arduino", "Raspberry Pi", "ESP32", "STM32"],
    description: "Factory-calibrated digital composite sensor for weather stations, smart agriculture greenhouses, and HVAC monitoring."
  },
  {
    id: "mpu6050-gyro-accelerometer",
    name: "MPU-6050 6-DOF Gyroscope and Accelerometer IMU Module (GY-521 Breakout)",
    category: "Sensors",
    manufacturer: "InvenSense",
    sku: "SNS-MPU6050-GY521",
    price: 149,
    originalPrice: 199,
    badge: "Robotics Core",
    stock: "In Stock",
    inStockCount: 380,
    specs: "3-Axis Gyro (±2000°/s), 3-Axis Accel (±16g), Built-in DMP Hardware Fusion Engine",
    rating: 4.8,
    reviewCount: 340,
    image: "/products/mpu6050.jpg",
    datasheetUrl: "https://invensense.tdk.com/wp-content/uploads/2015/02/MPU-6000-Datasheet1.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 149 },
      { minQty: 10, maxQty: 49, pricePerUnit: 129 },
      { minQty: 50, maxQty: null, pricePerUnit: 110 },
    ],
    techSpecs: {
      gyroRange: "±250, ±500, ±1000, ±2000 °/sec",
      accelRange: "±2g, ±4g, ±8g, ±16g",
      interface: "Standard I2C Bus (up to 400kHz)",
      dmp: "Digital Motion Processor onboard quaternion computation",
    },
    whatsIncluded: ["1x GY-521 MPU-6050 Sensor Board", "1x Straight & Right Angle Header Pins"],
    compatibleWith: ["Self-Balancing Robots", "Drones & Quadcopters", "Flight Controllers"],
    description: "The classic 6-axis inertial measurement unit (IMU) used in robotic balance, quadcopter stabilizers, and VR gesture sensing."
  },
  {
    id: "bme280-sensor-module",
    name: "BME280 Precision Digital Humidity, Pressure & Temperature Sensor",
    category: "Sensors",
    manufacturer: "Bosch Sensortec",
    sku: "SNS-BME280-I2C",
    price: 349,
    originalPrice: 450,
    badge: "High Precision",
    stock: "In Stock",
    inStockCount: 160,
    specs: "300-1100 hPa Barometric Pressure, -40 to +85°C Temp, ±3% Humidity, I2C/SPI",
    rating: 4.9,
    reviewCount: 122,
    image: "/products/bme280.jpg",
    datasheetUrl: "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 349 },
      { minQty: 10, maxQty: 49, pricePerUnit: 319 },
      { minQty: 50, maxQty: null, pricePerUnit: 289 },
    ],
    techSpecs: {
      pressureRange: "300 to 1100 hPa (equiv. to +9000m to -500m altitude)",
      tempAccuracy: "±0.5°C @ 25°C",
      humidityAccuracy: "±3% RH",
      interface: "I2C (0x76/0x77) and SPI 4-wire",
    },
    whatsIncluded: ["1x BME280 Breakout Module", "1x 6-Pin Male Header Strip"],
    compatibleWith: ["Altimeter navigation", "High altitude weather balloons", "Micro-climate logging"],
    description: "Ultra-compact environmental sensor combining barometric altimeter, digital hygrometer, and precision temperature sensing."
  },
  {
    id: "l298n-motor-driver-module",
    name: "L298N Dual H-Bridge DC Stepper Motor Driver Module (2A Peak)",
    category: "Motors",
    manufacturer: "STMicroelectronics",
    sku: "DRV-L298N-DUAL",
    price: 179,
    originalPrice: 249,
    badge: "High Power",
    stock: "In Stock",
    inStockCount: 310,
    specs: "Dual H-Bridge, 5V-35V Drive Voltage, 2A Continuous per channel, Large Aluminum Heatsink",
    rating: 4.7,
    reviewCount: 312,
    image: "/products/l298n.jpg",
    datasheetUrl: "https://www.st.com/resource/en/datasheet/l298.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 179 },
      { minQty: 10, maxQty: 49, pricePerUnit: 159 },
      { minQty: 50, maxQty: null, pricePerUnit: 139 },
    ],
    techSpecs: {
      driverChip: "ST L298N High Voltage Dual Full-Bridge Driver",
      motorVoltage: "5V to 35V DC",
      peakCurrent: "2A per Bridge (3A Peak instantaneous)",
      logicVoltage: "5V (Onboard 78M05 linear regulator)",
    },
    whatsIncluded: ["1x L298N Dual Motor Driver Board with Screw Terminals and Heatsink"],
    compatibleWith: ["4WD Robot Chassis", "Bipolar Stepper Motors", "PWM Speed Control"],
    description: "Rugged motor controller board capable of driving two independent DC motors or one 4-wire bipolar stepper motor up to 35V."
  },
  {
    id: "sg90-micro-servo-motor",
    name: "TowerPro SG90 9g Micro Servo Motor 180 Degree",
    category: "Motors",
    manufacturer: "TowerPro",
    sku: "MOT-SG90-180",
    price: 119,
    originalPrice: 160,
    badge: "Lightweight",
    stock: "In Stock",
    inStockCount: 420,
    specs: "1.8 kg-cm Torque, 0.1s/60° Speed, 9g Weight, 4.8V-6V Operating Range",
    rating: 4.6,
    reviewCount: 240,
    image: "/products/sg90.jpg",
    datasheetUrl: "http://www.towerpro.com.tw/product/sg90-7/",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 119 },
      { minQty: 10, maxQty: 49, pricePerUnit: 105 },
      { minQty: 50, maxQty: null, pricePerUnit: 89 },
    ],
    techSpecs: {
      weight: "9 grams",
      stallTorque: "1.8 kg/cm (4.8V) - 2.0 kg/cm (6.0V)",
      operatingSpeed: "0.10 sec/60 degrees (4.8V)",
      rotationAngle: "180° Positional Control via PWM",
    },
    whatsIncluded: ["1x SG90 Micro Servo Motor", "3x Servo Horns (Cross, Single, Double)", "3x Mounting Screws"],
    compatibleWith: ["RC Airplanes", "Robotic Grippers & Arms", "Pan-Tilt Camera Mounts"],
    description: "Compact, featherweight servo motor widely used in student engineering projects, robotic arms, and camera pan-tilt mechanisms."
  },
  {
    id: "nema17-stepper-motor",
    name: "NEMA 17 Bipolar Stepper Motor 42BYGH (1.7A 45Ncm High Torque)",
    category: "Motors",
    manufacturer: "StepperOnline",
    sku: "MOT-NEMA17-42BYGH",
    price: 890,
    originalPrice: 1150,
    badge: "CNC Grade",
    stock: "In Stock",
    inStockCount: 95,
    specs: "1.8° Step Angle (200 Steps/Rev), 45Ncm Holding Torque, 1.7A per Phase, 4-Wire JST",
    rating: 4.9,
    reviewCount: 94,
    image: "/products/nema17-trending-hd.png",
    datasheetUrl: "https://www.omc-stepperonline.com/download/17HS19-2004S1.pdf",
    volumeTiers: [
      { minQty: 1, maxQty: 4, pricePerUnit: 890 },
      { minQty: 5, maxQty: 19, pricePerUnit: 820 },
      { minQty: 20, maxQty: null, pricePerUnit: 750 },
    ],
    techSpecs: {
      stepAngle: "1.8 deg (200 steps per rotation)",
      holdingTorque: "45 N.cm (64 oz.in)",
      ratedCurrent: "1.7 A / Phase",
      shaftDiameter: "5mm D-Cut Shaft",
    },
    whatsIncluded: ["1x NEMA 17 Stepper Motor", "1x 1-Meter 4-Pin Dupont Cable"],
    compatibleWith: ["3D Printers (Ender 3, Voron)", "CNC Routers", "Robotic XY Plotters"],
    description: "Heavy-duty bipolar stepper motor with high holding torque. The industry standard actuator for precision 3D printer axes and CNC machines."
  },
  {
    id: "pcb-2layer-custom-fab",
    name: "Custom 2-Layer FR-4 PCB Fabrication (Instant Gerber Quote)",
    category: "Passives & Connectors",
    manufacturer: "Partsly Fab Labs",
    sku: "FAB-PCB-2L-FR4",
    price: 499,
    originalPrice: 799,
    badge: "24h Express",
    stock: "In Stock",
    inStockCount: 999,
    specs: "TG130-140 FR-4, HASL Lead-Free, 1oz Copper, Solder Mask in Green/Blue/Black/Red/White",
    rating: 4.9,
    reviewCount: 168,
    image: "/products/pcb-fab.jpg",
    datasheetUrl: "/pcb",
    volumeTiers: [
      { minQty: 5, maxQty: 9, pricePerUnit: 499 },
      { minQty: 10, maxQty: 49, pricePerUnit: 399 },
      { minQty: 50, maxQty: null, pricePerUnit: 299 },
    ],
    techSpecs: {
      material: "High Grade TG140 FR-4 Fiberglass",
      layers: "2 Layers (Top & Bottom Signal)",
      copperThickness: "1 oz (35um)",
      minTrackSpacing: "5 mil / 5 mil (0.127mm)",
    },
    whatsIncluded: ["Custom Manufactured PCB Pack", "Full E-Test & Flying Probe Inspection Certificate"],
    compatibleWith: ["KiCad", "Altium Designer", "Eagle", "EasyEDA"],
    description: "Professional industrial PCB manufacturing. Upload your Gerber ZIP archive for automated DFM design checks and 24-hour turnaround."
  },
  {
    id: "petg-filament-1kg",
    name: "Partsly Pro 1.75mm PETG 3D Printer Filament (1kg Spool Vacuum Sealed)",
    category: "3D Printing",
    manufacturer: "Partsly Materials",
    sku: "FIL-PETG-175-BLK",
    price: 1199,
    originalPrice: 1499,
    badge: "Engineering Grade",
    stock: "In Stock",
    inStockCount: 85,
    specs: "1.75mm Diameter (±0.02mm Tolerance), High Toughness, Chemical & UV Resistant",
    rating: 4.8,
    reviewCount: 88,
    image: "/products/petg-filament.jpg",
    datasheetUrl: "/3d-printing",
    volumeTiers: [
      { minQty: 1, maxQty: 9, pricePerUnit: 1199 },
      { minQty: 10, maxQty: 49, pricePerUnit: 1099 },
      { minQty: 50, maxQty: null, pricePerUnit: 999 },
    ],
    techSpecs: {
      diameter: "1.75 mm ± 0.02 mm",
      nozzleTemp: "230°C - 250°C",
      bedTemp: "70°C - 90°C",
      weight: "1.0 kg (2.2 lbs Net Spool)",
    },
    whatsIncluded: ["1x 1kg Vacuum Sealed PETG Spool with Desiccant & Resealable Zip Bag"],
    compatibleWith: ["FDM 3D Printers (Bambu Lab, Creality Ender, Prusa MK4, Voron)"],
    description: "High-impact strength, chemical-resistant PETG engineered for functional robot chassis, outdoor sensor housings, and drone brackets."
  }
];

export function getProductById(id: string): ComponentItem | undefined {
  return COMPONENTS_CATALOG.find((item) => item.id === id);
}

export function calculateTierPrice(product: ComponentItem, quantity: number): number {
  if (!product.volumeTiers || product.volumeTiers.length === 0) return product.price;
  const tier = product.volumeTiers.find(
    (t) => quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty)
  );
  return tier ? tier.pricePerUnit : product.price;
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
    const matchesCategory = category === "All Categories" || item.category === category;
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(query.toLowerCase()) ||
      item.sku.toLowerCase().includes(query.toLowerCase()) ||
      item.specs.toLowerCase().includes(query.toLowerCase());
    const matchesPrice = item.price >= minPrice && item.price <= maxPrice;
    const matchesStock = !inStockOnly || item.inStockCount > 0;
    const matchesRating = item.rating >= minRating;

    return matchesCategory && matchesQuery && matchesPrice && matchesStock && matchesRating;
  });

  if (sortBy === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "newest") {
    result.sort((a, b) => b.inStockCount - a.inStockCount);
  }

  return result;
}
