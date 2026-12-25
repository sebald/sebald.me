import type { Position } from './board';
import type { Hint, Play, Step, Verdict } from './engine';
import type { CastId, Incident } from './incident';
import {
  type MarkingState,
  type Thought,
  markingStart,
  nextThought,
} from './marking';
import type { BoardState } from './play';
import { HARDEST } from './playable';
import { clueStatus, culpritOf, roomAt, samePosition } from './rules';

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

const asHint = ({ facts, step: { because, marks } }: Thought): Step => ({
  deduction:
    marks.kind === 'cross'
      ? { kind: 'exclude', member: null, cells: marks.cells }
      : marks,
  because,
  facts,
});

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
  return thought ? { kind: 'step', step: asHint(thought) } : { kind: 'none' };
};
