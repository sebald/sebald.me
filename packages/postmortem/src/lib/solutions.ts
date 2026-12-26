import type { Position } from './board';
import type { CastId, Clue, Incident } from './incident';
import {
  type Placements,
  allCells,
  clueStatus,
  culpritRuleStatus,
  refusingAt,
} from './rules';

const consistent = (incident: Incident, placements: Placements) =>
  culpritRuleStatus(incident, placements) !== 'broken' &&
  incident.clues.every(
    clue => clueStatus(incident, clue, placements) !== 'broken',
  );

/** Each member's cells that no rule or statement rules out on their own */
export const openCells = (
  incident: Incident,
): ReadonlyMap<CastId, readonly Position[]> => {
  return new Map(
    incident.cast.map(({ id }) => [
      id,
      allCells(incident.board).filter(
        cell =>
          refusingAt(incident, id, cell) === null &&
          consistent(incident, new Map([[id, cell]])),
      ),
    ]),
  );
};

/**
 * Backtracking: always places the member with the fewest cells left,
 * dropping cells whose row or column is taken or that break a statement
 * or the culprit rule with the placements so far. `from` must follow
 * the placement rules already, as a board's placements do
 */
export const findSolutions = (
  incident: Incident,
  limit: number,
  from: Placements = new Map(),
): Placements[] => {
  const cells = openCells(incident);
  const found: Placements[] = [];
  const search = (placements: Map<CastId, Position>) => {
    if (found.length >= limit) return;
    if (placements.size === incident.cast.length) {
      found.push(new Map(placements));
      return;
    }
    const rows = new Set([...placements.values()].map(([row]) => row));
    const columns = new Set(
      [...placements.values()].map(([, column]) => column),
    );
    let best: { id: CastId; options: Position[] } | null = null;
    for (const { id } of incident.cast) {
      if (placements.has(id)) continue;
      const options = cells.get(id)!.filter(cell => {
        if (rows.has(cell[0]) || columns.has(cell[1])) return false;
        placements.set(id, cell);
        const ok = consistent(incident, placements);
        placements.delete(id);
        return ok;
      });
      if (!best || options.length < best.options.length) best = { id, options };
      if (options.length === 0) return;
    }
    for (const cell of best!.options) {
      placements.set(best!.id, cell);
      search(placements);
      placements.delete(best!.id);
    }
  };
  const start = new Map(from);
  if (consistent(incident, start)) search(start);
  return found;
};

/** Statements the one solution doesn't need: without any one of them the board is still certain, though the way there may be harder */
export const spareClues = (incident: Incident): readonly Clue[] =>
  incident.clues.filter(clue => {
    const without = incident.clues.filter(other => other !== clue);
    return findSolutions({ ...incident, clues: without }, 2).length === 1;
  });
