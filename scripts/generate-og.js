const sharp = require('sharp');
const path = require('path');

async function createOgImage() {
  const width = 1200;
  const height = 630;

  // Resize ESP32 component to 480x480
  const esp32Buffer = await sharp('public/products/esp32-clean.png')
    .resize(480, 480, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  // Resize Partsly logo to 56x56
  const logoBuffer = await sharp('public/brand/partsly-logo.png')
    .resize(56, 56, { fit: 'contain' })
    .toBuffer();

  const svgText = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="orangeGlow" cx="75%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#FF6B35" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="ambientTop" cx="20%" cy="15%" r="45%">
          <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#FF6B35" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Background rect -->
      <rect width="100%" height="100%" fill="#0D0E11" />
      <rect width="100%" height="100%" fill="url(#orangeGlow)" />
      <rect width="100%" height="100%" fill="url(#ambientTop)" />

      <!-- Left Text Content -->
      <g transform="translate(80, 110)">
        <!-- Logo Wordmark Row -->
        <g transform="translate(70, 42)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="38" fill="#FFFFFF" letter-spacing="-1">Partsly<tspan fill="#FF6B35">.</tspan></text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#A1A1AA" letter-spacing="1.5" x="155" y="-12">HARDWARE PROCURE DESK</text>
        </g>

        <!-- Main Headline -->
        <g transform="translate(0, 130)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="44" fill="#FFFFFF" letter-spacing="-1.5">
            <tspan x="0" dy="0">All Electronic Components</tspan>
            <tspan x="0" dy="56" fill="#FF6B35">In One Place.</tspan>
          </text>
        </g>

        <!-- Description Paragraph -->
        <g transform="translate(0, 270)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="20" fill="#D4D4D8">
            228+ genuine parts. Same day dispatch. GST bill.
          </text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="400" font-size="15" fill="#71717A" y="30">
            Express Hyderabad dispatch • Microcontrollers • Sensors • PCB Fab
          </text>
        </g>

        <!-- Trust Chips Row -->
        <g transform="translate(0, 355)">
          <rect x="0" y="0" width="165" height="38" rx="19" fill="#1C1E22" stroke="#2D3036" stroke-width="1" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#10B981" x="18" y="24">100% Genuine</text>

          <rect x="180" y="0" width="180" height="38" rx="19" fill="#1C1E22" stroke="#2D3036" stroke-width="1" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#FF6B35" x="200" y="24">Same-Day Dispatch</text>

          <rect x="375" y="0" width="145" height="38" rx="19" fill="#1C1E22" stroke="#2D3036" stroke-width="1" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="13" fill="#38BDF8" x="395" y="24">GST Invoicing</text>
        </g>
      </g>
    </svg>
  `);

  await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 13, g: 14, b: 17, alpha: 1 }
    }
  })
  .composite([
    { input: svgText, top: 0, left: 0 },
    { input: logoBuffer, top: 110, left: 80 },
    { input: esp32Buffer, top: 75, left: 660 }
  ])
  .png({ quality: 90, compressionLevel: 8 })
  .toFile('public/og-image.png');

  // Also create optimized progressive JPEG for WhatsApp instant scraping
  await sharp('public/og-image.png')
    .jpeg({ quality: 86, progressive: true })
    .toFile('public/og-image.jpg');

  console.log('SUCCESS: og-image.png and og-image.jpg generated.');
}

createOgImage().catch(console.error);
