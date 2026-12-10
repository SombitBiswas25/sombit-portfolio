"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { BlogSettings, DEFAULT_BLOG_SETTINGS } from "@/types/blog";
import { CornerFlourish } from "@/components/UI/AntiqueDecoration";
import { VintageDivider } from "@/components/UI/VintageDivider";

interface BlogBookCoverProps {
  settings?: BlogSettings;
  isOpening: boolean;
  onOpenJournal: () => void;
}

export function BlogBookCover({
  settings = DEFAULT_BLOG_SETTINGS,
  isOpening,
  onOpenJournal,
}: BlogBookCoverProps) {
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

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative flex flex-col items-center justify-center w-full max-w-[500px] mx-auto px-3 py-4 select-none"
      style={{ perspective: "2000px" }}
    >
      <motion.div
        aria-hidden="true"
        animate={isOpening ? { scale: 1.12, opacity: 0.7 } : { scale: 1, opacity: 0.9 }}
        transition={{ duration: 0.85 }}
        className="absolute inset-x-10 bottom-2 h-10 rounded-full bg-black/80 blur-2xl pointer-events-none"
      />

      <motion.div
        animate={
          isOpening
            ? { scale: 1.07, rotateX: 0, rotateY: 0, y: -6 }
            : { scale: 1, rotateX: tilt.rx, rotateY: tilt.ry, y: 0 }
        }
        transition={
          isOpening
            ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
            : { type: "spring", stiffness: 120, damping: 18 }
        }
        className="relative w-full max-w-[430px] aspect-[3/4.15] rounded-r-xl rounded-l-md shadow-book-cover"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Back leather board & exposed aged paper edges */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-r-xl rounded-l-md translate-x-2 translate-y-1.5 bg-[#20140d]"
        />
        <div
          aria-hidden="true"
          className="absolute top-2.5 bottom-2.5 right-0 left-6 rounded-r-lg overflow-hidden"
          style={{
            transform: "translateZ(-4px)",
            background:
              "repeating-linear-gradient(90deg, #D6C19A 0px, #BFA77E 2px, #8B6B47 3.5px, #E6D6B8 5px)",
          }}
        >
          <div className="w-full h-full parchment-page-surface flex flex-col items-center justify-center p-8 text-center">
            <p className="font-chapter text-xs tracking-[0.25em] text-muted-brown uppercase">
              {settings.journalHeading}
            </p>
            <p className="mt-2 font-fell italic text-sm text-dark-ink/85">
              &ldquo;{settings.journalSubtitle}&rdquo;
            </p>
          </div>
        </div>

        {/* Hinged 3D Dark Brown Cracked Leather Journal Cover */}
        <motion.div
          animate={
            isOpening
              ? { rotateY: -162, opacity: 0.14 }
              : { rotateY: 0, opacity: 1 }
          }
          transition={{ duration: 0.95, ease: [0.42, 0, 0.2, 1] }}
          style={{
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
          }}
          className="relative z-10 w-full h-full flex rounded-r-xl rounded-l-md overflow-hidden border border-black/80"
        >
          {/* Classic Antique Leather & Brass Spine */}
          <div
            aria-hidden="true"
            className="relative h-full w-9 sm:w-11 shrink-0 rounded-l-md overflow-hidden"
            style={{
              background:
                "linear-gradient(90deg, #160e09 0%, #3a2417 30%, #4e3120 50%, #2a1910 85%, #140b07 100%)",
              boxShadow:
                "inset -4px 0 10px rgba(0,0,0,0.7), inset 2px 0 6px rgba(168,138,80,0.16)",
            }}
          >
            {[14, 30, 50, 70, 86].map((pct) => (
              <div
                key={pct}
                className="absolute left-0 right-0 h-2"
                style={{
                  top: `${pct}%`,
                  background:
                    "linear-gradient(180deg, rgba(16,9,5,0.8) 0%, rgba(168,138,80,0.38) 45%, rgba(48,32,23,0.9) 100%)",
                }}
              />
            ))}
            <div className="absolute top-0 bottom-0 right-0.5 w-[2px] bg-black/60" />
          </div>

          {/* Distressed Dark Brown Leather Cover Surface */}
          <div
            className="relative flex-1 h-full flex flex-col justify-between p-5 sm:p-7 overflow-hidden"
            style={{
              backgroundColor: "#302017",
              backgroundImage:
                "radial-gradient(ellipse at 32% 28%, rgba(168,138,80,0.12) 0%, transparent 58%), radial-gradient(ellipse at 76% 80%, rgba(16,10,6,0.72) 0%, transparent 65%), url('/textures/leather-back.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundBlendMode: "overlay, multiply, normal",
            }}
          >
            {/* Worn edges & subtle scratches */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                boxShadow:
                  "inset 0 0 42px rgba(8, 4, 2, 0.9), inset 0 0 8px rgba(168, 138, 80, 0.16)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 w-9 h-9 border-t-2 border-r-2 border-antique-gold/55 rounded-tr-xl bg-gradient-to-bl from-antique-gold/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-9 h-9 border-b-2 border-r-2 border-antique-gold/55 rounded-br-xl bg-gradient-to-tl from-antique-gold/20 to-transparent"
            />

            {/* Vintage Gold Ornamental Frame */}
            <div className="relative z-10 flex-1 flex flex-col justify-between border border-antique-gold/45 p-4 sm:p-5 rounded-sm bg-black/20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1.5 border border-antique-gold/25"
              />
              <CornerFlourish position="tl" tone="gold" />
              <CornerFlourish position="tr" tone="gold" />
              <CornerFlourish position="bl" tone="gold" />
              <CornerFlourish position="br" tone="gold" />

              <p className="text-center font-chapter text-[9px] tracking-[0.32em] text-antique-gold/80 uppercase">
                VOLUME II · ARCHIVAL JOURNAL
              </p>

              <div className="text-center my-auto px-1">
                <VintageDivider variant="diamond" className="opacity-70 mb-3" />
                <h1
                  className="font-chapter text-2xl sm:text-3xl font-semibold tracking-[0.14em] leading-snug"
                  style={{
                    color: "#C4A566",
                    textShadow:
                      "0 1px 0 rgba(255,232,185,0.22), 0 -1px 1px rgba(18,10,6,0.92), 0 3px 8px rgba(10,6,3,0.85)",
                  }}
                >
                  {settings.bookTitle}
                </h1>
                <div className="my-3 h-[1px] w-24 mx-auto bg-gradient-to-r from-transparent via-antique-gold/65 to-transparent" />
                <p className="font-heading text-sm sm:text-base tracking-[0.22em] text-vintage-cream/90 uppercase font-semibold">
                  WRITTEN BY {settings.authorName}
                </p>
                <p className="mt-2.5 font-fell italic text-[11px] sm:text-xs tracking-[0.1em] text-parchment/80 leading-relaxed max-w-[255px] mx-auto">
                  {settings.bookSubtitle}
                </p>
                <VintageDivider variant="diamond" className="opacity-70 mt-3" />
              </div>

              <div className="text-center space-y-2.5">
                <button
                  type="button"
                  onClick={onOpenJournal}
                  disabled={isOpening}
                  className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-sm border border-antique-gold/75 bg-gradient-to-b from-[#543624] to-[#2e1c12] text-vintage-cream font-chapter text-xs sm:text-sm tracking-[0.2em] shadow-lg hover:border-vintage-cream hover:from-[#65412b] hover:to-[#382317] transition-all duration-200"
                >
                  <BookOpen className="w-4 h-4 text-antique-gold group-hover:scale-110 transition-transform" />
                  <span>OPEN THE JOURNAL</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="mt-5 flex flex-col items-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-chapter text-[10px] tracking-[0.22em] text-antique-gold/85 hover:text-vintage-cream uppercase transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Portfolio Book</span>
        </Link>
      </div>
    </div>
  );
}
