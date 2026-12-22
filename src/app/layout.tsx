import React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Manrope, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { StoreShell } from "@/components/layout/StoreShell";
import { Analytics as GoogleAnalytics } from "@/components/Analytics";
import { SITE_SEO_KEYWORDS } from "@/lib/seoKeywords";
import { HOMEPAGE_SEO } from "@/lib/productSeo";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-manrope",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FF6A00",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://partsly.in"),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  title: HOMEPAGE_SEO.title,
  description: HOMEPAGE_SEO.description,
  keywords: SITE_SEO_KEYWORDS,
  openGraph: {
    title: HOMEPAGE_SEO.ogTitle,
    description: HOMEPAGE_SEO.ogDescription,
    url: "https://partsly.in",
    siteName: "Partsly",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://partsly.in/og-image.png",
        width: 1200,
        height: 630,
        alt: HOMEPAGE_SEO.ogTitle,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOMEPAGE_SEO.ogTitle,
    description: HOMEPAGE_SEO.ogDescription,
    images: ["https://partsly.in/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon.png?v=2", type: "image/png" },
      { url: "/icon.png?v=2", type: "image/png" },
      { url: "/brand/partsly-logo.png?v=2", type: "image/png" },
      { url: "/pa-logo.png?v=2", type: "image/png" },
    ],
    shortcut: ["/favicon.ico?v=2"],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
  other: {
    "geo.region": "IN-TG",
    "geo.placename": "Hyderabad",
    "geo.position": "17.4483;78.3915",
    "ICBM": "17.4483, 78.3915",
  },
};

const businessProfileJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": "https://partsly.in/#business",
      "name": "Partsly Technologies",
      "alternateName": "Partsly",
      "url": "https://partsly.in",
      "logo": "https://partsly.in/brand/partsly-logo.png?v=2",
      "image": "https://partsly.in/og-image.png",
      "description": "India's premier engineering hardware procurement desk and on-demand rapid prototyping lab. Sourcing authentic microcontrollers, sensors, drones, HMI displays, custom PCB fabrication, and 3D printing.",
      "email": "karthik@partsly.in",
      "telephone": "+91-8247751290",
      "priceRange": "₹15 - ₹8,50,000",
      "currenciesAccepted": "INR",
      "paymentAccepted": "UPI, Credit Card, Debit Card, NetBanking",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Hyderabad",
        "addressRegion": "Telangana",
        "addressCountry": "IN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 17.385,
        "longitude": 78.4867
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      ],
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "sameAs": [
        "https://x.com/partsly_",
        "https://www.linkedin.com/in/partsly-in-9b26a3446",
        "https://www.instagram.com/partsly.in"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://partsly.in/#website",
      "url": "https://partsly.in",
      "name": "Partsly",
      "description": "Hardware Procurement & On-Demand Manufacturing Desk",
      "publisher": {
        "@id": "https://partsly.in/#business"
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://partsly.in/catalog?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  ]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#FFFFFF] text-[#171717] font-sans antialiased selection:bg-[#FF6A00]/20 selection:text-[#FF6A00]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(businessProfileJsonLd),
          }}
        />
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <div className="pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0">
                <StoreShell>{children}</StoreShell>
              </div>
              {/* Production Web Analytics */}
              <GoogleAnalytics />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
