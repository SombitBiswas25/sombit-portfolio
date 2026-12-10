export type IntroStage =
  | "DESK_SWOOP"
  | "COVER_FOCUS"
  | "BOOK_OPENING"
  | "PAGE_FLIP_MONTAGE"
  | "SETTLING"
  | "COMPLETED"
  | "SKIPPED";

export const INTRO_STAGE_ORDER: IntroStage[] = [
  "DESK_SWOOP",
  "COVER_FOCUS",
  "BOOK_OPENING",
  "PAGE_FLIP_MONTAGE",
  "SETTLING",
  "COMPLETED",
];

// Seamless documentary Steadicam pacing (ms)
export const STAGE_DURATIONS_MS: Record<string, number> = {
  DESK_SWOOP: 1300,
  COVER_FOCUS: 1200,
  BOOK_OPENING: 1350,
  PAGE_FLIP_MONTAGE: 2650,
  SETTLING: 900,
};

export const REDUCED_STAGE_DURATIONS_MS: Record<string, number> = {
  DESK_SWOOP: 350,
  COVER_FOCUS: 350,
  BOOK_OPENING: 450,
  PAGE_FLIP_MONTAGE: 500,
  SETTLING: 300,
};

export function hasReachedStage(current: IntroStage, target: IntroStage): boolean {
  if (current === "SKIPPED") return true;
  return (
    INTRO_STAGE_ORDER.indexOf(current) >= INTRO_STAGE_ORDER.indexOf(target)
  );
}

export function getIntroProgressPct(stage: IntroStage): number {
  switch (stage) {
    case "DESK_SWOOP":
      return 18;
    case "COVER_FOCUS":
      return 38;
    case "BOOK_OPENING":
      return 60;
    case "PAGE_FLIP_MONTAGE":
      return 86;
    case "SETTLING":
    case "COMPLETED":
    case "SKIPPED":
      return 100;
  }
}
