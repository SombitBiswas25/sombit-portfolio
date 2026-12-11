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

const HOME_URL = `${SITE_CONFIG.baseUrl}/`;
const HOME_DESCRIPTION =
  "The Story of Sombit: an interactive digital book portfolio of Sombit Biswas — Full-Stack Web Developer, Founder of ItzTec, and Programming Instructor.";

export const metadata: Metadata = {
  title:
    "Sombit Biswas — Full-Stack Web Developer & Instructor | The Story of Sombit",
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: HOME_URL,
  },
  openGraph: {
    type: "profile",
    locale: SITE_CONFIG.locale,
    url: HOME_URL,
    title:
      "Sombit Biswas — Full-Stack Web Developer & Instructor | The Story of Sombit",
    description: HOME_DESCRIPTION,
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
    description: HOME_DESCRIPTION,
    images: ["/images/sombit.png"],
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebSiteSchema(),
          buildPersonSchema(),
          buildProfilePageSchema(HOME_URL, HOME_DESCRIPTION),
          buildBreadcrumbSchema([{ name: "Home", url: HOME_URL }]),
        ]}
      />
      <BookContainer />
    </>
  );
}
