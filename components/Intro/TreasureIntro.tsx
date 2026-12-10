"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import {
  INTRO_STAGE_ORDER,
  IntroStage,
  REDUCED_STAGE_DURATIONS_MS,
  STAGE_DURATIONS_MS,
  getIntroProgressPct,
  hasReachedStage,
} from "./IntroController";
import { IntroLighting } from "./IntroLighting";
import { DocumentaryBookStage } from "./DocumentaryBookStage";
import { useIntroAudio } from "./IntroAudio";

interface TreasureIntroProps {
  onFinish: (reason: "completed" | "skipped") => void;
}

export function TreasureIntro({ onFinish }: TreasureIntroProps) {
  const [stage, setStage] = useState<IntroStage>("DESK_SWOOP");
  const [audioEnabled, setAudioEnabled] = useState(false); // Disabled by default per autoplay guidelines
  const [reducedMotion, setReducedMotion] = useState(false);

  const timerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const { stopAll } = useIntroAudio(audioEnabled, stage);

  const finalize = useCallback(
    (reason: "completed" | "skipped") => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      stopAll();
      onFinish(reason);
    },
    [onFinish, stopAll]
  );

  useEffect(() => {
    if (stage === "SKIPPED" || stage === "COMPLETED") return;

    const currentIdx = INTRO_STAGE_ORDER.indexOf(stage);
    if (currentIdx === -1 || currentIdx >= INTRO_STAGE_ORDER.length - 1) {
      finalize("completed");
      return;
    }

    const durations = reducedMotion
      ? REDUCED_STAGE_DURATIONS_MS
      : STAGE_DURATIONS_MS;
    const duration = durations[stage] ?? 900;

    timerRef.current = window.setTimeout(() => {
      const nextStage = INTRO_STAGE_ORDER[currentIdx + 1];
      if (nextStage === "COMPLETED") {
        setStage("COMPLETED");
        finalize("completed");
      } else {
        setStage(nextStage);
      }
    }, duration);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [stage, reducedMotion, finalize]);

  const handleSkip = useCallback(() => {
    setStage("SKIPPED");
    finalize("skipped");
  }, [finalize]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSkip]);

  const showDeskLine = !hasReachedStage(stage, "BOOK_OPENING");
  const showMontageLine =
    hasReachedStage(stage, "BOOK_OPENING") &&
    !hasReachedStage(stage, "SETTLING");
  const isSettling = stage === "SETTLING";
  const progressPct = getIntroProgressPct(stage);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isSettling ? 0 : 1 }}
      transition={{ duration: isSettling ? 0.85 : 0.55 }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0b0603] overflow-hidden px-4"
      role="region"
      aria-label="Documentary Book Opening Sequence"
    >
      <IntroLighting stage={stage} />

      {/* Theatrical Documentary Letterbox Bars (slide open smoothly as book settles) */}
      <motion.div
        aria-hidden="true"
        initial={{ y: 0 }}
        animate={{ y: isSettling ? "-100%" : 0 }}
        transition={{ duration: 0.75, ease: "easeInOut" }}
        className="pointer-events-none fixed top-0 inset-x-0 h-11 sm:h-12 bg-black/80 border-b border-antique-gold/15 z-40"
      />
      <motion.div
        aria-hidden="true"
        initial={{ y: 0 }}
        animate={{ y: isSettling ? "100%" : 0 }}
        transition={{ duration: 0.75, ease: "easeInOut" }}
        className="pointer-events-none fixed bottom-0 inset-x-0 h-11 sm:h-12 bg-black/80 border-t border-antique-gold/15 z-40"
      />

      {/* Top Controls: Optional Sound Toggle (left) & Mandatory Skip Intro (right) */}
      <div className="fixed top-2.5 inset-x-4 sm:top-3 sm:inset-x-7 z-50 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setAudioEnabled((prev) => !prev)}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? "Mute intro audio" : "Enable intro audio"}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-vintage-cream/75 hover:text-vintage-cream transition-colors font-fell italic text-xs tracking-wide focus:outline-none focus:ring-1 focus:ring-antique-gold/60 rounded"
        >
          {audioEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-antique-gold" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-old-paper/65" />
          )}
          <span>{audioEnabled ? "Audio On" : "Audio Off"}</span>
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="px-2.5 py-1 bg-transparent font-chapter text-[11px] sm:text-xs tracking-[0.22em] text-antique-gold hover:text-vintage-cream border-b border-transparent hover:border-antique-gold/60 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-antique-gold/70 rounded-sm"
        >
          SKIP INTRO &rarr;
        </button>
      </div>

      {/* Main Centerpiece: 3D Camera Swoop + Self-Opening Book + Rapid Page-Flip Montage */}
      <div className="relative z-20 flex flex-col items-center justify-center w-full max-w-4xl">
        <DocumentaryBookStage stage={stage} reducedMotion={reducedMotion} />

        {/* Documentary Caption & Fine Antique Brass Progress Thread */}
        <div className="mt-7 sm:mt-9 flex flex-col items-center justify-center text-center px-4 w-full max-w-md">
          <div className="min-h-[1.75rem] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {showDeskLine && (
                <motion.p
                  key="doc-line-1"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.45 }}
                  className="font-fell italic text-sm sm:text-base text-parchment/90 tracking-wide"
                >
                  Some stories are waiting to be discovered...
                </motion.p>
              )}

              {showMontageLine && (
                <motion.p
                  key="doc-line-2"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.45 }}
                  className="font-fell italic text-sm sm:text-base text-antique-gold tracking-wide"
                >
                  A journey through code, creativity &amp; technology...
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div
            aria-hidden="true"
            className="mt-2.5 w-44 h-[1.5px] bg-antique-gold/20 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-faded-sepia via-antique-gold to-vintage-cream transition-all duration-700 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
