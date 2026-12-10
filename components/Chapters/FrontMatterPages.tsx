"use client";

import React from "react";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { WaxSeal } from "@/components/UI/AntiqueDecoration";
import { InkTypewriter } from "@/components/UI/InkTypewriter";

export function InsideCoverPage({ isActive = true }: { isActive?: boolean }) {
  const { portfolio: portfolioData } = usePortfolioData();
  return (
    <div className="h-full flex flex-col items-center justify-between text-center py-4 px-2">
      <div className="w-full">
        <p className="font-chapter text-[10px] tracking-[0.3em] text-muted-brown uppercase">
          Ex Libris · Archival Folio
        </p>
        <h2 className="font-chapter text-lg sm:text-xl tracking-[0.18em] text-dark-ink mt-1">
          {portfolioData.bookTitle}
        </h2>
        <VintageDivider variant="diamond" />
      </div>

      <div className="max-w-xs mx-auto my-auto space-y-4">
        <p className="font-chapter text-[10px] tracking-[0.25em] text-faded-sepia uppercase">
          Dedication
        </p>
        <blockquote className="font-fell italic text-lg sm:text-xl leading-relaxed text-dark-ink">
          <InkTypewriter
            text={`“${portfolioData.dedication}”`}
            active={isActive}
            delayMs={250}
            speedMs={24}
          />
        </blockquote>
        <div className="w-16 h-[1px] bg-faded-sepia/60 mx-auto" />
        <p className="font-hand text-lg text-muted-brown">
          Inscribed by {portfolioData.author.name}
        </p>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <WaxSeal initials="SB" />
        <span className="font-chapter text-[9px] tracking-[0.26em] text-faded-sepia">
          EST. {portfolioData.establishedYear}
        </span>
      </div>
    </div>
  );
}

export function PrefacePage({
  onContinueToToc,
}: {
  onContinueToToc: () => void;
}) {
  const { portfolio: portfolioData } = usePortfolioData();
  return (
    <div className="h-full flex flex-col justify-between py-2">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.28em] text-muted-brown uppercase">
            Prologue
          </p>
          <h2 className="font-chapter text-xl sm:text-2xl tracking-[0.16em] text-dark-ink mt-0.5">
            PREFACE
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <div className="mt-3 space-y-4 font-body text-[13px] sm:text-sm leading-relaxed text-dark-ink/95">
          <p className="drop-cap">{portfolioData.preface}</p>
          <p>{portfolioData.prefaceContext}</p>

          <div className="border-l-2 border-faded-sepia/60 pl-3 py-1 bg-old-paper/25">
            <p className="font-hand text-base sm:text-lg text-antique-leather leading-snug">
              Reader&apos;s Note: Turn each leaf at your own pace, use the Table
              of Contents to visit any chapter directly, or bookmark folios you
              wish to revisit.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-3 flex items-center justify-between border-t border-faded-sepia/25">
        <span className="font-fell italic text-xs text-muted-brown">
          Let us begin the chronicle.
        </span>
        <button
          type="button"
          onClick={onContinueToToc}
          className="px-3 py-1 rounded-sm border border-antique-leather/50 bg-antique-gold/20 hover:bg-antique-gold/35 font-chapter text-[10px] tracking-[0.16em] text-dark-ink transition-colors"
        >
          OPEN CONTENTS →
        </button>
      </div>
    </div>
  );
}
