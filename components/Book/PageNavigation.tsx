"use client";

import React from "react";
import {
  List,
  BookX,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  Feather,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { SoundControl } from "@/components/UI/SoundControl";
import { Bookmark, BookmarkedItem } from "./Bookmark";
import { ReadingProgress } from "./ReadingProgress";
import { BookPageMeta } from "@/data/chapters";

interface PageNavigationProps {
  currentPage: BookPageMeta;
  totalPages: number;
  onOpenToc: () => void;
  onCloseBook: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  readingMode: boolean;
  onToggleReadingMode: () => void;
  bookmarks: BookmarkedItem[];
  onToggleBookmark: () => void;
  onJumpToPage: (pageIndex: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onDownloadPdf: () => void;
  isGeneratingPdf: boolean;
  onReplayIntro?: () => void;
}

export function PageNavigation({
  currentPage,
  totalPages,
  onOpenToc,
  onCloseBook,
  soundEnabled,
  onToggleSound,
  readingMode,
  onToggleReadingMode,
  bookmarks,
  onToggleBookmark,
  onJumpToPage,
  onPrevPage,
  onNextPage,
  onDownloadPdf,
  isGeneratingPdf,
  onReplayIntro,
}: PageNavigationProps) {
  return (
    <div className="w-full max-w-[1060px] mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 mb-1 sm:mb-2 z-30">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCloseBook}
          title="Close Book Cover"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors font-ui text-xs"
        >
          <BookX className="w-3.5 h-3.5 text-antique-gold" />
          <span className="hidden sm:inline">Close Cover</span>
        </button>

        <button
          type="button"
          onClick={onOpenToc}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors font-ui text-xs"
        >
          <List className="w-3.5 h-3.5 text-antique-gold" />
          <span>Contents</span>
        </button>

        <Link
          href="/blog"
          title="My Journal — The Chronicles of Sombit"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/55 bg-antique-leather/80 text-vintage-cream hover:border-antique-gold hover:bg-antique-leather transition-colors font-ui text-xs"
        >
          <Feather className="w-3.5 h-3.5 text-antique-gold" />
          <span>My Journal</span>
        </Link>

        {onReplayIntro && (
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay Opening Animation"
            aria-label="Replay Opening Animation"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors font-ui text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-antique-gold" />
            <span className="hidden lg:inline">Intro</span>
          </button>
        )}
      </div>

      <ReadingProgress
        currentPageIndex={currentPage.pageIndex}
        totalPages={totalPages}
        romanPage={currentPage.romanPage}
      />

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onPrevPage}
          disabled={currentPage.pageIndex <= 0}
          aria-label="Previous Page"
          title="Previous Page"
          className="p-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-antique-gold" />
        </button>
        <button
          type="button"
          onClick={onNextPage}
          disabled={currentPage.pageIndex >= totalPages - 1}
          aria-label="Next Page"
          title="Next Page"
          className="p-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-3.5 h-3.5 text-antique-gold" />
        </button>

        <Bookmark
          currentPage={currentPage}
          bookmarks={bookmarks}
          onToggleBookmark={onToggleBookmark}
          onJumpToPage={onJumpToPage}
        />

        <SoundControl enabled={soundEnabled} onToggle={onToggleSound} />

        <button
          type="button"
          onClick={onToggleReadingMode}
          aria-pressed={readingMode}
          title={readingMode ? "Exit Focused Reading Mode" : "Focused Reading Mode"}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors font-ui text-xs"
        >
          {readingMode ? (
            <Minimize2 className="w-3.5 h-3.5 text-antique-gold" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5 text-antique-gold" />
          )}
          <span className="hidden lg:inline">
            {readingMode ? "Standard View" : "Reading Mode"}
          </span>
        </button>

        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isGeneratingPdf}
          title="Download Formatted Portfolio PDF"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/55 bg-antique-leather/90 text-vintage-cream hover:bg-antique-leather hover:border-antique-gold transition-colors font-ui text-xs disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5 text-antique-gold" />
          <span className="hidden md:inline">
            {isGeneratingPdf ? "Binding PDF..." : "PDF"}
          </span>
        </button>
      </div>
    </div>
  );
}
