/**
 * Self-hosted fonts (Technical Architecture invariant #8 — never a CDN).
 * Files live in /public/fonts and are bundled & served from our own origin via
 * next/font/local. Lora = display/headings, Inter = body/UI.
 */
import localFont from "next/font/local";

export const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../public/fonts/inter-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/inter-500.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/inter-600.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/inter-700.woff2", weight: "700", style: "normal" },
  ],
});

export const lora = localFont({
  variable: "--font-lora",
  display: "swap",
  src: [
    { path: "../public/fonts/lora-500.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/lora-600.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/lora-700.woff2", weight: "700", style: "normal" },
  ],
});
