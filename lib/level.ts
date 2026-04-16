import type { Level } from "./types";

export const LEVEL_THRESHOLDS: Record<Level, number> = {
  beginner: 0,
  advanced: 200,
  master: 500,
};

export function levelFromXp(xp: number): Level {
  if (xp >= LEVEL_THRESHOLDS.master) return "master";
  if (xp >= LEVEL_THRESHOLDS.advanced) return "advanced";
  return "beginner";
}

export function nextThreshold(xp: number): number {
  if (xp < LEVEL_THRESHOLDS.advanced) return LEVEL_THRESHOLDS.advanced;
  if (xp < LEVEL_THRESHOLDS.master) return LEVEL_THRESHOLDS.master;
  return LEVEL_THRESHOLDS.master;
}

export function prevThreshold(xp: number): number {
  if (xp < LEVEL_THRESHOLDS.advanced) return 0;
  if (xp < LEVEL_THRESHOLDS.master) return LEVEL_THRESHOLDS.advanced;
  return LEVEL_THRESHOLDS.master;
}

export function progressPct(xp: number): number {
  const lo = prevThreshold(xp);
  const hi = nextThreshold(xp);
  if (hi === lo) return 100;
  return Math.min(100, Math.max(0, ((xp - lo) / (hi - lo)) * 100));
}

export function levelLabel(l: Level): string {
  return l.toUpperCase();
}
