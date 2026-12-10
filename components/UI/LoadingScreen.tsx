"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LoadingScreenProps {
  visible: boolean;
}

export function LoadingScreen({ visible }: LoadingScreenProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#140c07] text-parchment px-6"
          role="status"
          aria-live="polite"
        >
          <div className="w-12 h-12 rounded-full border border-antique-gold/40 flex items-center justify-center mb-4">
            <span className="font-chapter text-lg text-antique-gold tracking-widest">
              SB
            </span>
          </div>
          <p className="font-chapter text-xs sm:text-sm tracking-[0.28em] text-vintage-cream/85 uppercase">
            Unsealing the Manuscript
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
