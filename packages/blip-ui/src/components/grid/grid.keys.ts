/** A cell's place in a grid, `[row, column]`, each counted from 1 */
export type GridPosition = [row: number, column: number];

interface Size {
  rows: number;
  columns: number;
}

type Key = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;

const clamp = (n: number, max: number) => Math.min(Math.max(n, 1), max);

/**
 * Where a key moves the active cell, or `null` for a key the grid leaves
 * to the game. The arrows stop at the edges, where a menu's loop round:
 * on a board the far side is no neighbour, and a cursor that jumps there
 * loses the player their place (WAI-ARIA's grid pattern stops there too)
 */
export const stepCell = (
  { key, ctrlKey, metaKey, shiftKey }: Key,
  [row, column]: GridPosition,
  { rows, columns }: Size,
): GridPosition | null => {
  const at = (r: number, c: number) => clampCell([r, c], { rows, columns });
  const toCorner = ctrlKey || metaKey;
  // With Shift, or Ctrl or Cmd on an arrow, the browser's own keys: back,
  // select, the next word
  if (shiftKey || (toCorner && key !== 'Home' && key !== 'End')) return null;
  switch (key) {
    case 'ArrowUp':
      return at(row - 1, column);
    case 'ArrowDown':
      return at(row + 1, column);
    case 'ArrowLeft':
      return at(row, column - 1);
    case 'ArrowRight':
      return at(row, column + 1);
    case 'Home':
      return toCorner ? at(1, 1) : at(row, 1);
    case 'End':
      return toCorner ? at(rows, columns) : at(row, columns);
    default:
      return null;
  }
};

/** Brings a cell's place back inside a grid of this size */
export const clampCell = (
  [row, column]: GridPosition,
  { rows, columns }: Size,
): GridPosition => [clamp(row, rows), clamp(column, columns)];
