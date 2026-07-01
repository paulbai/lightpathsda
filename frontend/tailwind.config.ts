import type { Config } from "tailwindcss";

/**
 * Design tokens — Technical Architecture §5.7.
 * Brand palette (navy / gold / cream / slate / muted) + the 7 calendar
 * category colours. Fonts are the self-hosted Lora (display) + Inter (body),
 * exposed as CSS variables by app/fonts.ts.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#1B2A4A", // Primary
          gold: "#C9A84C", // Accent — lamp imagery (Psalm 119:105)
          cream: "#F8F4ED", // Background
          slate: "#4A5568", // Body text
          muted: "#8A94A6", // Secondary text
        },
        category: {
          prayer: "#2563EB",
          youth: "#EA580C",
          mission: "#16A34A",
          health: "#0D9488",
          stewardship: "#CA8A04",
          family: "#7C3AED",
          education: "#DC2626",
        },
      },
      fontFamily: {
        // Body / UI
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        // Headings — Lora
        display: ["var(--font-lora)", "Georgia", "serif"],
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.25rem",
      },
      boxShadow: {
        // Soft, layered shadows for the frosted-glass / soft-UI treatment.
        glass: "0 8px 32px -8px rgba(27, 42, 74, 0.18)",
        "glass-lg": "0 20px 50px -12px rgba(27, 42, 74, 0.28)",
        // Neumorphic press (subtle inner highlight + shadow).
        soft: "0 6px 16px -6px rgba(27,42,74,0.20), inset 0 1px 0 rgba(255,255,255,0.55)",
        "soft-inset":
          "inset 2px 2px 6px rgba(27,42,74,0.12), inset -2px -2px 6px rgba(255,255,255,0.7)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "equalize": {
          "0%, 100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease both",
        equalize: "equalize 1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
