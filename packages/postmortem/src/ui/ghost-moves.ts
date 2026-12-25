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
  /** How long it glides there from where it is, or it is there at once */
  glides?: number;
}

const LIGHTS = 3;
/** `animate-ghost-comes` and a breath: its words never open on the way */
const ENTER = 6;
const LOOK = 3;
const FLY = 4;
const POINT = 2;
const BACK = 4;
const HOVER = 4;

/** Until it starts to come in: the lights go down first */
export const COMES_MS = { doubt: 0, ask: LIGHTS * STEP_MS } as const;

/** Until it is beside its words, which open only then */
export const SAYS_MS = {
  doubt: ENTER * STEP_MS,
  ask: (LIGHTS + ENTER) * STEP_MS,
  deny: (GHOST_NO.length + BACK) * STEP_MS,
} as const;

/** From naming someone to the answer */
export const FLIGHT_MS = (FLY + POINT) * STEP_MS;

/** From its no in the move on, when the people it is about duck: the third step of the turning head */
export const DUCK_DELAY_MS = {
  doubt: (ENTER + 2) * STEP_MS,
  deny: 2 * STEP_MS,
} as const;

const hover = (step: number): GhostPose =>
  Math.floor(step / HOVER) % 2 ? 'hover-2' : 'hover-1';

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

/** The ghost at `step` of a move */
export const frameAt = (
  move: GhostMove,
  step: number,
  reduced = false,
): GhostFrame => {
  if (reduced) return still(move);
  switch (move.kind) {
    case 'doubt':
      if (step < ENTER) return { ...move.rest, pose: hover(step) };
      return {
        ...move.rest,
        pose: GHOST_NO[Math.min(step - ENTER, GHOST_NO.length - 1)]!,
      };
    case 'ask': {
      const looked = step - LIGHTS - ENTER;
      if (looked < 0) return { ...move.rest, pose: hover(step) };
      // Always both ways, so it says nothing about who
      if (looked < LOOK) return { ...move.rest, pose: 'left' };
      if (looked < LOOK * 2) return { ...move.rest, pose: 'right' };
      return { ...move.rest, pose: hover(looked) };
    }
    case 'point':
      return {
        ...move.to,
        glides: FLY * STEP_MS,
        ...(step < FLY && { pose: hover(step) }),
      };
    case 'deny': {
      const pose = GHOST_NO[step];
      // Answered early it is still on its way to them
      if (pose) return { ...move.to, pose, glides: FLY * STEP_MS };
      return {
        ...move.rest,
        pose: hover(step - GHOST_NO.length),
        glides: BACK * STEP_MS,
      };
    }
    case 'found': {
      const { to, off } = move;
      if (step >= CLEAR_AT)
        return {
          ...off,
          pose: step < ANSWER_AT ? 'talk' : hover(step),
          glides: (ANSWER_AT - CLEAR_AT) * STEP_MS,
        };
      return {
        ...to,
        glides: FLY * STEP_MS,
        ...(lightsAt(step) === 'all' && { pose: 'talk' }),
      };
    }
  }
};

/** The ghost's part in the late wave, as the crest passes under its middle */
export const ghostRise = (move: GhostMove): Rise | null => {
  if (move.kind !== 'found') return null;
  const middle = move.to.x + GHOST.width / 2 - CELLS_AT.x;
  return waveRise(middle / CELL + 0.5, move.size);
};
