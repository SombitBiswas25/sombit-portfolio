"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BlogArticle, BlogSettings, DEFAULT_BLOG_SETTINGS } from "@/types/blog";
import { BlogArticleBook } from "@/components/Blog/BlogArticleBook";

export default function BlogArticleReaderPage() {
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [settings, setSettings] = useState<BlogSettings>(DEFAULT_BLOG_SETTINGS);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const ssrEl = document.getElementById("chronicles-ssr-data");
    if (ssrEl && ssrEl.textContent) {
      try {
        const parsed = JSON.parse(ssrEl.textContent);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.article) {
          setArticle(parsed.article);
          return;
        }
      } catch {
        // fallback to client API fetch
      }
    }

    const match = window.location.pathname.match(/\/blog\/([a-z0-9-]+)/);
    const slug =
      (match && match[1] && match[1] !== "read" ? match[1] : null) ||
      new URLSearchParams(window.location.search).get("slug");

    if (!slug) {
      setNotFound(true);
      return;
    }

    fetch(`/api/blogs_public.php?action=detail&slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((d) => ({ ok: res.ok, d })))
      .then(({ ok, d }) => {
        if (!ok || !d.ok || !d.article) {
          setNotFound(true);
          return;
        }
        if (d.settings) setSettings(d.settings);
        setArticle(d.article);
      })
      .catch(() => setNotFound(true));
  }, []);

  if (notFound) {
    return (
      <>
        <div
          id="chronicles-ssr-article"
          className="sr-only"
          suppressHydrationWarning
        />
        <main className="min-h-screen bg-[#100D09] text-vintage-cream flex items-center justify-center p-6">
          <div className="parchment-page-surface text-dark-ink border-2 border-antique-leather rounded-md p-8 max-w-md text-center space-y-4">
            <p className="font-chapter text-xs tracking-[0.22em] text-muted-brown uppercase">
              Missing Folio · 404
            </p>
            <h1 className="font-chapter text-xl tracking-[0.14em]">
              CHRONICLE NOT FOUND
            </h1>
            <p className="font-fell italic text-sm text-muted-brown">
              This journal entry has not been published or no longer rests in
              the public archive.
            </p>
            <Link
              href="/blog"
              className="inline-block px-4 py-2 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-xs tracking-[0.16em]"
            >
              RETURN TO JOURNAL
            </Link>
          </div>
        </main>
      </>
    );
  }

  if (!article) {
    return (
      <>
        <div
          id="chronicles-ssr-article"
          className="sr-only"
          suppressHydrationWarning
        />
        <main className="min-h-screen bg-[#100D09] text-antique-gold flex items-center justify-center p-6">
          <p className="font-chapter text-xs tracking-[0.25em] uppercase">
            Unsealing Chronicle...
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      <div
        id="chronicles-ssr-article"
        className="sr-only"
        suppressHydrationWarning
      />
      <BlogArticleBook article={article} settings={settings} />
    </>
  );
}
