"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { bookPages, BookPageMeta } from "@/data/chapters";
import { BookCover } from "./BookCover";
import { BookSpine } from "./BookSpine";
import { BookPage } from "./BookPage";
import { PageFlipEngine, PageFlipHandle } from "./PageFlipEngine";
import { PageNavigation } from "./PageNavigation";
import {
  TableOfContentsOverlay,
  TableOfContentsPage,
} from "./TableOfContents";
import { BookmarkedItem } from "./Bookmark";
import { WorldMapBackdrop } from "@/components/UI/WorldMapBackdrop";
import { LoadingScreen } from "@/components/UI/LoadingScreen";
import { TreasureIntro } from "@/components/Intro/TreasureIntro";
import { InsideCoverPage, PrefacePage } from "@/components/Chapters/FrontMatterPages";
import {
  AuthorChapterLeft,
  AuthorChapterRight,
} from "@/components/Chapters/AuthorChapter";
import {
  JourneyChapterLeft,
  JourneyChapterRight,
} from "@/components/Chapters/JourneyChapter";
import {
  ExperienceChapterLeft,
  ExperienceChapterRight,
} from "@/components/Chapters/ExperienceChapter";
import {
  SkillsChapterLeft,
  SkillsChapterRight,
} from "@/components/Chapters/SkillsChapter";
import {
  Project01Page,
  Project02Page,
  Project03Page,
  Project04Page,
  Project05Page,
} from "@/components/Chapters/ProjectsChapter";
import {
  ServicesChapterLeft,
  ServicesChapterRight,
} from "@/components/Chapters/ServicesChapter";
import {
  TeachingChapterLeft,
  TeachingChapterRight,
} from "@/components/Chapters/TeachingChapter";
import {
  PersonalChapterLeft,
  PersonalChapterRight,
} from "@/components/Chapters/PersonalChapter";
import {
  ContactChapterLeft,
  ContactChapterRight,
} from "@/components/Chapters/ContactChapter";
import {
  EpilogueLeftPage,
  EpilogueRightPage,
} from "@/components/Chapters/EpilogueChapter";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { generatePortfolioPdf } from "@/lib/generatePortfolioPdf";
import { getJourneyChapterBySlug } from "@/data/journeyChapters";
import { JourneySemanticArchive } from "./JourneySemanticArchive";

interface BookContainerProps {
  initialChapterSlug?: string;
  startOpen?: boolean;
}

