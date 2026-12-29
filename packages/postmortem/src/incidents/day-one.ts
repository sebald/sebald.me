import type { FurnitureType, Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import dayOne from './inc-000.json' with { type: 'json' };

/** Day One's incident file; read with `parseIncident` */
export const DAY_ONE_FILE: unknown = dayOne;

export type BeatTarget =
  | { kind: 'cells'; cells: readonly Position[] }
  | { kind: 'cast'; members: readonly CastId[] }
  /** An index into the incident's `clues` */
  | { kind: 'statement'; clue: number }
  | { kind: 'button'; button: 'hint' | 'undo' };

export type BeatGoal =
  | { kind: 'look'; cell: Position }
  /** A press that would put them on the board, and is refused for this reason */
  | {
      kind: 'refuse';
      member: CastId;
      because:
        | { kind: 'furniture'; furniture: FurnitureType }
        /** Someone is in that row or column already */
        | { kind: 'line' };
      /** Counts only while they have no place, so the board is as before for the next beat */
      offBoard?: true;
    }
  | { kind: 'place'; member: CastId; cell: Position }
  | { kind: 'cross'; cell: Position }
  /** Everyone is in the right place: the last beat's, from there on the ending has its own words */
  | { kind: 'fits' };

/**
 * Read off the board, not off the last move: when the beat comes up and
 * after every action. A goal that is met comes before any mistake, and of
 * several mistakes the first counts. Its text stands in for the beat's
 * until the board no longer shows the mistake
 */
export interface BeatMistake {
  when:
    /** Stands where their statement, an index into `clues`, is false */
    | {
        kind: 'breaks';
        member: CastId;
        clue: number;
        /** Where an earlier beat put them, which is no mistake */
        unless?: Position;
      }
    /** Stands on a cell that the statements so far rule out */
    | { kind: 'at'; member: CastId; cell: Position }
    /** Has a place although the beat asks for something else first */
    | { kind: 'placed'; member: CastId }
    /** Stands in the row or column of one of these cells, which someone else has to get back to */
    | { kind: 'blocks'; member: CastId; cells: readonly Position[] }
    /** Had a place in an earlier beat and has none now */
    | { kind: 'missing'; member: CastId }
    /** One of these cells has an X; of a `cells` target only those light up */
    | { kind: 'crossed'; cells: readonly Position[] };
  say: string;
  target?: BeatTarget;
  /**
   * Earlier beats allowed it: when the beat comes up on it, its own line
   * comes first, and the mistake counts from the player's next move on, or
   * when they come back to the game
   */
  afterOwnLine?: true;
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
   * Who can be picked in this beat. Someone placed before their statement
   * was used could stand on the very cell a later beat asks for: the laptop
   * is only tried out, and can't be picked again until its own beat
   */
  pickable: readonly CastId[];
  /** Told instead, with a Next, when the board shows its goal as it comes up. Without it such a beat is passed over */
  already?: Beat;
  /** Offers “Skip Day One” in the bubble */
  skip?: true;
}

/**
 * One bubble. The ghost only moves forward: a beat whose `place` or `cross`
 * the board already shows when it comes up is passed over, and taking a move
 * back brings no earlier beat back
 */
export type Beat = BeatBase &
  (
    | {
        /** Only explains, and has a Next button; the ghost stays quiet about what the player does meanwhile */
        move: { kind: 'next' };
        mistakes?: never;
        idle?: never;
        notes?: never;
      }
    | {
        /** Waits for the player */
        move: { kind: 'do'; goal: BeatGoal };
        /** In the order the people got their places: whoever came later could stand in the way of one before */
        mistakes?: readonly BeatMistake[];
        /** The note on a press that does nothing, as nobody is picked */
        idle?: string;
        /** Notes on a press on these cells, before `idle` and the game's own */
        notes?: readonly { cells: readonly Position[]; say: string }[];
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
const SOFA: Position = [4, 2];
/** Free floor, in nobody's way: where Jo is tried first */
const MIDDLE: Position = [3, 3];
const BESIDE_JO: Position = [4, 3];
const WINDOWS: readonly Position[] = [
  [1, 1],
  [1, 3],
];
const KITCHEN_PLANT: Position = [2, 2];
const RECEPTION_PLANT: Position = [4, 1];
/** Touches a plant through the wall: free, not dark, and out only because of it */
const ACROSS_THE_WALL: Position = [2, 3];
const BESIDE_PLANTS: readonly Position[] = [
  [2, 1],
  [3, 1],
];
/** The free floor outside Jo's row and column, the top row, which is Uwe's, and the first column */
const REST_OF_THE_FLOOR: readonly Position[] = [
  [2, 3],
  [2, 4],
  [3, 3],
  [3, 4],
];

const next = { kind: 'next' } as const;

const UNDO: BeatTarget = { kind: 'button', button: 'undo' };

const faceOf = (member: CastId): BeatTarget => ({
  kind: 'cast',
  members: [member],
});

/** Told with how to move them: they are on the board already */
const strayed = (member: CastId, clue: number, say: string): BeatMistake => ({
  when: { kind: 'breaks', member, clue },
  say,
  target: faceOf(member),
});

const missing = (member: CastId, say: string): BeatMistake => ({
  when: { kind: 'missing', member },
  say,
  target: faceOf(member),
});
const JO_MISSING = missing(JO, 'Jo is off the sofa again. Put Jo back first.');
const IT_MISSING = missing(
  IT,
  'Uwe is off the board again. Put Uwe back first.',
);
const LAPTOP_MISSING = missing(
  LAPTOP,
  'The laptop is off the board again. Put it back first.',
);

const laptopPlaced = (say: string): BeatMistake => ({
  when: { kind: 'placed', member: LAPTOP },
  say,
  target: UNDO,
});
/** Only a Redo brings it there */
const LAPTOP_TOO_EARLY = laptopPlaced(
  'The laptop comes later. Undo takes it back.',
);
/** Before whoever is missing: they could not be put back */
const LAPTOP_IN_THE_WAY: BeatMistake = {
  ...LAPTOP_TOO_EARLY,
  when: { kind: 'blocks', member: LAPTOP, cells: [SOFA, [1, 3]] },
};

/** An X on a cell the statements so far don't rule out */
const tooEarly = (who: string, cells: readonly Position[]): BeatMistake => ({
  when: { kind: 'crossed', cells },
  say: `${who} could still be there. Take that X off again.`,
  target: { kind: 'cells', cells },
});

const JO_STRAYED = strayed(
  JO,
  SOFA_CLUE,
  'There is only one sofa. Pick Jo again, then the sofa.',
);
// A statement ticks itself wherever its person is put: beside “wrong” that
// looks like “correct”
const IT_STRAYED = strayed(
  IT,
  WINDOW_CLUE,
  'Not right at a window. A tick only means “placed”. Pick Uwe again and move Uwe.',
);
const LAPTOP_STRAYED = strayed(
  LAPTOP,
  LAPTOP_CLUE,
  'Not in the IT corner. A tick only means “placed”. Pick the laptop again and move it.',
);
const INTERN_STRAYED = strayed(
  INTERN,
  PLANT_CLUE,
  'Not beside a plant. A tick only means “placed”. Pick Finn again and move Finn.',
);
/** Finn's two cells fill the first column, so this window is out */
const IT_AT_THE_WRONG_WINDOW: BeatMistake = {
  when: { kind: 'at', member: IT, cell: [1, 1] },
  say: 'The first column is Finn’s. Pick Uwe again, then the other window.',
  target: faceOf(IT),
};

/** “Except on seats” sends some there before the statement does */
const JO_SITS_ALREADY: Beat = {
  id: 'sofa',
  say: 'Every statement is true. This one says where Jo was, and Jo is there already.',
  targets: [{ kind: 'statement', clue: SOFA_CLUE }],
  statements: 1,
  pickable: [JO],
  move: next,
};

/**
 * Day One, “Ask around”: the ghost shows the player round, first where people
 * and things can be, each tried on the board, then one statement after the
 * other with the one rule it takes to use it. A bubble can be dismissed, so
 * none leans on the one before. A mistake is told against the statements
 * heard so far, never against the solution
 */
export const DAY_ONE_BEATS: readonly Beat[] = [
  {
    id: 'task',
    say: 'Who was alone in a room with your laptop? Put everyone where they were, then you know.',
    targets: [{ kind: 'cast', members: [JO, IT, INTERN, LAPTOP] }],
    statements: 0,
    pickable: [],
    move: next,
    skip: true,
  },
  {
    id: 'floor',
    say: 'The floor is a grid of cells. This one is free, so Jo can be on it. Put Jo here.',
    how: {
      keys: 'Click Jo’s face, then the cell. By keys: 1, arrows, Enter.',
      touch: 'Tap Jo’s face, then the cell.',
    },
    targets: [{ kind: 'cells', cells: [MIDDLE] }, faceOf(JO)],
    statements: 0,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'place', member: JO, cell: MIDDLE } },
    mistakes: [
      {
        when: { kind: 'placed', member: JO },
        say: 'Jo can be there too. Now move Jo: pick Jo again, then the lit cell.',
        target: { kind: 'cells', cells: [MIDDLE] },
      },
    ],
    idle: 'Pick Jo first.',
  },
  {
    id: 'desk',
    say: 'Nobody can be on furniture, except on seats. Try it: pick Jo again, then the desk.',
    how: {
      keys: 'Some cells went dark. I’ll get to that.',
      touch: 'Some cells went dark. I’ll get to that.',
    },
    targets: [faceOf(JO), { kind: 'cells', cells: [DESK] }],
    statements: 0,
    pickable: [JO],
    move: {
      kind: 'do',
      goal: {
        kind: 'refuse',
        member: JO,
        because: { kind: 'furniture', furniture: 'desk' },
      },
    },
    idle: 'Pick Jo first.',
  },
  {
    id: 'thing',
    say: 'Things can’t even be on seats, only on free floor. Try it: the laptop, then the sofa.',
    targets: [faceOf(LAPTOP), { kind: 'cells', cells: [SOFA] }],
    statements: 0,
    pickable: [LAPTOP],
    move: {
      kind: 'do',
      goal: {
        kind: 'refuse',
        member: LAPTOP,
        because: { kind: 'furniture', furniture: 'sofa' },
        offBoard: true,
      },
    },
    mistakes: [
      laptopPlaced(
        'That’s free floor, so it fits. Undo takes it back. Then try the sofa.',
      ),
    ],
    idle: 'Pick the laptop first.',
  },
  {
    id: 'sofa',
    say: 'Every statement is true. Read where Jo was, then move Jo there.',
    how: {
      keys: 'To move someone, pick them, then the new cell.',
      touch: 'To move someone, pick them, then the new cell.',
    },
    targets: [{ kind: 'statement', clue: SOFA_CLUE }],
    already: JO_SITS_ALREADY,
    statements: 1,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'place', member: JO, cell: SOFA } },
    mistakes: [
      LAPTOP_TOO_EARLY,
      {
        ...JO_STRAYED,
        when: { kind: 'breaks', member: JO, clue: SOFA_CLUE, unless: MIDDLE },
        afterOwnLine: true,
      },
    ],
    idle: 'Pick Jo first.',
  },
  {
    id: 'undo',
    say: 'Changed your mind? Undo takes back your last move, as often as you like.',
    targets: [UNDO],
    statements: 1,
    pickable: [JO],
    move: next,
  },
  {
    id: 'lines',
    say: 'Every row and every column gets exactly one, person or thing. Try the laptop here.',
    how: {
      keys: 'That’s why Jo’s row and column went dark.',
      touch: 'That’s why Jo’s row and column went dark.',
    },
    targets: [{ kind: 'cells', cells: [BESIDE_JO] }, faceOf(LAPTOP)],
    statements: 1,
    pickable: [JO, LAPTOP],
    move: {
      kind: 'do',
      goal: {
        kind: 'refuse',
        member: LAPTOP,
        because: { kind: 'line' },
        offBoard: true,
      },
    },
    mistakes: [
      laptopPlaced(
        'Nobody is in that row or column yet. Undo it, then try the lit cell.',
      ),
      JO_MISSING,
      JO_STRAYED,
    ],
    notes: [
      {
        cells: [RECEPTION_PLANT, DESK],
        say: 'That’s furniture, nobody can be there anyway. Try the lit cell.',
      },
    ],
    idle: 'Pick the laptop first.',
  },
  {
    id: 'windows',
    say: '“By a window” means on the cell right at it. So Uwe was on one of these two.',
    targets: [
      { kind: 'cells', cells: WINDOWS },
      { kind: 'statement', clue: WINDOW_CLUE },
    ],
    statements: 2,
    pickable: [JO],
    move: next,
  },
  {
    id: 'beside',
    say: '“Beside” means left, right, above or below. Show me the free cell beside this plant.',
    targets: [
      { kind: 'cells', cells: [RECEPTION_PLANT] },
      { kind: 'statement', clue: PLANT_CLUE },
    ],
    statements: 3,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'look', cell: [3, 1] } },
    notes: [{ cells: [SOFA], say: 'That’s beside it too, but Jo is there.' }],
    mistakes: [LAPTOP_TOO_EARLY, JO_MISSING, JO_STRAYED],
    idle: 'That’s not beside this plant.',
  },
  {
    id: 'wall',
    say: 'Right, Finn could be there. But not here: a wall is between this cell and the plant.',
    targets: [{ kind: 'cells', cells: [ACROSS_THE_WALL, KITCHEN_PLANT] }],
    statements: 3,
    pickable: [JO],
    move: next,
  },
  {
    id: 'finn',
    say: 'Finn was in one of these two. Both are in the first column, so nobody else is in it.',
    targets: [{ kind: 'cells', cells: BESIDE_PLANTS }],
    statements: 3,
    pickable: [JO],
    move: next,
  },
  {
    id: 'x',
    say: 'An X is your note that nobody can be on a cell. The column is Finn’s: put one here.',
    how: {
      keys: 'Click the X beside the faces, then the cell. By keys: X, arrows, Enter.',
      touch: 'Tap the X beside the faces, then the cell.',
    },
    targets: [{ kind: 'cells', cells: [[1, 1]] }],
    statements: 3,
    pickable: [JO],
    move: { kind: 'do', goal: { kind: 'cross', cell: [1, 1] } },
    idle: 'Pick the X beside the faces first.',
    mistakes: [
      LAPTOP_TOO_EARLY,
      JO_MISSING,
      JO_STRAYED,
      tooEarly('Finn', BESIDE_PLANTS),
      tooEarly('Uwe', [[1, 3]]),
      tooEarly('Someone', REST_OF_THE_FLOOR),
    ],
  },
  {
    id: 'one-window',
    say: 'Uwe has only one window left, so that’s where Uwe was. Put Uwe there.',
    targets: [{ kind: 'statement', clue: WINDOW_CLUE }, faceOf(IT)],
    statements: 3,
    pickable: [JO, IT],
    move: { kind: 'do', goal: { kind: 'place', member: IT, cell: [1, 3] } },
    mistakes: [
      LAPTOP_TOO_EARLY,
      JO_MISSING,
      JO_STRAYED,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
    ],
  },
  {
    id: 'laptop',
    say: 'Laptops can’t talk, but the list can. Read it, then place the laptop.',
    targets: [{ kind: 'statement', clue: LAPTOP_CLUE }, faceOf(LAPTOP)],
    statements: 4,
    pickable: [JO, IT, LAPTOP],
    move: { kind: 'do', goal: { kind: 'place', member: LAPTOP, cell: [2, 4] } },
    mistakes: [
      LAPTOP_IN_THE_WAY,
      JO_MISSING,
      JO_STRAYED,
      IT_MISSING,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
      LAPTOP_STRAYED,
    ],
  },
  {
    id: 'alone',
    say: 'Now place Finn. If you get stuck, Hint shows your next step, and why.',
    how: {
      keys: 'Then I ask who it was. Pick them on the board or by their face.',
      touch: 'Then I ask who it was. Pick them on the board or by their face.',
    },
    targets: [{ kind: 'button', button: 'hint' }, faceOf(INTERN)],
    statements: 4,
    pickable: [JO, IT, LAPTOP, INTERN],
    move: { kind: 'do', goal: { kind: 'fits' } },
    mistakes: [
      LAPTOP_IN_THE_WAY,
      JO_MISSING,
      JO_STRAYED,
      IT_MISSING,
      IT_AT_THE_WRONG_WINDOW,
      IT_STRAYED,
      LAPTOP_MISSING,
      LAPTOP_STRAYED,
      INTERN_STRAYED,
    ],
  },
];

/** The ghost's last word, after the reveal */
export const DAY_ONE_GOODBYE =
  'Not bad for a first day. By the way, someone’s yoghurt is gone.';
