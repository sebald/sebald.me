/**
 * Buddy mode: the ghost of the player's predecessor whispers the reply,
 * slowly, once a duel and only to a player in trouble (`buddyHelps`).
 * When that player hesitates on defence, the ghost fades in with a line,
 * and the wrong counters dim in three steps until only the right one is
 * bright (it left a decoy bright once, a two-way call at the end, which
 * read as confusing). Waiting for it costs the points for speed.
 * Presentation only; the reducer knows nothing about it.
 */
import { bayer } from './bayer';
import { type DuelState, toLose } from './duel';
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

/** Two exchanges lost in a row, or one segment left on the player's side of the beam */
const inTrouble = (state: DuelState): boolean =>
  state.lostInARow >= 2 || toLose(state) + state.scale <= 1;

/**
 * Whether the ghost may whisper on this exchange: once a duel, to a player
 * in trouble. `helpedOn` is the exchange (`state.exchanges`) it whispered on
 */
export const buddyHelps = (
  state: DuelState,
  helpedOn: number | null,
): boolean =>
  state.setup.buddy === true &&
  state.phase === 'defend' &&
  (helpedOn === null ? inTrouble(state) : helpedOn === state.exchanges);

/** One picture of the ghost's way in or out; faster than the fight's own clock, which would leave three */
export const GHOST_STEP_MS = 50;

/** Its face stays alone for a little longer than a step, or nobody sees it */
const GHOST_FACE_MS = 80;

/** How much of the ghost is there: nothing, the face alone, the face and more of the body from the head down, all of it */
export const GHOST_THERE = 6;
const GHOST_FACE = 1;
const GHOST_FRAYED = GHOST_THERE - 1;

export const GHOST_WAY_MS =
  GHOST_FACE_MS + (GHOST_FRAYED - GHOST_FACE) * GHOST_STEP_MS;

/**
 * The part of the ghost to draw `into` milliseconds into its way in; its
 * way out is the same run backwards, so a turn halfway goes on from there.
 */
export const ghostPart = (into: number, leaving: boolean): number => {
  if (into <= 0) return 0;
  if (into <= GHOST_FACE_MS) return GHOST_FACE;
  if (into >= GHOST_WAY_MS && !leaving) return GHOST_THERE;
  return Math.min(
    GHOST_FRAYED,
    GHOST_FACE + Math.ceil((into - GHOST_FACE_MS) / GHOST_STEP_MS),
  );
};

/** Up to where each part is gone, from the tail (0) to the top of the head (1), and how far its edge frays */
const GHOST_GONE = [Infinity, Infinity, 0.82, 0.52, 0.24, 0.04] as const;
const GHOST_FRAY = 0.2;

/** Whether a pixel of the body, `up` from the tail to the head, is there in this part; the face always is */
export const ghostKeeps = (
  part: number,
  up: number,
  x: number,
  y: number,
): boolean =>
  part >= GHOST_THERE || up - GHOST_GONE[part]! > GHOST_FRAY * bayer(x, y);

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
  figure: { left: 13, top: 55, width: 46 },
  corner: { right: 4, overlap: 29 },
  bubble: { gap: 2, right: 2 },
  lift: 0,
} as const;
