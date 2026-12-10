"use client";

import React, { useState } from "react";
import { Bookmark as BookmarkIcon, X } from "lucide-react";
import { BookPageMeta } from "@/data/chapters";

export interface BookmarkedItem {
  pageIndex: number;
  romanPage: string;
  label: string;
}

interface BookmarkProps {
  currentPage: BookPageMeta;
  bookmarks: BookmarkedItem[];
  onToggleBookmark: () => void;
  onJumpToPage: (pageIndex: number) => void;
}

export function Bookmark({
  currentPage,
  bookmarks,
  onToggleBookmark,
  onJumpToPage,
}: BookmarkProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isBookmarked = bookmarks.some(
    (b) => b.pageIndex === currentPage.pageIndex
  );

  return (
    <div className="relative">
      <div className="inline-flex items-center rounded border border-antique-gold/35 bg-deep-leather/85 overflow-hidden">
        <button
          type="button"
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          aria-label={
            isBookmarked
              ? `Remove bookmark for page ${currentPage.romanPage}`
              : `Bookmark page ${currentPage.romanPage}`
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-vintage-cream hover:bg-antique-leather/80 transition-colors font-ui text-xs"
        >
          <BookmarkIcon
            className={`w-3.5 h-3.5 ${
              isBookmarked
                ? "fill-antique-gold text-antique-gold"
                : "text-old-paper/80"
            }`}
          />
          <span className="hidden md:inline">
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </span>
        </button>

        {bookmarks.length > 0 && (
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="View saved bookmarks"
            className="px-2 py-1.5 border-l border-antique-gold/30 text-antique-gold font-ui text-xs hover:bg-antique-leather/80"
          >
            {bookmarks.length}
          </button>
        )}
      </div>

      {drawerOpen && bookmarks.length > 0 && (
        <div
          className="absolute right-0 mt-2 w-60 rounded border border-antique-gold/45 bg-deep-leather text-vintage-cream shadow-2xl p-2.5 z-40"
          role="region"
          aria-label="Session Bookmarks"
        >
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-antique-gold/25">
            <span className="font-chapter text-[10px] tracking-[0.2em] text-antique-gold uppercase">
              Saved Ribbons
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close bookmarks list"
              className="text-parchment/70 hover:text-vintage-cream"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="space-y-1 max-h-48 overflow-y-auto">
            {bookmarks.map((bm) => (
              <li key={bm.pageIndex}>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToPage(bm.pageIndex);
                    setDrawerOpen(false);
                  }}
                  className="w-full text-left flex items-center justify-between px-2 py-1.5 rounded text-xs hover:bg-antique-leather/80 transition-colors"
                >
                  <span className="truncate font-body text-vintage-cream/90 pr-2">
                    {bm.label}
                  </span>
                  <span className="font-chapter text-[10px] text-antique-gold shrink-0">
                    p. {bm.romanPage}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
