"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Feather } from "lucide-react";
import Link from "next/link";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { BookSpine } from "./BookSpine";
import { WovenCordBinding } from "./WovenCordBinding";

interface BookCoverProps {
  isOpening: boolean;
  onOpenBook: () => void;
  onReplayIntro?: () => void;
}

export function BookCover({
  isOpening,
  onOpenBook,
  onReplayIntro,
}: BookCoverProps) {
  const { portfolio: portfolioData } = usePortfolioData();
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isOpening || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 8).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center w-full max-w-[500px] mx-auto px-3 py-4 select-none"
      style={{ perspective: "2000px" }}
    >
      {/* Ambient table shadow beneath closed tome */}
      <motion.div
        aria-hidden="true"
        animate={
          isOpening
            ? { scale: 1.12, opacity: 0.7 }
            : { scale: 1, opacity: 0.9 }
        }
        transition={{ duration: 0.9, ease: "easeInOut" }}
        className="absolute inset-x-10 bottom-2 h-10 rounded-full bg-black/80 blur-2xl pointer-events-none"
      />

      {/* Book wrapper with gentle camera zoom on opening */}
      <motion.div
        animate={
          isOpening
            ? {
                scale: 1.07,
                rotateX: 0,
                rotateY: 0,
                y: -6,
              }
            : {
                scale: 1,
                rotateX: tilt.rx,
                rotateY: tilt.ry,
                y: 0,
              }
        }
        transition={
          isOpening
            ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
            : { type: "spring", stiffness: 120, damping: 18 }
        }
        className="relative w-full max-w-[430px] aspect-[3/4.15] rounded-r-xl rounded-l-md shadow-book-cover"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Back weathered cover board & exposed deckled paper block */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-r-xl rounded-l-md translate-x-2.5 translate-y-2"
          style={{
            background: "#3b2617",
            boxShadow: "inset 0 0 18px rgba(0,0,0,0.8)",
          }}
        />
        {/* Thick uneven deckled aged paper edges visible underneath the front cover */}
        <div
          aria-hidden="true"
          className="absolute top-2.5 bottom-1.5 right-0 left-8 rounded-r-lg overflow-hidden"
          style={{
            transform: "translateZ(-4px)",
            background:
              "repeating-linear-gradient(90deg, #D6C19A 0px, #BFA77E 2px, #8B6B47 3.5px, #E6D6B8 5px)",
            boxShadow: "inset -12px 0 20px rgba(41,32,24,0.5)",
          }}
        >
          {/* Inner First Parchment Preview visible as cover swings open */}
          <div className="w-full h-full parchment-page-surface flex flex-col items-center justify-center p-8 text-center">
            <p className="font-fell italic text-sm sm:text-base text-muted-brown tracking-wide">
              &ldquo;{portfolioData.dedication}&rdquo;
            </p>
            <div className="mt-4 w-16 h-[1px] bg-faded-sepia/50" />
            <p className="mt-3 font-chapter text-xs tracking-[0.25em] text-dark-ink/70">
              {portfolioData.authorName}
            </p>
          </div>
        </div>

        {/* Hinged 3D Front Cover */}
        <motion.div
          animate={
            isOpening
              ? { rotateY: -158, opacity: 0.15 }
              : { rotateY: 0, opacity: 1 }
          }
          transition={{
            duration: 1.05,
            delay: isOpening ? 0.18 : 0,
            ease: [0.42, 0, 0.2, 1],
          }}
          style={{
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
          }}
          className="relative z-10 w-full h-full flex rounded-r-xl rounded-l-md overflow-hidden border border-[#24160d]"
        >
          {/* Left Braided Hemp Rope Spine */}
          <BookSpine mode="closed" />

          {/* Main Weathered Saddle-Stitched Craft Cover Panel */}
          <div className="relative flex-1 h-full leather-cover-surface flex flex-col justify-between p-5 sm:p-7 overflow-hidden">
            {/* Worn edge & weathered darkening vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                boxShadow:
                  "inset 0 0 42px rgba(14, 8, 4, 0.82), inset 0 0 10px rgba(214, 193, 154, 0.14)",
              }}
            />

            {/* Recessed Saddle-Stitched Perimeter Seam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-sm border border-dashed border-[#24150c]/80 shadow-[0_0_0_1px_rgba(214,193,154,0.14)]"
            />

            {/* Stamped & Stitched Circular Emblem Medallion in Upper Center */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed border-[#26170e]/75 bg-[#4a3220]/25 shadow-[inset_0_2px_8px_rgba(0,0,0,0.55),0_1px_0_rgba(214,193,154,0.16)] flex items-center justify-center"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#26170e]/45 flex items-center justify-center">
                <span className="font-chapter text-xs sm:text-sm tracking-[0.25em] text-[#e6d6b8]/45">
                  SB
                </span>
              </div>
            </div>

            {/* Cover Typography Plate */}
            <div className="relative z-10 flex-1 flex flex-col justify-between py-2">
              <div className="text-center">
                <p className="font-chapter text-[9px] sm:text-[10px] tracking-[0.32em] text-vintage-cream/70 uppercase">
                  {portfolioData.editionNote}
                </p>
              </div>

              <div className="text-center my-auto pt-6 pb-8 px-1">
                <h1 className="font-chapter text-2xl sm:text-3xl font-semibold tracking-[0.14em] leading-snug gold-embossed-text">
                  {portfolioData.bookTitle}
                </h1>
                <div className="my-2.5 h-[1px] w-24 mx-auto bg-gradient-to-r from-transparent via-parchment/60 to-transparent" />
                <p className="font-heading text-base sm:text-lg tracking-[0.26em] text-vintage-cream/95 uppercase font-semibold">
                  {portfolioData.authorName}
                </p>
                <p className="mt-2 font-fell italic text-[11px] sm:text-xs tracking-[0.12em] text-parchment/85 leading-relaxed max-w-[250px] mx-auto">
                  {portfolioData.subtitle}
                </p>
              </div>

              {/* Bottom Interactive CTA & Established Year */}
              <div className="relative z-30 text-center space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={onOpenBook}
                  disabled={isOpening}
                  className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-sm border border-parchment/65 bg-gradient-to-b from-[#5c3f28] to-[#332014] text-vintage-cream font-chapter text-xs sm:text-sm tracking-[0.22em] shadow-lg hover:border-vintage-cream hover:from-[#6d4b30] hover:to-[#3f2819] active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-antique-gold"
                >
                  <BookOpen className="w-4 h-4 text-parchment group-hover:scale-110 transition-transform" />
                  <span>OPEN THE BOOK</span>
                </button>

                <p className="font-chapter text-[10px] tracking-[0.28em] text-parchment/75">
                  EST. {portfolioData.establishedYear}
                </p>
              </div>
            </div>
          </div>

          {/* Wrap-Around Braided Twine Cord & Bone-Bead Tassel Fastening */}
          <WovenCordBinding untying={isOpening} />
        </motion.div>
      </motion.div>

      {/* Subtle library instruction & optional replay intro link below cover */}
      <motion.div
        animate={{ opacity: isOpening ? 0 : 0.85 }}
        className="mt-5 text-center space-y-1.5"
      >
        <p className="font-fell italic text-xs sm:text-sm text-parchment/75 tracking-wide">
          Click &ldquo;Open the Book&rdquo; to untie the cord and turn the first leaf
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/blog"
            className="font-chapter text-[10px] tracking-[0.22em] text-antique-gold hover:text-vintage-cream transition-colors uppercase border-b border-antique-gold/40 hover:border-antique-gold pb-0.5 inline-flex items-center gap-1"
          >
            <Feather className="w-3 h-3" />
            <span>Explore My Journal</span>
          </Link>
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="font-chapter text-[10px] tracking-[0.22em] text-antique-gold/80 hover:text-vintage-cream transition-colors uppercase border-b border-transparent hover:border-antique-gold/50 pb-0.5"
            >
              Replay Introduction
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
