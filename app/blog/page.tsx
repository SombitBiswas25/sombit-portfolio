import type { Metadata } from "next";
import { BlogJournalBook } from "@/components/Blog/BlogJournalBook";
import { SITE_CONFIG } from "@/lib/seo";

const BLOG_URL = `${SITE_CONFIG.baseUrl}/blog`;

export const metadata: Metadata = {
  title: "The Chronicles of Sombit — Journal of Sombit Biswas",
  description:
    "Explore thoughts, web engineering tutorials, personal reflections, and technical chronicles written by Sombit Biswas.",
  keywords: [
    "Sombit Biswas blog",
    "The Chronicles of Sombit",
    "web development journal",
    "full-stack articles",
    "ItzTec blog",
  ],
  alternates: {
    canonical: BLOG_URL,
  },
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: BLOG_URL,
    title: "The Chronicles of Sombit — Journal of Sombit Biswas",
    description:
      "Every thought has a story. Every story deserves a page.",
    siteName: SITE_CONFIG.blogSiteName,
    images: [
      {
        url: "/images/sombit.png",
        width: 400,
        height: 440,
        alt: "The Chronicles of Sombit — Blog Book",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Chronicles of Sombit — Journal of Sombit Biswas",
    description:
      "Every thought has a story. Every story deserves a page.",
    images: ["/images/sombit.png"],
  },
};

export default function BlogIndexPage() {
  return (
    <>
      <div
        id="chronicles-ssr-index"
        className="sr-only"
        suppressHydrationWarning
      />
      <BlogJournalBook />
    </>
  );
}
