import {
  CELL,
  GHOST,
  GHOST_NO,
  GHOST_NO_STILL,
  type GhostPose,
} from '../assets/manifest';
import type { Beside, Spot } from './ghost-spot';
import {
  ANSWER_AT,
  CLEAR_AT,
  lightsAt,
  type Rise,
  waveRise,
} from './late-wave';
import { CELLS_AT } from './walls';

/** The game's own pace: eight pictures a second */
export const STEP_MS = 125;

/** What the ghost acts out over the board */
export type GhostMove =
  /** Everyone has a place, but something doesn't fit: it comes, says no and stays */
  | { kind: 'doubt'; rest: Spot }
  /** Everything fits: it comes, looks both ways and waits for an answer */
  | { kind: 'ask'; rest: Spot }
  /** Someone was named: it flies there and points, the same for a right and a wrong answer */
  | { kind: 'point'; rest: Spot; to: Beside }
  /** They were not it: it says no and flies back */
  | { kind: 'deny'; rest: Spot; to: Beside }
  /** They were: it rides the wave, points again, and makes room for the target at `off` */
  | { kind: 'found'; to: Beside; off: Spot; size: number };

export interface GhostFrame extends Spot {
  pose: GhostPose;
}

const LIGHTS = 3;
const ENTER = 4;
const LOOK = 3;
const FLY = 4;
const POINT = 2;
const BACK = 3;
const HOVER = 4;

/** From naming someone to the answer */
export const FLIGHT_MS = (FLY + POINT) * STEP_MS;

/** From its no in the move on, when the people it is about duck: the third step of the turning head */
export const DUCK_DELAY_MS = {
  doubt: (ENTER + 2) * STEP_MS,
  deny: 2 * STEP_MS,
} as const;

const hover = (step: number): GhostPose =>
  Math.floor(step / HOVER) % 2 ? 'hover-2' : 'hover-1';

const between = (from: Spot, to: Spot, step: number, steps: number): Spot => ({
  x: Math.round(from.x + ((to.x - from.x) * (step + 1)) / steps),
  y: Math.round(from.y + ((to.y - from.y) * (step + 1)) / steps),
});

/** Over the building, out of sight */
const above = ({ x }: Spot): Spot => ({ x, y: -GHOST.height * 2 });

const still = (move: GhostMove): GhostFrame => {
  switch (move.kind) {
    case 'doubt':
      return { ...move.rest, pose: GHOST_NO_STILL };
    case 'ask':
      return { ...move.rest, pose: 'hover-1' };
    case 'deny':
      return { ...move.to, pose: GHOST_NO_STILL };
    case 'point':
      return move.to;
    case 'found':
      return { ...move.off, pose: 'hover-1' };
  }
};

/**
 * The ghost at `step` of a move, or null while it is not there yet. `from`
 * is where the last move left it
 */
export const frameAt = (
  move: GhostMove,
  step: number,
  from: Spot | null,
  reduced = false,
): GhostFrame | null => {
  if (reduced) return still(move);
  switch (move.kind) {
    case 'doubt':
      if (step < ENTER)
        return {
          ...between(above(move.rest), move.rest, step, ENTER),
          pose: hover(step),
        };
      return {
        ...move.rest,
        pose: GHOST_NO[Math.min(step - ENTER, GHOST_NO.length - 1)]!,
      };
    case 'ask': {
      const there = step - LIGHTS;
      if (there < 0) return null;
      if (there < ENTER)
        return {
          ...between(above(move.rest), move.rest, there, ENTER),
          pose: hover(there),
        };
      const looked = there - ENTER;
      // Always both ways, so it says nothing about who
      if (looked < LOOK) return { ...move.rest, pose: 'left' };
      if (looked < LOOK * 2) return { ...move.rest, pose: 'right' };
      return { ...move.rest, pose: hover(looked) };
    }
    case 'point':
      if (step < FLY)
        return {
          ...between(from ?? move.rest, move.to, step, FLY),
          pose: hover(step),
        };
      return move.to;
    case 'deny': {
      const pose = GHOST_NO[step];
      if (pose) return { ...move.to, pose };
      const back = step - GHOST_NO.length;
      if (back < BACK)
        return {
          ...between(move.to, move.rest, back, BACK),
          pose: hover(back),
        };
      return { ...move.rest, pose: hover(back) };
    }
    case 'found': {
      const { to, off } = move;
      if (step >= ANSWER_AT) return { ...off, pose: hover(step) };
      if (step >= CLEAR_AT)
        return {
          ...between(to, off, step - CLEAR_AT, ANSWER_AT - CLEAR_AT),
          pose: 'talk',
        };
      return lightsAt(step) === 'all' ? { ...to, pose: 'talk' } : to;
    }
  }
};

/** The ghost's part in the late wave, as the crest passes under its middle */
export const ghostRise = (move: GhostMove): Rise | null => {
  if (move.kind !== 'found') return null;
  const middle = move.to.x + GHOST.width / 2 - CELLS_AT.x;
  return waveRise(middle / CELL + 0.5, move.size);
};
