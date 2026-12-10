"use client";

import React from "react";
import { BookPageMeta } from "@/data/chapters";
import { CornerFlourish } from "@/components/UI/AntiqueDecoration";

interface BookPageProps {
  meta: BookPageMeta;
  side?: "left" | "right" | "single";
  children: React.ReactNode;
}

const STAIN_PRESETS = [
  {
    spot1: "top-6 right-8 w-16 h-12",
    spot2: "bottom-12 left-7 w-10 h-10",
    ring: "bottom-20 right-10",
    tearCorner: "tr",
  },
  {
    spot1: "top-14 left-6 w-14 h-14",
    spot2: "bottom-8 right-12 w-20 h-10",
    ring: "top-24 right-8",
    tearCorner: "br",
  },
  {
    spot1: "bottom-16 left-10 w-18 h-12",
    spot2: "top-8 right-10 w-9 h-9",
    ring: "bottom-10 left-12",
    tearCorner: "tl",
  },
  {
    spot1: "top-10 left-10 w-12 h-16",
    spot2: "bottom-14 right-6 w-14 h-10",
    ring: "top-16 left-14",
    tearCorner: "bl",
  },
  {
    spot1: "top-20 right-5 w-12 h-12",
    spot2: "bottom-6 left-14 w-16 h-8",
    ring: "bottom-24 left-8",
    tearCorner: "tr",
  },
];

export const BookPage = React.forwardRef<HTMLDivElement, BookPageProps>(
  function BookPage({ meta, side = "single", children }, ref) {
    const preset = STAIN_PRESETS[meta.stainSeed % STAIN_PRESETS.length];
    const isEven = meta.pageIndex % 2 === 0;
    const gutterClass =
      side === "left" || (side === "single" && !isEven)
        ? "page-gutter-left"
        : "page-gutter-right";

    return (
      <div
        ref={ref}
        data-page-index={meta.pageIndex}
        className={`relative w-full h-full parchment-page-surface ${gutterClass} text-dark-ink overflow-hidden select-text`}
      >
        {/* Unique subtle age spots & tea-stain blotches (never identical across adjacent pages) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full blur-md opacity-25 bg-[#8B6B47] ${preset.spot1}`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full blur-lg opacity-20 bg-[#6F5138] ${preset.spot2}`}
        />

        {/* Faint vintage ink ring / watermark */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute w-14 h-14 rounded-full border border-faded-sepia/15 opacity-40 ${preset.ring}`}
        />

        {/* Subtle paper fold / wrinkle shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              meta.stainSeed % 2 === 0
                ? "linear-gradient(125deg, transparent 42%, rgba(111,81,56,0.16) 49%, transparent 56%)"
                : "linear-gradient(55deg, transparent 44%, rgba(111,81,56,0.14) 50%, transparent 57%)",
          }}
        />

        {/* Slightly irregular / nicked paper edge effect on outer corners */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`pointer-events-none absolute w-5 h-5 text-[#22150e]/35 ${
            preset.tearCorner === "tr"
              ? "top-0 right-0"
              : preset.tearCorner === "br"
              ? "bottom-0 right-0 rotate-90"
              : preset.tearCorner === "bl"
              ? "bottom-0 left-0 rotate-180"
              : "top-0 left-0 -rotate-90"
          }`}
          fill="currentColor"
        >
          <path d="M16 0 L24 0 L24 9 L20 6 L18 3 Z" />
        </svg>

        {/* Faint center watermark compass / monogram */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]"
        >
          <div className="w-40 h-40 rounded-full border-2 border-dark-ink flex items-center justify-center">
            <span className="font-chapter text-4xl tracking-[0.2em]">SB</span>
          </div>
        </div>

        {/* Historical corner ornaments */}
        <CornerFlourish position="tl" />
        <CornerFlourish position="tr" />
        <CornerFlourish position="bl" />
        <CornerFlourish position="br" />

        {/* Inner Page Frame */}
        <div className="relative z-10 h-full flex flex-col justify-between px-5 py-4 sm:px-7 sm:py-5">
          {/* Top Running Header */}
          <header className="flex items-center justify-between border-b border-faded-sepia/30 pb-1.5 mb-2 shrink-0">
            <span className="font-chapter text-[9px] sm:text-[10px] tracking-[0.2em] text-muted-brown uppercase truncate max-w-[75%]">
              {meta.chapterRoman ? `${meta.chapterRoman} · ${meta.title}` : meta.title}
            </span>
            <span className="font-fell italic text-[11px] text-muted-brown">
              {meta.romanPage}
            </span>
          </header>

          {/* Main Readable Content Area */}
          <div className="flex-1 min-h-0 overflow-y-auto parchment-scroll pr-0.5">
            {children}
          </div>

          {/* Bottom Page Footer with Roman Numeral */}
          <footer className="flex items-center justify-between border-t border-faded-sepia/25 pt-1.5 mt-2 shrink-0">
            <span className="font-fell italic text-[10px] text-faded-sepia/80">
              The Story of Sombit
            </span>
            <span className="font-chapter text-[11px] tracking-[0.22em] text-dark-ink/80">
              — {meta.romanPage} —
            </span>
          </footer>
        </div>
      </div>
    );
  }
);
