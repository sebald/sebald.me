import { CELL, CELL_HEIGHT, MARK, MIN_DENSITY } from '../assets/manifest';
import type { Board, Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { type PressInput, type PressRefusal, pressCell } from '../lib/press';
import { samePosition } from '../lib/rules';

/** A person mark's tile: the head and a half stage pixel around it */
export const TILE = MARK.width + 1;

const PER_ROW = CELL / TILE;
const ROWS = 2;

/** Whole art pixels, so no tile is drawn between two */
const onArt = (n: number) => Math.floor(n * MIN_DENSITY) / MIN_DENSITY;

export interface Slot {
  x: number;
  y: number;
}

/**
 * Where a cell's notes go, in stage pixels: rows of three, one row in the
 * middle of the cell, two from its far edge. In the middle, the second row
 * hid the eyes of a tall figure in the cell below (Theo, Rosa). More than
 * six (an X beside six marks, a cast of nine) still take two rows, whose
 * tiles then overlap, the lower row first, so the X keeps a place of its
 * own: a third row would cover that figure's face
 */
export const markSlots = (count: number): readonly Slot[] => {
  const top = Math.min(count, Math.max(PER_ROW, Math.floor(count / ROWS)));
  const rows = [top, count - top].filter(inRow => inRow > 0);
  const above = rows.length === 1 ? (CELL_HEIGHT - TILE) / 2 : 0;
  return rows.flatMap((inRow, row) => {
    const step = inRow > PER_ROW ? onArt((CELL - TILE) / (inRow - 1)) : TILE;
    const left = onArt((CELL - (inRow - 1) * step - TILE) / 2);
    return Array.from({ length: inRow }, (_, i) => ({
      x: left + i * step,
      y: above + row * TILE,
    }));
  });
};

/** The rule's darkness: every cell of a held row or column but the ones someone stands on */
export const takenCells = (
  { cells }: Board,
  { placements }: BoardState,
): readonly Position[] => {
  const held = [...placements.values()];
  return cells
    .flat()
    .map(({ position }) => position)
    .filter(
      position =>
        held.some(at => at[0] === position[0] || at[1] === position[1]) &&
        !held.some(at => samePosition(at, position)),
    );
};

/** What a press on the cell aimed at would put down, shown before it is made */
export type Preview = { position: Position } & (
  | { kind: 'place' | 'mark'; member: CastId }
  | { kind: 'cross' }
  | { kind: 'refuse' }
);

/**
 * Whether the cell gets the "no" sign: not where nothing is wrong with it,
 * nor over someone an X would go on, who is what the label talks about
 */
export const hasSign = ({ reason }: PressRefusal) =>
  reason !== 'nobody' && reason !== 'person';

/** From the press itself, so the two never disagree; null where it puts nothing down */
export const previewOf = (input: PressInput): Preview | null => {
  const { board, position } = input;
  const press = pressCell(input);
  if (press.kind === 'select') return null;
  if (press.kind === 'refuse')
    return hasSign(press.refusal) ? { kind: 'refuse', position } : null;
  const { action } = press;
  const isIn = (cells: readonly Position[] = []) =>
    cells.some(at => samePosition(at, position));
  switch (action.kind) {
    case 'place':
      return { kind: 'place', member: action.member, position };
    case 'mark':
      return isIn(board.marks.get(action.member))
        ? null
        : { kind: 'mark', member: action.member, position };
    case 'cross':
      return isIn(board.crossed) ? null : { kind: 'cross', position };
    default:
      return null;
  }
};

export type Shaker =
  | { kind: 'figure'; member: CastId }
  | { kind: 'furniture'; position: Position };

/** What says no to a press: the piece in the cell, or the person who holds it, its row or its column */
export const shakerOf = (
  refusal: PressRefusal,
  position: Position,
): Shaker | null => {
  switch (refusal.reason) {
    case 'nobody':
      return null;
    case 'furniture':
    case 'blocked':
      return { kind: 'furniture', position };
    case 'row':
    case 'column':
    case 'occupied':
    case 'person':
      return { kind: 'figure', member: refusal.by };
    default: {
      const unhandled: never = refusal;
      return unhandled;
    }
  }
};
