"use client";

import React from "react";
import { SkillCategory } from "@/data/portfolio";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { TechnicalSketch } from "@/components/UI/AntiqueDecoration";

function SkillNotebookBlock({ category }: { category: SkillCategory }) {
  return (
    <section className="border border-faded-sepia/45 bg-old-paper/20 p-2.5 rounded-sm">
      <div className="flex items-center justify-between gap-2 border-b border-faded-sepia/30 pb-1.5 mb-2">
        <div>
          <p className="font-chapter text-[9px] tracking-[0.2em] text-faded-sepia uppercase">
            {category.latinSubtitle}
          </p>
          <h3 className="font-heading font-bold text-base text-dark-ink">
            {category.title}
          </h3>
        </div>
        <TechnicalSketch type={category.sketchType} />
      </div>

      <div className="space-y-2">
        {category.items.map((skill) => (
          <div
            key={skill.name}
            className="flex flex-col gap-0.5 pb-1.5 border-b border-dotted border-faded-sepia/35 last:border-b-0 last:pb-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-body font-bold text-xs sm:text-[13px] text-dark-ink">
                {skill.name}
              </span>
              <span className="font-chapter text-[8.5px] tracking-[0.14em] px-1.5 py-0.5 border border-antique-leather/45 bg-vintage-cream/55 text-antique-leather uppercase shrink-0">
                {skill.level}
              </span>
            </div>
            <p className="font-fell italic text-[11px] text-muted-brown">
              {skill.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SkillsChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const leftCategories = portfolioData.skills.slice(0, 2);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter III · The Art of Development
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.14em] text-dark-ink mt-0.5">
            TOOLS OF MY CRAFT
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <div className="space-y-3 mt-1.5">
          {leftCategories.map((cat) => (
            <SkillNotebookBlock key={cat.id} category={cat} />
          ))}
        </div>
      </div>

      <p className="font-hand text-sm text-muted-brown pt-1">
        Inventor&apos;s Note: True proficiency is measured by what a tool builds,
        not an arbitrary percentage.
      </p>
    </div>
  );
}

export function SkillsChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const rightCategories = portfolioData.skills.slice(2, 4);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Storage, Versioning &amp; Workbench
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Notebook III-B
          </span>
        </div>

        {rightCategories.map((cat) => (
          <SkillNotebookBlock key={cat.id} category={cat} />
        ))}
      </div>

      <div className="mt-2 p-2.5 border border-faded-sepia/45 bg-vintage-cream/35 rounded-sm">
        <p className="font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase mb-1">
          Index of Experience Labels
        </p>
        <p className="font-fell italic text-[11px] text-dark-ink/85 leading-snug">
          <strong>Practical Experience</strong> (regularly built with) ·{" "}
          <strong>Working Knowledge</strong> (solid production familiarity) ·{" "}
          <strong>Familiar With</strong> (applied in focused builds).
        </p>
      </div>
    </div>
  );
}
