import type { Position } from './board';

/**
 * Apart from the rules, which bring zod: the art of the first paint
 * (`ui/walls.ts`) needs no more of them than this
 */
export const samePosition = (a: Position, b: Position) =>
  a[0] === b[0] && a[1] === b[1];

export const hasCell = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/** In one row or one column, or the same cell */
export const sameLine = (a: Position, b: Position) =>
  a[0] === b[0] || a[1] === b[1];

/** Each axis with its place in a `Position` */
export const AXES = [
  ['row', 0],
  ['column', 1],
] as const;
