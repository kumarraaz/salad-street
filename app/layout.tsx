import { Caveat, Fraunces, Poppins } from "next/font/google";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { CONFIG } from "@/lib/data";
import "./globals.css";

const SITE_TITLE = `Fresh Salad Greens, Herbs & Microgreens${CONFIG.city ? ` in ${CONFIG.city}` : ""} | Salad Street Farms`;

export const metadata: Metadata = {
  metadataBase: new URL(CONFIG.siteUrl),
  title: {
    default: SITE_TITLE,
    template: "%s | Salad Street Farms",
  },
  alternates: { canonical: "./" },
  description:
    "Farm fresh ingredients, ready-to-eat salads and healthy products for your everyday wellness. Shop salad greens, herbs and microgreens from Salad Street Farms.",
  openGraph: {
    title: SITE_TITLE,
    description: "Fresh salad greens, herbs and microgreens from Salad Street Farms.",
    type: "website",
    url: "./",
    siteName: "Salad Street Farms",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Fresh salad greens from Salad Street Farms" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: "Fresh salad greens, herbs and microgreens from Salad Street Farms.",
    images: ["/images/og.jpg"],
  },
};

/* LocalBusiness structured data: only confirmed fields (no ratings, no invented address). */
const businessLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Salad Street Farms",
  url: CONFIG.siteUrl,
  image: `${CONFIG.siteUrl}/images/og.jpg`,
  telephone: CONFIG.phoneTel || undefined,
  email: CONFIG.email || undefined,
  address: CONFIG.address || undefined,
  areaServed: CONFIG.city || undefined,
  sameAs: Object.values(CONFIG.social).filter(Boolean),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#104312",
};

/* Fonts are self-hosted by Next.js (downloaded at build time): no extra request to Google before the page can show,
   and the fallback font is size-matched so text does not jump when the real font arrives. */
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-poppins" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["600"], display: "swap", variable: "--font-fraunces" });
const caveat = Caveat({ subsets: ["latin"], weight: ["600", "700"], display: "swap", variable: "--font-caveat", preload: false });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${fraunces.variable} ${caveat.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        {children}
        {CONFIG.ga4 ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${CONFIG.ga4}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${CONFIG.ga4}");`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
