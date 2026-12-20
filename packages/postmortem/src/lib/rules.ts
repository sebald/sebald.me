import {
  type Board,
  type Cell,
  FURNITURE,
  type Furniture,
  type FurnitureType,
  type Position,
  type RoomId,
} from './board';
import type { CastId, Clue, Incident } from './incident';

export type Placements = ReadonlyMap<CastId, Position>;

/**
 * What the placements say about a statement or rule: true whatever
 * comes next, false whatever comes next, or still open
 */
export type Status = 'holds' | 'broken' | 'open';

export const samePosition = (a: Position, b: Position) =>
  a[0] === b[0] && a[1] === b[1];

export const cellAt = (board: Board, [row, column]: Position): Cell =>
  board.cells[row - 1]![column - 1]!;

export const roomAt = (board: Board, position: Position): RoomId =>
  cellAt(board, position).room;

const pieces = new WeakMap<Board, ReadonlyMap<string, Furniture>>();

export const furnitureAt = (
  board: Board,
  position: Position,
): Furniture | null => {
  let byId = pieces.get(board);
  if (!byId) {
    byId = new Map(board.furniture.map(piece => [piece.id, piece]));
    pieces.set(board, byId);
  }
  const id = cellAt(board, position).furniture;
  return id === null ? null : byId.get(id)!;
};

/** The blocking piece's type, or null when someone can stand or sit there */
export const blockingAt = (
  board: Board,
  position: Position,
): FurnitureType | null => {
  const piece = furnitureAt(board, position);
  return piece && !FURNITURE[piece.type].seat ? piece.type : null;
};

export const allCells = (board: Board): readonly Position[] =>
  board.cells.flat().map(cell => cell.position);

/** Directly left, right, above or below, and in the same room: walls separate */
export const beside = (board: Board, a: Position, b: Position) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1 &&
  roomAt(board, a) === roomAt(board, b);

const besideFurniture = (
  board: Board,
  position: Position,
  type: FurnitureType,
) =>
  board.furniture.some(
    piece =>
      piece.type === type &&
      piece.cells.some(cell => beside(board, cell, position)),
  );

const OFFSET = {
  above: [-1, 0],
  below: [1, 0],
  left: [0, -1],
  right: [0, 1],
} as const;

const status = (known: boolean, value: boolean): Status =>
  known ? (value ? 'holds' : 'broken') : 'open';

const occupantsOf = (
  board: Board,
  placements: Placements,
  room: RoomId,
): CastId[] =>
  [...placements]
    .filter(([, position]) => roomAt(board, position) === room)
    .map(([id]) => id);

/** A statement against the placements so far, unplaced people being anywhere */
export const clueStatus = (
  incident: Incident,
  clue: Clue,
  placements: Placements,
): Status => {
  const { board } = incident;
  const subject = placements.get(clue.subject);
  const unplaced = incident.cast.length - placements.size;
  switch (clue.type) {
    case 'roomCount': {
      const inside = occupantsOf(board, placements, clue.room).length;
      if (inside > clue.count || inside + unplaced < clue.count)
        return 'broken';
      return unplaced === 0 ? 'holds' : 'open';
    }
    case 'alone': {
      if (clue.room !== null) {
        const others = occupantsOf(board, placements, clue.room).filter(
          id => id !== clue.subject,
        );
        if (others.length > 0) return 'broken';
        if (!subject) return 'open';
        if (roomAt(board, subject) !== clue.room) return 'broken';
      }
      if (!subject) return 'open';
      const occupants = occupantsOf(board, placements, roomAt(board, subject));
      if (occupants.length > 1) return 'broken';
      return unplaced === 0 ? 'holds' : 'open';
    }
    case 'aloneWith': {
      const pair = [clue.subject, clue.other];
      const [first, second] = pair.map(id => placements.get(id));
      const rooms = new Set(
        [first, second].flatMap(at => (at ? [roomAt(board, at)] : [])),
      );
      if (rooms.size > 1) return 'broken';
      const [room] = rooms;
      if (room === undefined) return 'open';
      if (occupantsOf(board, placements, room).some(id => !pair.includes(id)))
        return 'broken';
      return unplaced === 0 ? 'holds' : 'open';
    }
  }
  if (!subject) return 'open';
  switch (clue.type) {
    case 'inRoom':
      return status(true, roomAt(board, subject) === clue.room);
    case 'notInRoom':
      return status(true, roomAt(board, subject) !== clue.room);
    case 'onFurniture':
      return status(true, furnitureAt(board, subject)?.type === clue.furniture);
    case 'rowOrColumn':
      return status(true, subject[clue.axis === 'row' ? 0 : 1] === clue.index);
    case 'byWindow':
      return status(true, cellAt(board, subject).window);
    case 'besideFurniture':
      return status(true, besideFurniture(board, subject, clue.furniture));
    case 'notBesideFurniture':
      return status(true, !besideFurniture(board, subject, clue.furniture));
  }
  const other = placements.get(clue.other);
  if (!other) return 'open';
  switch (clue.type) {
    case 'sameRoomAs':
      return status(true, roomAt(board, subject) === roomAt(board, other));
    case 'differentRoomFrom':
      return status(true, roomAt(board, subject) !== roomAt(board, other));
    case 'besidePerson':
      return status(true, beside(board, subject, other));
    case 'relativePosition': {
      const [rows, columns] = OFFSET[clue.direction];
      return status(
        true,
        rows !== 0
          ? subject[0] === other[0] + rows
          : subject[1] === other[1] + columns,
      );
    }
    default: {
      const unhandled: never = clue;
      return unhandled;
    }
  }
};

/** Rule 6: the target shares its room with exactly one suspect, the culprit */
export const culpritRuleStatus = (
  incident: Incident,
  placements: Placements,
): Status => {
  const target = placements.get(incident.target);
  if (!target) return 'open';
  const suspects = occupantsOf(
    incident.board,
    placements,
    roomAt(incident.board, target),
  ).filter(id => id !== incident.target).length;
  if (suspects > 1) return 'broken';
  if (placements.size < incident.cast.length) return 'open';
  return status(true, suspects === 1);
};

/** The suspect alone with the target, once the board makes it certain */
export const culpritOf = (
  incident: Incident,
  placements: Placements,
): CastId | null => {
  if (culpritRuleStatus(incident, placements) !== 'holds') return null;
  const room = roomAt(incident.board, placements.get(incident.target)!);
  return (
    occupantsOf(incident.board, placements, room).find(
      id => id !== incident.target,
    ) ?? null
  );
};
