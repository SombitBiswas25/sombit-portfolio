"use client";

import React from "react";
import { X, BookOpen, Feather } from "lucide-react";
import Link from "next/link";
import { tocEntries } from "@/data/chapters";
import { VintageDivider } from "@/components/UI/VintageDivider";

interface TableOfContentsPageProps {
  onNavigate: (pageIndex: number) => void;
  currentPageIndex: number;
}

export function TableOfContentsPage({
  onNavigate,
  currentPageIndex,
}: TableOfContentsPageProps) {
  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.28em] text-muted-brown uppercase">
            Index Manuscriptum
          </p>
          <h2 className="font-chapter text-xl sm:text-2xl text-dark-ink tracking-[0.14em] mt-0.5">
            TABLE OF CONTENTS
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <nav aria-label="Book Chapters" className="mt-1.5 space-y-1">
          {tocEntries.map((entry) => {
            const isActive =
              currentPageIndex >= entry.targetPageIndex &&
              currentPageIndex <= entry.targetPageIndex + 1;

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onNavigate(entry.targetPageIndex)}
                className={`w-full text-left group flex items-baseline gap-2 px-2 py-1 rounded-sm transition-colors border ${
                  isActive
                    ? "bg-antique-gold/20 border-faded-sepia/45"
                    : "border-transparent hover:bg-old-paper/45 hover:border-faded-sepia/30"
                }`}
              >
                <span className="font-chapter text-[9.5px] tracking-[0.14em] text-antique-leather shrink-0 w-24">
                  {entry.roman}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-heading font-semibold text-[13.5px] sm:text-sm text-dark-ink group-hover:text-antique-leather transition-colors truncate leading-tight">
                    {entry.title}
                  </span>
                  <span className="block font-fell italic text-[10.5px] text-muted-brown truncate leading-tight">
                    {entry.subtitle}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:block flex-1 border-b border-dotted border-faded-sepia/50 mx-1"
                />
                <span className="font-chapter text-[11px] text-dark-ink/85 shrink-0">
                  {entry.targetRomanPage}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-2 p-2.5 border border-antique-leather/50 bg-old-paper/30 rounded-sm flex items-center justify-between gap-2">
        <div>
          <p className="font-chapter text-[9.5px] tracking-[0.18em] text-antique-leather uppercase flex items-center gap-1">
            <Feather className="w-3 h-3" />
            <span>MY JOURNAL</span>
          </p>
          <p className="font-fell italic text-[11px] text-muted-brown">
            Every thought has a story. Every story deserves a page.
          </p>
        </div>
        <Link
          href="/blog"
          className="px-2.5 py-1.5 rounded-sm bg-antique-leather text-vintage-cream hover:bg-deep-leather font-chapter text-[9px] tracking-[0.14em] shrink-0"
        >
          EXPLORE MY JOURNAL &rarr;
        </Link>
      </div>
    </div>
  );
}

interface TableOfContentsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (pageIndex: number) => void;
  currentPageIndex: number;
}

export function TableOfContentsOverlay({
  isOpen,
  onClose,
  onNavigate,
  currentPageIndex,
}: TableOfContentsOverlayProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="toc-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg parchment-page-surface border-2 border-antique-leather rounded-md shadow-2xl p-6 text-dark-ink max-h-[85vh] overflow-y-auto parchment-scroll"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Table of Contents"
          className="absolute top-3.5 right-3.5 p-1.5 rounded border border-faded-sepia/40 hover:bg-old-paper/60 text-dark-ink focus:outline-none focus:ring-2 focus:ring-antique-gold"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-4 h-4 text-antique-leather" />
          <span className="font-chapter text-[10px] tracking-[0.25em] text-muted-brown uppercase">
            Manuscript Index
          </span>
        </div>
        <h2
          id="toc-modal-title"
          className="font-chapter text-xl tracking-[0.15em] text-dark-ink"
        >
          TABLE OF CONTENTS
        </h2>
        <VintageDivider variant="simple" className="my-3" />

        <div className="space-y-2">
          {tocEntries.map((entry) => {
            const active = currentPageIndex === entry.targetPageIndex;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onNavigate(entry.targetPageIndex);
                  onClose();
                }}
                className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded border transition-colors ${
                  active
                    ? "bg-antique-gold/25 border-antique-leather/55"
                    : "border-faded-sepia/25 hover:bg-old-paper/45"
                }`}
              >
                <div>
                  <div className="font-chapter text-[10px] tracking-[0.16em] text-antique-leather">
                    {entry.roman}
                  </div>
                  <div className="font-heading font-semibold text-base text-dark-ink">
                    {entry.title}
                  </div>
                  <div className="font-fell italic text-xs text-muted-brown">
                    {entry.subtitle}
                  </div>
                </div>
                <span className="font-chapter text-xs px-2 py-0.5 rounded bg-old-paper/50 border border-faded-sepia/35">
                  p. {entry.targetRomanPage}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 pt-3 border-t border-faded-sepia/35 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-chapter text-[10px] tracking-[0.2em] text-antique-leather uppercase">
              MY JOURNAL — BOOK TWO
            </p>
            <p className="font-fell italic text-xs text-muted-brown">
              Every thought has a story. Every story deserves a page.
            </p>
          </div>
          <Link
            href="/blog"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-antique-leather text-vintage-cream font-chapter text-[10px] tracking-[0.16em]"
          >
            <Feather className="w-3 h-3 text-antique-gold" />
            <span>EXPLORE MY JOURNAL</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
