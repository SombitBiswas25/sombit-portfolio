import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookContainer } from "@/components/Book/BookContainer";
import { JsonLd } from "@/components/SEO/JsonLd";
import {
  JOURNEY_CHAPTERS,
  getJourneyChapterBySlug,
} from "@/data/journeyChapters";
import {
  SITE_CONFIG,
  buildBreadcrumbSchema,
  buildPersonSchema,
  buildProjectsItemListSchema,
} from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return JOURNEY_CHAPTERS.map((chapter) => ({
    chapter: chapter.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { chapter: string };
}): Metadata {
  const chapter = getJourneyChapterBySlug(params.chapter);
  if (!chapter) {
    return { title: "Chapter Not Found" };
  }

  const url = `${SITE_CONFIG.baseUrl}/journey/${chapter.slug}`;
  return {
    title: chapter.seoTitle,
    description: chapter.seoDescription,
    keywords: chapter.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      locale: SITE_CONFIG.locale,
      url,
      title: chapter.seoTitle,
      description: chapter.seoDescription,
      siteName: SITE_CONFIG.siteName,
      images: [
        {
          url: "/images/sombit.png",
          width: 400,
          height: 440,
          alt: `${chapter.title} — Sombit Biswas`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: chapter.seoTitle,
      description: chapter.seoDescription,
      images: ["/images/sombit.png"],
    },
  };
}

export default function JourneyChapterPage({
  params,
}: {
  params: { chapter: string };
}) {
  const chapter = getJourneyChapterBySlug(params.chapter);
  if (!chapter) {
    notFound();
  }

  const chapterUrl = `${SITE_CONFIG.baseUrl}/journey/${chapter.slug}`;
  const schemas: Record<string, unknown>[] = [
    buildPersonSchema(),
    {
      "@type": "WebPage",
      "@id": `${chapterUrl}#webpage`,
      url: chapterUrl,
      name: chapter.seoTitle,
      description: chapter.seoDescription,
      inLanguage: SITE_CONFIG.language,
      isPartOf: { "@id": `${SITE_CONFIG.baseUrl}/#website` },
      about: { "@id": `${SITE_CONFIG.baseUrl}/#person` },
    },
    buildBreadcrumbSchema([
      { name: "Home", url: `${SITE_CONFIG.baseUrl}/` },
      { name: "My Journey", url: `${SITE_CONFIG.baseUrl}/journey` },
      { name: chapter.title, url: chapterUrl },
    ]),
  ];

  if (chapter.slug === "projects") {
    schemas.push(buildProjectsItemListSchema());
  }

  return (
    <>
      <JsonLd data={schemas} />
      <BookContainer startOpen initialChapterSlug={chapter.slug} />
    </>
  );
}
