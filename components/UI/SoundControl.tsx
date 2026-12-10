"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";

interface SoundControlProps {
  enabled: boolean;
  onToggle: () => void;
}

export function SoundControl({ enabled, onToggle }: SoundControlProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? "Mute page-turn sound effects" : "Enable page-turn sound effects"}
      aria-pressed={enabled}
      title={enabled ? "Paper Sound: On" : "Paper Sound: Off (Default)"}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-antique-gold/35 bg-deep-leather/85 text-vintage-cream hover:border-antique-gold/75 hover:bg-antique-leather/90 transition-colors font-ui text-xs tracking-wide focus:outline-none focus:ring-2 focus:ring-antique-gold/60"
    >
      {enabled ? (
        <Volume2 className="w-3.5 h-3.5 text-antique-gold" />
      ) : (
        <VolumeX className="w-3.5 h-3.5 text-old-paper/70" />
      )}
      <span className="hidden sm:inline">
        {enabled ? "Sound On" : "Sound Off"}
      </span>
    </button>
  );
}
