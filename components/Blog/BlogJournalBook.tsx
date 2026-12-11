"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Search,
  Sparkles,
  Calendar,
  Clock,
  BookX,
  ChevronLeft,
  ChevronRight,
  Tag,
} from "lucide-react";
import {
  BlogCategory,
  BlogSettings,
  BlogSummary,
  BlogTag,
  DEFAULT_BLOG_SETTINGS,
} from "@/types/blog";
import { BlogBookCover } from "./BlogBookCover";
import { BookSpine } from "@/components/Book/BookSpine";
import { PageFlipEngine, PageFlipHandle } from "@/components/Book/PageFlipEngine";
import { ReadingProgress } from "@/components/Book/ReadingProgress";
import { SoundControl } from "@/components/UI/SoundControl";
import { CornerFlourish } from "@/components/UI/AntiqueDecoration";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { WorldMapBackdrop } from "@/components/UI/WorldMapBackdrop";
import { toRomanNumeral } from "@/lib/blogPagination";

interface BlogJournalBookProps {
  initialSettings?: BlogSettings;
  initialBlogs?: BlogSummary[];
  initialCategories?: BlogCategory[];
  initialTags?: BlogTag[];
  skipCover?: boolean;
}

export function BlogJournalBook({
  initialSettings = DEFAULT_BLOG_SETTINGS,
  initialBlogs = [],
  initialCategories = [],
  initialTags = [],
  skipCover = false,
}: BlogJournalBookProps) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(
    skipCover ? "open" : "closed"
  );
  const [isMobile, setIsMobile] = useState(false);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [settings, setSettings] = useState<BlogSettings>(initialSettings);
  const [blogs, setBlogs] = useState<BlogSummary[]>(initialBlogs);
  const [categories, setCategories] = useState<BlogCategory[]>(initialCategories);
  const [tags, setTags] = useState<BlogTag[]>(initialTags);
  const [loading, setLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const flipEngineRef = useRef<PageFlipHandle>(null);
  const openAudioRef = useRef<HTMLAudioElement | null>(null);
  const turnAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const openAudio = new Audio("/sounds/book-open.wav");
    openAudio.volume = 0.34;
    openAudioRef.current = openAudio;

    const turnAudio = new Audio("/sounds/page-turn.wav");
    turnAudio.volume = 0.28;
    turnAudioRef.current = turnAudio;
  }, []);

  // Hydrate from SSR JSON block if present, then keep live via /api/blogs_public.php
  useEffect(() => {
    const el = document.getElementById("chronicles-ssr-data");
    if (el && el.textContent) {
      try {
        const parsed = JSON.parse(el.textContent);
        if (parsed.settings) setSettings(parsed.settings);
        if (Array.isArray(parsed.blogs)) setBlogs(parsed.blogs);
        if (Array.isArray(parsed.categories)) setCategories(parsed.categories);
        if (Array.isArray(parsed.tags)) setTags(parsed.tags);
      } catch {
        // ignore parse fallback
      }
    }
  }, []);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ action: "list", limit: "30" });
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (selectedCategory) params.set("category", selectedCategory);
      if (selectedTag) params.set("tag", selectedTag);
      if (featuredOnly) params.set("featured", "1");

      const res = await fetch(`/api/blogs_public.php?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.blogs)) setBlogs(data.blogs);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.tags)) setTags(data.tags);
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedTag, featuredOnly]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void fetchBlogs();
    }, 180);
    return () => window.clearTimeout(t);
  }, [fetchBlogs]);

  const handleOpenJournal = () => {
    if (phase !== "closed") return;
    setPhase("opening");
    if (soundEnabled && openAudioRef.current) {
      try {
        openAudioRef.current.currentTime = 0;
        void openAudioRef.current.play();
      } catch {
        // ignore
      }
    }
    window.setTimeout(() => {
      setPhase("open");
      setCurrentPageIndex(0);
    }, 850);
  };

  const playTurn = useCallback(() => {
    if (!soundEnabled || !turnAudioRef.current) return;
    try {
      turnAudioRef.current.currentTime = 0;
      void turnAudioRef.current.play();
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // Split published blogs into 3 entries per parchment leaf so entries never overflow
  const entryPages = useMemo(() => {
    const perPage = 3;
    if (blogs.length === 0) return [[]];
    const chunks: BlogSummary[][] = [];
    for (let i = 0; i < blogs.length; i += perPage) {
      chunks.push(blogs.slice(i, i + perPage));
    }
    return chunks;
  }, [blogs]);

  const bookLeaves = useMemo(() => {
    const leaves: React.ReactNode[] = [];

    // Page 0 (Left): Journal Index Controls, Search, Categories, Tags
    leaves.push(
      <JournalLeafFrame
        key="journal-toc"
        pageIndex={0}
        romanPage="i"
        headerTitle={settings.bookTitle}
        side={isMobile ? "single" : "left"}
      >
        <div className="h-full flex flex-col justify-between py-1">
          <div className="space-y-3">
            <div className="text-center">
              <p className="font-chapter text-[9.5px] tracking-[0.26em] text-muted-brown uppercase">
                Volume II · Table of Contents
              </p>
              <h1 className="font-chapter text-xl sm:text-2xl tracking-[0.14em] text-dark-ink mt-0.5">
                {settings.journalHeading}
              </h1>
              <p className="font-fell italic text-xs text-muted-brown mt-1">
                &ldquo;{settings.journalSubtitle}&rdquo;
              </p>
              <VintageDivider variant="ornate" />
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-brown absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chronicles by title or topic..."
                aria-label="Search blog articles"
                className="w-full pl-8 pr-2.5 py-1.5 rounded-sm border border-faded-sepia/55 bg-vintage-cream/75 text-dark-ink placeholder:text-faded-sepia/70 font-body text-xs focus:outline-none focus:border-antique-leather"
              />
            </div>

            {/* Featured & Reset Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFeaturedOnly((f) => !f)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm border text-[10px] font-chapter tracking-wider transition-colors ${
                  featuredOnly
                    ? "bg-antique-leather text-vintage-cream border-antique-leather"
                    : "bg-vintage-cream/70 text-dark-ink border-faded-sepia/45 hover:bg-old-paper"
                }`}
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>Featured</span>
              </button>

              {(searchQuery || selectedCategory || selectedTag || featuredOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("");
                    setSelectedTag("");
                    setFeaturedOnly(false);
                  }}
                  className="px-2 py-1 rounded-sm border border-faded-sepia/45 text-[10px] font-ui text-muted-brown hover:text-dark-ink"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Category Browsing */}
            <div>
              <p className="font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase mb-1">
                Browse by Chapter Category
              </p>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={`px-2 py-0.5 rounded-sm border text-[10.5px] font-body transition-colors ${
                    selectedCategory === ""
                      ? "bg-antique-leather text-vintage-cream border-antique-leather"
                      : "bg-old-paper/30 text-dark-ink border-faded-sepia/40 hover:bg-old-paper/60"
                  }`}
                >
                  All Articles
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === cat.slug ? "" : cat.slug
                      )
                    }
                    className={`px-2 py-0.5 rounded-sm border text-[10.5px] font-body transition-colors ${
                      selectedCategory === cat.slug
                        ? "bg-antique-leather text-vintage-cream border-antique-leather"
                        : "bg-old-paper/30 text-dark-ink border-faded-sepia/40 hover:bg-old-paper/60"
                    }`}
                  >
                    {cat.name}
                    {typeof cat.postCount === "number" && cat.postCount > 0
                      ? ` (${cat.postCount})`
                      : ""}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div>
                <p className="font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase mb-1 flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5" />
                  <span>Tags</span>
                </p>
                <div className="flex flex-wrap gap-1">
                  {tags.slice(0, 12).map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() =>
                        setSelectedTag(selectedTag === t.slug ? "" : t.slug)
                      }
                      className={`px-1.5 py-0.5 rounded-sm border text-[9.5px] font-chapter tracking-wider uppercase transition-colors ${
                        selectedTag === t.slug
                          ? "bg-antique-gold text-dark-ink border-antique-leather"
                          : "bg-vintage-cream/65 text-muted-brown border-faded-sepia/40 hover:text-dark-ink"
                      }`}
                    >
                      #{t.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-faded-sepia/30 flex items-center justify-between">
            <span className="font-fell italic text-[11px] text-muted-brown">
              {blogs.length} {blogs.length === 1 ? "chronicle" : "chronicles"}{" "}
              found
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-antique-leather/60 bg-antique-gold/20 hover:bg-antique-gold/35 font-chapter text-[9.5px] tracking-[0.14em] text-dark-ink"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>BACK TO PORTFOLIO</span>
            </Link>
          </div>
        </div>
      </JournalLeafFrame>
    );

    // Entry Pages
    entryPages.forEach((chunk, chunkIdx) => {
      const leafIdx = chunkIdx + 1;
      const side = isMobile
        ? "single"
        : leafIdx % 2 === 0
        ? "left"
        : "right";

      leaves.push(
        <JournalLeafFrame
          key={`entries-${chunkIdx}`}
          pageIndex={leafIdx}
          romanPage={toRomanNumeral(leafIdx + 1)}
          headerTitle={`Journal Entries · Folio ${toRomanNumeral(leafIdx + 1)}`}
          side={side}
        >
          <div className="h-full flex flex-col justify-between py-1">
            {loading && chunk.length === 0 ? (
              <div className="my-auto text-center py-8">
                <p className="font-fell italic text-sm text-muted-brown">
                  Consulting the archives...
                </p>
              </div>
            ) : chunk.length === 0 ? (
              <div className="my-auto text-center px-3 py-8 space-y-2">
                <p className="font-chapter text-xs tracking-[0.2em] text-antique-leather uppercase">
                  Blank Folio
                </p>
                <p className="font-fell italic text-sm text-dark-ink/85">
                  No published chronicles match this search yet.
                </p>
                <p className="font-body text-xs text-muted-brown">
                  New writings published by {settings.authorName} will appear
                  here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {chunk.map((post, idxInChunk) => {
                  const globalIdx = chunkIdx * 3 + idxInChunk + 1;
                  const romanEntry = toRomanNumeral(globalIdx).toUpperCase();
                  const dateLabel = post.publishedAt
                    ? new Date(
                        post.publishedAt.replace(" ", "T") +
                          (post.publishedAt.includes("T") ? "" : "Z")
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "";

                  return (
                    <a
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      className="group block p-2.5 border border-faded-sepia/45 bg-old-paper/20 hover:bg-old-paper/45 hover:border-antique-leather rounded-sm transition-all"
                    >
                      <div className="flex gap-2.5 items-start">
                        {post.coverImage && (
                          <img
                            src={post.coverImage}
                            alt={post.coverImageAlt || post.title}
                            width={80}
                            height={80}
                            loading="lazy"
                            decoding="async"
                            className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-sm border border-faded-sepia/50 shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase">
                              ENTRY {romanEntry}
                              {post.category ? ` · ${post.category.name}` : ""}
                            </span>
                            {post.isFeatured && (
                              <span className="font-chapter text-[8px] tracking-[0.16em] px-1.5 py-0.5 bg-antique-gold/30 border border-antique-leather/40 text-dark-ink uppercase">
                                Featured
                              </span>
                            )}
                          </div>

                          <h2 className="font-heading font-bold text-sm sm:text-[15px] text-dark-ink group-hover:text-antique-leather transition-colors leading-snug mt-0.5 line-clamp-1">
                            {post.title}
                          </h2>

                          <p className="font-body text-[11px] text-dark-ink/85 leading-snug mt-0.5 line-clamp-2">
                            {post.excerpt}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 font-fell italic text-[10px] text-muted-brown">
                            {dateLabel && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-2.5 h-2.5" />
                                {dateLabel}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5" />
                              {post.readingTimeMinutes} min read
                            </span>
                          </div>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}

            <p className="font-hand text-sm text-muted-brown text-center pt-1">
              Select any entry to read its complete pages.
            </p>
          </div>
        </JournalLeafFrame>
      );
    });

    if (!isMobile && leaves.length % 2 !== 0) {
      const idx = leaves.length;
      leaves.push(
        <JournalLeafFrame
          key="journal-endpaper"
          pageIndex={idx}
          romanPage={toRomanNumeral(idx + 1)}
          headerTitle={settings.bookTitle}
          side="right"
        >
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-20 h-20 rounded-full border border-faded-sepia/45 flex items-center justify-center mb-3 opacity-70">
              <span className="font-chapter text-xl tracking-[0.2em] text-antique-leather">
                SB
              </span>
            </div>
            <p className="font-fell italic text-sm text-muted-brown max-w-[220px]">
              &ldquo;Every thought has a story. Every story deserves a page.&rdquo;
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-antique-leather/65 bg-antique-leather text-vintage-cream font-chapter text-[10px] tracking-[0.16em]"
            >
              <ArrowLeft className="w-3 h-3 text-antique-gold" />
              <span>RETURN TO PORTFOLIO</span>
            </Link>
          </div>
        </JournalLeafFrame>
      );
    }

    return leaves;
  }, [
    blogs,
    categories,
    entryPages,
    featuredOnly,
    isMobile,
    loading,
    searchQuery,
    selectedCategory,
    selectedTag,
    settings,
    tags,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (phase !== "open") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        flipEngineRef.current?.flipNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        flipEngineRef.current?.flipPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  return (
    <main className="relative min-h-screen w-full bg-[#100D09] flex flex-col items-center justify-center overflow-x-clip py-3 sm:py-5 px-2 sm:px-4">
      <WorldMapBackdrop variant="book" />

      <div className="relative z-20 w-full flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {phase !== "open" ? (
            <motion.section
              key="journal-cover"
              aria-label="Blog Book Cover"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45 }}
              className="w-full flex flex-col items-center justify-center"
            >
              <BlogBookCover
                settings={settings}
                isOpening={phase === "opening"}
                onOpenJournal={handleOpenJournal}
              />
            </motion.section>
          ) : (
            <motion.section
              key="journal-open"
              aria-label="Open Journal Index"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="w-full flex flex-col items-center justify-center"
            >
              <div className="w-full max-w-[1060px] mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 mb-1 sm:mb-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPhase("closed")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold text-xs font-ui"
                  >
                    <BookX className="w-3.5 h-3.5 text-antique-gold" />
                    <span className="hidden sm:inline">Close Cover</span>
                  </button>

                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold text-xs font-ui"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-antique-gold" />
                    <span>Portfolio Book</span>
                  </Link>
                </div>

                <ReadingProgress
                  currentPageIndex={Math.min(
                    currentPageIndex,
                    bookLeaves.length - 1
                  )}
                  totalPages={bookLeaves.length}
                  romanPage={toRomanNumeral(currentPageIndex + 1)}
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => flipEngineRef.current?.flipPrev()}
                    aria-label="Previous spread"
                    className="p-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 text-antique-gold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => flipEngineRef.current?.flipNext()}
                    aria-label="Next spread"
                    className="p-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-antique-gold" />
                  </button>
                  <SoundControl
                    enabled={soundEnabled}
                    onToggle={() => setSoundEnabled((s) => !s)}
                  />
                </div>
              </div>

              <div
                className="relative z-20 rounded-lg p-2 sm:p-3.5 shadow-book-open border border-black/85"
                style={{
                  backgroundImage: "url('/textures/leather-back.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {!isMobile && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 bottom-3 left-1.5 w-2 rounded-l-sm"
                      style={{
                        background:
                          "repeating-linear-gradient(90deg, #BFA77E 0px, #8B6B47 1px, #D6C19A 2px)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 bottom-3 right-1.5 w-2 rounded-r-sm"
                      style={{
                        background:
                          "repeating-linear-gradient(90deg, #D6C19A 0px, #8B6B47 1px, #BFA77E 2px)",
                      }}
                    />
                    <BookSpine mode="open" />
                  </>
                )}

                <div className="relative z-10 py-28 -my-28 px-4 sm:px-8 -mx-4 sm:-mx-8 overflow-hidden pointer-events-none">
                  <div className="pointer-events-auto rounded-sm">
                    <PageFlipEngine
                      key={`journal-${bookLeaves.length}-${isMobile ? "m" : "d"}`}
                      ref={flipEngineRef}
                      isMobile={isMobile}
                      onPageChange={(idx) => setCurrentPageIndex(idx)}
                      onFlipStart={playTurn}
                      initialPage={0}
                    >
                      {bookLeaves}
                    </PageFlipEngine>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

const JournalLeafFrame = React.forwardRef<
  HTMLDivElement,
  {
    pageIndex: number;
    romanPage: string;
    headerTitle: string;
    side: "left" | "right" | "single";
    children: React.ReactNode;
  }
>(function JournalLeafFrame(
  { pageIndex, romanPage, headerTitle, side, children },
  ref
) {
  const gutterClass =
    side === "left" ? "page-gutter-left" : "page-gutter-right";

  return (
    <div
      ref={ref}
      data-page-index={pageIndex}
      className={`relative w-full h-full parchment-page-surface ${gutterClass} text-dark-ink overflow-hidden select-text`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-7 w-14 h-12 rounded-full blur-md opacity-20 bg-[#8B6B47]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-7 w-12 h-10 rounded-full blur-lg opacity-15 bg-[#6F5138]"
      />
      <CornerFlourish position="tl" />
      <CornerFlourish position="tr" />
      <CornerFlourish position="bl" />
      <CornerFlourish position="br" />

      <div className="relative z-10 h-full flex flex-col justify-between px-5 py-4 sm:px-7 sm:py-5">
        <header className="flex items-center justify-between border-b border-faded-sepia/30 pb-1.5 mb-2 shrink-0">
          <span className="font-chapter text-[9px] sm:text-[10px] tracking-[0.18em] text-muted-brown uppercase truncate max-w-[78%]">
            {headerTitle}
          </span>
          <span className="font-fell italic text-[11px] text-muted-brown">
            {romanPage}
          </span>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto parchment-scroll pr-0.5">
          {children}
        </div>

        <footer className="flex items-center justify-between border-t border-faded-sepia/25 pt-1.5 mt-2 shrink-0">
          <span className="font-fell italic text-[10px] text-faded-sepia/80">
            The Chronicles of Sombit
          </span>
          <span className="font-chapter text-[11px] tracking-[0.22em] text-dark-ink/80">
            — {romanPage} —
          </span>
        </footer>
      </div>
    </div>
  );
});
