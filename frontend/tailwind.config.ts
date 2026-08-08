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
        // "Morning Mercies" theme — pastel dawn. Values are RGB triplets in
        // CSS variables (globals.css) so Tailwind alpha modifiers work
        // (bg-brand-navy/10 etc.). Semantics:
        //   navy  -> ink (deep lagoon text / solid pills)
        //   slate -> body text          muted -> secondary text
        //   gold  -> the lamp: FILLS AND GLOWS ONLY (2:1 on cream — never text)
        //   amber -> the lamp's ink: gold-family text and icons on light
        //   cream -> text on ink/gold pills
        brand: {
          navy: "rgb(var(--ink) / <alpha-value>)",
          gold: "rgb(var(--gold) / <alpha-value>)",
          amber: "rgb(var(--amber) / <alpha-value>)",
          cream: "rgb(var(--deep) / <alpha-value>)",
          slate: "rgb(var(--body) / <alpha-value>)",
          muted: "rgb(var(--muted) / <alpha-value>)",
        },
        // The pastel accent family (Nectarine / Pêche / Menthe / Lagune).
        pastel: {
          rose: "#D7897F",
          peach: "#F9B95C",
          mint: "#96C7B3",
          lagoon: "#6398A9",
        },
        // Calendar categories. Same two-part system as the feature tiles: the
        // DEFAULT is the pastel used as a fill/tint, `-ink` is the deep partner
        // used for any text or dot on a light surface. The pastels are
        // mid-tone, so they never carry text themselves.
        category: {
          prayer: { DEFAULT: "#5F82C4", ink: "#3C5A96" },
          youth: { DEFAULT: "#DE8A50", ink: "#9A5220" },
          mission: { DEFAULT: "#569A79", ink: "#2E6B50" },
          health: { DEFAULT: "#4E9D95", ink: "#2B6B65" },
          stewardship: { DEFAULT: "#C29441", ink: "#8A621D" },
          family: { DEFAULT: "#9A7FBB", ink: "#6A4C8C" },
          education: { DEFAULT: "#CB7B76", ink: "#93463F" },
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
        // Morning shadows: layered, colour-tinted (lagoon depth + a whisper
        // of rose) — never flat grey.
        glass:
          "0 6px 24px -8px rgba(99,152,169,0.20), 0 2px 8px -2px rgba(215,137,127,0.10), inset 0 1px 0 rgba(255,255,255,0.85)",
        "glass-lg":
          "0 18px 48px -14px rgba(99,152,169,0.30), 0 6px 16px -6px rgba(215,137,127,0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
        soft: "0 4px 14px -6px rgba(99,152,169,0.24), inset 0 1px 0 rgba(255,255,255,0.9)",
        "soft-inset": "inset 0 2px 6px rgba(74,106,118,0.14)",
        // The lamp: warm amber halo for primary actions / active states.
        lamp: "0 0 16px rgba(232,166,67,0.3), 0 6px 20px -6px rgba(232,166,67,0.4)",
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
