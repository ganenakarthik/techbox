const sharp = require('sharp');
const path = require('path');

async function createOgImage() {
  const width = 1200;
  const height = 630;

  // Resize Partsly logo to 64x64
  const logoBuffer = await sharp('public/brand/partsly-logo.png')
    .resize(64, 64, { fit: 'contain' })
    .toBuffer();

  const svgText = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Subtle warm gradient for cards -->
        <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#FAF8F5" />
        </linearGradient>
        <linearGradient id="orangeAccent" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FF6A00" />
          <stop offset="100%" stop-color="#FF8C38" />
        </linearGradient>
        <!-- Engineering Grid Pattern -->
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F0ECE4" stroke-width="1" />
        </pattern>
      </defs>

      <!-- Crisp Clean White & Warm Ivory Canvas -->
      <rect width="100%" height="100%" fill="#FFFFFF" />
      <rect width="100%" height="100%" fill="url(#grid)" />
      
      <!-- Subtle Brand Accent Bars -->
      <rect x="0" y="0" width="100%" height="8" fill="url(#orangeAccent)" />
      <rect x="0" y="622" width="100%" height="8" fill="#111827" />

      <!-- Left Side: Brand Story & Value Proposition -->
      <g transform="translate(80, 75)">
        <!-- Small Category Pill -->
        <rect x="0" y="0" width="375" height="32" rx="16" fill="#FFF0E4" stroke="#FF6A00" stroke-opacity="0.3" stroke-width="1" />
        <circle cx="16" cy="16" r="4" fill="#FF6A00" />
        <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="11" fill="#FF6A00" letter-spacing="1.2" x="28" y="20">
          INDIA'S HARDWARE PROCUREMENT DESK
        </text>

        <!-- Brand Wordmark Row -->
        <g transform="translate(80, 92)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="44" fill="#111827" letter-spacing="-1.5">Partsly<tspan fill="#FF6A00">.</tspan></text>
        </g>

        <!-- Main Headline -->
        <g transform="translate(0, 165)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="46" fill="#111827" letter-spacing="-1.8">
            <tspan x="0" dy="0">All Electronic Components,</tspan>
            <tspan x="0" dy="56">PCB &amp; 3D Printing</tspan>
            <tspan x="0" dy="56" fill="#FF6A00">In One Place.</tspan>
          </text>
        </g>

        <!-- Description Paragraph -->
        <g transform="translate(0, 355)">
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="20" fill="#4B5563">
            228+ genuine parts. Express shipping across India. GST bill.
          </text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="400" font-size="15" fill="#9CA3AF" y="28">
            Verified Microcontrollers &#8226; Sensors &#8226; Passives &#8226; Rapid Prototyping
          </text>
        </g>

        <!-- Trust Chips Row -->
        <g transform="translate(0, 440)">
          <!-- Chip 1 -->
          <rect x="0" y="0" width="175" height="38" rx="19" fill="#FAF8F5" stroke="#E5E0D8" stroke-width="1.5" />
          <circle cx="20" cy="19" r="6" fill="#10B981" />
          <path d="M17 19 L19 21 L23 17" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="13" fill="#111827" x="34" y="24">100% Genuine</text>

          <!-- Chip 2 -->
          <rect x="190" y="0" width="180" height="38" rx="19" fill="#FAF8F5" stroke="#E5E0D8" stroke-width="1.5" />
          <circle cx="210" cy="19" r="6" fill="#FF6A00" />
          <path d="M207 19 L209 21 L213 17" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="13" fill="#111827" x="224" y="24">Express Shipping</text>

          <!-- Chip 3 -->
          <rect x="385" y="0" width="160" height="38" rx="19" fill="#FAF8F5" stroke="#E5E0D8" stroke-width="1.5" />
          <circle cx="405" cy="19" r="6" fill="#3B82F6" />
          <path d="M402 19 L404 21 L408 17" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="13" fill="#111827" x="419" y="24">GST Invoicing</text>
        </g>
      </g>

      <!-- Right Side: 4-Pillar Platform Bento Showcase (No Single Part, Whole Ecosystem) -->
      <g transform="translate(680, 85)">
        <!-- Outer Frame -->
        <rect x="0" y="0" width="440" height="460" rx="28" fill="#FAF8F5" stroke="#E5E0D8" stroke-width="1.5" />

        <!-- Header inside card -->
        <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="13" fill="#9CA3AF" letter-spacing="1" x="30" y="42">
          ENGINEERING CAPABILITIES
        </text>

        <!-- Pillar 1: Electronic Components -->
        <g transform="translate(25, 60)">
          <rect x="0" y="0" width="390" height="85" rx="18" fill="#FFFFFF" stroke="#E5E0D8" stroke-width="1" />
          <rect x="18" y="20" width="45" height="45" rx="12" fill="#FFF0E4" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="22" fill="#FF6A00" x="31" y="50">&#9889;</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="16" fill="#111827" x="78" y="38">Electronic Components</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="12" fill="#6B7280" x="78" y="58">228+ MCUs, Sensors, Wireless &amp; Passives</text>
        </g>

        <!-- Pillar 2: Custom PCB Studio -->
        <g transform="translate(25, 155)">
          <rect x="0" y="0" width="390" height="85" rx="18" fill="#FFFFFF" stroke="#E5E0D8" stroke-width="1" />
          <rect x="18" y="20" width="45" height="45" rx="12" fill="#ECFDF5" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20" fill="#10B981" x="30" y="49">&#9638;</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="16" fill="#111827" x="78" y="38">Custom PCB Fabrication</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="12" fill="#6B7280" x="78" y="58">FR4 Multi-Layer Prototyping &amp; Gerber Checks</text>
        </g>

        <!-- Pillar 3: Precision 3D Printing -->
        <g transform="translate(25, 250)">
          <rect x="0" y="0" width="390" height="85" rx="18" fill="#FFFFFF" stroke="#E5E0D8" stroke-width="1" />
          <rect x="18" y="20" width="45" height="45" rx="12" fill="#EFF6FF" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20" fill="#3B82F6" x="30" y="49">&#9000;</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="16" fill="#111827" x="78" y="38">Precision 3D Printing Lab</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="12" fill="#6B7280" x="78" y="58">FDM, SLA &amp; SLS Custom Device Enclosures</text>
        </g>

        <!-- Pillar 4: Volume BOM Sourcing -->
        <g transform="translate(25, 345)">
          <rect x="0" y="0" width="390" height="85" rx="18" fill="#FFFFFF" stroke="#E5E0D8" stroke-width="1" />
          <rect x="18" y="20" width="45" height="45" rx="12" fill="#FEF3C7" />
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="20" fill="#D97706" x="31" y="49">&#9776;</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="16" fill="#111827" x="78" y="38">Volume BOM Sourcing</text>
          <text font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="12" fill="#6B7280" x="78" y="58">Franchised Distributor Direct Sourcing Desk</text>
        </g>
      </g>
    </svg>
  `);

  await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    }
  })
  .composite([
    { input: svgText, top: 0, left: 0 },
    { input: logoBuffer, top: 125, left: 80 }
  ])
  .png({ quality: 92, compressionLevel: 8 })
  .toFile('public/og-image.png');

  // Also create optimized progressive JPEG for WhatsApp instant scraping
  await sharp('public/og-image.png')
    .jpeg({ quality: 88, progressive: true })
    .toFile('public/og-image.jpg');

  console.log('SUCCESS: White-themed multi-capability og-image.png and og-image.jpg generated.');
}

createOgImage().catch(console.error);


createOgImage().catch(console.error);
