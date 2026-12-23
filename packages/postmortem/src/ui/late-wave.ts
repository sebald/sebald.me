import { sizeOf } from '../assets/manifest';
import type { Board, Position } from '../lib/board';
import type { CastId, Incident } from '../lib/incident';
import { furnitureAt } from '../lib/rules';

/**
 * The late wave, once the culprit is named: a wave runs through the
 * office, the culprit misses it and hops alone, and then what it was all
 * about answers from its own cell. In the game's steps of 125 ms, as
 * drawn in the prototype the user approved (right-pick-3)
 */
const WAVE_AT = 3;
const ROOM_AT = 18;
const HOP_AT = 19;
/** The ghost makes room for the target, and the joke has time to land */
export const CLEAR_AT = 24;
export const ANSWER_AT = 27;
export const WAVE_STEPS = 36;

export const WAVE_SOUNDS_AT = {
  wave: WAVE_AT,
  hop: HOP_AT,
  answer: ANSWER_AT,
} as const;

export type Lights = 'down' | 'all' | 'room';

export const lightsAt = (step: number): Lights =>
  step < WAVE_AT ? 'down' : step < ROOM_AT ? 'all' : 'room';

export const isAnswered = (step: number) => step >= WAVE_AT;

/** The steps in which something about the board changes; in between it only moves, which the browser does alone */
const CUES = [0, WAVE_AT, ROOM_AT, HOP_AT];

/** The last step that changed the board, so it is not drawn again for the others: the answer is a picture a step */
export const cueAt = (step: number) =>
  step >= ANSWER_AT ? step : CUES.findLast(cue => cue <= step)!;

/** Off the floor and back, in steps and stage pixels */
export interface Rise {
  at: number;
  lasts: number;
  height: number;
}

/** In steps: a rise, and the landing picture after it */
const RISE = 6;
export const SQUASH = 1;
const COLUMN_DELAY = 1.5;

/** The crest passes every column at the same pace; `column` may lie between two */
export const waveRise = (column: number, size: number): Rise => {
  const room = ROOM_AT - WAVE_AT - SQUASH - RISE;
  const delay = Math.min(COLUMN_DELAY, room / (size - 1));
  return { at: WAVE_AT + (column - 1) * delay, lasts: RISE, height: 10 };
};

export const HOP: Rise = { at: HOP_AT, lasts: RISE, height: 17 };

/** Colleagues who could sit the wave out too, so the culprit is not the only one still */
export const idleCandidates = (
  { suspects, target }: Pick<Incident, 'suspects' | 'target'>,
  culprit: CastId,
): readonly CastId[] =>
  suspects.map(({ id }) => id).filter(id => id !== culprit && id !== target);

/** Which side the culprit is on, for a target that leans towards them */
export const sideOf = (target: Position, culprit: Position) =>
  culprit[1] < target[1] ? -1 : 1;

/** What still shows of an object behind a piece of this height, in stage pixels */
const SHOWS_OVER = 21;
const MOST_RAISED = 12;
const RAISED = [0.5, 1, 1, 1, 1, 0.5];

/**
 * How much higher an object answers, `step` steps in, so a tall piece in
 * the cell below (a rack, a fridge) doesn't hide it. People are tall enough
 */
export const raisedOver = (
  board: Board,
  [row, column]: Position,
  step: number,
): number => {
  const piece = row < board.size && furnitureAt(board, [row + 1, column]);
  if (!piece) return 0;
  const { height } = sizeOf(`furniture/${piece.type}`);
  const covered = Math.min(MOST_RAISED, Math.max(0, height - SHOWS_OVER));
  return Math.round(covered * (RAISED[step] ?? 0));
};
