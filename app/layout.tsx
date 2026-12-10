import type { Metadata, Viewport } from "next";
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

export const metadata: Metadata = {
  metadataBase: new URL("https://sombit.itztec.com"),
  title: "The Story of Sombit — Sombit Biswas | Ancient Book Portfolio",
  description:
    "The Story of Sombit: an interactive centuries-old historical manuscript portfolio of Sombit Biswas — Full-Stack Web Developer, Freelancer, and Programming Instructor.",
  keywords: [
    "Sombit Biswas",
    "The Story of Sombit",
    "Full-Stack Web Developer",
    "Programming Instructor",
    "ItzTec",
    "Portfolio",
    "Web Development",
    "Interactive Book Portfolio",
  ],
  authors: [{ name: "Sombit Biswas", url: "https://itztec.com" }],
  creator: "Sombit Biswas",
  openGraph: {
    type: "website",
    url: "https://sombit.itztec.com",
    title: "The Story of Sombit — Sombit Biswas",
    description:
      "A Journey Through Code, Creativity & Technology. Open the ancient manuscript to explore the craft, works, and story of Sombit Biswas.",
    siteName: "The Story of Sombit",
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
    title: "The Story of Sombit — Sombit Biswas",
    description:
      "A Journey Through Code, Creativity & Technology. An interactive antique book portfolio.",
  },
  robots: {
    index: true,
    follow: true,
  },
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
      <body className="bg-deep-leather text-dark-ink font-body antialiased selection:bg-antique-gold/30 selection:text-dark-ink overflow-x-hidden">
        <PortfolioDataProvider>{children}</PortfolioDataProvider>
      </body>
    </html>
  );
}
