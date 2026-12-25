import {
  CELL,
  GHOST,
  GHOST_NO,
  GHOST_NO_SHORT,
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
  /** Everything fits: it comes and waits for an answer */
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
  /** It waits beside its words, and floats there: never on its way or while it says no */
  floats?: boolean;
  /** Its way ends here: its words open once it has come to rest, which a slow device may see later */
  arrives?: boolean;
}

const LIGHTS = 3;
/** `animate-ghost-comes` and a breath: its words never open on the way */
const ENTER = 6;
const FLY = 5;
const POINT = 1;
/** Its finger is out as it slows down */
const AIMS_AT = 4;
/** Any shorter and on a phone it jumps by half its width a frame */
const BACK = 4;
const HOVER = 4;

/** Until it starts to come in: the lights go down first */
export const COMES_MS = { doubt: 0, ask: LIGHTS * STEP_MS } as const;

/** Until it is due beside its words, which open only once it is there */
export const SAYS_MS = {
  doubt: ENTER * STEP_MS,
  ask: (LIGHTS + ENTER) * STEP_MS,
  deny: (GHOST_NO_SHORT.length + BACK) * STEP_MS,
} as const;

/** From naming someone to the answer */
export const FLIGHT_MS = (FLY + POINT) * STEP_MS;

/** From its no in the move on, when the people it is about duck: as its head turns */
export const DUCK_DELAY_MS = {
  doubt: (ENTER + 2) * STEP_MS,
  deny: STEP_MS,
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
        arrives: true,
        pose: GHOST_NO[Math.min(step - ENTER, GHOST_NO.length - 1)]!,
        floats: step >= ENTER + GHOST_NO.length,
      };
    case 'ask':
      return {
        ...move.rest,
        pose: hover(step),
        arrives: step >= LIGHTS + ENTER,
        floats: step >= LIGHTS + ENTER,
      };
    case 'point':
      return {
        ...move.to,
        glides: FLY * STEP_MS,
        ...(step < AIMS_AT && { pose: hover(step) }),
      };
    case 'deny': {
      const pose = GHOST_NO_SHORT[step];
      // Answered early it is still on its way to them
      if (pose) return { ...move.to, pose, glides: FLY * STEP_MS };
      return {
        ...move.rest,
        pose: hover(step - GHOST_NO_SHORT.length),
        glides: BACK * STEP_MS,
        arrives: step >= GHOST_NO_SHORT.length + BACK,
        floats: step >= GHOST_NO_SHORT.length + BACK,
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
