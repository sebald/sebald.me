import { useEffect, useState } from 'react';

import type { Position } from '../lib/board';
import type { Clue, Incident } from '../lib/incident';
import { hasCell } from '../lib/position';
import { clueCells } from '../lib/press';
import { allCells, beside, blockingAt } from '../lib/rules';

/** What the board marks while a statement is looked at */
export interface StatementLight {
  /** Cells with a tile on their floor */
  cells: readonly Position[];
  /** Cells of the furniture it names, which gets a line of its own: it hides most of its tile */
  furniture: readonly Position[];
}

/**
 * “Beside a table” marks the cells beside it too, where anyone could be at
 * all, by the rules and not by what is on the board: it explains the
 * statement, not the puzzle. “Not beside” marks the table alone, since a
 * marked cell reads as one to go to
 */
export const lightOf = (
  incident: Incident,
  clue: Clue,
): StatementLight | null => {
  const named = clueCells(incident, clue);
  if (named.length === 0) return null;
  const { board } = incident;
  switch (clue.type) {
    case 'besideFurniture':
      return {
        cells: allCells(board).filter(
          at =>
            hasCell(named, at) ||
            (!blockingAt(board, at) && named.some(to => beside(board, at, to))),
        ),
        furniture: named,
      };
    case 'notBesideFurniture':
    case 'onFurniture':
      return { cells: named, furniture: named };
    default:
      return { cells: named, furniture: [] };
  }
};

/** Everything any statement of the incident can mark, so that it is there and only fades */
export const lightsOf = (incident: Incident): StatementLight => {
  const lights = incident.clues.flatMap(clue => lightOf(incident, clue) ?? []);
  return {
    cells: lights.flatMap(({ cells }) => cells),
    furniture: lights.flatMap(({ furniture }) => furniture),
  };
};

/** Before the tiles come, so that a pointer on its way across the list changes nothing */
const REST_MS = 120;
/** Before they go, so that the gap between two statements doesn't flash */
const HOLD_MS = 120;

/**
 * The light of the statement looked at, calmed: it comes once the player
 * rests on one and goes straight from one statement to the next
 */
export const useCalmLight = (looked: StatementLight | null) => {
  const [light, setLight] = useState<StatementLight | null>(null);
  if (looked && light && looked !== light) setLight(looked);

  useEffect(() => {
    if (looked === light) return;
    const timer = setTimeout(
      () => setLight(looked),
      looked ? REST_MS : HOLD_MS,
    );
    return () => clearTimeout(timer);
  }, [looked, light]);
  return light;
};
