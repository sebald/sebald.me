import type { CastId, ClueType, Incident } from './incident';
import { namedIn } from './named';
import type { BoardState } from './play';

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
  /** Counts as just placed, though they had a place before */
  moved?: CastId | null;
}

/** The board with what ticked itself open again, where someone it names is no longer placed */
export const reopened = (
  { clues }: Pick<Incident, 'clues'>,
  board: BoardState,
): BoardState => {
  const open = new Set(
    [...board.selfTicked].filter(
      index => !namedIn(clues[index]!).every(id => board.placements.has(id)),
    ),
  );
  return {
    ...board,
    ticked: new Set([...board.ticked].filter(index => !open.has(index))),
    selfTicked: new Set(
      [...board.selfTicked].filter(index => !open.has(index)),
    ),
  };
};

/**
 * The board after a move, with the statements ticked that nobody needs any
 * more: when someone gets a place, those whose people all have one, and open
 * again when one of them leaves the board. Never whether the place is right:
 * the tick would give that away. What the player ticks or unticks by hand
 * stays as it is, and moving someone changes nothing
 */
export const tickOff = (
  incident: Pick<Incident, 'clues'>,
  before: BoardState,
  after: BoardState,
  { on, shown, moved = null }: TickOffOptions,
): BoardState => {
  const came = (id: CastId) =>
    after.placements.has(id) && (id === moved || !before.placements.has(id));
  const isPlaced = (id: CastId) => after.placements.has(id);
  const board = reopened(incident, after);
  if (!on) return board;
  const ticked = new Set(board.ticked);
  const selfTicked = new Set(board.selfTicked);
  for (const [index, clue] of incident.clues.entries()) {
    const named = namedIn(clue);
    if (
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
  return { ...board, ticked, selfTicked };
};
