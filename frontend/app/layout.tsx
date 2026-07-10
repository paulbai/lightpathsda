import type { Metadata, Viewport } from "next";

import { inter, lora } from "@/app/fonts";
import { Providers } from "@/components/providers/Providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "LightPath SDA — Study by the lamp of His Word",
  description:
    "A scripture-grounded Seventh-day Adventist study companion. No account needed.",
  manifest: "/manifest.json",
  applicationName: "LightPath SDA",
  appleWebApp: { capable: true, title: "LightPath SDA", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#1B2A4A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // Edge-to-edge on notch/home-indicator phones; safe-area padding is applied
  // where it matters (mobile nav, chat input).
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="font-sans antialiased text-brand-slate">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
