"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Tag,
  FolderOpen,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import {
  BlogArticle,
  BlogComment,
  BlogSettings,
  DEFAULT_BLOG_SETTINGS,
} from "@/types/blog";
import {
  computeArticleContentBox,
  paginateArticleHtml,
  toRomanNumeral,
} from "@/lib/blogPagination";
import { PageFlipEngine, PageFlipHandle } from "@/components/Book/PageFlipEngine";
import { BookSpine } from "@/components/Book/BookSpine";
import { ReadingProgress } from "@/components/Book/ReadingProgress";
import { SoundControl } from "@/components/UI/SoundControl";
import { CornerFlourish } from "@/components/UI/AntiqueDecoration";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { WorldMapBackdrop } from "@/components/UI/WorldMapBackdrop";

interface BlogArticleBookProps {
  article: BlogArticle;
  settings?: BlogSettings;
  isPreview?: boolean;
  onClosePreview?: () => void;
}

export function BlogArticleBook({
  article,
  settings = DEFAULT_BLOG_SETTINGS,
  isPreview = false,
  onClosePreview,
}: BlogArticleBookProps) {
  const [viewport, setViewport] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [fontsVersion, setFontsVersion] = useState(0);
  const [imageDimensions, setImageDimensions] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const [paginatedBody, setPaginatedBody] = useState<
    { pageNumber: number; htmlBlocks: string[] }[]
  >([]);
  const [comments, setComments] = useState<BlogComment[]>(
    () => article.comments || []
  );
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentWebsite, setCommentWebsite] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentStatus, setCommentStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isMobile = viewport ? viewport.width < 768 : false;

  const flipEngineRef = useRef<PageFlipHandle>(null);
  const turnAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const update = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setFontsVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio("/sounds/page-turn.wav");
    audio.volume = 0.28;
    turnAudioRef.current = audio;
  }, []);

  useEffect(() => {
    setCurrentPageIndex(0);
    setComments(article.comments || []);
    setCommentStatus(null);
  }, [article.id, article.content, article.comments]);

  useEffect(() => {
    if (isPreview || !article.slug) return;
    let active = true;
    fetch(`/api/blog_comments.php?slug=${encodeURIComponent(article.slug)}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((d) => ({ ok: res.ok, d })))
      .then(({ ok, d }) => {
        if (active && ok && d.ok && Array.isArray(d.comments)) {
          setComments(d.comments);
        }
      })
      .catch(() => {
        // keep SSR comments on network error
      });
    return () => {
      active = false;
    };
  }, [article.slug, isPreview]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const doc = new DOMParser().parseFromString(article.content, "text/html");
    const srcs = Array.from(doc.querySelectorAll("img"))
      .map((img) => img.getAttribute("src") || "")
      .filter(Boolean);

    if (srcs.length === 0) {
      setImageDimensions({});
      return;
    }

    const immediate: Record<string, { width: number; height: number }> = {};
    const pending: HTMLImageElement[] = [];

    for (const src of Array.from(new Set(srcs))) {
      const probe = new window.Image();
      probe.src = src;
      if (probe.complete && probe.naturalWidth > 0) {
        immediate[src] = {
          width: probe.naturalWidth,
          height: probe.naturalHeight,
        };
      } else {
        probe.onload = () => {
          if (!active || probe.naturalWidth <= 0) return;
          setImageDimensions((prev) => ({
            ...prev,
            [src]: { width: probe.naturalWidth, height: probe.naturalHeight },
          }));
        };
        pending.push(probe);
      }
    }

    setImageDimensions(immediate);

    return () => {
      active = false;
      pending.forEach((img) => {
        img.onload = null;
      });
    };
  }, [article.content]);

  useEffect(() => {
    if (!viewport) return;
    const box = computeArticleContentBox(viewport.width, viewport.height);
    const pages = paginateArticleHtml(article.content, {
      ...box,
      imageDimensions,
    });
    setPaginatedBody(pages);
  }, [article.content, viewport, imageDimensions, fontsVersion]);

  const playTurnSound = useCallback(() => {
    if (!soundEnabled || !turnAudioRef.current) return;
    try {
      turnAudioRef.current.currentTime = 0;
      void turnAudioRef.current.play();
    } catch {
      // ignore autoplay block
    }
  }, [soundEnabled]);

  const formattedDate = useMemo(() => {
    const raw = article.publishedAt || article.createdAt;
    if (!raw) return "Unscheduled";
    try {
      return new Date(raw.replace(" ", "T") + (raw.includes("T") ? "" : "Z")).toLocaleDateString(
        "en-US",
        { year: "numeric", month: "long", day: "numeric" }
      );
    } catch {
      return raw;
    }
  }, [article.publishedAt, article.createdAt]);

  const paginatedComments = useMemo(() => {
    if (comments.length === 0) return [[] as BlogComment[]];
    const pages: BlogComment[][] = [];
    let current: BlogComment[] = [];
    let weight = 0;
    const maxWeight = isMobile ? 420 : 560;

    for (const c of comments) {
      const entryWeight = 95 + c.commentText.length;
      if (current.length > 0 && (current.length >= 3 || weight + entryWeight > maxWeight)) {
        pages.push(current);
        current = [];
        weight = 0;
      }
      current.push(c);
      weight += entryWeight;
    }
    if (current.length > 0) {
      pages.push(current);
    }
    return pages;
  }, [comments, isMobile]);

  const handleSubmitComment = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isPreview) return;

      const name = commentAuthor.trim();
      const body = commentText.trim();
      if (name.length < 2) {
        setCommentStatus({
          type: "error",
          text: "Please enter your name (at least 2 characters).",
        });
        return;
      }
      if (body.length < 2) {
        setCommentStatus({
          type: "error",
          text: "Please write a comment (at least 2 characters).",
        });
        return;
      }

      setCommentSubmitting(true);
      setCommentStatus(null);
      try {
        const res = await fetch("/api/blog_comments.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: article.slug,
            blogId: article.id,
            authorName: name,
            commentText: body,
            website: commentWebsite,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Could not submit comment.");
        }
        if (data.comment) {
          setComments((prev) => [data.comment as BlogComment, ...prev]);
        }
        setCommentText("");
        setCommentStatus({
          type: "success",
          text: data.message || "Your comment has been added.",
        });
      } catch (err) {
        setCommentStatus({
          type: "error",
          text:
            err instanceof Error ? err.message : "Could not submit comment.",
        });
      } finally {
        setCommentSubmitting(false);
      }
    },
    [isPreview, commentAuthor, commentText, commentWebsite, article.slug, article.id]
  );

  // Build book pages array: Page 0 (Title Plate), Pages 1..N (Content), Colophon, Comment Form, Comment Pages, Closing Endpaper if odd on desktop
  const bookLeaves = useMemo(() => {
    const totalContentPages = Math.max(1, paginatedBody.length);
    const leaves: React.ReactNode[] = [];

    // Leaf 0: Article Cover Plate
    leaves.push(
      <ArticleLeafFrame
        key="title-plate"
        pageIndex={0}
        romanPage="i"
        headerTitle={settings.bookTitle}
        side={isMobile ? "single" : "left"}
      >
        <div className="h-full flex flex-col justify-between py-1">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              {article.category && (
                <span className="inline-flex items-center gap-1 font-chapter text-[9.5px] tracking-[0.18em] px-2 py-0.5 border border-antique-leather/50 bg-old-paper/45 text-antique-leather uppercase">
                  <FolderOpen className="w-3 h-3" />
                  {article.category.name}
                </span>
              )}
              <span className="inline-flex items-center gap-1 font-fell italic text-xs text-muted-brown">
                <Clock className="w-3 h-3" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            <h1 className="font-chapter text-xl sm:text-2xl tracking-[0.08em] text-dark-ink leading-snug">
              {article.title}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center gap-3 font-fell italic text-xs text-muted-brown">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formattedDate}
              </span>
              <span>By {article.authorName}</span>
            </div>

            <VintageDivider variant="ornate" className="my-2.5" />

            {article.coverImage && (
              <figure className="mb-3 p-1.5 border border-antique-leather/55 bg-old-paper/35 rounded-sm shadow-sm">
                <img
                  src={article.coverImage}
                  alt={article.coverImageAlt || article.title}
                  width={640}
                  height={320}
                  decoding="async"
                  className="w-full h-36 sm:h-44 object-cover rounded-sm"
                />
                {article.coverImageCaption && (
                  <figcaption className="mt-1 text-center font-fell italic text-[10.5px] text-muted-brown">
                    {article.coverImageCaption}
                  </figcaption>
                )}
              </figure>
            )}

            <p className="font-fell italic text-sm leading-relaxed text-dark-ink/90 border-l-2 border-antique-gold pl-3 py-0.5">
              {article.excerpt}
            </p>
          </div>

          <div className="pt-2 border-t border-faded-sepia/30 space-y-2">
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <Tag className="w-3 h-3 text-muted-brown mr-0.5" />
                {article.tags.map((t) => (
                  <span
                    key={t.slug}
                    className="font-chapter text-[8.5px] tracking-[0.12em] px-1.5 py-0.5 border border-faded-sepia/45 bg-vintage-cream/65 text-dark-ink uppercase"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            )}
            <p className="font-hand text-sm text-muted-brown">
              Turn the leaf to read this chronicle across {totalContentPages}{" "}
              {totalContentPages === 1 ? "folio" : "folios"}.
            </p>
          </div>
        </div>
      </ArticleLeafFrame>
    );

    // Content Pages 1..N
    paginatedBody.forEach((pg, idx) => {
      const leafIdx = idx + 1;
      const side = isMobile
        ? "single"
        : leafIdx % 2 === 0
        ? "left"
        : "right";

      leaves.push(
        <ArticleLeafFrame
          key={`content-${leafIdx}`}
          pageIndex={leafIdx}
          romanPage={toRomanNumeral(leafIdx + 1)}
          headerTitle={article.title}
          side={side}
        >
          <div
            className={`chronicle-prose font-body text-[12.5px] sm:text-[13px] leading-relaxed text-dark-ink ${
              idx === 0 ? "first-article-leaf" : ""
            }`}
            // Sanitized on server via DOMDocument + client via DOMPurify before pagination
            dangerouslySetInnerHTML={{ __html: pg.htmlBlocks.join("") }}
          />
        </ArticleLeafFrame>
      );
    });

    // Ensure balanced final spread with Prev/Next Article Colophon page
    const colophonIdx = leaves.length;
    leaves.push(
      <ArticleLeafFrame
        key="colophon"
        pageIndex={colophonIdx}
        romanPage={toRomanNumeral(colophonIdx + 1)}
        headerTitle="Finis · Continue Reading"
        side={isMobile ? "single" : colophonIdx % 2 === 0 ? "left" : "right"}
      >
        <div className="h-full flex flex-col justify-between py-2 text-center">
          <div>
            <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
              End of Chronicle
            </p>
            <h2 className="font-chapter text-lg tracking-[0.14em] text-dark-ink mt-1">
              {article.title}
            </h2>
            <VintageDivider variant="ornate" />
          </div>

          <div className="space-y-3 my-auto">
            {!isPreview && (article.prevArticle || article.nextArticle) && (
              <div className="space-y-2 text-left">
                {article.nextArticle && (
                  <a
                    href={`/blog/${article.nextArticle.slug}`}
                    className="block p-3 border border-faded-sepia/45 bg-old-paper/30 hover:bg-old-paper/55 rounded-sm transition-colors"
                  >
                    <span className="block font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase">
                      Newer Chronicle →
                    </span>
                    <span className="block font-heading font-bold text-sm text-dark-ink mt-0.5">
                      {article.nextArticle.title}
                    </span>
                  </a>
                )}
                {article.prevArticle && (
                  <a
                    href={`/blog/${article.prevArticle.slug}`}
                    className="block p-3 border border-faded-sepia/45 bg-old-paper/30 hover:bg-old-paper/55 rounded-sm transition-colors"
                  >
                    <span className="block font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase">
                      ← Earlier Chronicle
                    </span>
                    <span className="block font-heading font-bold text-sm text-dark-ink mt-0.5">
                      {article.prevArticle.title}
                    </span>
                  </a>
                )}
              </div>
            )}

            {!isPreview &&
              article.relatedArticles &&
              article.relatedArticles.filter(
                (r) =>
                  r.slug !== article.prevArticle?.slug &&
                  r.slug !== article.nextArticle?.slug
              ).length > 0 && (
                <div className="space-y-1.5 text-left pt-1">
                  <p className="font-chapter text-[9px] tracking-[0.2em] text-muted-brown uppercase">
                    Related Chronicles
                  </p>
                  {article.relatedArticles
                    .filter(
                      (r) =>
                        r.slug !== article.prevArticle?.slug &&
                        r.slug !== article.nextArticle?.slug
                    )
                    .slice(0, 2)
                    .map((rel) => (
                      <a
                        key={rel.slug}
                        href={`/blog/${rel.slug}`}
                        className="block p-2 border border-faded-sepia/40 bg-vintage-cream/55 hover:bg-old-paper/45 rounded-sm transition-colors"
                      >
                        <span className="block font-heading font-bold text-xs text-dark-ink truncate">
                          {rel.title}
                        </span>
                      </a>
                    ))}
                </div>
              )}

            {!isPreview && (
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-antique-leather bg-antique-leather text-vintage-cream text-xs font-chapter tracking-[0.14em]"
                >
                  <BookOpen className="w-3.5 h-3.5 text-antique-gold" />
                  <span>BACK TO JOURNAL</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-faded-sepia/60 bg-vintage-cream/70 text-dark-ink text-xs font-chapter tracking-[0.14em]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>PORTFOLIO</span>
                </Link>
              </div>
            )}
          </div>

          <p className="font-fell italic text-xs text-muted-brown">
            {settings.bookTitle} · {article.authorName}
          </p>
        </div>
      </ArticleLeafFrame>
    );

    // Reader Comment Form & Subsequent Comment Pages
    if (!isPreview) {
      const formLeafIdx = leaves.length;
      const firstCommentLeafIdx = formLeafIdx + 1;
      leaves.push(
        <ArticleLeafFrame
          key="comment-form"
          pageIndex={formLeafIdx}
          romanPage={toRomanNumeral(formLeafIdx + 1)}
          headerTitle="Reader's Margin · Leave a Comment"
          side={isMobile ? "single" : formLeafIdx % 2 === 0 ? "left" : "right"}
        >
          <div
            data-no-flip="true"
            className="h-full flex flex-col justify-between py-1"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-chapter text-[10px] tracking-[0.22em] text-muted-brown uppercase">
                  Reader&apos;s Note
                </p>
                <span className="inline-flex items-center gap-1 font-fell italic text-xs text-antique-leather">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {comments.length}{" "}
                  {comments.length === 1 ? "Comment" : "Comments"}
                </span>
              </div>
              <h2 className="font-chapter text-base sm:text-lg tracking-[0.12em] text-dark-ink mt-0.5">
                LEAVE A COMMENT
              </h2>
              <VintageDivider variant="ornate" className="my-2" />

              <form onSubmit={handleSubmitComment} className="space-y-2.5">
                <input
                  type="text"
                  name="website"
                  value={commentWebsite}
                  onChange={(e) => setCommentWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div>
                  <label className="block font-chapter text-[9.5px] tracking-[0.16em] uppercase text-muted-brown mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/65 bg-vintage-cream/85 text-dark-ink font-ui text-xs focus:outline-none focus:border-antique-leather"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-chapter text-[9.5px] tracking-[0.16em] uppercase text-muted-brown">
                      Your Comment *
                    </label>
                    <span className="font-ui text-[10px] text-muted-brown">
                      {commentText.length}/1000
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    minLength={2}
                    maxLength={1000}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write your thoughts about this chronicle..."
                    className="w-full px-2.5 py-1.5 rounded-sm border border-faded-sepia/65 bg-vintage-cream/85 text-dark-ink font-body text-xs leading-relaxed focus:outline-none focus:border-antique-leather resize-none"
                  />
                </div>

                {commentStatus && (
                  <p
                    role="status"
                    className={`px-2.5 py-1.5 rounded-sm border text-[11px] font-ui ${
                      commentStatus.type === "error"
                        ? "border-[#7C3427]/55 bg-[#7C3427]/10 text-[#68251a]"
                        : "border-antique-leather/50 bg-antique-gold/25 text-dark-ink"
                    }`}
                  >
                    {commentStatus.text}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={commentSubmitting}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-antique-leather text-vintage-cream hover:bg-deep-leather text-xs font-chapter tracking-[0.14em] disabled:opacity-60"
                  >
                    <Send className="w-3 h-3 text-antique-gold" />
                    <span>{commentSubmitting ? "POSTING..." : "POST COMMENT"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      flipEngineRef.current?.flipToPage(firstCommentLeafIdx)
                    }
                    className="font-fell italic text-xs text-antique-leather hover:underline"
                  >
                    View comments ({comments.length}) →
                  </button>
                </div>
              </form>
            </div>

            <p className="font-hand text-xs text-muted-brown pt-2 border-t border-faded-sepia/25">
              Reader notes appear on the following{" "}
              {paginatedComments.length === 1 ? "page" : "pages"}.
            </p>
          </div>
        </ArticleLeafFrame>
      );

      paginatedComments.forEach((group, cIdx) => {
        const leafIdx = leaves.length;
        leaves.push(
          <ArticleLeafFrame
            key={`comments-${cIdx}`}
            pageIndex={leafIdx}
            romanPage={toRomanNumeral(leafIdx + 1)}
            headerTitle={`Reader Comments${
              paginatedComments.length > 1
                ? ` · Page ${cIdx + 1} of ${paginatedComments.length}`
                : ""
            }`}
            side={isMobile ? "single" : leafIdx % 2 === 0 ? "left" : "right"}
          >
            <div className="h-full flex flex-col justify-between py-1">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-chapter text-sm sm:text-base tracking-[0.12em] text-dark-ink">
                    READER COMMENTS
                  </h2>
                  <span className="font-fell italic text-xs text-muted-brown">
                    {comments.length}{" "}
                    {comments.length === 1 ? "note" : "notes"}
                  </span>
                </div>
                <VintageDivider variant="ornate" className="my-2" />

                {group.length === 0 ? (
                  <div className="mt-6 p-4 border border-dashed border-faded-sepia/50 bg-old-paper/20 rounded-sm text-center space-y-1.5">
                    <MessageSquare className="w-5 h-5 text-muted-brown mx-auto opacity-70" />
                    <p className="font-fell italic text-sm text-muted-brown">
                      No comments yet on this chronicle.
                    </p>
                    <p className="font-body text-xs text-muted-brown/85">
                      Be the first reader to share your thoughts using the
                      comment form.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {group.map((c) => {
                      let dateLabel = c.createdAt.slice(0, 10);
                      try {
                        dateLabel = new Date(
                          c.createdAt.replace(" ", "T") +
                            (c.createdAt.includes("T") ? "" : "Z")
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        });
                      } catch {
                        // fallback to raw date prefix
                      }

                      return (
                        <div
                          key={c.id}
                          className="p-2.5 border border-faded-sepia/45 bg-old-paper/25 rounded-sm space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-faded-sepia/25 pb-1">
                            <span className="font-heading font-bold text-xs sm:text-[13px] text-antique-leather truncate">
                              {c.authorName}
                            </span>
                            <span className="font-fell italic text-[10.5px] text-muted-brown shrink-0">
                              {dateLabel}
                            </span>
                          </div>
                          <p className="font-body text-xs leading-relaxed text-dark-ink/95 whitespace-pre-wrap break-words">
                            {c.commentText}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="font-fell italic text-[11px] text-muted-brown pt-2 border-t border-faded-sepia/25">
                {cIdx < paginatedComments.length - 1
                  ? "Turn the leaf to read earlier comments →"
                  : "End of reader notes."}
              </p>
            </div>
          </ArticleLeafFrame>
        );
      });
    }

    if (!isMobile && leaves.length % 2 !== 0) {
      const idx = leaves.length;
      leaves.push(
        <ArticleLeafFrame
          key="endpaper"
          pageIndex={idx}
          romanPage={toRomanNumeral(idx + 1)}
          headerTitle={settings.bookTitle}
          side="right"
        >
          <div className="h-full flex flex-col items-center justify-center text-center opacity-70">
            <div className="w-24 h-24 rounded-full border border-faded-sepia/45 flex items-center justify-center mb-3">
              <span className="font-chapter text-2xl tracking-[0.2em] text-antique-leather">
                SB
              </span>
            </div>
            <p className="font-fell italic text-xs text-muted-brown max-w-[200px]">
              &ldquo;Every thought has a story. Every story deserves a page.&rdquo;
            </p>
          </div>
        </ArticleLeafFrame>
      );
    }

    return leaves;
  }, [
    article,
    formattedDate,
    isMobile,
    isPreview,
    paginatedBody,
    settings.bookTitle,
    comments.length,
    paginatedComments,
    commentAuthor,
    commentText,
    commentWebsite,
    commentSubmitting,
    commentStatus,
    handleSubmitComment,
  ]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPreview && onClosePreview) {
        onClosePreview();
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const activeTag = (activeEl?.tagName || "").toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select" ||
        activeEl?.isContentEditable
      ) {
        return;
      }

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
  }, [isPreview, onClosePreview]);

  const totalLeaves = bookLeaves.length;

  return (
    <main
      className={`${
        isPreview ? "fixed inset-0 z-50" : "relative min-h-screen"
      } w-full bg-[#100D09] flex flex-col items-center justify-center overflow-x-clip py-3 px-2 sm:px-4`}
    >
      <WorldMapBackdrop variant="book" />

      <div className="relative z-20 w-full flex flex-col items-center">
        {/* Top Reader Bar */}
        <div className="w-full max-w-[1060px] mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 mb-1">
          <div className="flex flex-wrap items-center gap-2">
            {isPreview && onClosePreview ? (
              <button
                type="button"
                onClick={onClosePreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-antique-gold bg-antique-leather text-vintage-cream text-xs font-chapter tracking-[0.14em]"
              >
                <X className="w-3.5 h-3.5 text-antique-gold" />
                <span>Return to Editor</span>
              </button>
            ) : (
              <>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold text-xs font-ui"
                >
                  <BookOpen className="w-3.5 h-3.5 text-antique-gold" />
                  <span>Journal Index</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold text-xs font-ui"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-antique-gold" />
                  <span className="hidden sm:inline">Portfolio</span>
                </Link>
              </>
            )}

            {isPreview && (
              <span className="px-2 py-1 rounded border border-antique-gold/50 bg-[#2e1c12] text-antique-gold font-chapter text-[10px] tracking-[0.16em]">
                PREVIEW ({article.status || "DRAFT"})
              </span>
            )}
          </div>

          <ReadingProgress
            currentPageIndex={Math.min(currentPageIndex, totalLeaves - 1)}
            totalPages={totalLeaves}
            romanPage={toRomanNumeral(
              Math.min(currentPageIndex, Math.max(0, totalLeaves - 1)) + 1
            )}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => flipEngineRef.current?.flipPrev()}
              aria-label="Previous page"
              className="p-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-antique-gold" />
            </button>
            <button
              type="button"
              onClick={() => flipEngineRef.current?.flipNext()}
              aria-label="Next page"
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

        {/* Semantic Breadcrumb Navigation */}
        {!isPreview && (
          <nav
            aria-label="Breadcrumb"
            className="w-full max-w-[1060px] mx-auto px-3 pb-1 text-[11px] font-ui text-parchment/75"
          >
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-antique-gold transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/journey" className="hover:text-antique-gold transition-colors">
                  My Journey
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog" className="hover:text-antique-gold transition-colors">
                  My Blog
                </Link>
              </li>
              {article.category && (
                <>
                  <li aria-hidden="true">/</li>
                  <li className="text-parchment/85">{article.category.name}</li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-antique-gold truncate max-w-[220px] sm:max-w-xs">
                {article.title}
              </li>
            </ol>
          </nav>
        )}

        {/* Open Leather Journal Book Frame */}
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
                key={`${article.id}-${totalLeaves}-${isMobile ? "m" : "d"}`}
                ref={flipEngineRef}
                isMobile={isMobile}
                onPageChange={(idx) => setCurrentPageIndex(idx)}
                onFlipStart={playTurnSound}
                initialPage={Math.min(
                  currentPageIndex,
                  Math.max(0, totalLeaves - 1)
                )}
              >
                {bookLeaves}
              </PageFlipEngine>
            </div>
          </div>
        </div>

        {/* Previous / Next Article Quick Bar below book */}
        {!isPreview && (article.prevArticle || article.nextArticle) && (
          <div className="w-full max-w-[960px] mx-auto flex flex-wrap items-center justify-between gap-2 px-3 pt-2.5 text-xs">
            {article.prevArticle ? (
              <a
                href={`/blog/${article.prevArticle.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-parchment hover:border-antique-gold hover:text-vintage-cream font-fell italic"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-antique-gold" />
                <span>Earlier: {article.prevArticle.title}</span>
              </a>
            ) : (
              <span />
            )}

            {article.nextArticle && (
              <a
                href={`/blog/${article.nextArticle.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-parchment hover:border-antique-gold hover:text-vintage-cream font-fell italic"
              >
                <span>Newer: {article.nextArticle.title}</span>
                <ChevronRight className="w-3.5 h-3.5 text-antique-gold" />
              </a>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

const ArticleLeafFrame = React.forwardRef<
  HTMLDivElement,
  {
    pageIndex: number;
    romanPage: string;
    headerTitle: string;
    side: "left" | "right" | "single";
    children: React.ReactNode;
  }
>(function ArticleLeafFrame(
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
        className="pointer-events-none absolute top-8 right-6 w-14 h-10 rounded-full blur-md opacity-20 bg-[#8B6B47]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-8 w-12 h-10 rounded-full blur-lg opacity-15 bg-[#6F5138]"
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
