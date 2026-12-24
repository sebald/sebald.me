import { FURNITURE, type FurnitureType, type Position } from './board';
import { type Refusal, checkPlacement } from './engine';
import type { CastId, CastMember, Clue, Incident, Severity } from './incident';
import type { Action, BoardState } from './play';
import { blockingAt, furnitureAt, refusingAt, samePosition } from './rules';

/** What a press on a cell comes to, before anything changes */
export type Press =
  /** A placed figure becomes the selected person */
  | { kind: 'select'; member: CastId }
  /** A move or a note; `select` is who is selected after it */
  | { kind: 'act'; action: Action; select: CastId | null }
  | { kind: 'refuse'; refusal: PressRefusal };

export type PressRefusal =
  | Refusal
  /** A press on free floor with nobody selected */
  | { reason: 'nobody' }
  /** An X where someone stands */
  | { reason: 'person'; by: CastId }
  /** An X where nobody can be anyway */
  | { reason: 'blocked'; furniture: FurnitureType };

export interface PressInput {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** The X is picked, not a person: a press marks the cell empty, or clears it */
  crossing?: boolean;
  /** The selected person is only a maybe: a press toggles their mark */
  notes: boolean;
  position: Position;
}

/** The easier ones are solved without a maybe, so there it would only be one more thing to learn */
const WITH_MAYBES: ReadonlySet<Severity> = new Set(['SEV-2', 'SEV-1']);

/** Whether a person can be a maybe: also on an easier board saved with some, or nobody could take them off */
export const hasMaybes = (
  { severity }: Incident,
  { marks }: BoardState,
): boolean =>
  WITH_MAYBES.has(severity) || [...marks.values()].some(at => at.length > 0);

const standingAt = (board: BoardState, position: Position) =>
  [...board.placements].find(([, at]) => samePosition(at, position))?.[0] ??
  null;

/** The cast member after `member` still to place, in cast order, wrapping round */
export const nextUnplaced = (
  incident: Incident,
  board: BoardState,
  member: CastId | null,
  /** Day One: not everyone can be picked yet */
  canPick: (member: CastId) => boolean = () => true,
): CastId | null => {
  const ids = incident.cast.map(({ id }) => id);
  const from = member === null ? -1 : ids.indexOf(member);
  for (let step = 1; step <= ids.length; step++) {
    const id = ids[(from + step) % ids.length]!;
    if (id !== member && !board.placements.has(id) && canPick(id)) return id;
  }
  return null;
};

/**
 * The spec's placing table: a figure is selected, or picked up when it
 * is the selected one; a free cell takes the selected person or refuses
 * them with the reason. For a maybe, a press on a free cell toggles the
 * selected person's mark
 */
export const pressCell = ({
  incident,
  board,
  selected,
  crossing = false,
  notes,
  position,
}: PressInput): Press => {
  const there = standingAt(board, position);
  if (crossing) {
    // A figure isn't selected by it: the X stays until the player picks a face
    if (there !== null)
      return { kind: 'refuse', refusal: { reason: 'person', by: there } };
    const furniture = blockingAt(incident.board, position);
    if (furniture)
      return { kind: 'refuse', refusal: { reason: 'blocked', furniture } };
    return {
      kind: 'act',
      action: { kind: 'cross', position },
      select: selected,
    };
  }
  if (there !== null) {
    if (there === selected)
      return {
        kind: 'act',
        action: { kind: 'pickUp', member: there },
        select: there,
      };
    return { kind: 'select', member: there };
  }
  if (selected === null)
    return { kind: 'refuse', refusal: { reason: 'nobody' } };
  if (notes) {
    const furniture = refusingAt(incident, selected, position);
    if (furniture)
      return { kind: 'refuse', refusal: { reason: 'furniture', furniture } };
    return {
      kind: 'act',
      action: { kind: 'mark', member: selected, position },
      select: selected,
    };
  }
  const check = checkPlacement({
    incident,
    board,
    member: selected,
    position,
  });
  if (!check.ok) {
    const { ok: _ok, ...refusal } = check;
    return { kind: 'refuse', refusal };
  }
  const moving = board.placements.has(selected);
  return {
    kind: 'act',
    action: { kind: 'place', member: selected, position },
    select: moving ? selected : nextUnplaced(incident, board, selected),
  };
};

/** An X on a cell, or off it: never where someone stands or nobody can be */
export const crossCell = (
  incident: Incident,
  board: BoardState,
  position: Position,
): Action | null =>
  standingAt(board, position) !== null || blockingAt(incident.board, position)
    ? null
    : { kind: 'cross', position };

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

/** "the laptop" at the start of a sentence: "The laptop" */
export const sentenceName = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

const article = (name: string) => (/^[aeiou]/.test(name) ? 'an' : 'a');

/** A press on free floor with nobody selected, once there is nobody left to pick */
export const EVERYONE_PLACED = 'Everyone is placed. Pick who to move.';

/** Why the board said no, in one short sentence */
export const refusalText = (
  incident: Incident,
  refusal: PressRefusal,
): string => {
  switch (refusal.reason) {
    case 'nobody':
      return 'Pick someone from the cast first.';
    case 'person':
      return `${sentenceName(nameOf(incident, refusal.by))} is here. Pick a face to move someone.`;
    case 'blocked':
      return 'Nobody can be here anyway.';
    case 'furniture': {
      const { name, seat } = FURNITURE[refusal.furniture];
      return seat
        ? `The ${name} is for people.`
        : `Nobody sits on ${article(name)} ${name}.`;
    }
    case 'occupied':
      return `${sentenceName(nameOf(incident, refusal.by))} is already there.`;
    case 'row':
      return `${sentenceName(nameOf(incident, refusal.by))} is already in this row.`;
    case 'column':
      return `${sentenceName(nameOf(incident, refusal.by))} is already in this column.`;
    default: {
      const unhandled: never = refusal;
      return unhandled;
    }
  }
};

