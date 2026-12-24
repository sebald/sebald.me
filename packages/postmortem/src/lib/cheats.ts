import type { Position } from './board';
import type { CastMember, Incident } from './incident';
import { samePosition } from './rules';

/**
 * Typed on the board where cheats are on, it shows the solution. None of
 * its letters is a board shortcut (X N U R S H A F L M, the digits), so
 * typing it does nothing on the way
 */
export const CHEAT_CODE = 'peek';

/** The last letters typed, as many as the code has, and whether they spell it */
export const typeCheat = (
  typed: string,
  key: string,
): { typed: string; done: boolean } => {
  if (key.length !== 1) return { typed, done: false };
  const next = (typed + key.toLowerCase()).slice(-CHEAT_CODE.length);
  return next === CHEAT_CODE
    ? { typed: '', done: true }
    : { typed: next, done: false };
};

/** Who the solution puts in `position` */
export const solutionAt = (
  incident: Incident,
  position: Position,
): CastMember | undefined =>
  incident.cast.find(member => {
    const at = incident.solution.get(member.id);
    return at !== undefined && samePosition(at, position);
  });
