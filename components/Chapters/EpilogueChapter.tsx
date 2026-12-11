"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, BookX, Mail } from "lucide-react";
import { usePortfolioData } from "@/components/Providers/PortfolioDataProvider";
import { VintageDivider } from "@/components/UI/VintageDivider";
import { WaxSeal } from "@/components/UI/AntiqueDecoration";
import { InkTypewriter } from "@/components/UI/InkTypewriter";

const CHAPTER_ARCS = [
  { roman: "I", label: "The Author", note: "Curiosity & identity in CSE" },
  { roman: "II", label: "The Journey", note: "Diploma, B.Tech & continuous craft" },
  { roman: "III", label: "Work Experience", note: "Professional roles & client delivery" },
  { roman: "IV", label: "Tools of Craft", note: "Frontend, backend, databases & tools" },
  { roman: "V", label: "Creations", note: "Ticket ML, GetTutor, Be A Coder & client work" },
  { roman: "VI", label: "Services", note: "Building dependable digital products" },
  { roman: "VII", label: "Teaching", note: "Sharing knowledge with clarity" },
  { roman: "VIII", label: "Beyond Pages", note: "Purpose, curiosity & ambition" },
];

const JOURNEY_MILESTONES = [
  {
    roman: "I",
    title: "The Spark of Curiosity",
    detail: "Every creation begins with a single question and an idea.",
    delaySec: 0.2,
  },
  {
    roman: "II",
    title: "Engineering Foundations",
    detail: "Diploma & B.Tech in Computer Science and Engineering.",
    delaySec: 0.75,
  },
  {
    roman: "III",
    title: "Mastering the Full Stack",
    detail: "HTML, CSS, JS, React, Next.js, PHP, Laravel, Python & SQL.",
    delaySec: 1.3,
  },
  {
    roman: "IV",
    title: "Turning Ideas Into Systems",
    detail: "ML Ticket Intelligence, GetTutor, Be A Coder & Client Portals.",
    delaySec: 1.85,
  },
  {
    roman: "V",
    title: "Sharing the Craft",
    detail: "Guiding aspiring developers from syntax to confidence.",
    delaySec: 2.4,
  },
  {
    roman: "VI",
    title: "The Open Horizon",
    detail: "Ready for the next meaningful collaboration with you.",
    delaySec: 2.95,
  },
];

