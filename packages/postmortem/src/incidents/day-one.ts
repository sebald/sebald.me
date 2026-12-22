import type { FurnitureType, Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import dayOne from './inc-000.json' with { type: 'json' };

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

/** What finishes a beat */
export type BeatGoal =
  | { kind: 'look'; cell: Position }
  /** A press refused because of this furniture */
  | { kind: 'refuse'; furniture: FurnitureType }
  | { kind: 'place'; member: CastId; cell: Position }
  | { kind: 'cross'; cell: Position }
  /** Everyone is in the right place */
  | { kind: 'fits' }
  /** The culprit is named; the ending has its own words for a wrong answer */
  | { kind: 'name' };

/**
 * Read off the board, not off the last move: when the beat comes up and
 * after every action. A goal that is met comes before any mistake, and of
 * several mistakes the first counts. Its text stands in for the beat's
 * until the board no longer shows the mistake. The beat's own line comes
 * first: what the board already shows when it comes up counts from the
 * player's next move on, or when they come back to the game
 */
export interface BeatMistake {
  when:
    /** Stands where their statement, an index into `clues`, is false */
    | { kind: 'breaks'; member: CastId; clue: number }
    /** Stands on a cell that the statements so far rule out */
    | { kind: 'at'; member: CastId; cell: Position }
    /** Has a place although the beat asks for something else first */
    | { kind: 'placed'; member: CastId }
    /** Had a place in an earlier beat and has none now */
    | { kind: 'missing'; member: CastId }
    /** One of these cells has an X; of a `cells` target only those light up */
    | { kind: 'crossed'; cells: readonly Position[] };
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
  /**
   * How many statements the player has heard from this beat on: the first
   * ones of the incident's `clues`. The others are nowhere to be seen, and
   * Hint is off until all are there, since it reads every one
   */
  statements: number;
  /**
   * Who can be picked from this beat on. Someone placed before their
   * statement was used could stand on the very cell a later beat asks for
   */
  pickable: readonly CastId[];
  /** Offers “Skip Day One” in the bubble */
  skip?: true;
}

/**
 * One bubble. The ghost only moves forward: a beat whose `place`, `cross`
 * or `fits` the board already shows when it comes up is passed over, and
 * taking a move back brings no earlier beat back, except that `name` waits
 * behind `fits` again
 */
export type Beat = BeatBase &
  (
    | {
        /** Only explains, and has a Next button; the ghost stays quiet about what the player does meanwhile */
        move: { kind: 'next' };
        mistakes?: never;
        idle?: never;
      }
    | {
        /** Waits for the player */
        move: { kind: 'do'; goal: BeatGoal };
        mistakes?: readonly BeatMistake[];
        /** The note on a press that does nothing, as nobody is picked */
        idle?: string;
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
/** The free floor outside Jo's row and column, the top row and the first column */
const REST_OF_THE_FLOOR: readonly Position[] = [
  [2, 3],
  [2, 4],
  [3, 3],
  [3, 4],
];

const next = { kind: 'next' } as const;

const UNDO: BeatTarget = { kind: 'button', button: 'undo' };

const strayed = (
  member: CastId,
  clue: number,
  say = 'Read it again. Undo takes it back.',
): BeatMistake => ({
  when: { kind: 'breaks', member, clue },
  say,
  target: UNDO,
});

const missing = (member: CastId, say: string): BeatMistake => ({
  when: { kind: 'missing', member },
  say,
  target: { kind: 'cast', members: [member] },
});
const JO_MISSING = missing(JO, 'Jo is off the sofa again. Put Jo back first.');
const IT_MISSING = missing(
  IT,
  'Uwe is off the board again. Put Uwe back by the window.',
);
const LAPTOP_MISSING = missing(
  LAPTOP,
  'The laptop is off the board again. Put it back first.',
);

/** An X on a cell the statements so far don't rule out */
const tooEarly = (cells: readonly Position[]): BeatMistake => ({
  when: { kind: 'crossed', cells },
  say: 'Someone could still be there. Take that X off again.',
  target: { kind: 'cells', cells },
});

const JO_STRAYED = strayed(
  JO,
  SOFA_CLUE,
  'Read what Jo said again. There is only one sofa. Undo takes it back.',
);
const IT_STRAYED = strayed(
  IT,
  WINDOW_CLUE,
  'Read what Uwe said again. Undo takes it back.',
);
/** Finn's two cells fill the first column, so this window is out */
const IT_AT_THE_WRONG_WINDOW: BeatMistake = {
  when: { kind: 'at', member: IT, cell: [1, 1] },
  say: 'Finn takes the first column, so Uwe can’t be in it. Undo takes it back.',
  target: UNDO,
};

const PICK_THE_X = 'Pick the X beside the faces first.';
const CROSS_OUT = {
  keys: 'Move there and press X, or pick the X beside the faces first.',
  touch: 'Pick the X beside the faces, then tap the cell.',
};

/**
 * Day One, “Ask around”: the ghost shows the player round, and each answer
 * is one statement and the one rule it takes to use it. A bubble can be
 * dismissed, so none leans on the one before. A mistake is told against
 * the statements heard so far, never against the solution
 */
export const DAY_ONE_BEATS: readonly Beat[] = [
  {
    id: 'desk',
    say: 'You must be the new one. Your desk is around here somewhere. Find it.',
    how: { keys: 'Move with the arrow keys.', touch: 'Tap it.' },
    targets: [],
    statements: 0,
    pickable: [],
    move: { kind: 'do', goal: { kind: 'look', cell: DESK } },
    idle: 'That’s not your desk.',
    skip: true,
  },
  {
    id: 'missing',
    say: 'This is your desk. It came with a laptop. It did yesterday, anyway.',
    targets: [{ kind: 'cells', cells: [DESK] }],
    statements: 0,
    pickable: [],
    move: next,
  },
  {
    id: 'goal',
    say: 'Someone was alone in a room with your laptop. Where was everyone? Then you know who.',
    targets: [{ kind: 'cast', members: [JO, IT, INTERN, LAPTOP] }],
    statements: 0,
    pickable: [],
    move: next,
  },
  {
    id: 'furniture',
    say: 'A desk holds nobody, but try it: pick Jo, then the desk.',
    targets: [
      { kind: 'cast', members: [JO] },
      { kind: 'cells', cells: [DESK] },
    ],
    statements: 0,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'refuse', furniture: 'desk' } },
    mistakes: [
      {
        when: { kind: 'placed', member: JO },
        say: 'Yes, Jo fits there. Now the desk: pick Jo again, then the desk.',
        target: { kind: 'cast', members: [JO] },
      },
    ],
    idle: 'Pick Jo first.',
  },
  {
    id: 'sofa',
    say: 'A desk fills its cell, a sofa doesn’t. Put Jo where the statement says.',
    targets: [{ kind: 'statement', clue: SOFA_CLUE }],
    statements: 1,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'place', member: JO, cell: [4, 2] } },
    mistakes: [JO_STRAYED],
  },
  {
    id: 'lines',
    say: 'Jo’s row and column go dark. Only one fits in each row and each column.',
    targets: [{ kind: 'lines', of: JO }],
    statements: 1,
    pickable: [JO],
    move: next,
  },
  {
    id: 'windows',
    say: 'Now Uwe. Two cells have a window, both in the top row. We don’t know which was Uwe’s.',
    targets: [
      { kind: 'cells', cells: WINDOWS },
      { kind: 'statement', clue: WINDOW_CLUE },
    ],
    statements: 2,
    pickable: [JO],
    move: next,
  },
  {
    id: 'first-x',
    say: 'Uwe is in the top row either way, so nobody else is. Put an X on this cell.',
    how: CROSS_OUT,
    targets: [{ kind: 'cells', cells: [[1, 4]] }],
    statements: 2,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'cross', cell: [1, 4] } },
    idle: PICK_THE_X,
    mistakes: [
      JO_MISSING,
      JO_STRAYED,
      {
        when: { kind: 'crossed', cells: WINDOWS },
        say: 'Uwe could still be by that window. Take the X off again.',
        target: { kind: 'cells', cells: WINDOWS },
      },
      tooEarly([...BESIDE_PLANTS, ...REST_OF_THE_FLOOR]),
    ],
  },
  {
    id: 'beside',
    say: 'Finn was beside a plant. That means left, right, above or below it.',
    targets: [
      { kind: 'cells', cells: PLANTS },
      { kind: 'statement', clue: PLANT_CLUE },
    ],
    statements: 3,
    pickable: [JO],
    move: next,
  },
  {
    id: 'wall',
    say: 'This cell touches a plant, but there is a wall between them. That isn’t beside.',
    targets: [{ kind: 'cells', cells: [ACROSS_THE_WALL] }],
    statements: 3,
    pickable: [JO],
    move: next,
  },
  {
    id: 'second-x',
    say: 'Finn was in one of these two, so in the first column. Put an X on the window there.',
    how: CROSS_OUT,
    targets: [{ kind: 'cells', cells: BESIDE_PLANTS }],
    statements: 3,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'cross', cell: [1, 1] } },
    idle: PICK_THE_X,
    mistakes: [
      JO_MISSING,
      JO_STRAYED,
      {
        when: { kind: 'crossed', cells: BESIDE_PLANTS },
        say: 'Finn could still be there. Take that X off again.',
        target: { kind: 'cells', cells: BESIDE_PLANTS },
      },
      tooEarly([[1, 3], ...REST_OF_THE_FLOOR]),
    ],
  },
  {
    id: 'one-window',
    say: 'Look at the windows again. Uwe has only one left. Pick Uwe, then that cell.',
    targets: [{ kind: 'statement', clue: WINDOW_CLUE }],
    statements: 3,
    pickable: [JO, IT],
    move: { kind: 'do', goal: { kind: 'place', member: IT, cell: [1, 3] } },
    mistakes: [
      JO_MISSING,
      JO_STRAYED,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
      {
        when: { kind: 'crossed', cells: [[1, 3]] },
        say: 'Uwe’s window has an X now. Pick Uwe, then that cell.',
        target: { kind: 'cast', members: [IT] },
      },
    ],
  },
  {
    id: 'thing',
    say: 'Now your laptop. Things are always on the floor, never on a chair or other furniture.',
    targets: [{ kind: 'cast', members: [LAPTOP] }],
    statements: 3,
    pickable: [JO, IT],
    move: next,
  },
  {
    id: 'laptop',
    say: 'Laptops can’t talk, but the inventory list can. Put the laptop where it says.',
    targets: [
      { kind: 'statement', clue: LAPTOP_CLUE },
      { kind: 'cast', members: [LAPTOP] },
    ],
    statements: 4,
    pickable: [JO, IT, LAPTOP],
    move: { kind: 'do', goal: { kind: 'place', member: LAPTOP, cell: [2, 4] } },
    mistakes: [
      JO_MISSING,
      JO_STRAYED,
      IT_MISSING,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
      strayed(LAPTOP, LAPTOP_CLUE),
    ],
  },
  {
    id: 'alone',
    say: 'Only Finn to go. I’ll be quiet. If you get stuck, ask me.',
    targets: [{ kind: 'button', button: 'hint' }],
    statements: 4,
    pickable: [JO, IT, LAPTOP, INTERN],
    move: { kind: 'do', goal: { kind: 'fits' } },
    mistakes: [
      JO_MISSING,
      JO_STRAYED,
      IT_MISSING,
      LAPTOP_MISSING,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
      strayed(LAPTOP, LAPTOP_CLUE),
      strayed(INTERN, PLANT_CLUE),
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
    pickable: [JO, IT, LAPTOP, INTERN],
    move: { kind: 'do', goal: { kind: 'name' } },
  },
];

/** The ghost's last word, after the reveal */
export const DAY_ONE_GOODBYE =
  'Not bad for a first day. By the way, someone’s yoghurt is gone.';
