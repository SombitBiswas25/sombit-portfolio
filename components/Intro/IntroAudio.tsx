"use client";

import { useCallback, useEffect, useRef } from "react";
import { IntroStage } from "./IntroController";

export function useIntroAudio(enabled: boolean, stage: IntroStage) {
  const ctxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientOscsRef = useRef<OscillatorNode[]>([]);
  const flutterTimersRef = useRef<number[]>([]);
  const lastPlayedStageRef = useRef<IntroStage | null>(null);

  const clearFlutterTimers = useCallback(() => {
    flutterTimersRef.current.forEach((id) => window.clearTimeout(id));
    flutterTimersRef.current = [];
  }, []);

  const stopAll = useCallback(() => {
    clearFlutterTimers();
    ambientOscsRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    ambientOscsRef.current = [];
    if (ambientGainRef.current) {
      try {
        ambientGainRef.current.disconnect();
      } catch {
        // ignore
      }
      ambientGainRef.current = null;
    }
    if (ctxRef.current) {
      try {
        void ctxRef.current.close();
      } catch {
        // ignore
      }
      ctxRef.current = null;
    }
  }, [clearFlutterTimers]);

  const ensureContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const startAmbient = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || ambientOscsRef.current.length > 0) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 1.0);
    masterGain.connect(ctx.destination);
    ambientGainRef.current = masterGain;

    [73.42, 110.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(masterGain);
      osc.start();
      ambientOscsRef.current.push(osc);
    });
  }, [ensureContext]);

  const playLeatherOpen = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(64, now);
    osc.frequency.linearRampToValueAtTime(84, now + 0.45);
    osc.frequency.linearRampToValueAtTime(52, now + 1.0);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(240, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.15);
  }, [ensureContext]);

  const playPaperSwish = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((Math.PI * i) / bufferSize);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(1400, ctx.currentTime);
    bandpass.Q.setValueAtTime(1.1, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, ctx.currentTime);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }, [ensureContext]);

  useEffect(() => {
    if (!enabled || stage === "SKIPPED" || stage === "COMPLETED") {
      stopAll();
      return;
    }

    startAmbient();

    if (lastPlayedStageRef.current === stage) return;
    lastPlayedStageRef.current = stage;

    if (stage === "BOOK_OPENING") {
      playLeatherOpen();
    } else if (stage === "PAGE_FLIP_MONTAGE") {
      clearFlutterTimers();
      [0, 260, 500, 740, 990, 1250, 1530, 1860].forEach((delay) => {
        const id = window.setTimeout(() => {
          playPaperSwish();
        }, delay);
        flutterTimersRef.current.push(id);
      });
    }
  }, [
    enabled,
    stage,
    stopAll,
    startAmbient,
    playLeatherOpen,
    playPaperSwish,
    clearFlutterTimers,
  ]);

  useEffect(() => stopAll, [stopAll]);

  return { stopAll };
}
