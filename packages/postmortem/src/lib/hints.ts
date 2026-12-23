import type { Position } from './board';
import type { Hint, Play, Step, Verdict } from './engine';
import type { CastId, Clue, Incident } from './incident';
import {
  type Axis,
  type Because,
  type MarkingState,
  type MarkingStep,
  type Marks,
  type Thought,
  markingStart,
  nextThought,
} from './marking';
import { linePhrase } from './phrases';
import type { BoardState } from './play';
import { HARDEST } from './playable';
import { allCells, clueStatus, culpritOf, roomAt, samePosition } from './rules';

const brokenOf = ({ incident, board }: Play) =>
  incident.clues.findIndex(
    clue => clueStatus(incident, clue, board.placements) === 'broken',
  );

export const accuseOn = ({
  incident,
  board,
  suspect,
}: Play & { suspect: CastId }): Verdict => {
  if (board.placements.size < incident.cast.length)
    return { kind: 'incomplete' };
  const clue = brokenOf({ incident, board });
  if (clue >= 0) return { kind: 'rejected', because: { kind: 'clue', clue } };
  if (culpritOf(incident, board.placements) !== suspect)
    return { kind: 'rejected', because: { kind: 'culprit', suspect } };
  return { kind: 'resolved' };
};

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const roomCellsAt = (incident: Incident, at: Position) => {
  const room = roomAt(incident.board, at);
  return incident.board.rooms.find(r => r.id === room)!.cells;
};

const misplacedRoom = (incident: Incident, board: BoardState) => {
  for (const [id, at] of board.placements)
    if (!samePosition(at, incident.solution.get(id)!))
      return roomCellsAt(incident, at);
  return null;
};

const wrongNoteRoom = (incident: Incident, board: BoardState) => {
  const at = [...incident.solution.values()].find(cell =>
    has(board.crossed, cell),
  );
  return at ? roomCellsAt(incident, at) : null;
};

/** The board as the marking solver reads it */
export const onBoard = (board: BoardState): MarkingState => ({
  ...markingStart(board.placements),
  crossed: board.crossed,
});

/** How many cells a statement leaves its person */
const reach = (incident: Incident, index: number): number => {
  const clue = incident.clues[index]!;
  return allCells(incident.board).filter(
    cell =>
      clueStatus(incident, clue, new Map([[clue.subject, cell]])) !== 'broken',
  ).length;
};

/** The statement to look at first: the person's own that says most, or after a placement the one it brought in */
const clueOf = (
  incident: Incident,
  { technique, because }: MarkingStep,
): number | null => {
  switch (because.kind) {
    case 'person': {
      const { clues, member } = because;
      const newest = clues.at(-1) ?? null;
      if (technique === 'relation') return newest;
      const [own] = clues
        .filter(clue => incident.clues[clue]!.subject === member)
        .toSorted((a, b) => reach(incident, a) - reach(incident, b));
      return own ?? newest;
    }
    case 'room':
    case 'pair':
      return because.clue;
    case 'line':
    case 'group':
    case 'whatIf':
      return null;
  }
};

const cellsOf = (
  incident: Incident,
  { because, marks }: MarkingStep,
): readonly Position[] => {
  switch (because.kind) {
    case 'room':
      return incident.board.rooms.find(({ id }) => id === because.room)!.cells;
    case 'pair':
      return marks.kind === 'narrow' ? marks.cells : because.partner.cells;
    case 'whatIf':
      return [because.cell];
    case 'person':
    case 'line':
    case 'group':
      return because.cells;
  }
};

const asHint = (incident: Incident, { facts, step }: Thought): Step => {
  const { technique, because, marks } = step;
  return {
    technique,
    clue: clueOf(incident, facts[0] ?? step),
    cells: cellsOf(incident, step),
    deduction:
      marks.kind === 'cross'
        ? { kind: 'exclude', member: null, cells: marks.cells }
        : marks,
    because,
    facts,
  };
};

/**
 * The marking solver's next step on the board as it stands, with the
 * techniques of the incident's severity
 */
