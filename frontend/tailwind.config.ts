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
        // "Lamplit Night" theme — values live in CSS variables (globals.css)
        // so the whole app re-skins at the token layer. Semantics on dark:
        //   navy  -> ink (primary text / light pills)
        //   slate -> body text          muted -> secondary text
        //   gold  -> the lamp glow      cream -> deep (text on light pills)
        brand: {
          navy: "var(--ink)",
          gold: "var(--gold)",
          cream: "var(--deep)",
          slate: "var(--body)",
          muted: "var(--muted)",
        },
        // Category colours, lifted for dark backgrounds.
        category: {
          prayer: "#5B8DEF",
          youth: "#F58A4B",
          mission: "#4BC37B",
          health: "#3BBFB2",
          stewardship: "#E0B14C",
          family: "#A78BFA",
          education: "#F07178",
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
        // Night shadows: deep ambient dark + a hairline of moonlight on top.
        glass: "0 10px 34px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.06)",
        "glass-lg": "0 24px 60px -16px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255,255,255,0.07)",
        soft: "0 6px 18px -8px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
        "soft-inset": "inset 0 2px 8px rgba(0,0,0,0.5)",
        // The lamp: warm gold halo for primary actions / active states.
        lamp: "0 0 18px rgba(229,186,94,0.4), 0 6px 20px -6px rgba(229,186,94,0.35)",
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
