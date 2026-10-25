import { NextResponse } from "next/server";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { getOrdersFromDB } from "@/lib/neon";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();
    const query = String(message || "").trim().toLowerCase();

    if (!query) {
      return NextResponse.json({
        reply: "Hello! I'm Rex, your Partsly hardware engineering assistant. What are you building today?",
      });
    }

    // 1. Order Status check
    if (query.includes("order") || query.includes("status") || query.includes("track")) {
      const session = await getSessionUser(req);
      if (session) {
        const orders = await getOrdersFromDB(session.user.email);
        if (orders.length > 0) {
          const latest = orders[0];
          return NextResponse.json({
            reply: `Found your latest order #${latest.id} placed on ${new Date(latest.createdAt).toLocaleDateString("en-IN")}. Current status is: [${latest.status}]. Total: ₹${latest.grandTotal}.`,
            suggestions: ["Track another order", "View components in catalog", "Ask about pinouts"],
          });
        }
      }
      return NextResponse.json({
        reply: "To check your order status, please sign in with your email or mobile number, or head to the Orders & Account tab.",
        suggestions: ["Sign In", "Browse Microcontrollers", "Explore Projects"],
      });
    }

    // 2. Component Search in catalog
    const matchedProducts = COMPONENTS_CATALOG.filter((p) => {
      return (
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.specs.toLowerCase().includes(query) ||
        p.manufacturer.toLowerCase().includes(query)
      );
    }).slice(0, 3);

    if (matchedProducts.length > 0) {
      const productList = matchedProducts
        .map((p) => `• **${p.name}** (₹${p.price}) — ${p.specs}`)
        .join("\n");
      return NextResponse.json({
        reply: `Here are the top components matching "${query}" in our stock:\n\n${productList}\n\nWould you like me to add one of these directly to your cart or compare pinouts?`,
        products: matchedProducts,
        suggestions: matchedProducts.map((p) => `Add ${p.name.split(" ")[0]} to cart`),
      });
    }

    // 3. Project recommendations
    if (query.includes("project") || query.includes("build") || query.includes("idea")) {
      return NextResponse.json({
        reply: "Here are 3 trending maker projects you can build right now:\n\n1. **Smart Home Environmental Monitor** (ESP32 + BME280 + OLED Display)\n2. **Obstacle-Avoiding Robot Rover** (Arduino Uno + L298N Motor Driver + HC-SR04 + SG90 Servo)\n3. **IoT Smart Plant Watering Station** (Raspberry Pi Pico W + Soil Moisture Sensor + 5V Relay)\n\nWhich project would you like the full component BOM checklist for?",
        suggestions: ["Smart Home Monitor BOM", "Obstacle Robot Rover BOM", "Smart Plant Monitor BOM"],
      });
    }

    // 4. Pinouts & Technical specs
    if (query.includes("pin") || query.includes("gpio") || query.includes("voltage") || query.includes("spec")) {
      return NextResponse.json({
        reply: "The **ESP32 Dev Board** features 38 pins operating at 3.3V logic (VIN takes 5V via Micro-USB). It includes 3x UART, 2x SPI, 2x I2C (Default GPIO21 SDA, GPIO22 SCL), 16x PWM channels, and 12-bit ADC on GPIO32-39. Note: GPIO6-11 are connected to internal SPI Flash and should not be used as general I/O.",
        suggestions: ["View ESP32 Datasheet", "Compare with Raspberry Pi Pico", "ESP32 Camera Specs"],
      });
    }

    // Default intelligent guidance
    return NextResponse.json({
      reply: `I can help you select the exact hardware for your project. We stock authentic Espressif ESP32s, Arduino boards, Raspberry Pi SBCs, precision sensors, stepper motors, and provide 2-layer PCB custom fabrication with instant 48hr delivery.\n\nTry asking me: "Recommend a microcontroller for Wi-Fi IoT" or "What components do I need for a robot rover?"`,
      suggestions: ["Recommend a Wi-Fi microcontroller", "Sensors for temperature and pressure", "How to quote a custom PCB"],
    });
  } catch (error: any) {
    return NextResponse.json({
      reply: "I am recalibrating my sensors. Please ask again in a moment!",
      error: error.message,
    });
  }
}