export const hintOn = ({ incident, board }: Play): Hint => {
  const clue = brokenOf({ incident, board });
  if (clue >= 0) return { kind: 'wrong', clue };
  const misplaced = misplacedRoom(incident, board);
  if (misplaced) return { kind: 'misplaced', cells: misplaced };
  const wrongNote = wrongNoteRoom(incident, board);
  if (wrongNote) return { kind: 'wrongNote', cells: wrongNote };
  if (board.placements.size === incident.cast.length) return { kind: 'file' };
  const thought = nextThought(
    incident,
    onBoard(board),
    HARDEST[incident.severity],
  );
  return thought
    ? { kind: 'step', step: asHint(incident, thought) }
    : { kind: 'none' };
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const cellName = (incident: Incident, [row, column]: Position) =>
  `${linePhrase(incident.board.rowNames[row - 1]!)}, ${linePhrase(incident.board.columnNames[column - 1]!)}`;

const AXES = [
  ['row', 0],
  ['column', 1],
] as const;

const isEmptyRoom = (clue: Clue) =>
  clue.type === 'roomCount' && clue.count === 0;

const lineName = ({ board }: Incident, axis: Axis, line: number) =>
  (axis === 'row' ? board.rowNames : board.columnNames)[line - 1]!;

const list = (words: readonly string[]) =>
  words.length < 2
    ? words.join('')
    : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

/** Why the marking solver's step holds, in the words a player would use */
const explainSeen = (
  incident: Incident,
  shown: number | null,
  because: Because,
  marks: Marks,
): string => {
  const name = (id: CastId) =>
    incident.cast.find(member => member.id === id)!.name;
  // The nudge above it already quotes the step's own statement
  const quote = (clues: readonly number[]) =>
    [...new Set(clues)]
      .filter(clue => clue !== shown)
      .map(clue => `${incident.clues[clue]!.text} `)
      .join('');
  const line = (axis: Axis, index: number) =>
    linePhrase(lineName(incident, axis, index));
  const cellNames = (cells: readonly Position[]) =>
    cells.map(cell => cellName(incident, cell)).join('; ');
  switch (because.kind) {
    case 'person': {
      const { member, cells, clues, culpritRule } = because;
      const said = `${quote(clues)}${culpritRule ? `Exactly one suspect is alone with ${name(incident.target)}. ` : ''}`;
      const who = name(member);
      if (marks.kind === 'place')
        return `${said}${capital(who)} has only one cell left, ${cellName(incident, marks.position)}.`;
      const [first] = cells;
      const shared = AXES.find(([, index]) =>
        cells.every(cell => cell[index] === first![index]),
      );
      if (shared) {
        const [axis, index] = shared;
        return `${said}Every cell left for ${who} is ${line(axis, first![index])}, so nobody else can be in that ${axis}.`;
      }
      const out = marks.kind === 'cross' ? marks.cells : [];
      return out.length === 1
        ? `${said}Every cell left for ${who} shares a row or column with the one ${cellName(incident, out[0]!)}, so nobody else can be there.`
        : `${said}Every cell left for ${who} shares a row or column with each of these: ${cellNames(out)}. Nobody else can be there.`;
    }
    case 'line': {
      const other = because.axis === 'row' ? 'column' : 'row';
      return `Someone has to be ${line(because.axis, because.index)}, and only one cell is left there. So nobody else can be in that cell’s ${other}.`;
    }
    case 'room':
      return because.clue === null
        ? `The culprit is alone with ${name(incident.target)}, so nobody else can be in that room.`
        : quote([because.clue]) +
            (isEmptyRoom(incident.clues[because.clue]!)
              ? 'Nobody can be in that room.'
              : 'Nobody else can be in that room.');
    case 'pair': {
      const { member, clue, partner } = because;
      const left = marks.kind === 'narrow' ? marks.cells : [];
      const few =
        left.length === 1
          ? `one cell for ${name(member)}, ${cellNames(left)}`
          : `${left.length} cells for ${name(member)}${left.length === 2 ? `: ${cellNames(left)}` : ''}`;
      return `${quote([clue, ...partner.clues])}Wherever ${name(partner.member)} is, that leaves only ${few}.`;
    }
    case 'group': {
      const { members, clues, axis, lines } = because;
      const where = list(lines.map(index => line(axis, index)));
      const rest =
        marks.kind === 'narrow'
          ? `${name(marks.member)} cannot`
          : 'nobody else can';
      return `${quote(clues)}The only cells left for ${list(members.map(name))} are ${where}${members.length > 1 ? `, one ${axis} each` : ''}, so ${rest} be there.`;
    }
    case 'whatIf': {
      const { member, cell, steps, stuck } = because;
      const placed = steps.flatMap(({ marks }) =>
        marks.kind === 'place'
          ? [
              `${name(marks.member)} would have to be ${cellName(incident, marks.position)}, and `,
            ]
          : [],
      );
      const wrong =
        stuck.kind === 'line'
          ? `nobody could be ${line(stuck.axis, stuck.index)}`
          : `${stuck.kind === 'person' ? name(stuck.member) : 'someone'} would have no cell left`;
      return `${stuck.kind === 'person' ? quote(stuck.clues) : ''}If ${name(member)} were ${cellName(incident, cell)}, ${placed.join('')}${wrong}.`;
    }
    default: {
      const unhandled: never = because;
      return unhandled;
    }
  }
};

export const explainStep = (
  incident: Incident,
  { because, clue, deduction, facts }: Step,
): string => {
  const marks: Marks =
    deduction.kind === 'exclude'
      ? { kind: 'cross', cells: deduction.cells }
      : deduction;
  return [...facts, { because, marks }]
    .map(made => explainSeen(incident, clue, made.because, made.marks))
    .join(' ');
};
