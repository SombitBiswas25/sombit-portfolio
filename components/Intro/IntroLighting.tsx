"use client";

import React from "react";
import { motion } from "framer-motion";
import { IntroStage, hasReachedStage } from "./IntroController";
import { WorldMapBackdrop } from "@/components/UI/WorldMapBackdrop";

export function IntroLighting({ stage }: { stage: IntroStage }) {
  const coverFocused = hasReachedStage(stage, "COVER_FOCUS");
  const bookOpened = hasReachedStage(stage, "BOOK_OPENING");
  const isMontage = hasReachedStage(stage, "PAGE_FLIP_MONTAGE");

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Shared Ancient Engraved World Map & Golden Geographical Lights */}
      <WorldMapBackdrop variant="intro" />

      {/* Warm candelabra side-glow from upper-left */}
      <motion.div
        animate={{
          opacity: [0.38, 0.55, 0.42, 0.52, 0.38],
        }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-24 -top-24 w-[480px] h-[480px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 198, 107, 0.16) 0%, rgba(148, 112, 68, 0.08) 45%, transparent 72%)",
        }}
      />

      {/* Overhead spotlight framing the foreground book */}
      <motion.div
        initial={{ opacity: 0.3, scale: 0.85 }}
        animate={{
          opacity: bookOpened ? 0.9 : coverFocused ? 0.72 : 0.42,
          scale: isMontage ? 1.15 : bookOpened ? 1.08 : 1,
        }}
        transition={{ duration: 1.15, ease: "easeOut" }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(96vw,840px)] h-[min(86vh,620px)] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 198, 107, 0.18) 0%, rgba(217, 155, 67, 0.09) 42%, transparent 72%)",
        }}
      />

      {/* Volumetric golden light rays emerging when the cover opens */}
      <motion.div
        initial={{ opacity: 0, scaleY: 0.55 }}
        animate={
          stage === "BOOK_OPENING" || stage === "PAGE_FLIP_MONTAGE"
            ? { opacity: 0.85, scaleY: 1 }
            : { opacity: 0, scaleY: 0.7 }
        }
        transition={{ duration: 1.0, ease: "easeOut" }}
        style={{ transformOrigin: "center bottom" }}
        className="absolute left-1/2 top-[16%] -translate-x-1/2 w-[min(90vw,680px)] h-[46vh] blur-xl"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              "conic-gradient(from 162deg at 50% 96%, transparent 0deg, rgba(255, 198, 107, 0.25) 14deg, rgba(217, 155, 67, 0.14) 28deg, rgba(255, 198, 107, 0.2) 42deg, transparent 58deg)",
          }}
        />
      </motion.div>

      {/* Subtle documentary film vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 150px rgba(16, 13, 9, 0.9)",
        }}
      />
    </div>
  );
}
