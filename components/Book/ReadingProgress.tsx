"use client";

import React from "react";

interface ReadingProgressProps {
  currentPageIndex: number;
  totalPages: number;
  romanPage: string;
}

export function ReadingProgress({
  currentPageIndex,
  totalPages,
  romanPage,
}: ReadingProgressProps) {
  const pct =
    totalPages > 1
      ? Math.round(((currentPageIndex + 1) / totalPages) * 100)
      : 100;

  return (
    <div
      className="flex items-center gap-3 font-ui text-[11px] text-parchment/85"
      aria-label={`Reading progress: page ${currentPageIndex + 1} of ${totalPages}`}
    >
      <span className="font-chapter tracking-[0.16em] text-antique-gold whitespace-nowrap">
        FOLIO {romanPage.toUpperCase()} · {currentPageIndex + 1}/{totalPages}
      </span>
      <div className="hidden sm:block w-24 h-1.5 rounded-full bg-black/50 border border-antique-gold/25 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-faded-sepia to-antique-gold transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="hidden md:inline text-old-paper/75">{pct}%</span>
    </div>
  );
}
