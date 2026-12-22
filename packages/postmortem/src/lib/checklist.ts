import type { Position } from './board';
import type { Incident } from './incident';
import type { Action, BoardState } from './play';
import type { PressRefusal } from './press';
import { allCells, clueStatus, furnitureAt, roomAt } from './rules';

/** Something the player did on the board, as the checklist hears it */
export type Moment =
  | { kind: 'look'; position: Position }
  | { kind: 'act'; action: Action }
  | { kind: 'refuse'; refusal: PressRefusal }
  | { kind: 'undo' }
  /** A hint opened; `finished` once it went as far as it goes */
  | { kind: 'hint'; finished: boolean }
  /** The ghost asks who it was: everyone is in the right place */
  | { kind: 'fits' };

export interface ChecklistItem {
  title: string;
  /** What the ghost says, the same by keys and by touch */
  say: string;
  /** How to do it, where keys and touch differ */
  how?: { keys: string; touch: string };
  /** Done by this moment while the item is the one at hand */
  doneBy?: (moment: Moment, incident: Incident) => boolean;
  /** Done as soon as the board shows it, also when the item comes up */
  doneWhen?: (incident: Incident, board: BoardState) => boolean;
  /** Cells the ghost points at */
  lit?: (incident: Incident) => readonly Position[];
}

const clueOf = (incident: Incident, type: string) =>
  incident.clues.findIndex(clue => clue.type === type);

const holds = (incident: Incident, board: BoardState, clue: number) =>
  clue >= 0 &&
  clueStatus(incident, incident.clues[clue]!, board.placements) === 'holds';

const acted = (moment: Moment, kind: Action['kind']) =>
  moment.kind === 'act' && moment.action.kind === kind;

const pieces = (incident: Incident, type: string) =>
  incident.board.furniture.filter(piece => piece.type === type);

/** A cell next to a plant but behind a wall from it: not beside */
const acrossTheWall = (incident: Incident): readonly Position[] => {
  const { board } = incident;
  const plants = pieces(incident, 'plant').flatMap(piece => piece.cells);
  const cell = allCells(board).find(
    cell =>
      furnitureAt(board, cell) === null &&
      plants.some(
        plant =>
          Math.abs(plant[0] - cell[0]) + Math.abs(plant[1] - cell[1]) === 1 &&
          roomAt(board, plant) !== roomAt(board, cell),
      ),
  );
  return cell ? [cell] : [];
};

/**
 * Day One's onboarding checklist, the spec's twelve items in order. Each
 * teaches one thing on INC-000's board; nothing on it can be failed
 */
export const CHECKLIST: readonly ChecklistItem[] = [
  {
    title: 'Find your way around',
    say: 'Welcome aboard. I had your desk before you. Every cell of the floor plan is in a room, and some hold furniture. Find a piece of furniture.',
    how: { keys: 'Move with the arrow keys.', touch: 'Tap one.' },
    doneBy: (moment, incident) =>
      moment.kind === 'look' &&
      furnitureAt(incident.board, moment.position) !== null,
  },
  {
    title: 'One person per row and column',
    say: 'Pick someone from the cast and put them on the floor plan. Their row and column go dark: one person each, nobody else fits there.',
    doneWhen: (_, board) => board.placements.size > 0,
  },
  {
    title: 'Furniture',
    say: 'Desks, plants and the fridge fill their cell. Chairs and the sofa can be sat on. Try putting someone on the desk.',
    lit: incident => pieces(incident, 'desk').flatMap(piece => piece.cells),
    doneBy: moment =>
      moment.kind === 'refuse' && moment.refusal.reason === 'furniture',
  },
  {
    title: 'Read a statement',
    say: 'Pick IT: their statement says where they were. Put IT there, then tick the statement off.',
    how: {
      keys: 'Point at a statement to see its people and place.',
      touch:
        'Tap its box to tick it, its text to see the people and the place.',
    },
    doneWhen: (incident, board) => {
      const clue = clueOf(incident, 'inRoom');
      return holds(incident, board, clue) && board.ticked.has(clue);
    },
  },
  {
    title: 'Pick up and undo',
    say: 'Changed your mind? Move someone, or pick them up, then take it back with Undo.',
    how: {
      keys: 'Press a placed person twice to pick them up. U undoes.',
      touch: 'Tap a placed person twice to pick them up.',
    },
    doneBy: moment => moment.kind === 'undo',
  },
  {
    title: 'Take notes',
    say: 'Rule out a cell nobody can use: cross it out.',
    how: { keys: 'X crosses out the cell you are on.', touch: 'Hold a cell.' },
    doneBy: moment => acted(moment, 'cross'),
  },
  {
    title: 'Mark maybes',
    say: 'Turn on Notes, pick someone, and mark a cell they could still use.',
    how: { keys: 'N turns Notes on.', touch: 'Notes is in the bar below.' },
    doneBy: moment => acted(moment, 'mark'),
  },
  {
    title: 'Walls matter',
    say: '“Beside” means next door in the same room. The lit cell touches a plant, but a wall is in the way. Put the Intern beside a plant.',
    lit: acrossTheWall,
    doneWhen: (incident, board) =>
      holds(incident, board, clueOf(incident, 'besideFurniture')),
  },
  {
    title: 'Ask the ghost',
    say: 'Stuck? Ask me for a hint. Ask again and I explain it; once more and I do it for you.',
    how: { keys: 'H asks.', touch: 'Hint is in the bar below.' },
    doneBy: moment => moment.kind === 'hint' && moment.finished,
  },
  {
    title: 'Rule things out',
    say: 'Whoever is left fits only one cell. Rule out the rest and place everyone.',
    // Not by the board: that would tell before the ghost does, and before
    // presses count as answers
    doneBy: moment => moment.kind === 'fits',
  },
  {
    title: 'Name the culprit',
    say: 'Everything fits! So who was alone with the laptop? Look for the one person in the same room.',
    how: {
      keys: 'Press Enter on them, or their number.',
      touch: 'Tap them.',
    },
  },
  {
    title: 'Postmortem',
    say: 'Root cause found. That is the job.',
  },
];

/**
 * The item at hand while the ghost asks who it was, for a player who did
 * all before it. Undo leaves the question, so until it is asked again the
 * item before it is on show
 */
export const NAMING = CHECKLIST.findIndex(
  ({ title }) => title === 'Name the culprit',
);

/**
 * How many items are done once `moment` happened on `board`, from
 * `done`: a moment finishes at most the item at hand, then every item
 * the board already shows passes too
 */
export const advance = (
  incident: Incident,
  board: BoardState,
  done: number,
  moment?: Moment,
): number => {
  let next = done;
  let heard = moment;
  for (;;) {
    const item = CHECKLIST[next];
    if (!item) return next;
    if (heard && item.doneBy?.(heard, incident)) {
      heard = undefined;
      next++;
    } else if (item.doneWhen?.(incident, board)) next++;
    else return next;
  }
};

/** The cells the ghost talks about in Day One, lit while no hint is open */
export const litFor = (
  incident: Incident,
  done: number | undefined,
): readonly Position[] =>
  (done === undefined ? undefined : CHECKLIST[done]?.lit)?.(incident) ?? [];