export function EpilogueLeftPage({
  onJumpToContact,
  onCloseBook,
}: {
  onJumpToContact: () => void;
  onCloseBook: () => void;
}) {
  return (
    <div className="h-full flex flex-col justify-between py-1">
      <div>
        <div className="text-center">
          <p className="font-chapter text-[10px] tracking-[0.26em] text-muted-brown uppercase">
            Epilogue · Retrospectiva
          </p>
          <h2 className="font-chapter text-lg sm:text-xl tracking-[0.14em] text-dark-ink mt-0.5">
            THE CHRONICLE REMEMBERED
          </h2>
          <VintageDivider variant="ornate" />
        </div>

        <p className="font-fell italic text-xs text-center text-muted-brown mb-2.5">
          Eight chapters woven into one ongoing pursuit of craft &amp; clarity.
        </p>

        <div className="space-y-1.5 border border-faded-sepia/40 bg-old-paper/20 p-2.5 rounded-sm">
          {CHAPTER_ARCS.map((arc) => (
            <div
              key={arc.roman}
              className="flex items-baseline justify-between gap-2 border-b border-dotted border-faded-sepia/35 pb-1 last:border-b-0 last:pb-0"
            >
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-chapter text-[10px] text-antique-leather w-6 shrink-0">
                  {arc.roman}.
                </span>
                <span className="font-heading font-bold text-sm text-dark-ink shrink-0">
                  {arc.label}
                </span>
              </div>
              <span className="font-fell italic text-[11px] text-muted-brown text-right truncate">
                {arc.note}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        <div className="flex items-center justify-center">
          <WaxSeal initials="SB" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-faded-sepia/30">
          <button
            type="button"
            onClick={onJumpToContact}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-antique-leather/70 bg-antique-leather text-vintage-cream hover:bg-deep-leather transition-colors font-chapter text-[9.5px] tracking-[0.14em]"
          >
            <Mail className="w-3 h-3 text-antique-gold" />
            <span>WRITE A LETTER</span>
          </button>

          <button
            type="button"
            onClick={onCloseBook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-faded-sepia/60 bg-vintage-cream/65 text-dark-ink hover:bg-old-paper transition-colors font-chapter text-[9.5px] tracking-[0.14em]"
          >
            <BookX className="w-3 h-3 text-antique-leather" />
            <span>CLOSE VOLUME</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function EpilogueRightPage({ isActive }: { isActive: boolean }) {
  const { portfolio: portfolioData } = usePortfolioData();
  const [playCount, setPlayCount] = useState(0);

  useEffect(() => {
    if (isActive) {
      setPlayCount((c) => c + 1);
    }
  }, [isActive]);

  const animKey = `${isActive ? "active" : "idle"}-${playCount}`;
  const closingLineText =
    "“Some books end when the ink dries; ours stays open — one idea, one line of code, and one shared lesson at a time.”";

  return (
    <div className="h-full flex flex-col justify-between py-0.5">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-faded-sepia/35 pb-1">
          <div>
            <p className="font-chapter text-[9px] tracking-[0.24em] text-muted-brown uppercase">
              Final Leaf · Full Journey
            </p>
            <h2 className="font-chapter text-base sm:text-lg tracking-[0.14em] text-dark-ink">
              THE STORY IN MOTION
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setPlayCount((c) => c + 1)}
            title="Replay full journey & typing animation"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-faded-sepia/55 bg-vintage-cream/70 hover:bg-old-paper text-dark-ink transition-colors font-ui text-[10px]"
          >
            <RotateCcw className="w-3 h-3 text-antique-leather" />
            <span>Replay</span>
          </button>
        </div>

        {/* Animated Full-Journey Illuminated Path with Auto-Typing Milestones */}
        <div key={animKey} className="relative mt-2.5 pl-7 pr-1">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 300"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-2 top-2 bottom-3 w-5 h-[calc(100%-20px)]"
            fill="none"
          >
            <path
              d="M12 4 C 18 48, 6 92, 12 146 C 18 198, 6 244, 12 296"
              stroke="#8B6B47"
              strokeOpacity="0.24"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <motion.path
              d="M12 4 C 18 48, 6 92, 12 146 C 18 198, 6 244, 12 296"
              stroke="#493021"
              strokeWidth="2.2"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: isActive ? 0 : 1 }}
              transition={{ duration: 3.3, ease: "easeInOut" }}
            />
          </svg>

          <div className="space-y-2">
            {JOURNEY_MILESTONES.map((step, index) => (
              <motion.div
                key={step.roman}
                initial={{ opacity: 0 }}
                animate={{ opacity: isActive ? 1 : 0 }}
                transition={{
                  duration: 0.35,
                  delay: isActive ? step.delaySec : 0,
                  ease: "easeOut",
                }}
                className="relative"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={
                    isActive
                      ? { scale: 1, opacity: 1 }
                      : { scale: 0.3, opacity: 0 }
                  }
                  transition={{
                    duration: 0.35,
                    delay: isActive ? step.delaySec : 0,
                  }}
                  className="absolute -left-[25px] top-1 w-5 h-5 rounded-full border border-antique-leather bg-gradient-to-br from-vintage-cream to-antique-gold flex items-center justify-center font-chapter text-[8.5px] font-bold text-dark-ink shadow-sm"
                >
                  {step.roman}
                </motion.span>

                <div className="px-2.5 py-1 border border-faded-sepia/35 bg-old-paper/20 rounded-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-bold text-[13.5px] sm:text-sm text-dark-ink leading-tight flex-1 min-w-0">
                      <InkTypewriter
                        text={step.title}
                        active={isActive}
                        delayMs={Math.round(step.delaySec * 1000)}
                        speedMs={16}
                        showCursorWhileTyping={false}
                      />
                    </h3>
                    <span className="font-hand text-[11px] text-faded-sepia shrink-0">
                      Stage {index + 1}/6
                    </span>
                  </div>
                  <p className="font-fell italic text-[11px] text-muted-brown leading-snug">
                    <InkTypewriter
                      text={step.detail}
                      active={isActive}
                      delayMs={Math.round(step.delaySec * 1000) + 180}
                      speedMs={13}
                    />
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Animated Closing Ink Line & Typed Epilogue Closing Line */}
      <div key={`end-${animKey}`} className="mt-2 pt-2 text-center">
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isActive ? 1 : 0 }}
            transition={{ duration: 0.75, delay: isActive ? 3.4 : 0 }}
            style={{ transformOrigin: "right center" }}
            className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-antique-leather/80 to-antique-leather"
          />
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={isActive ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={{ duration: 0.35, delay: isActive ? 3.35 : 0 }}
            className="w-2 h-2 rotate-45 border border-antique-leather bg-antique-gold shrink-0"
          />
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: isActive ? 1 : 0 }}
            transition={{ duration: 0.75, delay: isActive ? 3.4 : 0 }}
            style={{ transformOrigin: "left center" }}
            className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-antique-leather/80 to-antique-leather"
          />
        </div>

        <p className="font-fell italic text-xs sm:text-[12.5px] text-dark-ink leading-snug px-1">
          <InkTypewriter
            text={closingLineText}
            active={isActive}
            delayMs={3700}
            speedMs={18}
          />
        </p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: isActive ? 1 : 0 }}
          transition={{ duration: 0.6, delay: isActive ? 5.8 : 0 }}
          className="mt-1 font-chapter text-[9.5px] tracking-[0.24em] text-antique-leather uppercase"
        >
          Finis &middot; {portfolioData.contact.signatureName}
        </motion.p>
      </div>
    </div>
  );
}
