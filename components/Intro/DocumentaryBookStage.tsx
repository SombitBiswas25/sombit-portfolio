"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { IntroStage, hasReachedStage } from "./IntroController";
import { BookSpine } from "@/components/Book/BookSpine";
import { WovenCordBinding } from "@/components/Book/WovenCordBinding";
import { CornerFlourish, TechnicalSketch } from "@/components/UI/AntiqueDecoration";
import { VintageDivider } from "@/components/UI/VintageDivider";

interface DocumentaryBookStageProps {
  stage: IntroStage;
  reducedMotion: boolean;
}

const MONTAGE_LEAVES = [
  {
    id: 1,
    roman: "PROLOGUE",
    title: "Ex Libris & Dedication",
    excerpt: "Every journey begins with curiosity...",
    sketch: "quill" as const,
    delay: 0.04,
    duration: 0.56,
  },
  {
    id: 2,
    roman: "CHAPTER I",
    title: "The Author",
    excerpt: "Sombit Biswas · Full-Stack Developer & Educator",
    sketch: "compass" as const,
    delay: 0.28,
    duration: 0.52,
  },
  {
    id: 3,
    roman: "CHAPTER II",
    title: "The Journey",
    excerpt: "Diploma & B.Tech in Computer Science",
    sketch: "ledger" as const,
    delay: 0.52,
    duration: 0.48,
  },
  {
    id: 4,
    roman: "CHAPTER III",
    title: "Tools of My Craft",
    excerpt: "React, Next.js, PHP, Laravel, Python, SQL",
    sketch: "gear" as const,
    delay: 0.76,
    duration: 0.46,
  },
  {
    id: 5,
    roman: "CHAPTER IV",
    title: "Ticket Intelligence",
    excerpt: "FastAPI · TF-IDF · Logistic Regression",
    sketch: "gear" as const,
    delay: 1.0,
    duration: 0.48,
  },
  {
    id: 6,
    roman: "CHAPTER IV",
    title: "GetTutor & Be A Coder",
    excerpt: "Platforms built for practical learning",
    sketch: "compass" as const,
    delay: 1.26,
    duration: 0.52,
  },
  {
    id: 7,
    roman: "CHAPTER V",
    title: "Craftsman's Services",
    excerpt: "Full-Stack Web Applications & Consultation",
    sketch: "ledger" as const,
    delay: 1.54,
    duration: 0.58,
  },
  {
    id: 8,
    roman: "CHAPTER VI",
    title: "Sharing Knowledge",
    excerpt: "Knowledge becomes meaningful when shared.",
    sketch: "quill" as const,
    delay: 1.88,
    duration: 0.68,
  },
];

