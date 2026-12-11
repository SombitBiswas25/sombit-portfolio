"use client";

import React from "react";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

export function AuthorChapterLeft() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { author } = portfolioData;

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Chapter I · The Author
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.12em] text-dark-ink mt-0.5">
            THE PERSON BEHIND THE CODE
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        {/* Antique Framed Portrait & Author Identity */}
        <div className="mt-2 flex flex-col sm:flex-row items-center sm:items-start gap-3.5">
          <div className="relative shrink-0 p-1.5 border-2 border-antique-leather/70 bg-old-paper/50 shadow-md">
            <div className="border border-faded-sepia/60 p-0.5 bg-vintage-cream/70">
              <img
                src={author.portrait}
                alt="Portrait of Sombit Biswas"
                width={112}
                height={128}
                className="w-24 h-28 sm:w-28 sm:h-32 object-cover object-top sepia-[0.28] contrast-[1.04]"
              />
            </div>
            <span className="block text-center font-fell italic text-[9px] text-muted-brown mt-1">
              Fig. I — The Author
            </span>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h3 className="font-heading font-bold text-lg text-dark-ink">
              {author.name}
            </h3>
            <ul className="mt-1.5 space-y-0.5">
              {author.identities.map((role) => (
                <li
                  key={role}
                  className="font-fell italic text-xs sm:text-[13px] text-antique-leather flex items-center justify-center sm:justify-start gap-1.5"
                >
                  <span className="w-1 h-1 rounded-full bg-antique-gold shrink-0" />
                  <span>{role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-3 font-body text-[12.5px] sm:text-[13px] leading-relaxed text-dark-ink/95 drop-cap">
          {author.introduction}
        </p>
      </div>

      {/* Handwritten-style signature */}
      <div className="pt-2 flex items-end justify-between border-t border-faded-sepia/25">
        <span className="font-hand text-sm text-muted-brown max-w-[58%] leading-tight">
          {author.marginaliaNote}
        </span>
        <div className="text-right">
          <img
            src={author.signature}
            alt="Signature of Sombit Biswas"
            width={140}
            height={40}
            loading="lazy"
            className="h-9 sm:h-10 w-auto ml-auto opacity-85 mix-blend-multiply"
          />
          <span className="block font-chapter text-[9px] tracking-[0.18em] text-muted-brown">
            SOMBIT BISWAS
          </span>
        </div>
      </div>
    </div>
  );
}

export function AuthorChapterRight() {
  const { portfolio: portfolioData } = usePortfolioData();
  const { author } = portfolioData;

  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div className="space-y-3">
        <div>
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase border-b border-faded-sepia/30 pb-1">
            Author&apos;s Biography
          </h3>
          <p className="mt-1.5 font-body text-[12px] sm:text-[13px] leading-relaxed text-dark-ink/95">
            {author.biography}
          </p>
        </div>

        <div>
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase border-b border-faded-sepia/30 pb-1">
            Approach &amp; Philosophy
          </h3>
          <p className="mt-1.5 font-body text-[12px] sm:text-[13px] leading-relaxed text-dark-ink/95">
            {author.philosophy}
          </p>
        </div>

        <div>
          <h3 className="font-chapter text-xs tracking-[0.18em] text-antique-leather uppercase border-b border-faded-sepia/30 pb-1">
            Pursuits &amp; Interests
          </h3>
          <ul className="mt-1.5 space-y-1">
            {author.interests.map((item) => (
              <li
                key={item}
                className="font-body text-[12px] leading-snug text-dark-ink/90 flex items-start gap-2"
              >
                <span className="text-antique-leather font-bold mt-0.5">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-2 p-2.5 border border-faded-sepia/45 bg-old-paper/30 rounded-sm">
        <p className="font-chapter text-[9px] tracking-[0.2em] text-antique-leather uppercase">
          What Motivates Me
        </p>
        <p className="mt-1 font-fell italic text-xs sm:text-[12.5px] leading-relaxed text-dark-ink/90">
          {author.motivation}
        </p>
      </div>
    </div>
  );
}
