"use client";

import React from "react";
import { TimelineEntry } from "@/data/portfolio";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

function TimelineLedgerEntry({ entry }: { entry: TimelineEntry }) {
  return (
    <article className="relative pl-5 pb-3 border-l border-faded-sepia/65 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border border-dark-ink bg-antique-gold"
      />
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="font-hand text-sm font-semibold text-antique-leather">
          {entry.dateLabel}
        </span>
        <span className="font-chapter text-[9px] tracking-[0.18em] px-1.5 py-0.5 border border-faded-sepia/40 bg-old-paper/35 text-muted-brown uppercase">
          {entry.category}
        </span>
      </div>
      <h3 className="font-heading font-bold text-[15px] text-dark-ink leading-snug mt-0.5">
        {entry.title}
      </h3>
      <p className="font-fell italic text-[11px] text-muted-brown">
        {entry.subtitle}
      </p>
      <p className="font-body text-[11.5px] leading-relaxed text-dark-ink/90 mt-1">
        {entry.description}
      </p>
      <p className="font-hand text-xs text-faded-sepia mt-0.5">
        ~ {entry.marginalia}
      </p>
    </article>
  );
}

export function JourneyChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const firstHalf = portfolioData.timeline.slice(0, 3);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter II · The Journey
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.1em] text-dark-ink mt-0.5">
            A PATH THROUGH KNOWLEDGE AND CREATION
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <p className="font-fell italic text-xs text-muted-brown text-center mb-3">
          Academic Foundations &amp; Early Chronicles (Dates editable in archive)
        </p>

        <div className="space-y-2.5 pl-1">
          {firstHalf.map((entry) => (
            <TimelineLedgerEntry key={entry.id} entry={entry} />
          ))}
        </div>
      </div>

      <p className="font-hand text-sm text-muted-brown border-t border-faded-sepia/25 pt-1.5">
        Recorded with care — no dates fabricated, ready for archival dating.
      </p>
    </div>
  );
}

export function JourneyChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const secondHalf = portfolioData.timeline.slice(3);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1.5 mb-3">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Chronicles of Practice &amp; Creation
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Folio II-B
          </span>
        </div>

        <div className="space-y-2 pl-1">
          {secondHalf.map((entry) => (
            <TimelineLedgerEntry key={entry.id} entry={entry} />
          ))}
        </div>
      </div>

      <div className="mt-2 px-3 py-2 border border-dashed border-faded-sepia/55 bg-old-paper/25">
        <p className="font-fell italic text-[11.5px] text-dark-ink/85 text-center">
          &ldquo;Every discipline studied became a stone laid beneath the next
          creation.&rdquo;
        </p>
      </div>
    </div>
  );
}
