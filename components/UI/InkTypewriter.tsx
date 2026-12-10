"use client";

import React, { useEffect, useState } from "react";

interface InkTypewriterProps {
  text: string;
  active: boolean;
  delayMs?: number;
  speedMs?: number;
  className?: string;
  showCursorWhileTyping?: boolean;
  onComplete?: () => void;
}

export function InkTypewriter({
  text,
  active,
  delayMs = 0,
  speedMs = 22,
  className = "",
  showCursorWhileTyping = true,
  onComplete,
}: InkTypewriterProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisibleCount(0);
      setIsTyping(false);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisibleCount(text.length);
      setIsTyping(false);
      onComplete?.();
      return;
    }

    setVisibleCount(0);
    setIsTyping(false);

    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      setIsTyping(true);
      let count = 0;
      intervalId = window.setInterval(() => {
        count += 1;
        setVisibleCount(count);
        if (count >= text.length) {
          if (intervalId !== undefined) {
            window.clearInterval(intervalId);
          }
          setIsTyping(false);
          onComplete?.();
        }
      }, speedMs);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, [text, active, delayMs, speedMs, onComplete]);

  const typed = text.slice(0, visibleCount);

  return (
    <span className={`relative block w-full ${className}`} aria-label={text}>
      {/* Reserve exact text box geometry so parchment layout never shifts while typing */}
      <span className="invisible select-none block" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0 block" aria-hidden="true">
        {typed}
        {showCursorWhileTyping && isTyping && (
          <span className="inline-block w-[1.5px] h-[0.95em] align-middle bg-antique-leather/85 ml-[1px] animate-pulse" />
        )}
      </span>
    </span>
  );
}
