/**
 * Buddy mode: the ghost of the player's predecessor whispers the reply,
 * slowly. While the player hesitates on defence, the ghost fades in
 * behind the player's shoulder with a line, and the wrong counters dim in
 * three steps until only the right one is bright (it left a decoy bright
 * once, a two-way call at the end, which read as confusing). The cost is built into
 * the existing rules: a counter after the silence bar is half full earns
 * no momentum, and the bar's fallback still fires at the end, so waiting
 * for the whisper is never free. Presentation only; the reducer knows
 * nothing about it.
 */
import { BUDDY_BARKS } from './lines';

export const BUDDY_STEPS = 3;

export const BUDDY_WINDOW_MS = 8000;

/**
 * Where the three steps land on the window: not before half of it, so
 * the ghost never shows while a fast answer is still possible, and the
 * last one before the fallback.
 */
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

/**
 * Where the ghost floats: sunk into the top-right corner of the window
 * the counters are picked in, where the eye is while the player reads
 * them, facing the options. Its line is a bubble above its head, over
 * the room (and a little over the opponent), placed on its own so it
 * never moves the window's text.
 */
export const GHOST = {
  figure: { left: 21, top: 56, width: 30 },
  corner: { right: 12, overlap: 29 },
  bubble: { gap: 2, right: 2 },
  lift: 0,
} as const;
