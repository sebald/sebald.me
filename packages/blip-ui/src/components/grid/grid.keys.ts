/** A cell's place in a grid, `[row, column]`, each counted from 1 */
export type GridPosition = [row: number, column: number];

interface Size {
  rows: number;
  columns: number;
}

type Key = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey'>;

const clamp = (n: number, max: number) => Math.min(Math.max(n, 1), max);

/**
 * Where a key moves the active cell, or `null` for a key the grid leaves
 * to the game. The arrows stop at the edges, where a menu's loop round:
 * on a board the far side is no neighbour, and a cursor that jumps there
 * loses the player their place (WAI-ARIA's grid pattern stops there too)
 */
export const stepCell = (
  { key, ctrlKey, metaKey }: Key,
  [row, column]: GridPosition,
  { rows, columns }: Size,
): GridPosition | null => {
  const at = (r: number, c: number): GridPosition => [
    clamp(r, rows),
    clamp(c, columns),
  ];
  const toCorner = ctrlKey || metaKey;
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
