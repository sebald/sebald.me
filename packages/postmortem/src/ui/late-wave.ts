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

const WAVE = [3, 8, 10, 7, 2, 0];
const HOP = [6, 14, 17, 14, 6];
/** Steps from one column to the next, less on a board too wide to be done in time */
const COLUMN_DELAY = 1.5;

export type Lights = 'down' | 'all' | 'room';

export const lightsAt = (step: number): Lights =>
  step < WAVE_AT ? 'down' : step < ROOM_AT ? 'all' : 'room';

export const isAnswered = (step: number) => step >= WAVE_AT;

const waveIn = (step: number, column: number, size: number) => {
  const time = ROOM_AT - WAVE_AT - WAVE.length;
  const delay = Math.min(COLUMN_DELAY, time / Math.max(1, size - 1));
  return step < ROOM_AT ? step - WAVE_AT - (column - 1) * delay : -1;
};

/** How far the wave lifts what is in a column, in stage pixels */
export const waveLift = (step: number, column: number, size: number) =>
  WAVE[Math.floor(waveIn(step, column, size))] ?? 0;

/** Whether someone in the column is just touching down from it */
export const waveLands = (step: number, column: number, size: number) => {
  const at = waveIn(step, column, size);
  return at >= WAVE.length - 1 && at < WAVE.length + 0.5;
};

/** How high the culprit hops, alone and too late */
export const hopLift = (step: number) => HOP[step - HOP_AT] ?? 0;

export const hopLands = (step: number) => step === HOP_AT + HOP.length;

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