export function DocumentaryBookStage({
  stage,
  reducedMotion,
}: DocumentaryBookStageProps) {
  const { portfolio: portfolioData } = usePortfolioData();
  const [dims, setDims] = useState<{
    pageW: number;
    pageH: number;
    isMobile: boolean;
  } | null>(null);

  useEffect(() => {
    const updateDims = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 768) {
        const pageW = Math.max(270, Math.min(vw - 44, 380));
        const pageH = Math.max(380, Math.min(vh - 220, 520));
        setDims({ pageW, pageH, isMobile: true });
      } else if (vw < 1100) {
        const pageW = Math.max(310, Math.min(Math.floor((vw - 110) / 2), 400));
        const pageH = Math.max(440, Math.min(vh - 210, 540));
        setDims({ pageW, pageH, isMobile: false });
      } else {
        const pageW = Math.min(440, Math.floor((vw - 160) / 2));
        const pageH = Math.max(480, Math.min(vh - 210, 580));
        setDims({ pageW, pageH, isMobile: false });
      }
    };
    updateDims();
    window.addEventListener("resize", updateDims);
    return () => window.removeEventListener("resize", updateDims);
  }, []);

  if (!dims) return null;

  const isCoverFocused = hasReachedStage(stage, "COVER_FOCUS");
  const isBookOpening = hasReachedStage(stage, "BOOK_OPENING");
  const isMontage = hasReachedStage(stage, "PAGE_FLIP_MONTAGE");
  const isSettling = hasReachedStage(stage, "SETTLING");

  // Keep closed book visually centered, then glide smoothly to centered 2-page spread on desktop
  const centerShiftX =
    dims.isMobile || isBookOpening ? 0 : -dims.pageW / 2;

  const getCameraMotion = () => {
    if (reducedMotion) {
      return {
        scale: isSettling ? 1.02 : 1,
        rotateX: 0,
        rotateZ: 0,
        x: centerShiftX,
        y: 0,
        opacity: 1,
      };
    }

    if (stage === "DESK_SWOOP") {
      return {
        scale: 0.84,
        rotateX: 28,
        rotateZ: -6,
        x: centerShiftX,
        y: 10,
        opacity: 1,
      };
    }
    if (stage === "COVER_FOCUS") {
      return {
        scale: 0.96,
        rotateX: 11,
        rotateZ: -1,
        x: centerShiftX,
        y: 0,
        opacity: 1,
      };
    }
    if (stage === "BOOK_OPENING") {
      return {
        scale: 0.99,
        rotateX: 6,
        rotateZ: 0,
        x: centerShiftX,
        y: 0,
        opacity: 1,
      };
    }
    if (stage === "PAGE_FLIP_MONTAGE") {
      return {
        scale: 1.01,
        rotateX: 2,
        rotateZ: 0,
        x: centerShiftX,
        y: 0,
        opacity: 1,
      };
    }
    return {
      scale: 1.02,
      rotateX: 0,
      rotateZ: 0,
      x: centerShiftX,
      y: 0,
      opacity: 1,
    };
  };

  const totalSpreadW = dims.isMobile ? dims.pageW : dims.pageW * 2;

  return (
    <div
      className="relative w-full flex items-center justify-center select-none overflow-visible"
      style={{ perspective: "2300px" }}
    >
      {/* Continuous Steadicam Swoop Container */}
      <motion.div
        initial={
          reducedMotion
            ? { opacity: 0, scale: 0.96, x: centerShiftX }
            : {
                opacity: 0,
                scale: 0.66,
                rotateX: 40,
                rotateZ: -10,
                x: centerShiftX,
                y: -44,
              }
        }
        animate={getCameraMotion()}
        transition={{
          duration: reducedMotion ? 0.4 : 1.12,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{
          width: `${totalSpreadW}px`,
          height: `${dims.pageH}px`,
          transformStyle: "preserve-3d",
        }}
        className="relative shrink-0"
      >
        {/* Ambient Shadow Under Active Footprint (shifts cleanly from right closed cover to full open spread) */}
        <motion.div
          aria-hidden="true"
          animate={{
            left: dims.isMobile || isBookOpening ? "4%" : "52%",
            right: "4%",
            opacity: isBookOpening ? 0.88 : 0.8,
          }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="absolute -bottom-6 h-12 rounded-full bg-black/90 blur-2xl pointer-events-none"
        />

        {/* Desktop Left Backing Board (fades in smoothly beneath opening cover without stretching anything) */}
        {!dims.isMobile && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: isBookOpening ? 1 : 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            style={{
              width: `${dims.pageW + 14}px`,
              height: `${dims.pageH}px`,
              left: 0,
            }}
            className="absolute top-0 rounded-l-lg p-2.5 shadow-book-open border border-[#24160d] leather-cover-surface"
          >
            {/* Left stacked paper edge */}
            <div
              className="pointer-events-none absolute top-2.5 bottom-2.5 left-1 w-2.5 rounded-l-sm"
              style={{
                background:
                  "repeating-linear-gradient(90deg, #BFA77E 0px, #8B6B47 1.5px, #D6C19A 3px)",
              }}
            />
            <div className="w-full h-full parchment-page-surface page-gutter-left rounded-l-sm flex flex-col items-center justify-center p-6 text-center relative">
              <CornerFlourish position="tl" />
              <CornerFlourish position="tr" />
              <CornerFlourish position="bl" />
              <CornerFlourish position="br" />
              <p className="font-chapter text-[9px] tracking-[0.28em] text-muted-brown uppercase">
                Ex Libris · Archival Folio
              </p>
              <h2 className="font-chapter text-base tracking-[0.16em] text-dark-ink mt-1">
                {portfolioData.bookTitle}
              </h2>
              <VintageDivider variant="diamond" className="my-3" />
              <p className="font-fell italic text-sm text-dark-ink/90 max-w-[220px] leading-relaxed">
                &ldquo;{portfolioData.dedication}&rdquo;
              </p>
              <span className="mt-6 font-chapter text-[10px] tracking-[0.22em] text-muted-brown">
                — i —
              </span>
            </div>
          </motion.div>
        )}

        {/* Fixed-Width Right Page Block (Always exact pageW — never stretches!) */}
        <div
          style={{
            width: `${dims.pageW}px`,
            height: `${dims.pageH}px`,
            left: dims.isMobile ? 0 : `${dims.pageW}px`,
            transformStyle: "preserve-3d",
          }}
          className="absolute top-0 rounded-r-xl rounded-l-md p-2 sm:p-2.5 shadow-book-open border border-[#24160d] leather-cover-surface"
        >
          {/* Physical Deckled Page-Stack Thickness on Right Edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 right-0.5 w-2.5 rounded-r-md"
            style={{
              background:
                "repeating-linear-gradient(90deg, #D6C19A 0px, #8B6B47 1.5px, #E6D6B8 3px)",
              boxShadow: "inset -3px 0 8px rgba(41,32,24,0.45)",
            }}
          />

          {/* Right Page Surface & Rapid 3D Page-Flip Montage */}
          <div
            className="relative w-full h-full parchment-page-surface page-gutter-right rounded-r-sm"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Central Spine Shadow when Open */}
            {!dims.isMobile && isBookOpening && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 -left-3 w-6 z-20"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(41,32,24,0) 0%, rgba(16,9,5,0.65) 50%, rgba(41,32,24,0) 100%)",
                }}
              />
            )}

            {/* Underlying Final Landing Page (Preface) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-5 sm:p-7 text-center">
              <CornerFlourish position="tl" />
              <CornerFlourish position="tr" />
              <CornerFlourish position="bl" />
              <CornerFlourish position="br" />
              <p className="font-chapter text-[9px] tracking-[0.28em] text-muted-brown uppercase">
                Prologue
              </p>
              <h3 className="font-chapter text-lg sm:text-xl tracking-[0.16em] text-dark-ink mt-1">
                PREFACE
              </h3>
              <VintageDivider variant="ornate" />
              <p className="mt-2 font-body text-xs sm:text-[13px] leading-relaxed text-dark-ink/90 max-w-[270px]">
                {portfolioData.preface}
              </p>
              <span className="mt-5 font-chapter text-[10px] tracking-[0.22em] text-muted-brown">
                — ii —
              </span>
            </div>

            {/* Rapid Cinematic 3D Page-Flip Montage Leaves */}
            {!reducedMotion &&
              MONTAGE_LEAVES.map((leaf, idx) => (
                <motion.div
                  key={leaf.id}
                  initial={{ rotateY: 0, opacity: 1 }}
                  animate={
                    isMontage
                      ? {
                          rotateY: -180,
                          opacity: dims.isMobile
                            ? [1, 0.9, 0]
                            : [1, 1, 0.94, 0],
                        }
                      : { rotateY: 0, opacity: isBookOpening ? 1 : 0 }
                  }
                  transition={{
                    duration: leaf.duration,
                    delay: isMontage ? leaf.delay : 0,
                    ease: [0.42, 0.04, 0.58, 0.96],
                  }}
                  style={{
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    zIndex: 30 - idx,
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  {/* Front Face of Flipping Leaf */}
                  <div
                    className="absolute inset-0 parchment-page-surface page-gutter-right flex flex-col items-center justify-center p-6 text-center border-l border-faded-sepia/45 shadow-2xl overflow-hidden"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <motion.div
                      initial={{ x: "110%", opacity: 0 }}
                      animate={
                        isMontage
                          ? { x: "-110%", opacity: [0, 0.42, 0] }
                          : { x: "110%", opacity: 0 }
                      }
                      transition={{
                        duration: leaf.duration,
                        delay: isMontage ? leaf.delay : 0,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-vintage-cream/60 to-transparent"
                    />

                    <CornerFlourish position="tr" />
                    <CornerFlourish position="br" />
                    <TechnicalSketch
                      type={leaf.sketch}
                      className="mb-2 opacity-75"
                    />
                    <span className="font-chapter text-[9px] tracking-[0.26em] text-muted-brown uppercase">
                      {leaf.roman}
                    </span>
                    <h4 className="font-chapter text-base sm:text-lg tracking-[0.14em] text-dark-ink mt-1">
                      {leaf.title}
                    </h4>
                    <VintageDivider variant="diamond" className="my-2" />
                    <p className="font-fell italic text-xs text-muted-brown max-w-[220px]">
                      {leaf.excerpt}
                    </p>
                    <div className="mt-3 w-3/4 space-y-1.5 opacity-30">
                      <div className="h-[1px] bg-dark-ink w-full" />
                      <div className="h-[1px] bg-dark-ink w-5/6 mx-auto" />
                      <div className="h-[1px] bg-dark-ink w-4/5 mx-auto" />
                    </div>
                  </div>

                  {/* Reverse Side of Flipping Leaf (visible on desktop spread mid-turn) */}
                  <div
                    className="absolute inset-0 parchment-page-surface page-gutter-left flex items-center justify-center p-6 shadow-inner"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="w-24 h-24 rounded-full border border-faded-sepia/35 flex items-center justify-center opacity-35">
                      <span className="font-chapter text-xl tracking-[0.2em] text-dark-ink">
                        SB
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>

          {/* 3D Hinged Rope-Bound Weathered Front Cover (Always exact pageW — never stretches!) */}
          <motion.div
            initial={{ rotateY: 0, opacity: 1 }}
            animate={
              isBookOpening
                ? {
                    rotateY: reducedMotion ? -110 : -178,
                    opacity: dims.isMobile || isMontage ? 0 : 0.12,
                  }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{
              duration: reducedMotion ? 0.45 : 1.15,
              delay: isBookOpening && !reducedMotion ? 0.14 : 0,
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
            }}
            className="absolute inset-0 z-40 flex rounded-r-xl rounded-l-md overflow-hidden border border-[#24160d] shadow-book-cover"
          >
            <BookSpine mode="closed" />

            <div className="relative flex-1 h-full leather-cover-surface flex flex-col justify-between p-5 sm:p-6 overflow-hidden">
              {/* Recessed Saddle-Stitched Perimeter Seam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-sm border border-dashed border-[#24150c]/80 shadow-[0_0_0_1px_rgba(214,193,154,0.14)]"
              />

              {/* Stamped & Stitched Circular Emblem Medallion */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed border-[#26170e]/75 bg-[#4a3220]/25 shadow-[inset_0_2px_8px_rgba(0,0,0,0.55),0_1px_0_rgba(214,193,154,0.16)] flex items-center justify-center"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#26170e]/45 flex items-center justify-center">
                  <span className="font-chapter text-xs tracking-[0.25em] text-[#e6d6b8]/45">
                    SB
                  </span>
                </div>
              </div>

              {/* Warm Light Sweep Across Cover */}
              <motion.div
                initial={{ x: "-130%", opacity: 0 }}
                animate={
                  isCoverFocused
                    ? { x: "145%", opacity: [0, 0.42, 0] }
                    : { x: "-130%", opacity: 0 }
                }
                transition={{ duration: 1.05, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-vintage-cream/45 to-transparent"
              />

              <div className="relative z-10 flex-1 flex flex-col justify-between py-1.5">
                <p className="text-center font-chapter text-[9px] tracking-[0.32em] text-vintage-cream/70 uppercase">
                  {portfolioData.editionNote}
                </p>

                <div className="text-center my-auto pt-6 pb-8 px-1">
                  <h1 className="font-chapter text-xl sm:text-2xl font-semibold tracking-[0.14em] leading-snug gold-embossed-text">
                    {portfolioData.bookTitle}
                  </h1>
                  <div className="my-2 h-[1px] w-20 mx-auto bg-gradient-to-r from-transparent via-parchment/60 to-transparent" />
                  <p className="font-heading text-sm sm:text-base tracking-[0.24em] text-vintage-cream/95 uppercase font-semibold">
                    {portfolioData.authorName}
                  </p>
                  <p className="mt-2 font-fell italic text-[11px] tracking-[0.1em] text-parchment/85 leading-relaxed max-w-[220px] mx-auto">
                    {portfolioData.subtitle}
                  </p>
                </div>

                <p className="text-center font-chapter text-[9.5px] tracking-[0.26em] text-parchment/75">
                  EST. {portfolioData.establishedYear}
                </p>
              </div>
            </div>

            {/* Wrap-around braided twine cord & bone-bead tassels untying when cover opens */}
            <WovenCordBinding
              untying={isBookOpening}
              reducedMotion={reducedMotion}
            />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
