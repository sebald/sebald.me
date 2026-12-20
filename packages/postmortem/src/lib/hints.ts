import type { Position } from './board';
import type { Hint, Play, Step, Verdict } from './engine';
import type { CastId, Incident } from './incident';
import { linePhrase } from './phrases';
import type { BoardState } from './play';
import { clueStatus, culpritOf, roomAt, samePosition } from './rules';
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
 * The step as the board would show it: an X for everyone, or for one
 * person their maybes, written on the cells still open (never on an X) or,
 * once the player marked some, by dropping the ruled out ones. Null when
 * the board already shows it
 */
const shown = (board: BoardState, state: State, step: Step): Step | null => {
  const { deduction } = step;
  if (deduction.kind === 'place') return step;
  if (deduction.member === null)
    return deduction.cells.some(cell => !has(board.crossed, cell))
      ? step
      : null;
  const { member } = deduction;
  const marks = board.marks.get(member) ?? [];
  const from =
    marks.length > 0
      ? marks
      : state.candidates.get(member)!.filter(cell => !has(board.crossed, cell));
  const cells = from.filter(cell => !has(deduction.cells, cell));
  if (sameCells(cells, marks)) return null;
  return { ...step, deduction: { kind: 'narrow', member, cells } };
};

const reveal = (incident: Incident, state: State): Step => {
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
 * Walks the step solver from the placements, past steps the board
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
  const ledBy = new Map<CastId | null, number>();
  let state = startState(incident, board.placements);
  for (;;) {
    const next = stepsOnOffer(incident, state).find(
      step => !contradictsNotes(board, step),
    );
    if (!next) return { kind: 'step', step: reveal(incident, state) };
    const { member } = next.deduction;
    const step = shown(board, state, next);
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

export const explainStep = (incident: Incident, step: Step): string => {
  const { deduction } = step;
  const name = (id: CastId | null) =>
    id === null
      ? 'anyone'
      : incident.cast.find(member => member.id === id)!.name;
  const quote = step.clue === null ? '' : `${incident.clues[step.clue]!.text} `;
  if (deduction.kind === 'place')
    return `${quote}${capital(name(deduction.member))} has only one place left, ${cellName(incident, deduction.position)}.`;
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
