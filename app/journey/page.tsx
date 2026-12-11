import type { Metadata } from "next";
import { BookContainer } from "@/components/Book/BookContainer";
import { JsonLd } from "@/components/SEO/JsonLd";
import {
  SITE_CONFIG,
  buildBreadcrumbSchema,
  buildPersonSchema,
  buildProfilePageSchema,
  buildWebSiteSchema,
} from "@/lib/seo";

const JOURNEY_URL = `${SITE_CONFIG.baseUrl}/journey`;
const JOURNEY_TITLE =
  "My Journey — Education, Experience, Skills & Projects | Sombit Biswas";
const JOURNEY_DESC =
  "Read The Story of Sombit: an interactive 8-chapter digital book covering Sombit Biswas's background, Computer Science education, full-stack experience, projects, and teaching philosophy.";

export const metadata: Metadata = {
  title: JOURNEY_TITLE,
  description: JOURNEY_DESC,
  keywords: [
    "My Journey Sombit Biswas",
    "The Story of Sombit",
    "Sombit Biswas portfolio",
    "Full-Stack Developer journey",
    "ItzTec projects",
  ],
  alternates: {
    canonical: JOURNEY_URL,
  },
  openGraph: {
    type: "profile",
    locale: SITE_CONFIG.locale,
    url: JOURNEY_URL,
    title: JOURNEY_TITLE,
    description: JOURNEY_DESC,
    siteName: SITE_CONFIG.siteName,
    images: [
      {
        url: "/images/sombit.png",
        width: 400,
        height: 440,
        alt: "Sombit Biswas — My Journey Book",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: JOURNEY_TITLE,
    description: JOURNEY_DESC,
    images: ["/images/sombit.png"],
  },
};

export default function JourneyBookPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebSiteSchema(),
          buildPersonSchema(),
          buildProfilePageSchema(JOURNEY_URL, JOURNEY_DESC),
          buildBreadcrumbSchema([
            { name: "Home", url: `${SITE_CONFIG.baseUrl}/` },
            { name: "My Journey", url: JOURNEY_URL },
          ]),
        ]}
      />
      <BookContainer startOpen />
    </>
  );
}
