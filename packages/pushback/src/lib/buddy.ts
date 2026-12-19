import { BUDDY_BARKS } from './lines';

export const BUDDY_STEPS = 3;

export const BUDDY_WINDOW_MS = 8000;

export const BUDDY_MARKS = [0.5, 0.7, 0.88] as const;

export const buddyStep = (elapsed: number, limit: number | null): number => {
  const window = limit ?? BUDDY_WINDOW_MS;
  return BUDDY_MARKS.filter(fraction => elapsed >= fraction * window).length;
};

export const GHOST_ANIM_MS = 450;

export const ghostEnter = (elapsed: number): number => {
  const t = Math.max(0, Math.min(1, elapsed / GHOST_ANIM_MS));
  return 1 - (1 - t) ** 2;
};

export const buddyRuledOut = (step: number): number =>
  Math.max(0, Math.min(BUDDY_STEPS, step)) / BUDDY_STEPS;

export const buddyLine = (exchange: number, seed: number): string =>
  BUDDY_BARKS[(Math.abs(seed) + exchange) % BUDDY_BARKS.length]!;

export const GHOST = {
  figure: { left: 21, top: 56, width: 30 },
  corner: { right: 12, overlap: 29 },
  bubble: { gap: 2, right: 2 },
  lift: 0,
} as const;
