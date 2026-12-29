import type { CastId, Clue, Incident } from './incident';
import type { Placements } from './rules';

export const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

export const capital = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Every statement has a subject, but one that counts a room (“None of the
 * cast was in the kitchen”) doesn't name them
 */
export const namesSubject = (clue: Clue) => clue.type !== 'roomCount';

export const namedIn = (clue: Clue): readonly CastId[] => {
  if (!namesSubject(clue)) return [];
  return 'other' in clue ? [clue.subject, clue.other] : [clue.subject];
};

export const onlyUnplaced = (
  clue: Clue,
  placements: Placements,
): CastId | null => {
  const available = namedIn(clue).filter(id => !placements.has(id));
  return available.length === 1 ? available[0]! : null;
};

/** Says where someone was not */
export const isNegative = ({ type }: Clue) =>
  type === 'notInRoom' ||
  type === 'notBesideFurniture' ||
  type === 'differentRoomFrom';

/** Whether it is this person's own statement and names them: not one that only relates someone else to them */
export const isTheirOwn = (clue: Clue, id: CastId) =>
  clue.subject === id && namesSubject(clue);
