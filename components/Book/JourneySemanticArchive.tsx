"use client";

import React from "react";
import Link from "next/link";
import { portfolioData } from "@/data/portfolio";
import { projectsData } from "@/data/projects";
import { JOURNEY_CHAPTERS, getJourneyChapterBySlug } from "@/data/journeyChapters";
import { isPlaceholderValue } from "@/lib/seo";

interface JourneySemanticArchiveProps {
  portfolio: typeof portfolioData;
  projects: typeof projectsData;
  activeChapterSlug?: string;
  useH1?: boolean;
}

export function JourneySemanticArchive({
  portfolio,
  projects,
  activeChapterSlug,
  useH1 = false,
}: JourneySemanticArchiveProps) {
  const activeChapter = activeChapterSlug
    ? getJourneyChapterBySlug(activeChapterSlug)
    : undefined;
  const HeadingTag = useH1 ? "h1" : "h2";

  return (
    <article
      id="journey-manuscript-archive"
      className="sr-only"
      aria-label="Complete Text of The Story of Sombit"
    >
      <header>
        <HeadingTag>
          {activeChapter
            ? `${activeChapter.roman}: ${activeChapter.title}`
            : `${portfolio.bookTitle} — ${portfolio.authorName}`}
        </HeadingTag>
        <p>{portfolio.subtitle}</p>
        <p>{portfolio.dedication}</p>
        <p>{portfolio.preface}</p>
        <p>{portfolio.prefaceContext}</p>
      </header>

      <nav aria-label="Book Chapters and Journal">
        <ul>
          <li>
            <Link href="/">Book Cover — The Story of Sombit</Link>
          </li>
          <li>
            <Link href="/journey">My Journey — Full Interactive Book</Link>
          </li>
          {JOURNEY_CHAPTERS.map((ch) => (
            <li key={ch.slug}>
              <Link href={`/journey/${ch.slug}`}>
                {ch.roman}: {ch.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/blog">The Chronicles of Sombit — My Blog</Link>
          </li>
        </ul>
      </nav>

      <section aria-label="Chapter I: The Author">
        <h2>Chapter I: The Author — {portfolio.author.name}</h2>
        <ul>
          {portfolio.author.identities.map((role) => (
            <li key={role}>{role}</li>
          ))}
        </ul>
        <p>{portfolio.author.introduction}</p>
        <p>{portfolio.author.biography}</p>
        <p>{portfolio.author.philosophy}</p>
        <p>{portfolio.author.motivation}</p>
        <ul>
          {portfolio.author.interests.map((interest) => (
            <li key={interest}>{interest}</li>
          ))}
        </ul>
      </section>

      <section aria-label="Chapter II: Education and Journey Timeline">
        <h2>Chapter II: The Journey &amp; Education</h2>
        <ul>
          {portfolio.timeline.map((item) => (
            <li key={item.id}>
              <h3>
                {item.title} — {item.subtitle}
              </h3>
              {!isPlaceholderValue(item.dateLabel) && (
                <p>Period: {item.dateLabel}</p>
              )}
              <p>{item.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Chapter III: Work Experience">
        <h2>Chapter III: Work Experience</h2>
        <ul>
          {portfolio.workExperience.map((exp) => (
            <li key={exp.id}>
              <h3>
                {exp.role} at {exp.company}
              </h3>
              <p>{exp.summary}</p>
              <ul>
                {exp.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p>Technologies: {exp.technologies.join(", ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Chapter IV: Skills and Craft">
        <h2>Chapter IV: The Art of Development — Skills</h2>
        {portfolio.skills.map((group) => (
          <div key={group.id}>
            <h3>{group.title}</h3>
            <ul>
              {group.items.map((skill) => (
                <li key={skill.name}>
                  {skill.name} ({skill.level}): {skill.note}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section aria-label="Chapter V: Works and Creations">
        <h2>Chapter V: Works and Creations — Projects</h2>
        {projects.map((proj) => (
          <div key={proj.id}>
            <h3>
              {proj.title} — {proj.subtitle}
            </h3>
            <p>{proj.description}</p>
            <p>Technologies: {proj.technologies.join(", ")}</p>
            <ul>
              {proj.features.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
            <p>{proj.challenges}</p>
            {proj.liveUrl && (
              <p>
                Live URL: <a href={proj.liveUrl}>{proj.liveUrl}</a>
              </p>
            )}
            {proj.showcaseEntries && (
              <ul>
                {proj.showcaseEntries.map((entry) => (
                  <li key={entry.name}>
                    {entry.name} ({entry.category}): {entry.summary}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section aria-label="Chapter VI: Services">
        <h2>Chapter VI: Services</h2>
        <ul>
          {portfolio.services.map((svc) => (
            <li key={svc.id}>
              <h3>
                {svc.roman} {svc.title}
              </h3>
              <p>{svc.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Chapter VII: The Art of Teaching">
        <h2>Chapter VII: The Art of Teaching</h2>
        <blockquote>{portfolio.teaching.quote}</blockquote>
        <p>{portfolio.teaching.philosophy}</p>
        <ul>
          {portfolio.teaching.pillars.map((pillar) => (
            <li key={pillar.title}>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Chapter VIII: Beyond the Pages">
        <h2>Chapter VIII: Beyond the Pages</h2>
        <p>{portfolio.beyondPages.epigraph}</p>
        {portfolio.beyondPages.entries.map((entry) => (
          <div key={entry.heading}>
            <h3>{entry.heading}</h3>
            <p>{entry.body}</p>
          </div>
        ))}
      </section>

      <section aria-label="Contact Information">
        <h2>Contact Sombit Biswas</h2>
        <p>{portfolio.contact.headline}</p>
        <p>{portfolio.contact.subheadline}</p>
        <ul>
          {!isPlaceholderValue(portfolio.contact.email) && (
            <li>Email: {portfolio.contact.email}</li>
          )}
          {!isPlaceholderValue(portfolio.contact.website) && (
            <li>
              Website:{" "}
              <a href={portfolio.contact.website}>{portfolio.contact.website}</a>
            </li>
          )}
          {!isPlaceholderValue(portfolio.contact.github) && (
            <li>
              GitHub:{" "}
              <a href={portfolio.contact.github}>{portfolio.contact.github}</a>
            </li>
          )}
          {!isPlaceholderValue(portfolio.contact.linkedin) && (
            <li>
              LinkedIn:{" "}
              <a href={portfolio.contact.linkedin}>
                {portfolio.contact.linkedin}
              </a>
            </li>
          )}
        </ul>
      </section>
    </article>
  );
}
