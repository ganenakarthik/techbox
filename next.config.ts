import type { NextConfig } from "next";
import path from "path";
import { withSentryConfig } from "@sentry/nextjs/config";

// Note: Content-Security-Policy is dynamically generated with per-request
// cryptographic nonces inside src/middleware.ts. Static assets use sandbox policies.

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: path.resolve(__dirname),
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "5.imimg.com",
      },
    ],
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: "/products/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/brand/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/avatars/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=(), browsing-topics=()",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/services/pcb",
        destination: "/pcb",
        permanent: true,
      },
      {
        source: "/services/3d-printing",
        destination: "/3d-printing",
        permanent: true,
      },
      {
        source: "/services/3dprinting",
        destination: "/3d-printing",
        permanent: true,
      },
      {
        source: "/services/sourcing",
        destination: "/sourcing",
        permanent: true,
      },
      {
        source: "/services/build",
        destination: "/build",
        permanent: true,
      },
      {
        source: "/services",
        destination: "/build",
        permanent: true,
      },
      {
        source: "/products/towerpro-sg90-micro-servo-motor-9g",
        destination: "/catalog?q=SG90",
        permanent: true,
      },
      {
        source: "/products",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/products/:id((?!.*\\.(?:jpg|jpeg|png|webp|avif|svg|gif)$).*)",
        destination: "/product/:id",
        permanent: true,
      },
      {
        source: "/projects/:path+",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/shop",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/shop/:path*",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/store",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/categories",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/category",
        destination: "/catalog",
        permanent: true,
      },
      {
        source: "/cancellation",
        destination: "/returns",
        permanent: true,
      },
      {
        source: "/shipping-policy",
        destination: "/shipping",
        permanent: true,
      },
      {
        source: "/payment-info",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/account/orders",
        destination: "/orders",
        permanent: true,
      },
      {
        source: "/services/documents",
        destination: "/sourcing",
        permanent: true,
      },
      {
        source: "/services/prototypes",
        destination: "/build",
        permanent: true,
      },
      {
        source: "/maintenance",
        destination: "/",
        permanent: true,
      },
      {
        source: "/maintenance/:path*",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: true,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
});

if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