/** Which cell, for a screen reader: its row and column as statements name them, its room, its furniture */
export const placeLabel = (incident: Incident, position: Position): string => {
  const { rowNames, columnNames, rooms } = incident.board;
  const [row, column] = position;
  const cell = incident.board.cells[row - 1]![column - 1]!;
  const parts = [
    rowNames[row - 1]!,
    columnNames[column - 1]!,
    rooms.find(room => room.id === cell.room)!.name,
  ];
  const piece = furnitureAt(incident.board, position);
  if (piece) parts.push(FURNITURE[piece.type].name);
  if (cell.window) parts.push('window');
  return parts.join(', ');
};

/** What the dark floor of a taken row or column says */
const takenText = (
  incident: Incident,
  board: BoardState,
  [row, column]: Position,
): string | null => {
  if (blockingAt(incident.board, [row, column])) return null;
  const standing = [...board.placements.values()];
  const taken = [
    standing.some(at => at[0] === row) && 'row',
    standing.some(at => at[1] === column) && 'column',
  ].filter(Boolean);
  return taken.length > 0 ? `${taken.join(' and ')} taken` : null;
};

/**
 * A cell as a screen reader hears it: which it is, who or what is on it,
 * and whether its row or column is taken
 */
export const cellLabel = (
  incident: Incident,
  board: BoardState,
  position: Position,
): string => {
  const parts = [placeLabel(incident, position)];
  const there = standingAt(board, position);
  if (there !== null) parts.push(nameOf(incident, there));
  else {
    if (board.crossed.some(at => samePosition(at, position))) parts.push('X');
    const maybe = incident.cast.filter(member =>
      board.marks.get(member.id)?.some(at => samePosition(at, position)),
    );
    if (maybe.length > 0)
      parts.push(`maybe ${maybe.map(member => member.name).join(', ')}`);
    const taken = takenText(incident, board, position);
    if (taken) parts.push(taken);
  }
  return parts.join(', ');
};

/**
 * The lit cells for a screen reader, who cannot see the light: each room
 * lit whole by its name, the cells left over by row and column
 */
export const litText = (
  incident: Incident,
  lit: readonly Position[],
): string => {
  if (lit.length === 0) return '';
  const { rooms, rowNames, columnNames } = incident.board;
  const isLit = (cell: Position) =>
    lit.some(other => samePosition(other, cell));
  const whole = rooms.filter(room => room.cells.every(isLit));
  const covered = (cell: Position) =>
    whole.some(room => room.cells.some(other => samePosition(other, cell)));
  const loose = lit
    .filter(cell => !covered(cell))
    .map(([row, column]) => `${rowNames[row - 1]}, ${columnNames[column - 1]}`);
  return `Lit: ${[...whole.map(room => room.name), ...loose].join('; ')}.`;
};

const roomCells = (incident: Incident, room: string) =>
  incident.board.rooms.find(r => r.id === room)?.cells ?? [];

const furnitureCells = (incident: Incident, type: string) =>
  incident.board.furniture
    .filter(piece => piece.type === type)
    .flatMap(piece => piece.cells);

/**
 * What lights up while a statement is selected: the room, the furniture,
 * the line or the windows it names. Statements about people relate them
 * to each other and name no place, so nothing lights up for them
 */
export const clueCells = (
  incident: Incident,
  clue: Clue,
): readonly Position[] => {
  switch (clue.type) {
    case 'inRoom':
    case 'notInRoom':
    case 'roomCount':
      return roomCells(incident, clue.room);
    case 'alone':
      return clue.room === null ? [] : roomCells(incident, clue.room);
    case 'onFurniture':
    case 'besideFurniture':
    case 'notBesideFurniture':
      return furnitureCells(incident, clue.furniture);
    case 'rowOrColumn': {
      const line = Array.from({ length: incident.board.size }, (_, i) => i + 1);
      return line.map((n): Position =>
        clue.axis === 'row' ? [clue.index, n] : [n, clue.index],
      );
    }
    case 'byWindow':
      return incident.board.cells
        .flat()
        .filter(cell => cell.window)
        .map(cell => cell.position);
    case 'sameRoomAs':
    case 'differentRoomFrom':
    case 'besidePerson':
    case 'relativePosition':
    case 'aloneWith':
      return [];
    default: {
      const unhandled: never = clue;
      return unhandled;
    }
  }
};

/**
 * The people a statement names: its subject, and whoever it relates them to.
 * One that counts a room (“None of the cast was in the kitchen”) has a
 * subject too, but its text names nobody
 */
export const namedIn = (incident: Incident, clue: Clue): CastMember[] =>
  (clue.type === 'roomCount'
    ? []
    : [clue.subject, 'other' in clue ? clue.other : null]
  )
    .map(id => incident.cast.find(member => member.id === id))
    .filter((member): member is CastMember => member !== undefined);

export interface Statement {
  clue: Clue;
  index: number;
  /** It names the selected person */
  about: boolean;
}

/** The incident's statements in its own order, whoever is selected */
export const statementsFor = (
  incident: Incident,
  selected: CastId | null,
): readonly Statement[] =>
  incident.clues.map((clue, index) => ({
    clue,
    index,
    about: namedIn(incident, clue).some(({ id }) => id === selected),
  }));
