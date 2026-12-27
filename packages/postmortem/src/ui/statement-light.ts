import { useEffect, useState } from 'react';

import type { Position } from '../lib/board';
import type { Clue, Incident } from '../lib/incident';
import { hasCell } from '../lib/position';
import { clueCells } from '../lib/press';
import { allCells, beside, blockingAt } from '../lib/rules';

/**
 * The cells the board marks while a statement is looked at. “Beside a
 * table” marks the cells beside it too, where anyone could be at all, by
 * the rules and not by what is on the board: it explains the statement,
 * not the puzzle. “Not beside” marks the table alone, since a marked cell
 * reads as one to go to
 */
export const lightOf = (
  incident: Incident,
  clue: Clue,
): readonly Position[] | null => {
  const named = clueCells(incident, clue);
  if (named.length === 0) return null;
  if (clue.type !== 'besideFurniture') return named;
  const { board } = incident;
  return allCells(board).filter(
    at =>
      hasCell(named, at) ||
      (!blockingAt(board, at) && named.some(to => beside(board, at, to))),
  );
};

/** Every cell any statement of the incident can mark, so that its tile is there and only fades */
export const lightsOf = (incident: Incident): readonly Position[] =>
  incident.clues.flatMap(clue => lightOf(incident, clue) ?? []);

/** Before the tiles come, so that a pointer on its way across the list changes nothing */
const REST_MS = 120;
/** Before they go, so that the gap between two statements doesn't flash */
const HOLD_MS = 120;

/**
 * The light of the statement looked at, calmed: it comes once the player
 * rests on one and goes straight from one statement to the next
 */
export const useCalmLight = (looked: readonly Position[] | null) => {
  const [light, setLight] = useState<readonly Position[] | null>(null);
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
