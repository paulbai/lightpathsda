import type { Metadata, Viewport } from "next";

import { inter, lora } from "@/app/fonts";
import { Providers } from "@/components/providers/Providers";
import "@/styles/globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
const DESCRIPTION =
  "Scripture-grounded answers, the Bible offline, and your Sabbath companion. No account needed.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LightPath SDA — Study by the lamp of His Word",
    template: "%s · LightPath SDA",
  },
  description: DESCRIPTION,
  manifest: "/manifest.json",
  applicationName: "LightPath SDA",
  appleWebApp: { capable: true, title: "LightPath SDA", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: "LightPath SDA",
    title: "LightPath SDA — Study by the lamp of His Word",
    description: DESCRIPTION,
    url: SITE_URL,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "LightPath SDA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LightPath SDA",
    description: DESCRIPTION,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F2E9",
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
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
