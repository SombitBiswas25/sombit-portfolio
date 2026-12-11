import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Cormorant_Garamond,
  Cinzel,
  Libre_Baskerville,
  IM_Fell_English,
  Caveat,
  Inter,
} from "next/font/google";
import "./globals.css";
import { PortfolioDataProvider } from "@/components/Providers/PortfolioDataProvider";
import { SITE_CONFIG } from "@/lib/seo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-baskerville",
  display: "swap",
});

const imFell = IM_Fell_English({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-im-fell",
  display: "swap",
  adjustFontFallback: false,
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const hasValidGa4 = /^G-[A-Z0-9]+$/i.test(SITE_CONFIG.ga4MeasurementId);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.baseUrl),
  title: "Sombit Biswas — Full-Stack Web Developer & Instructor | The Story of Sombit",
  description:
    "The Story of Sombit: an interactive digital book portfolio of Sombit Biswas — Full-Stack Web Developer, Founder of ItzTec, and Programming Instructor.",
  keywords: [
    "Sombit Biswas",
    "The Story of Sombit",
    "Full-Stack Web Developer",
    "Programming Instructor",
    "ItzTec",
    "Next.js Developer",
    "PHP Laravel Developer",
    "Interactive Book Portfolio",
  ],
  authors: [{ name: SITE_CONFIG.authorName, url: SITE_CONFIG.baseUrl }],
  creator: SITE_CONFIG.authorName,
  publisher: SITE_CONFIG.authorName,
  applicationName: SITE_CONFIG.siteName,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/images/sombit.png", type: "image/png" },
    ],
    apple: [{ url: "/images/sombit.png", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: `${SITE_CONFIG.baseUrl}/`,
    title: "Sombit Biswas — Full-Stack Web Developer & Instructor | The Story of Sombit",
    description:
      "A Journey Through Code, Creativity & Technology. Open the interactive digital book to explore the engineering work, skills, and story of Sombit Biswas.",
    siteName: SITE_CONFIG.siteName,
    images: [
      {
        url: "/images/sombit.png",
        width: 400,
        height: 440,
        alt: "Sombit Biswas — The Story of Sombit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sombit Biswas — The Story of Sombit",
    description:
      "A Journey Through Code, Creativity & Technology. Interactive antique book portfolio and journal of Sombit Biswas.",
    images: ["/images/sombit.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  ...(SITE_CONFIG.googleSiteVerification || SITE_CONFIG.bingSiteVerification
    ? {
        verification: {
          ...(SITE_CONFIG.googleSiteVerification
            ? { google: SITE_CONFIG.googleSiteVerification }
            : {}),
          ...(SITE_CONFIG.bingSiteVerification
            ? { other: { "msvalidate.01": SITE_CONFIG.bingSiteVerification } }
            : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#302017",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cinzel.variable} ${baskerville.variable} ${imFell.variable} ${caveat.variable} ${inter.variable}`}
    >
      <body className="bg-deep-leather text-dark-ink font-body antialiased selection:bg-antique-gold/30 selection:text-dark-ink overflow-x-clip overscroll-x-none">
        {hasValidGa4 && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${SITE_CONFIG.ga4MeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${SITE_CONFIG.ga4MeasurementId}', { anonymize_ip: true });`}
            </Script>
          </>
        )}
        <PortfolioDataProvider>{children}</PortfolioDataProvider>
      </body>
    </html>
  );
}
