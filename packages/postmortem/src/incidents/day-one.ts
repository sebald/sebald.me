import type { FurnitureType, Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import dayOne from './day-one.json' with { type: 'json' };

/** Day One's incident file; read with `parseIncident` */
export const DAY_ONE_FILE: unknown = dayOne;

/** Something the ghost points at */
export type BeatTarget =
  | { kind: 'cells'; cells: readonly Position[] }
  /** The row and the column of someone placed */
  | { kind: 'lines'; of: CastId }
  | { kind: 'cast'; members: readonly CastId[] }
  /** An index into the incident's `clues` */
  | { kind: 'statement'; clue: number }
  | { kind: 'button'; button: 'hint' | 'undo' };

/** What the player does to finish a beat */
export type BeatGoal =
  | { kind: 'look'; cell: Position }
  | { kind: 'refuse'; furniture: FurnitureType }
  | { kind: 'place'; member: CastId; cell: Position }
  | { kind: 'cross'; cell: Position }
  /** Answers the ghost's question who it was */
  | { kind: 'name' };

export interface BeatMistake {
  when:
    /** Placed where the statement, an index into `clues`, is false */
    | { kind: 'breaks'; member: CastId; clue: number }
    /** Placed on a cell the player had crossed out */
    | { kind: 'onOwnX'; member: CastId }
    | { kind: 'cross'; cells: readonly Position[] };
  say: string;
  target?: BeatTarget;
}

interface BeatBase {
  id: string;
  say: string;
  /** How to do it, where keys and touch differ */
  how?: { keys: string; touch: string };
  /** The ghost points at the first; the others light up with it */
  targets: readonly BeatTarget[];
  /** How many statements the player has heard, from this beat on */
  statements: number;
  /** Offers “Skip Day One” in the bubble */
  skip?: true;
}

export type Beat = BeatBase &
  (
    | {
        /** Only explains, and has a Next button; the ghost stays quiet about what the player does meanwhile */
        move: { kind: 'next' };
        mistakes?: never;
      }
    | {
        /** Waits for the player */
        move: { kind: 'do'; goal: BeatGoal };
        mistakes?: readonly BeatMistake[];
      }
  );

const JO = 'jo' as CastId;
const IT = 'it' as CastId;
const INTERN = 'intern' as CastId;
const LAPTOP = 'laptop' as CastId;

const SOFA_CLUE = 0;
const WINDOW_CLUE = 1;
const PLANT_CLUE = 2;
const LAPTOP_CLUE = 3;

const DESK: Position = [4, 4];
const WINDOWS: readonly Position[] = [
  [1, 1],
  [1, 3],
];
const PLANTS: readonly Position[] = [
  [2, 2],
  [4, 1],
];
/** Touches a plant through the wall: free, not dark, and out only because of it */
const ACROSS_THE_WALL: Position = [2, 3];
const BESIDE_PLANTS: readonly Position[] = [
  [2, 1],
  [3, 1],
];

const next = { kind: 'next' } as const;

const READ_AGAIN = 'Read it again. Undo takes it back.';
const UNDO: BeatTarget = { kind: 'button', button: 'undo' };

const CROSS_OUT = {
  keys: 'Move there and press X.',
  touch: 'Hold the cell.',
};

/**
 * Day One, “Ask around”: the ghost shows the player round, and each answer
 * is one statement and the one rule it takes to use it. A bubble can be
 * dismissed, so none leans on the one before. A mistake is told against
 * the statement at hand or the player's own X, never against the solution
 */
export const DAY_ONE_BEATS: readonly Beat[] = [
  {
    id: 'desk',
    say: 'You must be the new one. Your desk is around here somewhere. Find it.',
    how: { keys: 'Move with the arrow keys.', touch: 'Tap it.' },
    targets: [],
    statements: 0,
    move: { kind: 'do', goal: { kind: 'look', cell: DESK } },
    skip: true,
  },
  {
    id: 'missing',
    say: 'This is your desk. It came with a laptop. It did yesterday, anyway.',
    targets: [{ kind: 'cells', cells: [DESK] }],
    statements: 0,
    move: next,
  },
  {
    id: 'goal',
    say: 'Someone was alone with your laptop. Find out where everyone was, and you know who.',
    targets: [{ kind: 'cast', members: [JO, IT, INTERN, LAPTOP] }],
    statements: 0,
    move: next,
  },
  {
    id: 'furniture',
    say: 'Start with Jo. Pick Jo and try the desk.',
    targets: [
      { kind: 'cast', members: [JO] },
      { kind: 'cells', cells: [DESK] },
    ],
    statements: 0,
    move: { kind: 'do', goal: { kind: 'refuse', furniture: 'desk' } },
  },
  {
    id: 'sofa',
    say: 'A desk fills its cell, a sofa doesn’t. Put Jo where the statement says.',
    targets: [{ kind: 'statement', clue: SOFA_CLUE }],
    statements: 1,
    move: { kind: 'do', goal: { kind: 'place', member: JO, cell: [4, 2] } },
    mistakes: [
      {
        when: { kind: 'breaks', member: JO, clue: SOFA_CLUE },
        say: 'Read it again. There is only one sofa. Undo takes it back.',
        target: UNDO,
      },
    ],
  },
  {
    id: 'lines',
    say: 'See the dark cells? One person per row, one per column. Those are taken.',
    targets: [{ kind: 'lines', of: JO }],
    statements: 1,
    move: next,
  },
  {
    id: 'windows',
    say: 'Now IT. Two cells have a window, both in the top row. We don’t know which.',
    targets: [
      { kind: 'cells', cells: WINDOWS },
      { kind: 'statement', clue: WINDOW_CLUE },
    ],
    statements: 2,
    move: next,
  },
  {
    id: 'first-x',
    say: 'Whichever window it was, IT takes the top row. Nobody else fits there: X this cell.',
    how: CROSS_OUT,
    targets: [{ kind: 'cells', cells: [[1, 4]] }],
    statements: 2,
    move: { kind: 'do', goal: { kind: 'cross', cell: [1, 4] } },
    mistakes: [
      {
        when: { kind: 'cross', cells: WINDOWS },
        say: 'IT could still be there. Take that X off again.',
      },
    ],
  },
  {
    id: 'beside',
    say: 'The Intern was beside a plant: left, right, above or below it.',
    targets: [
      { kind: 'cells', cells: PLANTS },
      { kind: 'statement', clue: PLANT_CLUE },
    ],
    statements: 3,
    move: next,
  },
  {
    id: 'wall',
    say: 'This cell touches a plant, but there is a wall between them. That isn’t beside.',
    targets: [{ kind: 'cells', cells: [ACROSS_THE_WALL] }],
    statements: 3,
    move: next,
  },
  {
    id: 'second-x',
    say: 'The Intern has two cells left, both in the first column. X where nobody fits now.',
    how: CROSS_OUT,
    targets: [{ kind: 'cells', cells: BESIDE_PLANTS }],
    statements: 3,
    move: { kind: 'do', goal: { kind: 'cross', cell: [1, 1] } },
    mistakes: [
      {
        when: { kind: 'cross', cells: BESIDE_PLANTS },
        say: 'The Intern could still be there. Take that X off again.',
      },
    ],
  },
  {
    id: 'one-window',
    say: 'IT has one window left. Put IT there.',
    targets: [{ kind: 'statement', clue: WINDOW_CLUE }],
    statements: 3,
    move: { kind: 'do', goal: { kind: 'place', member: IT, cell: [1, 3] } },
    mistakes: [
      {
        when: { kind: 'onOwnX', member: IT },
        say: 'You put an X on that one. Nobody can be there.',
        target: UNDO,
      },
      {
        when: { kind: 'breaks', member: IT, clue: WINDOW_CLUE },
        say: READ_AGAIN,
        target: UNDO,
      },
    ],
  },
  {
    id: 'laptop',
    say: 'The laptop has a place too. It can’t talk, but the inventory list can.',
    targets: [
      { kind: 'statement', clue: LAPTOP_CLUE },
      { kind: 'cast', members: [LAPTOP] },
    ],
    statements: 4,
    move: { kind: 'do', goal: { kind: 'place', member: LAPTOP, cell: [2, 4] } },
    mistakes: [
      {
        when: { kind: 'breaks', member: LAPTOP, clue: LAPTOP_CLUE },
        say: READ_AGAIN,
        target: UNDO,
      },
    ],
  },
  {
    id: 'alone',
    say: 'One to go. I’ll be quiet. If you get stuck, ask me.',
    targets: [{ kind: 'button', button: 'hint' }],
    statements: 4,
    move: { kind: 'do', goal: { kind: 'place', member: INTERN, cell: [3, 1] } },
    mistakes: [
      {
        when: { kind: 'breaks', member: INTERN, clue: PLANT_CLUE },
        say: READ_AGAIN,
        target: UNDO,
      },
    ],
  },
  {
    id: 'who',
    say: 'Everything fits! So who was alone with the laptop?',
    how: {
      keys: 'Press Enter on them, or their number.',
      touch: 'Tap them.',
    },
    targets: [],
    statements: 4,
    move: { kind: 'do', goal: { kind: 'name' } },
  },
];

/** The ghost's last word, after the reveal */
export const DAY_ONE_GOODBYE =
  'Not bad for a first day. By the way, someone’s yoghurt is gone.';
