import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        partsly: {
          orange: "#FF6A00",
          "orange-secondary": "#FF8A24",
          "orange-accent": "#FFA24C",
          "orange-soft": "#FFF0E4",
          "orange-subtle": "#FFF7F0",
          "orange-glow": "rgba(255, 106, 0, 0.28)",
          white: "#FFFFFF",
          text: "#171717",
          "text-secondary": "#525252",
          "text-light": "#737373",
          border: "rgba(23, 23, 23, 0.08)",
          "border-orange": "rgba(255, 106, 0, 0.25)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        heading: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        display: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        space: ["var(--font-space-grotesk)", "Space Grotesk", "sans-serif"],
        jetbrains: ["var(--font-jetbrains-mono)", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        "orange-button": "0 6px 22px -2px rgba(255, 106, 0, 0.4)",
        "orange-glow": "0 0 35px -5px rgba(255, 106, 0, 0.45)",
        "orange-hover": "0 18px 40px -8px rgba(255, 106, 0, 0.22), 0 4px 14px -2px rgba(23, 23, 23, 0.05)",
        "card-soft": "0 8px 30px -4px rgba(23, 23, 23, 0.06), 0 2px 6px -1px rgba(255, 106, 0, 0.04)",
      },
      borderRadius: {
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
