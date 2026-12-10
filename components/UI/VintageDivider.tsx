"use client";

import React from "react";

interface VintageDividerProps {
  variant?: "ornate" | "simple" | "diamond" | "quill";
  className?: string;
}

export function VintageDivider({
  variant = "ornate",
  className = "",
}: VintageDividerProps) {
  if (variant === "simple") {
    return (
      <div
        className={`flex items-center justify-center gap-2 my-2 ${className}`}
        aria-hidden="true"
      >
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-faded-sepia/70 to-faded-sepia/40" />
        <span className="w-1.5 h-1.5 rotate-45 border border-faded-sepia/80 bg-antique-gold/40" />
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-faded-sepia/70 to-faded-sepia/40" />
      </div>
    );
  }

  if (variant === "diamond") {
    return (
      <div
        className={`flex items-center justify-center gap-1.5 my-2.5 ${className}`}
        aria-hidden="true"
      >
        <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-muted-brown/75" />
        <span className="w-1 h-1 rounded-full bg-muted-brown/70" />
        <span className="w-2 h-2 rotate-45 border border-dark-ink/70 bg-antique-gold/50" />
        <span className="w-1 h-1 rounded-full bg-muted-brown/70" />
        <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-muted-brown/75" />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center my-2.5 text-muted-brown ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 20"
        className="w-44 h-4 opacity-80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M6 10H92M148 10H234"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M92 10C98 5 103 5 108 10C103 15 98 15 92 10Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="#A88A50"
          fillOpacity="0.25"
        />
        <path
          d="M148 10C142 5 137 5 132 10C137 15 142 15 148 10Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="#A88A50"
          fillOpacity="0.25"
        />
        <path
          d="M120 3L126 10L120 17L114 10L120 3Z"
          stroke="#292018"
          strokeWidth="1.1"
          fill="#A88A50"
          fillOpacity="0.45"
        />
        <circle cx="120" cy="10" r="1.7" fill="#292018" />
      </svg>
    </div>
  );
}
