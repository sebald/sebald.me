import type { Position } from './board';
import type { CastId, Incident } from './incident';
import {
  type Placements,
  allCells,
  blockingAt,
  clueStatus,
  culpritRuleStatus,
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
  const free = allCells(incident.board).filter(
    cell => blockingAt(incident.board, cell) === null,
  );
  return new Map(
    incident.cast.map(({ id }) => [
      id,
      free.filter(cell => consistent(incident, new Map([[id, cell]]))),
    ]),
  );
};

/**
 * Backtracking: always places the member with the fewest cells left,
 * dropping cells whose row or column is taken or that break a statement
 * or the culprit rule with the placements so far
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
