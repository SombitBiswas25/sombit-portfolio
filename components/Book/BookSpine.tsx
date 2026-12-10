"use client";

import React from "react";

interface BookSpineProps {
  mode: "closed" | "open";
  className?: string;
}

export function BookSpine({ mode, className = "" }: BookSpineProps) {
  if (mode === "closed") {
    return (
      <div
        aria-hidden="true"
        className={`relative h-full w-11 sm:w-14 shrink-0 rounded-l-md overflow-hidden select-none ${className}`}
        style={{
          background:
            "linear-gradient(90deg, #2b1b11 0%, #5c3f28 28%, #735238 52%, #4a311f 84%, #24160d 100%)",
          boxShadow:
            "inset -4px 0 12px rgba(0,0,0,0.65), inset 3px 0 8px rgba(214,193,154,0.16)",
        }}
      >
        {/* Aged wooden spine dowel rod running vertically beneath the woven cords */}
        <div
          className="absolute top-2 bottom-2 left-[42%] w-2.5 -translate-x-1/2 rounded-full opacity-90"
          style={{
            background:
              "linear-gradient(90deg, #4b3321 0%, #a58459 48%, #5e422b 88%, #2e1d12 100%)",
            boxShadow: "2px 0 6px rgba(0,0,0,0.65)",
          }}
        />

        {/* Intricate woven crisscrossed hemp rope spine lacing */}
        <svg
          viewBox="0 0 56 440"
          preserveAspectRatio="none"
          className="relative z-10 w-full h-full drop-shadow-[1px_2px_2px_rgba(0,0,0,0.75)]"
          fill="none"
        >
          <defs>
            <linearGradient id="hempCord" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5a4029" />
              <stop offset="45%" stopColor="#b59467" />
              <stop offset="100%" stopColor="#462f1d" />
            </linearGradient>
          </defs>

          {/* Vertical braided cord bands */}
          <path
            d="M12 10 V430 M44 10 V430"
            stroke="url(#hempCord)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Crisscross macrame rope weaves along the spine */}
          {Array.from({ length: 13 }).map((_, i) => {
            const y = 18 + i * 31;
            return (
              <g key={i}>
                <path
                  d={`M6 ${y} C 22 ${y + 12}, 34 ${y + 18}, 52 ${y + 26}`}
                  stroke="#3b2617"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d={`M6 ${y} C 22 ${y + 12}, 34 ${y + 18}, 52 ${y + 26}`}
                  stroke="url(#hempCord)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d={`M52 ${y} C 34 ${y + 12}, 22 ${y + 18}, 6 ${y + 26}`}
                  stroke="#3b2617"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d={`M52 ${y} C 34 ${y + 12}, 22 ${y + 18}, 6 ${y + 26}`}
                  stroke="url(#hempCord)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                {/* Side knot wraps */}
                <ellipse
                  cx="12"
                  cy={y + 13}
                  rx="3.5"
                  ry="2.3"
                  fill="#9b7a4f"
                  stroke="#2b1b11"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="44"
                  cy={y + 13}
                  rx="3.5"
                  ry="2.3"
                  fill="#9b7a4f"
                  stroke="#2b1b11"
                  strokeWidth="0.9"
                />
              </g>
            );
          })}
        </svg>

        {/* Right spine hinge crease */}
        <div className="absolute top-0 bottom-0 right-0.5 w-[2px] bg-black/60 z-20" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 z-20 ${className}`}
      style={{
        background:
          "linear-gradient(90deg, rgba(41,32,24,0) 0%, rgba(41,32,24,0.22) 28%, rgba(20,12,7,0.52) 50%, rgba(41,32,24,0.22) 72%, rgba(41,32,24,0) 100%)",
      }}
    >
      <div className="mx-auto h-full w-[1px] bg-dark-ink/40" />
    </div>
  );
}
