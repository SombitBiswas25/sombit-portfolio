"use client";

import React from "react";

const MOTES = [
  { id: 1, left: "12%", top: "18%", size: 2, delay: "0s", dur: "14s" },
  { id: 2, left: "24%", top: "72%", size: 3, delay: "2s", dur: "18s" },
  { id: 3, left: "38%", top: "30%", size: 2, delay: "4s", dur: "16s" },
  { id: 4, left: "56%", top: "14%", size: 2.5, delay: "1s", dur: "15s" },
  { id: 5, left: "68%", top: "64%", size: 2, delay: "3s", dur: "19s" },
  { id: 6, left: "82%", top: "28%", size: 3, delay: "5s", dur: "17s" },
  { id: 7, left: "89%", top: "76%", size: 2, delay: "2.5s", dur: "15s" },
  { id: 8, left: "8%", top: "54%", size: 2.5, delay: "3.5s", dur: "20s" },
  { id: 9, left: "47%", top: "84%", size: 2, delay: "1.5s", dur: "16s" },
  { id: 10, left: "73%", top: "45%", size: 2, delay: "4.5s", dur: "18s" },
];

export function DustMotes() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {MOTES.map((mote) => (
        <span
          key={mote.id}
          className="absolute rounded-full bg-vintage-cream/25 blur-[0.5px] animate-pulse"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.dur,
          }}
        />
      ))}
    </div>
  );
}
