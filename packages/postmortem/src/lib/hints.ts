import type { Position } from './board';
import type { Hint, Play, Step, Verdict } from './engine';
import type { CastId, Incident } from './incident';
import type { BoardState } from './play';
import { clueStatus, culpritOf, roomAt, samePosition } from './rules';
import { applyDeduction, startState, stepsOnOffer } from './solver';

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

/** Whether making the step would show on the board at all */
const changes = (board: BoardState, step: Step) => {
  const { deduction } = step;
  if (deduction.kind === 'place') return true;
  if (deduction.member === null)
    return deduction.cells.some(cell => !has(board.crossed, cell));
  const marks = board.marks.get(deduction.member) ?? [];
  return deduction.cells.some(cell => has(marks, cell));
};

const contradictsNotes = (board: BoardState, step: Step) =>
  step.deduction.kind === 'place' &&
  has(board.crossed, step.deduction.position);

const misplacedRoom = (incident: Incident, board: BoardState) => {
  for (const [id, at] of board.placements) {
    const right = incident.solution.get(id)!;
    if (samePosition(at, right)) continue;
    const room = roomAt(incident.board, at);
    return incident.board.rooms.find(r => r.id === room)!.cells;
  }
  return null;
};

const memberOf = (step: Step): CastId | null => step.deduction.member;

/**
 * Walks the step solver from the placements, past steps the board
 * already shows (an X already there, a mark never made), so asking twice
 * never returns the same step. A step found that way is credited with the
 * statement that led to it, for the nudge
 */
export const hintOn = ({ incident, board }: Play): Hint => {
  const clue = brokenOf({ incident, board });
  if (clue >= 0) return { kind: 'wrong', clue };
  const misplaced = misplacedRoom(incident, board);
  if (misplaced) return { kind: 'misplaced', cells: misplaced };
  if (board.placements.size === incident.cast.length) return { kind: 'file' };
  const ledBy = new Map<CastId | null, number>();
  let state = startState(incident, board.placements);
  for (;;) {
    let next: Step | null = null;
    for (const step of stepsOnOffer(incident, state))
      if (!contradictsNotes(board, step)) {
        next = step;
        break;
      }
    if (!next) {
      const wrongNotes = [...incident.solution.values()].filter(at =>
        has(board.crossed, at),
      );
      return { kind: 'misplaced', cells: wrongNotes };
    }
    const member = memberOf(next);
    if (changes(board, next))
      return {
        kind: 'step',
        step: {
          ...next,
          clue: next.clue ?? ledBy.get(member) ?? ledBy.get(null) ?? null,
        },
      };
    if (next.clue !== null) ledBy.set(member, next.clue);
    state = applyDeduction(state, next.deduction);
  }
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const cellName = (incident: Incident, [row, column]: Position) =>
  `${incident.board.rowNames[row - 1]}, ${incident.board.columnNames[column - 1]}`;

const cellCount = (n: number) => (n === 1 ? 'one cell' : `${n} cells`);

export const explainStep = (incident: Incident, step: Step): string => {
  const { deduction } = step;
  const name = (id: CastId | null) =>
    id === null
      ? 'anyone'
      : incident.cast.find(member => member.id === id)!.name;
  const quote = step.clue === null ? '' : `${incident.clues[step.clue]!.text} `;
  if (deduction.kind === 'place')
    return `${quote}${capital(name(deduction.member))} has only one place left: ${cellName(incident, deduction.position)}.`;
  const who = name(deduction.member);
  const count = cellCount(deduction.cells.length);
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
        return `Nobody could share a room with ${who} there, but the culprit always does.`;
      return `Only ${who} can still fill one of these rows or columns, which rules out ${count} elsewhere.`;
    case 'lockedPair':
      return `Two people can only use the same two rows or columns, so ${who} cannot.`;
    case 'whatIf':
      return `If ${who} were at ${cellName(incident, deduction.cells[0]!)}, the statements could not all be true.`;
  }
};
