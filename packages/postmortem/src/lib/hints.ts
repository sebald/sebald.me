import type { Position } from './board';
import type { Hint, Play, SeenStep, SolverStep, Step, Verdict } from './engine';
import type { CastId, Clue, Incident } from './incident';
import {
  type Axis,
  type Because,
  type MarkingState,
  type MarkingStep,
  nextMarkingStep,
} from './marking';
import { linePhrase } from './phrases';
import type { BoardState } from './play';
import { allCells, clueStatus, culpritOf, roomAt, samePosition } from './rules';
import { type State, applyDeduction, startState, stepsOnOffer } from './solver';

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

const sameCells = (a: readonly Position[], b: readonly Position[]) =>
  a.length === b.length && a.every(cell => has(b, cell));

const contradictsNotes = (board: BoardState, step: Step) =>
  step.deduction.kind === 'place' &&
  has(board.crossed, step.deduction.position);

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

/**
 * A person's marks, without those on an X. Null when they leave out where
 * the person is: the player was guessing
 */
const marksOf = (
  incident: Incident,
  board: BoardState,
  member: CastId,
): readonly Position[] | null => {
  const marks = (board.marks.get(member) ?? []).filter(
    cell => !has(board.crossed, cell),
  );
  return has(marks, incident.solution.get(member)!) ? marks : null;
};

/** The board as the marking solver reads it */
export const onBoard = (
  incident: Incident,
  board: BoardState,
): MarkingState => ({
  placed: board.placements,
  crossed: board.crossed,
  marks: new Map(
    incident.cast.flatMap(({ id }) => {
      const marks = marksOf(incident, board, id);
      return marks ? [[id, marks] as const] : [];
    }),
  ),
});

/**
 * The step as the board would show it: an X for everyone, or for one
 * person their maybes, written on the cells still open (never on an X) or,
 * once the player marked some, by dropping the ruled out ones. Null when
 * the board already shows it
 */
const shown = (
  incident: Incident,
  board: BoardState,
  state: State,
  step: SolverStep,
): Step | null => {
  const { deduction } = step;
  if (deduction.kind === 'place') return step;
  if (deduction.member === null)
    return deduction.cells.some(cell => !has(board.crossed, cell))
      ? step
      : null;
  const { member } = deduction;
  const from =
    marksOf(incident, board, member) ??
    state.candidates.get(member)!.filter(cell => !has(board.crossed, cell));
  const cells = from.filter(cell => !has(deduction.cells, cell));
  if (sameCells(cells, board.marks.get(member) ?? [])) return null;
  return { ...step, deduction: { kind: 'narrow', member, cells } };
};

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

const asHint = (incident: Incident, step: MarkingStep): SeenStep => {
  const { technique, because, marks } = step;
  return {
    technique,
    clue: clueOf(incident, step),
    cells: cellsOf(incident, step),
    deduction:
      marks.kind === 'cross'
        ? { kind: 'exclude', member: null, cells: marks.cells }
        : marks,
    because,
  };
};

const reveal = (incident: Incident, state: State): SolverStep => {
  const [member, position] = [...incident.solution].find(
    ([id]) => !state.placed.has(id),
  )!;
  return {
    technique: 'whatIf',
    clue: null,
    cells: [position],
    deduction: { kind: 'place', member, position },
  };
};

/**
 * The marking solver's next step on the board as it stands. The incidents
 * from before it can leave it stuck; there the step solver takes over. It
 * walks from the placements, past steps the board
 * already shows, so asking twice never returns the same step. A step
 * found that way is credited with the statement that led to it, for the
 * nudge. The solver deduces from placements alone, so a correct board
 * whose notes block every step it finds gets the next placement: true,
 * as the solution is unique
 */
export const hintOn = ({ incident, board }: Play): Hint => {
  const clue = brokenOf({ incident, board });
  if (clue >= 0) return { kind: 'wrong', clue };
  const misplaced = misplacedRoom(incident, board);
  if (misplaced) return { kind: 'misplaced', cells: misplaced };
  const wrongNote = wrongNoteRoom(incident, board);
  if (wrongNote) return { kind: 'wrongNote', cells: wrongNote };
  if (board.placements.size === incident.cast.length) return { kind: 'file' };
  const seen = nextMarkingStep(incident, onBoard(incident, board), 'whatIf');
  if (seen) return { kind: 'step', step: asHint(incident, seen) };
  const ledBy = new Map<CastId | null, number>();
  let state = startState(incident, board.placements);
  for (;;) {
    const next = stepsOnOffer(incident, state).find(
      step => !contradictsNotes(board, step),
    );
    if (!next) return { kind: 'step', step: reveal(incident, state) };
    const { member } = next.deduction;
    const step = shown(incident, board, state, next);
    if (step)
      return {
        kind: 'step',
        step: { ...step, clue: step.clue ?? ledBy.get(member) ?? null },
      };
    if (next.clue !== null) ledBy.set(member, next.clue);
    state = applyDeduction(state, next.deduction);
  }
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const cellName = (incident: Incident, [row, column]: Position) =>
  `${linePhrase(incident.board.rowNames[row - 1]!)}, ${linePhrase(incident.board.columnNames[column - 1]!)}`;

const cellCount = (n: number) => (n === 1 ? 'one cell' : `${n} cells`);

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
  { clue: shown, deduction, because }: SeenStep,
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
      if (deduction.kind === 'place')
        return `${said}${capital(who)} has only one cell left, ${cellName(incident, deduction.position)}.`;
      const [first] = cells;
      const shared = AXES.find(([, index]) =>
        cells.every(cell => cell[index] === first![index]),
      );
      if (shared) {
        const [axis, index] = shared;
        return `${said}Every cell left for ${who} is ${line(axis, first![index])}, so nobody else can be in that ${axis}.`;
      }
      const out = deduction.kind === 'exclude' ? deduction.cells : [];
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
      const left = deduction.kind === 'narrow' ? deduction.cells : [];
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
        deduction.member === null
          ? 'nobody else can'
          : `${name(deduction.member)} cannot`;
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

export const explainStep = (incident: Incident, step: Step): string => {
  const { deduction } = step;
  if (step.because) return explainSeen(incident, step);
  const name = (id: CastId | null) =>
    id === null
      ? 'anyone'
      : incident.cast.find(member => member.id === id)!.name;
  const quote = step.clue === null ? '' : `${incident.clues[step.clue]!.text} `;
  if (deduction.kind === 'place')
    return `${quote}${capital(name(deduction.member))} has only one cell left, ${cellName(incident, deduction.position)}.`;
  const who = name(deduction.member);
  const count = cellCount(step.cells.length);
  switch (step.technique) {
    case 'directClue':
    case 'combinedClue':
      return `${quote}That rules out ${count} for ${who}.`;
    case 'blockedCells':
      return 'Someone already holds these rows and columns, so nobody else can be there.';
    case 'lastCell':
      if (step.clue !== null)
        return `${quote}That settles whether ${who} can be there.`;
      if (deduction.member === incident.target)
        return `The culprit is alone with ${who}, and that room cannot hold exactly one suspect.`;
      return `Only ${who} can still fill one of these rows or columns, which rules out ${count} elsewhere.`;
    case 'lockedPair':
      return `Two people can only use the same two rows or columns, so ${who} cannot.`;
    case 'whatIf':
      return `If ${who} were ${cellName(incident, step.cells[0]!)}, the statements could not all be true.`;
  }
};
