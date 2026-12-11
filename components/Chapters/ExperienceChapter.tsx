"use client";

import React from "react";
import { Briefcase, MapPin } from "lucide-react";
import { WorkExperienceEntry } from "@/data/portfolio";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

function ExperienceCard({ entry }: { entry: WorkExperienceEntry }) {
  return (
    <article className="relative pl-4 pb-2.5 border-l border-faded-sepia/65 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border border-dark-ink bg-antique-gold"
      />
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="font-hand text-[13px] font-semibold text-antique-leather">
          {entry.period}
        </span>
        <span className="font-chapter text-[8.5px] tracking-[0.16em] px-1.5 py-0.5 border border-faded-sepia/40 bg-old-paper/35 text-muted-brown uppercase">
          {entry.employmentType}
        </span>
      </div>

      <h3 className="font-heading font-bold text-[14.5px] text-dark-ink leading-snug mt-0.5">
        {entry.role}
      </h3>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-fell italic text-[11px] text-muted-brown">
        <span className="inline-flex items-center gap-1 text-antique-leather">
          <Briefcase className="w-2.5 h-2.5 shrink-0" />
          <span>{entry.company}</span>
        </span>
        {entry.location && (
          <span className="inline-flex items-center gap-0.5">
            <MapPin className="w-2.5 h-2.5 shrink-0" />
            <span>{entry.location}</span>
          </span>
        )}
      </div>

      <p className="font-body text-[11px] leading-relaxed text-dark-ink/90 mt-1">
        {entry.summary}
      </p>

      {entry.highlights.length > 0 && (
        <ul className="mt-1 space-y-0.5">
          {entry.highlights.map((bullet, i) => (
            <li
              key={`${entry.id}-hl-${i}`}
              className="font-body text-[10.5px] leading-snug text-dark-ink/85 flex items-start gap-1.5"
            >
              <span className="text-antique-leather mt-0.5 shrink-0">•</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {entry.technologies.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {entry.technologies.map((tech) => (
            <span
              key={`${entry.id}-tech-${tech}`}
              className="font-chapter text-[8px] tracking-[0.1em] px-1.5 py-0.5 rounded-sm border border-faded-sepia/40 bg-vintage-cream/70 text-dark-ink/85 uppercase"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {entry.marginalia && (
        <p className="font-hand text-[11.5px] text-faded-sepia mt-1">
          ~ {entry.marginalia}
        </p>
      )}
    </article>
  );
}

export function ExperienceChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const entries = portfolioData.workExperience ?? [];
  const splitIndex = Math.max(1, Math.ceil(entries.length / 2));
  const firstHalf = entries.slice(0, splitIndex);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div className="min-h-0 flex-1 flex flex-col">
        <div className="text-center shrink-0">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter III · Work Experience
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.1em] text-dark-ink mt-0.5">
            CHRONICLES OF PROFESSIONAL PRACTICE
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <p className="font-fell italic text-[11.5px] text-muted-brown text-center mb-2 shrink-0">
          Roles, Client Stewardship &amp; Engineering Practice
        </p>

        <div className="space-y-2.5 pl-1 pr-1 overflow-y-auto parchment-scroll flex-1 min-h-0">
          {firstHalf.length > 0 ? (
            firstHalf.map((entry) => (
              <ExperienceCard key={entry.id} entry={entry} />
            ))
          ) : (
            <p className="font-fell italic text-xs text-muted-brown text-center py-6">
              Work experience entries can be added in the archival admin console.
            </p>
          )}
        </div>
      </div>

      <p className="font-hand text-[13px] text-muted-brown border-t border-faded-sepia/25 pt-1.5 shrink-0">
        Folio III-A · Every engagement recorded with craft &amp; accountability.
      </p>
    </div>
  );
}

export function ExperienceChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const entries = portfolioData.workExperience ?? [];
  const splitIndex = Math.max(1, Math.ceil(entries.length / 2));
  const secondHalf = entries.slice(splitIndex);

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div className="min-h-0 flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-faded-sepia/35 pb-1.5 mb-2.5 shrink-0">
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase">
            Continued Practice &amp; Mentorship
          </h3>
          <span className="font-hand text-sm text-muted-brown">
            Folio III-B
          </span>
        </div>

        <div className="space-y-2.5 pl-1 pr-1 overflow-y-auto parchment-scroll flex-1 min-h-0">
          {secondHalf.length > 0 ? (
            secondHalf.map((entry) => (
              <ExperienceCard key={entry.id} entry={entry} />
            ))
          ) : (
            <div className="p-3 border border-dashed border-faded-sepia/50 bg-old-paper/20 rounded-sm text-center">
              <p className="font-fell italic text-xs text-muted-brown">
                Additional roles and engagements added in the admin archive will
                appear on this folio.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 px-3 py-2 border border-dashed border-faded-sepia/55 bg-old-paper/25 shrink-0">
        <p className="font-fell italic text-[11px] text-dark-ink/85 text-center">
          &ldquo;Real-world engineering is measured not only in code written,
          but in problems quietly solved for the people who rely on it.&rdquo;
        </p>
      </div>
    </div>
  );
}
