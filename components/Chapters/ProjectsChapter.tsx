"use client";

import React, { useState } from "react";
import { ExternalLink, Sparkles, Check } from "lucide-react";
import { GitHubMark } from "@/components/UI/AntiqueDecoration";
import { ProjectItem } from "@/data/projects";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";

export function ProjectCaseStudyPage({
  project,
  showChapterBanner = false,
}: {
  project: ProjectItem;
  showChapterBanner?: boolean;
}) {
  const [selectedShowcaseIdx, setSelectedShowcaseIdx] = useState(0);

  const activeImage =
    project.isEditableShowcase && project.showcaseEntries
      ? project.showcaseEntries[selectedShowcaseIdx]?.image || project.image
      : project.image;

  const activeAlt =
    project.isEditableShowcase && project.showcaseEntries
      ? project.showcaseEntries[selectedShowcaseIdx]?.name || project.imageAlt
      : project.imageAlt;

  return (
    <div className="h-full flex flex-col justify-between py-0.5">
      <div>
        {showChapterBanner && (
          <div className="text-center mb-1.5">
            <p className="font-chapter text-[9.5px] tracking-[0.26em] text-muted-brown uppercase">
              Chapter V · Works and Creations
            </p>
            <h2 className="font-chapter text-base sm:text-lg tracking-[0.14em] text-dark-ink">
              THINGS I HAVE BUILT
            </h2>
            <VintageDivider variant="simple" className="my-1" />
          </div>
        )}

        {/* Project Folio Header */}
        <div className="flex items-baseline justify-between gap-2 border-b border-faded-sepia/35 pb-1">
          <div>
            <span className="font-chapter text-[9px] tracking-[0.22em] text-antique-leather uppercase">
              {project.number}
            </span>
            <h3 className="font-heading font-bold text-base sm:text-lg text-dark-ink leading-tight">
              {project.title}
            </h3>
          </div>
          <span className="font-hand text-xs text-muted-brown shrink-0 hidden sm:inline">
            {project.sketchAnnotation}
          </span>
        </div>

        {/* Framed Prominent Project Plate / Screenshot */}
        <div className="mt-2 p-1.5 border border-antique-leather/60 bg-old-paper/40 rounded-sm shadow-sm">
          <div className="relative w-full h-32 sm:h-36 overflow-hidden border border-faded-sepia/45 bg-[#20160f]">
            <img
              src={activeImage}
              alt={activeAlt}
              width={400}
              height={240}
              loading="lazy"
              className="w-full h-full object-cover object-top transition-opacity duration-300"
            />
          </div>

          {project.isEditableShowcase && project.showcaseEntries && (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 px-1">
              <div className="flex flex-wrap gap-1">
                {project.showcaseEntries.map((entry, idx) => (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => setSelectedShowcaseIdx(idx)}
                    className={`px-2 py-0.5 rounded-sm font-ui text-[10px] border transition-colors ${
                      selectedShowcaseIdx === idx
                        ? "bg-antique-leather text-vintage-cream border-antique-leather"
                        : "bg-vintage-cream/65 text-dark-ink border-faded-sepia/40 hover:bg-old-paper"
                    }`}
                  >
                    {entry.name}
                  </button>
                ))}
              </div>
              <span className="font-hand text-xs text-antique-leather">
                {project.showcaseEntries[selectedShowcaseIdx]?.editableStatus}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="mt-2 font-body text-[11.5px] sm:text-xs leading-relaxed text-dark-ink/95">
          {project.isEditableShowcase && project.showcaseEntries
            ? `${project.description} Highlighted: ${project.showcaseEntries[selectedShowcaseIdx]?.summary}`
            : project.description}
        </p>

        {project.editableNote && (
          <p className="mt-1 font-hand text-xs text-antique-leather bg-old-paper/35 px-2 py-0.5 border-l-2 border-antique-gold">
            Note: {project.editableNote}
          </p>
        )}

        {/* Technologies */}
        <div className="mt-2 flex flex-wrap gap-1">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="font-chapter text-[8.5px] tracking-[0.12em] px-1.5 py-0.5 border border-faded-sepia/45 bg-vintage-cream/60 text-dark-ink uppercase"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Key Features & Challenge */}
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="border border-faded-sepia/30 bg-old-paper/20 p-2 rounded-sm">
            <p className="font-chapter text-[8.5px] tracking-[0.18em] text-antique-leather uppercase mb-1 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              Key Features
            </p>
            <ul className="space-y-0.5">
              {project.features.slice(0, 4).map((feat) => (
                <li
                  key={feat}
                  className="font-body text-[10.5px] leading-snug text-dark-ink/90 flex items-start gap-1"
                >
                  <Check className="w-2.5 h-2.5 text-antique-leather shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-faded-sepia/30 bg-old-paper/20 p-2 rounded-sm">
            <p className="font-chapter text-[8.5px] tracking-[0.18em] text-antique-leather uppercase mb-1">
              Craft Challenge
            </p>
            <p className="font-fell italic text-[11px] leading-snug text-dark-ink/90">
              {project.challenges}
            </p>
          </div>
        </div>
      </div>

      {/* Verified Links Footer (never invent live URLs) */}
      <div className="mt-2 pt-1.5 border-t border-faded-sepia/30 flex flex-wrap items-center justify-between gap-2">
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-antique-leather/70 bg-antique-leather text-vintage-cream hover:bg-deep-leather transition-colors font-ui text-[10.5px]"
          >
            <ExternalLink className="w-3 h-3 text-antique-gold" />
            <span>Visit Live ({project.liveLabel})</span>
          </a>
        ) : (
          <span className="font-fell italic text-[10.5px] text-muted-brown">
            Live: {project.liveLabel}
          </span>
        )}

        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-faded-sepia/55 bg-vintage-cream/65 text-dark-ink hover:bg-old-paper transition-colors font-ui text-[10.5px]"
          >
            <GitHubMark className="w-3 h-3" />
            <span>Repository</span>
          </a>
        ) : (
          <span className="font-ui text-[10px] text-muted-brown">
            GitHub: {project.githubLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function Project01Page() {
  const { projects } = usePortfolioData();
  return <ProjectCaseStudyPage project={projects[0]} showChapterBanner />;
}
export function Project02Page() {
  const { projects } = usePortfolioData();
  return <ProjectCaseStudyPage project={projects[1]} />;
}
export function Project03Page() {
  const { projects } = usePortfolioData();
  return <ProjectCaseStudyPage project={projects[2]} />;
}
export function Project04Page() {
  const { projects } = usePortfolioData();
  return <ProjectCaseStudyPage project={projects[3]} />;
}
export function Project05Page() {
  const { projects } = usePortfolioData();
  return <ProjectCaseStudyPage project={projects[4]} />;
}
