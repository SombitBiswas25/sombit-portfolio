"use client";

import React from "react";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

export function TeachingChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { teaching } = portfolioData;

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter VII · The Art of Teaching
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.14em] text-dark-ink mt-0.5">
            SHARING KNOWLEDGE
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        {/* Highlighted Scholar's Epigraph */}
        <div className="my-3 p-3.5 border-y-2 border-double border-antique-leather/55 bg-old-paper/30 text-center">
          <blockquote className="font-fell italic text-base sm:text-lg text-dark-ink leading-snug">
            &ldquo;{teaching.quote}&rdquo;
          </blockquote>
        </div>

        <div className="space-y-3 mt-3">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            The Scholar&apos;s Teaching Philosophy
          </h3>
          <p className="font-body text-[12.5px] sm:text-[13px] leading-relaxed text-dark-ink/95 drop-cap">
            {teaching.philosophy}
          </p>
        </div>
      </div>

      <div className="border-l-2 border-antique-gold pl-3 py-1">
        <p className="font-hand text-base text-antique-leather leading-snug">
          {teaching.journalNote}
        </p>
      </div>
    </div>
  );
}

export function TeachingChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { teaching } = portfolioData;

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1 mb-3">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Four Pillars of Instruction
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Journal VI-B
          </span>
        </div>

        <div className="space-y-2.5">
          {teaching.pillars.map((pillar, idx) => (
            <article
              key={pillar.title}
              className="p-2.5 border border-faded-sepia/40 bg-old-paper/20 rounded-sm"
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full border border-antique-leather/60 bg-vintage-cream/70 flex items-center justify-center font-chapter text-[10px] text-antique-leather shrink-0">
                  {idx + 1}
                </span>
                <h4 className="font-heading font-bold text-[15px] text-dark-ink">
                  {pillar.title}
                </h4>
              </div>
              <p className="mt-1 font-body text-[11.5px] leading-relaxed text-dark-ink/90 pl-7">
                {pillar.text}
              </p>
            </article>
          ))}
        </div>
      </div>

      <p className="font-fell italic text-[11.5px] text-center text-muted-brown border-t border-faded-sepia/25 pt-2">
        From first syntax errors to shipping real-world projects with lasting
        confidence.
      </p>
    </div>
  );
}
