"use client";

import React from "react";
import { motion } from "framer-motion";

interface WovenCordBindingProps {
  untying: boolean;
  reducedMotion?: boolean;
}

export function WovenCordBinding({
  untying,
  reducedMotion = false,
}: WovenCordBindingProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1, x: 0, y: 0 }}
      animate={
        untying
          ? {
              opacity: 0,
              x: reducedMotion ? 0 : 28,
              y: reducedMotion ? 0 : 18,
            }
          : { opacity: 1, x: 0, y: 0 }
      }
      transition={{ duration: reducedMotion ? 0.3 : 0.65, ease: "easeInOut" }}
      className="pointer-events-none absolute inset-0 z-20 overflow-visible select-none"
    >
      {/* Horizontal multi-strand braided twine cord wrapping across the cover */}
      <svg
        viewBox="0 0 360 460"
        preserveAspectRatio="none"
        className="w-full h-full drop-shadow-[0_4px_5px_rgba(0,0,0,0.85)]"
        fill="none"
      >
        <defs>
          <linearGradient id="wrapCord" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f3723" />
            <stop offset="35%" stopColor="#b99768" />
            <stop offset="68%" stopColor="#8b6944" />
            <stop offset="100%" stopColor="#3c2818" />
          </linearGradient>
          <radialGradient id="boneBead" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#E6D6B8" />
            <stop offset="55%" stopColor="#BFA77E" />
            <stop offset="100%" stopColor="#5C422B" />
          </radialGradient>
        </defs>

        {/* Horizontal triple-strand cord crossing below title block */}
        <path
          d="M0 326 Q 140 320, 232 330 Q 295 334, 360 328"
          stroke="#26170e"
          strokeWidth="5.5"
        />
        <path
          d="M0 326 Q 140 320, 232 330 Q 295 334, 360 328"
          stroke="url(#wrapCord)"
          strokeWidth="3"
        />

        <path
          d="M0 334 Q 145 329, 232 334 Q 295 340, 360 336"
          stroke="#26170e"
          strokeWidth="5"
        />
        <path
          d="M0 334 Q 145 329, 232 334 Q 295 340, 360 336"
          stroke="url(#wrapCord)"
          strokeWidth="2.8"
        />

        {/* Central cord tie knot */}
        <ellipse
          cx="233"
          cy="332"
          rx="10"
          ry="7"
          fill="#6b4e34"
          stroke="#24150c"
          strokeWidth="1.4"
        />
        <path
          d="M226 330 Q 233 336, 240 330"
          stroke="#c5a474"
          strokeWidth="1.4"
        />

        {/* Hanging cord tails draping downward from the knot */}
        <path
          d="M232 338 C 220 374, 206 404, 192 436"
          stroke="#24150c"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M232 338 C 220 374, 206 404, 192 436"
          stroke="url(#wrapCord)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <path
          d="M237 338 C 242 370, 246 398, 248 426"
          stroke="#24150c"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M237 338 C 242 370, 246 398, 248 426"
          stroke="url(#wrapCord)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Upper Carved Bone Bead on Knot */}
        <ellipse
          cx="250"
          cy="346"
          rx="9"
          ry="6"
          transform="rotate(28 250 346)"
          fill="url(#boneBead)"
          stroke="#2b1b11"
          strokeWidth="1.2"
        />

        {/* Lower Carved Bone / Stone Bead & Frayed Hemp Tassel */}
        <g transform="translate(248, 424) rotate(8)">
          <ellipse
            cx="0"
            cy="-10"
            rx="4.5"
            ry="3.5"
            fill="url(#boneBead)"
            stroke="#24150c"
            strokeWidth="1"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="7"
            ry="9"
            fill="url(#boneBead)"
            stroke="#24150c"
            strokeWidth="1.2"
          />
          {/* Frayed tassel strands */}
          <path
            d="M-3 9 L-8 28 M-1 10 L-3 31 M1 10 L3 30 M3 9 L9 27"
            stroke="#9b7a4f"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Left frayed tassel loop */}
        <g transform="translate(191, 437) rotate(18)">
          <path
            d="M0 0 C-4 12, 4 14, 0 0 M-1 2 L-6 18 M2 2 L6 17"
            stroke="#9b7a4f"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </motion.div>
  );
}
