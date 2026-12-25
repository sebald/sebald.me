import type { CastId, Clue, ClueType, Incident } from './incident';
import type { BoardState } from './play';

/** Whoever a statement is about, one person or two */
export const namedIn = (clue: Clue): readonly CastId[] =>
  'other' in clue ? [clue.subject, clue.other] : [clue.subject];

/**
 * These speak of everyone else, too: with their own people placed, they
 * still say who can't be in that room. So the player ticks them
 */
const ABOUT_THE_OTHERS: readonly ClueType[] = [
  'alone',
  'aloneWith',
  'roomCount',
];

interface TickOffOptions {
  /** The player's setting. Off, nothing new is ticked, but what was ticked by itself still goes with its person */
  on: boolean;
  /** How many statements are on show: Day One brings them one by one, and none comes struck through */
  shown: number;
}

/**
 * The board after a move, with the statements ticked that nobody needs any
 * more: when someone gets a place, those whose people all have one, and open
 * again when one of them leaves the board. Never whether the place is right:
 * the tick would give that away. What the player ticks or unticks by hand
 * stays as it is, and moving someone changes nothing
 */
export const tickOff = (
  { clues }: Pick<Incident, 'clues'>,
  before: BoardState,
  after: BoardState,
  { on, shown }: TickOffOptions,
): BoardState => {
  const came = (id: CastId) =>
    after.placements.has(id) && !before.placements.has(id);
  const isPlaced = (id: CastId) => after.placements.has(id);
  const ticked = new Set(after.ticked);
  const selfTicked = new Set(after.selfTicked);
  for (const [index, clue] of clues.entries()) {
    const named = namedIn(clue);
    if (selfTicked.has(index) && !named.every(isPlaced)) {
      selfTicked.delete(index);
      ticked.delete(index);
    }
    if (
      on &&
      index < shown &&
      !ticked.has(index) &&
      !ABOUT_THE_OTHERS.includes(clue.type) &&
      named.some(came) &&
      named.every(isPlaced)
    ) {
      selfTicked.add(index);
      ticked.add(index);
    }
  }
  return { ...after, ticked, selfTicked };
};
