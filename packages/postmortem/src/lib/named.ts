import type { CastId, Clue } from './incident';

/**
 * Every statement has a subject, but one that counts a room (“None of the
 * cast was in the kitchen”) doesn't name them
 */
export const namesSubject = (clue: Clue) => clue.type !== 'roomCount';

/** The people a statement names: one, two, or nobody */
export const namedIn = (clue: Clue): readonly CastId[] => {
  if (!namesSubject(clue)) return [];
  return 'other' in clue ? [clue.subject, clue.other] : [clue.subject];
};

/** Whether it is this person's own statement and names them: not one that only relates someone else to them */
export const isTheirOwn = (clue: Clue, id: CastId) =>
  clue.subject === id && namesSubject(clue);
