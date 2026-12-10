"use client";

import React from "react";

export function CornerFlourish({
  position,
  tone = "ink",
}: {
  position: "tl" | "tr" | "bl" | "br";
  tone?: "ink" | "gold";
}) {
  const rotateClass = {
    tl: "",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-[-1]",
  }[position];

  const posClass = {
    tl: "top-2.5 left-2.5",
    tr: "top-2.5 right-2.5",
    bl: "bottom-2.5 left-2.5",
    br: "bottom-2.5 right-2.5",
  }[position];

  const stroke = tone === "gold" ? "#A88A50" : "#6F5138";

  return (
    <svg
      viewBox="0 0 36 36"
      className={`pointer-events-none absolute ${posClass} w-6 h-6 opacity-70 ${rotateClass}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 22V4C2 2.9 2.9 2 4 2H22"
        stroke={stroke}
        strokeWidth="1.2"
      />
      <path
        d="M6 16V6H16"
        stroke={stroke}
        strokeWidth="0.7"
        strokeDasharray="2 2"
      />
      <circle cx="6" cy="6" r="1.4" fill={stroke} />
      <path
        d="M2 12C6 12 12 6 12 2"
        stroke={stroke}
        strokeWidth="0.8"
        opacity="0.7"
      />
    </svg>
  );
}

export function WaxSeal({
  initials = "SB",
  className = "",
}: {
  initials?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-center justify-center relative select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-md">
        <defs>
          <radialGradient id="waxGrad" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#7C3427" />
            <stop offset="65%" stopColor="#582118" />
            <stop offset="100%" stopColor="#35110C" />
          </radialGradient>
        </defs>
        <path
          d="M32 4C37 4 40 7 45 7C49 7 53 11 55 15C58 19 59 24 58 29C60 34 59 40 55 44C53 49 48 54 43 55C39 58 33 59 28 57C23 59 17 56 14 52C9 49 6 44 7 38C4 34 4 27 7 23C6 17 10 12 15 10C18 6 25 4 32 4Z"
          fill="url(#waxGrad)"
          stroke="#260B07"
          strokeWidth="1.2"
        />
        <circle
          cx="32"
          cy="32"
          r="19"
          fill="none"
          stroke="#A88A50"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <circle
          cx="32"
          cy="32"
          r="16.5"
          fill="none"
          stroke="#260B07"
          strokeWidth="0.8"
        />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="#D6C19A"
          fontSize="13"
          fontFamily="Georgia, serif"
          fontWeight="bold"
          letterSpacing="1.5"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
}

export function TechnicalSketch({
  type,
  className = "",
}: {
  type: "compass" | "gear" | "ledger" | "quill";
  className?: string;
}) {
  if (type === "compass") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`w-8 h-8 text-antique-leather/80 ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="24" cy="11" r="3.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M22.5 14.5L13 40M25.5 14.5L35 40M17 28H31"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M9 36C14 40 34 40 39 36"
          stroke="#8B6B47"
          strokeWidth="0.9"
          strokeDasharray="2 2"
        />
      </svg>
    );
  }
  if (type === "gear") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`w-8 h-8 text-antique-leather/80 ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="9" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="24" cy="24" r="3.5" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M24 8V12M24 36V40M8 24H12M36 24H40M12.7 12.7L15.6 15.6M32.4 32.4L35.3 35.3M35.3 12.7L32.4 15.6M15.6 32.4L12.7 35.3"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === "ledger") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`w-8 h-8 text-antique-leather/80 ${className}`}
        fill="none"
        aria-hidden="true"
      >
        <ellipse cx="24" cy="14" rx="13" ry="4.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M11 14V34C11 36.5 16.8 38.5 24 38.5C31.2 38.5 37 36.5 37 34V14"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M11 24C11 26.5 16.8 28.5 24 28.5C31.2 28.5 37 26.5 37 24"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeDasharray="2 2"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 48 48"
      className={`w-8 h-8 text-antique-leather/80 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M38 9C29 10 20 18 15 29L10 38L19 33C30 28 38 19 38 9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M15 29L33 14" stroke="#8B6B47" strokeWidth="1" />
      <path d="M9 40H26" stroke="#8B6B47" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}

export function GitHubMark({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedInMark({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
