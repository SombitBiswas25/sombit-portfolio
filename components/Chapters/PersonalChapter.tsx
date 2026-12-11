"use client";

import React from "react";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

export function PersonalChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { beyondPages } = portfolioData;
  const firstTwo = beyondPages.entries.slice(0, 2);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter VIII · Beyond the Pages
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.12em] text-dark-ink mt-0.5">
            THE PERSON BEHIND THE PROFESSION
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <p className="font-fell italic text-xs sm:text-[13px] text-center text-muted-brown px-2 mb-3">
          &ldquo;{beyondPages.epigraph}&rdquo;
        </p>

        <div className="space-y-3">
          {firstTwo.map((entry) => (
            <section
              key={entry.heading}
              className="p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-heading font-bold text-base text-dark-ink">
                  {entry.heading}
                </h3>
                <span className="font-hand text-xs text-faded-sepia">
                  {entry.editableTag}
                </span>
              </div>
              <p className="font-body text-[12px] leading-relaxed text-dark-ink/90">
                {entry.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PersonalChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { beyondPages } = portfolioData;
  const lastTwo = beyondPages.entries.slice(2);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Curiosity &amp; Horizon
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Folio VIII-B
          </span>
        </div>

        {lastTwo.map((entry) => (
          <section
            key={entry.heading}
            className="p-3 border border-faded-sepia/45 bg-old-paper/20 rounded-sm"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="font-heading font-bold text-base text-dark-ink">
                {entry.heading}
              </h4>
              <span className="font-hand text-xs text-faded-sepia">
                {entry.editableTag}
              </span>
            </div>
            <p className="font-body text-[12px] leading-relaxed text-dark-ink/90">
              {entry.body}
            </p>
          </section>
        ))}
      </div>

      <div className="p-3 border border-dashed border-faded-sepia/55 bg-vintage-cream/30 text-center">
        <p className="font-hand text-base text-antique-leather">
          Blank margin space reserved for the next lessons, travels, and builds
          yet to come.
        </p>
      </div>
    </div>
  );
}