export function BookContainer({
  initialChapterSlug,
  startOpen = false,
}: BookContainerProps = {}) {
  const initialChapter = initialChapterSlug
    ? getJourneyChapterBySlug(initialChapterSlug)
    : undefined;
  const openImmediately = startOpen || Boolean(initialChapter);
  const startingPage = initialChapter ? initialChapter.targetPageIndex : startOpen ? 2 : 0;

  const { portfolio, projects } = usePortfolioData();
  const [isReady, setIsReady] = useState(openImmediately);
  const [showIntro, setShowIntro] = useState(!openImmediately);
  const [introKey, setIntroKey] = useState(0);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(
    openImmediately ? "open" : "closed"
  );
  const [currentPageIndex, setCurrentPageIndex] = useState(startingPage);
  const [isMobile, setIsMobile] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false); // Disabled by default per spec
  const [readingMode, setReadingMode] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkedItem[]>([]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const flipEngineRef = useRef<PageFlipHandle>(null);
  const turnAudioRef = useRef<HTMLAudioElement | null>(null);
  const openAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsReady(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const turnAudio = new Audio("/sounds/page-turn.wav");
    turnAudio.volume = 0.28;
    turnAudioRef.current = turnAudio;

    const openAudio = new Audio("/sounds/book-open.wav");
    openAudio.volume = 0.34;
    openAudioRef.current = openAudio;
  }, []);

  const playTurnSound = useCallback(() => {
    if (!soundEnabled || !turnAudioRef.current) return;
    try {
      turnAudioRef.current.currentTime = 0;
      void turnAudioRef.current.play();
    } catch {
      // Ignore autoplay errors
    }
  }, [soundEnabled]);

  const playOpenSound = useCallback(() => {
    if (!soundEnabled || !openAudioRef.current) return;
    try {
      openAudioRef.current.currentTime = 0;
      void openAudioRef.current.play();
    } catch {
      // Ignore autoplay errors
    }
  }, [soundEnabled]);

  const handleOpenBook = useCallback(() => {
    if (phase !== "closed") return;
    setPhase("opening");
    playOpenSound();
    window.setTimeout(() => {
      setPhase("open");
      setCurrentPageIndex(0);
    }, 950);
  }, [phase, playOpenSound]);

  const handleCloseBook = useCallback(() => {
    setTocOpen(false);
    setReadingMode(false);
    setPhase("closed");
    setCurrentPageIndex(0);
  }, []);

  const handleNavigateToPage = useCallback((pageIdx: number) => {
    if (!flipEngineRef.current) return;
    flipEngineRef.current.flipToPage(pageIdx);
  }, []);

  const handleNextPage = useCallback(() => {
    flipEngineRef.current?.flipNext();
  }, []);

  const handlePrevPage = useCallback(() => {
    flipEngineRef.current?.flipPrev();
  }, []);

  // Keyboard Navigation (Left/Right arrows & Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || "").toLowerCase();
      const isTyping =
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select";

      if (e.key === "Escape") {
        if (tocOpen) {
          setTocOpen(false);
        } else if (readingMode) {
          setReadingMode(false);
        }
        return;
      }

      if (phase !== "open" || isTyping) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevPage();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, tocOpen, readingMode, handleNextPage, handlePrevPage]);

  const currentPageMeta: BookPageMeta =
    bookPages[currentPageIndex] || bookPages[0];

  const handleToggleBookmark = useCallback(() => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (item) => item.pageIndex === currentPageMeta.pageIndex
      );
      if (exists) {
        return prev.filter(
          (item) => item.pageIndex !== currentPageMeta.pageIndex
        );
      }
      const label = currentPageMeta.chapterRoman
        ? `${currentPageMeta.chapterRoman}: ${currentPageMeta.title}`
        : currentPageMeta.title;
      return [
        ...prev,
        {
          pageIndex: currentPageMeta.pageIndex,
          romanPage: currentPageMeta.romanPage,
          label,
        },
      ].sort((a, b) => a.pageIndex - b.pageIndex);
    });
  }, [currentPageMeta]);

  const handleDownloadPdf = useCallback(() => {
    setIsGeneratingPdf(true);
    try {
      generatePortfolioPdf(portfolio, projects);
    } finally {
      window.setTimeout(() => setIsGeneratingPdf(false), 500);
    }
  }, [portfolio, projects]);

  const contactPageIndex = useMemo(
    () => bookPages.find((p) => p.chapterId === "contact")?.pageIndex ?? 22,
    []
  );
  const epiloguePageIndex = useMemo(
    () => bookPages.find((p) => p.chapterId === "epilogue")?.pageIndex ?? 24,
    []
  );

  const renderPageContent = useCallback(
    (meta: BookPageMeta) => {
      switch (meta.variant) {
        case "inside-cover":
          return <InsideCoverPage isActive={phase === "open" && currentPageIndex <= 1} />;
        case "preface":
          return (
            <PrefacePage onContinueToToc={() => handleNavigateToPage(2)} />
          );
        case "toc":
          return (
            <TableOfContentsPage
              onNavigate={handleNavigateToPage}
              currentPageIndex={currentPageIndex}
            />
          );
        case "author-left":
          return <AuthorChapterLeft />;
        case "author-right":
          return <AuthorChapterRight />;
        case "journey-left":
          return <JourneyChapterLeft />;
        case "journey-right":
          return <JourneyChapterRight />;
        case "experience-left":
          return <ExperienceChapterLeft />;
        case "experience-right":
          return <ExperienceChapterRight />;
        case "skills-left":
          return <SkillsChapterLeft />;
        case "skills-right":
          return <SkillsChapterRight />;
        case "project-ml":
          return <Project01Page />;
        case "project-gettutor":
          return <Project02Page />;
        case "project-beacoder":
          return <Project03Page />;
        case "project-mindcare":
          return <Project04Page />;
        case "project-freelance":
          return <Project05Page />;
        case "services-left":
          return <ServicesChapterLeft />;
        case "services-right":
          return (
            <ServicesChapterRight
              onJumpToContact={() => handleNavigateToPage(contactPageIndex)}
            />
          );
        case "teaching-left":
          return <TeachingChapterLeft />;
        case "teaching-right":
          return <TeachingChapterRight />;
        case "beyond-left":
          return <PersonalChapterLeft />;
        case "beyond-right":
          return <PersonalChapterRight />;
        case "contact-left":
          return <ContactChapterLeft />;
        case "contact-right":
          return <ContactChapterRight />;
        case "epilogue-left":
          return (
            <EpilogueLeftPage
              onJumpToContact={() => handleNavigateToPage(contactPageIndex)}
              onCloseBook={handleCloseBook}
            />
          );
        case "epilogue-right":
          return (
            <EpilogueRightPage
              isActive={phase === "open" && currentPageIndex >= epiloguePageIndex}
            />
          );
      }
    },
    [
      phase,
      currentPageIndex,
      contactPageIndex,
      epiloguePageIndex,
      handleNavigateToPage,
      handleCloseBook,
    ]
  );

  const renderedPages = useMemo(
    () =>
      bookPages.map((meta) => (
        <BookPage
          key={meta.pageIndex}
          meta={meta}
          side={isMobile ? "single" : meta.pageIndex % 2 === 0 ? "left" : "right"}
        >
          {renderPageContent(meta)}
        </BookPage>
      )),
    [isMobile, renderPageContent]
  );

  return (
    <main className="relative min-h-screen w-full library-desk-bg flex flex-col items-center justify-center overflow-x-clip py-3 sm:py-5 px-2 sm:px-4">
      <LoadingScreen visible={!isReady} />
      {isReady && showIntro && (
        <TreasureIntro
          key={introKey}
          onFinish={(reason) => {
            setShowIntro(false);
            if (reason === "completed") {
              setPhase("open");
              setCurrentPageIndex(0);
            }
          }}
        />
      )}
      <WorldMapBackdrop variant="book" dimmed={readingMode} />

      {/* Warm candlelight vignette; deepens in Reading Mode */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-all duration-500 z-10 ${
          readingMode ? "bg-black/55" : "bg-transparent"
        }`}
      />

      <div className="relative z-20 w-full flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {phase !== "open" ? (
            <motion.section
              key="cover-stage"
              aria-label="Ancient Book Cover"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45 }}
              className="w-full flex flex-col items-center justify-center"
            >
              <BookCover
                isOpening={phase === "opening"}
                onOpenBook={handleOpenBook}
                onReplayIntro={() => {
                  setIntroKey((k) => k + 1);
                  setShowIntro(true);
                }}
              />
            </motion.section>
          ) : (
            <motion.section
              key="open-book-stage"
              aria-label="Open Manuscript"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex flex-col items-center justify-center"
            >
              {/* Controls + Interactive 3D Open Book */}
              <PageNavigation
                currentPage={currentPageMeta}
                totalPages={bookPages.length}
                onOpenToc={() => setTocOpen(true)}
                onCloseBook={handleCloseBook}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                readingMode={readingMode}
                onToggleReadingMode={() => setReadingMode((r) => !r)}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onJumpToPage={handleNavigateToPage}
                onPrevPage={handlePrevPage}
                onNextPage={handleNextPage}
                onDownloadPdf={handleDownloadPdf}
                isGeneratingPdf={isGeneratingPdf}
                onReplayIntro={() => {
                  setTocOpen(false);
                  setReadingMode(false);
                  setIntroKey((k) => k + 1);
                  setShowIntro(true);
                }}
              />

              {/* Outer Antique Leather Open Hardcover Frame */}
              <div
                className={`relative z-20 rounded-lg p-2 sm:p-3.5 shadow-book-open border border-black/80 transition-transform duration-500 ${
                  readingMode ? "scale-[1.02]" : ""
                }`}
                style={{
                  backgroundImage: "url('/textures/leather-back.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {/* Thick stacked paper edges on left and right sides on desktop */}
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
                  </>
                )}

                {/* Central Book Spine Shadow on 2-page spread */}
                {!isMobile && <BookSpine mode="open" />}

                {/* Interactive Physical Page-Flip Engine */}
                <div className="relative z-10 py-28 -my-28 px-4 sm:px-8 -mx-4 sm:-mx-8 overflow-hidden pointer-events-none">
                  <div className="pointer-events-auto rounded-sm">
                    <PageFlipEngine
                      ref={flipEngineRef}
                      isMobile={isMobile}
                      onPageChange={(idx) => setCurrentPageIndex(idx)}
                      onFlipStart={playTurnSound}
                      initialPage={currentPageIndex}
                    >
                      {renderedPages}
                    </PageFlipEngine>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Table of Contents Overlay */}
      <TableOfContentsOverlay
        isOpen={tocOpen}
        onClose={() => setTocOpen(false)}
        onNavigate={handleNavigateToPage}
        currentPageIndex={currentPageIndex}
      />

      {/* Search-engine and screen-reader accessible semantic archive of all book chapters */}
      <JourneySemanticArchive
        portfolio={portfolio}
        projects={projects}
        activeChapterSlug={initialChapterSlug}
        useH1={phase === "open"}
      />
    </main>
  );
}
