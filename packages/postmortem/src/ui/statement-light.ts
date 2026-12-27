import { useEffect, useState } from 'react';

import { CELL, CELL_HEIGHT } from '../assets/manifest';
import type { Board, Position } from '../lib/board';
import type { Clue, Incident } from '../lib/incident';
import { hasCell } from '../lib/position';
import { clueCells } from '../lib/press';
import type { Box } from './room-signs';
import { buildingSize, CELLS_AT, floorDepth } from './walls';

/** The place a statement names, which keeps its colour while the rest of the board goes grey */
export interface StatementLight {
  cells: readonly Position[];
  /** The wall at these cells as well: what is named are its windows */
  walls: boolean;
}

export const lightOf = (
  incident: Incident,
  clue: Clue,
): StatementLight | null => {
  const cells = clueCells(incident, clue);
  return cells.length === 0 ? null : { cells, walls: clue.type === 'byWindow' };
};

export const keepsColour = (
  { cells }: StatementLight,
  piece: readonly Position[],
) => piece.some(at => hasCell(cells, at));

/** Whole cells on the building, those along its edge reaching out over the wall there */
export const cellBoxes = (cells: readonly Position[], size: number): Box[] => {
  const building = buildingSize(size);
  return cells.map(([row, column]) => {
    const x = column === 1 ? 0 : CELLS_AT.x + (column - 1) * CELL;
    const y = row === 1 ? 0 : CELLS_AT.y + (row - 1) * CELL_HEIGHT;
    const right = column === size ? building.width : CELLS_AT.x + column * CELL;
    const bottom =
      row === size ? building.height : CELLS_AT.y + row * CELL_HEIGHT;
    return { x, y, width: right - x, height: bottom - y };
  });
};

export const litBoxes = (
  { cells, walls }: StatementLight,
  board: Board,
): Box[] =>
  walls
    ? cellBoxes(cells, board.size)
    : cells.map(at => {
        const height = floorDepth(board, at);
        return {
          x: CELLS_AT.x + (at[1] - 1) * CELL,
          y: CELLS_AT.y + at[0] * CELL_HEIGHT - height,
          width: CELL,
          height,
        };
      });

/** Before the board greys, so that a pointer on its way across the list changes nothing */
const REST_MS = 120;
/** Before it has its colour back, so that the gap between two statements doesn't flash */
const HOLD_MS = 120;
/** As long as `STATEMENT_FADE` in `floor-plan.tsx` */
const FADE_MS = 150;

/**
 * The light of the statement looked at, calmed: it comes once the player
 * rests on one, goes straight from one statement to the next, and `isOn`
 * turns false a little before the light itself is gone, for the fade
 */
export const useCalmLight = (looked: StatementLight | null) => {
  const [{ light, isOn }, setShown] = useState<{
    light: StatementLight | null;
    isOn: boolean;
  }>({ light: null, isOn: false });
  if (looked && isOn && light !== looked)
    setShown({ light: looked, isOn: true });

  useEffect(() => {
    if (looked && !isOn) {
      const timer = setTimeout(
        () => setShown({ light: looked, isOn: true }),
        REST_MS,
      );
      return () => clearTimeout(timer);
    }
    if (!looked && isOn) {
      const timer = setTimeout(() => setShown({ light, isOn: false }), HOLD_MS);
      return () => clearTimeout(timer);
    }
    if (!looked && light) {
      const timer = setTimeout(
        () => setShown({ light: null, isOn: false }),
        FADE_MS,
      );
      return () => clearTimeout(timer);
    }
  }, [looked, light, isOn]);
  return { light, isOn };
};
