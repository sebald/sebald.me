import type { Position } from './board';
import type { CastId, Incident } from './incident';
import { namedIn } from './named';
import type { BoardState } from './play';
import { hasCell, sameLine } from './position';
import { allCells, clueStatus, refusingAt } from './rules';

/**
 * The cells where someone unplaced can still go, by the board's rules, the
 * player's X marks and the statements that name them, or null where there is
 * none. Not `cellsFor`: that one is for hints, and also reads the culprit
 * rule and what other people's statements rule out, which the player has to
 * find out
 */
export const canGoTo = (
  incident: Incident,
  { placements, crossed }: Pick<BoardState, 'placements' | 'crossed'>,
  member: CastId,
): readonly Position[] | null => {
  if (placements.has(member)) return null;
  const own = incident.clues.filter(clue => namedIn(clue).includes(member));
  const taken = [...placements.values()];
  const cells = allCells(incident.board).filter(position => {
    if (hasCell(crossed, position)) return false;
    if (refusingAt(incident, member, position)) return false;
    if (taken.some(at => sameLine(at, position))) return false;
    const there = new Map(placements).set(member, position);
    return own.every(clue => clueStatus(incident, clue, there) !== 'broken');
  });
  return cells.length > 0 ? cells : null;
};
