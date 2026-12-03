import type { Metadata, Viewport } from "next";
import ConsentManager from "@/components/ConsentManager";
import { GTM_ID, asset } from "@/lib/site";
import "./globals.css";

// Page metadata (title, description, canonical, social cards) comes from each
// page via pageMetadata() in src/lib/seo.ts. Only site-wide values live here.
export const metadata: Metadata = {
  applicationName: "Rastro",
  // Rendered by scripts/icons.mjs: the app icon's ivory R on brand green.
  // Google only shows square favicons sized in multiples of 48 px.
  icons: {
    icon: [
      { url: asset("/favicon.ico"), sizes: "16x16 32x32 48x48" },
      { url: asset("/icon-192.png"), type: "image/png", sizes: "192x192" },
    ],
    apple: { url: asset("/apple-touch-icon.png"), sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* Fonts via <link>; Next hoists these to <head>. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
        />
        {children}
        {/* GTM loads only after opt-in; see src/lib/consent.ts. */}
        {GTM_ID ? <ConsentManager gtmId={GTM_ID} /> : null}
      </body>
    </html>
  );
}
