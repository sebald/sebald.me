import { GHOST_LINES, type GhostLine } from '../incidents/ghost-lines';
import type { CastId, Incident } from '../lib/incident';
import { isTheirOwn } from '../lib/named';
import type { BoardState } from '../lib/play';

/** What just happened on a board after Day One */
export type LineMoment =
  | 'opened'
  | 'picked'
  /** Picked by a mouse, on their face */
  | 'clicked'
  | 'placed'
  | 'countedHint'
  | 'undoneNext';

/** The statement about someone that needs “beside” explained, or null */
export const besideClue = (
  { clues }: Pick<Incident, 'clues'>,
  picked: CastId | null,
): number | null => {
  const at = clues.findIndex(
    ({ type, subject }) =>
      subject === picked &&
      (type === 'besideFurniture' || type === 'notBesideFurniture'),
  );
  return at < 0 ? null : at;
};

/**
 * The statement the ghost points at as it speaks of ticks, once `member` has
 * been placed: one that has just ticked itself, theirs if there is one, or,
 * where the player does the ticking, their own. Null where nothing ticked
 */
export const toldClue = (
  { clues }: Pick<Incident, 'clues'>,
  member: CastId,
  before: BoardState,
  after: BoardState,
  ticksOff: boolean,
): number | null => {
  const could = [...clues.keys()].filter(
    index =>
      !ticksOff ||
      (after.selfTicked.has(index) && !before.selfTicked.has(index)),
  );
  return (
    could.find(index => isTheirOwn(clues[index]!, member)) ??
    (ticksOff ? could[0] : null) ??
    null
  );
};

export interface Listener {
  incident: Pick<Incident, 'id' | 'severity' | 'clues' | 'cast'>;
  /** Who is picked, the game's own pick included */
  picked: CastId | null;
  /** Ids of the lines said before */
  said: readonly string[];
  hasMadeMaybe: boolean;
  /** Faces a mouse picked in this incident; 0 once a number key was pressed */
  clicks: number;
  /** After a placement, the statement to speak of ticks with (`toldClue`) */
  told: number | null;
}

/** Someone may be picked as an incident opens */
const isPick = (moment: LineMoment) =>
  moment === 'opened' || moment === 'picked' || moment === 'clicked';

const isDue = (
  { when }: GhostLine,
  moment: LineMoment,
  { incident, picked, hasMadeMaybe, clicks, told }: Listener,
): boolean => {
  switch (when.kind) {
    case 'openedIncident':
      return moment === 'opened' && when.incident === incident.id;
    case 'openedSeverity':
      return (
        moment === 'opened' &&
        when.severities.includes(incident.severity) &&
        !hasMadeMaybe
      );
    case 'pickedCharacter':
      return (
        isPick(moment) &&
        incident.cast.some(
          ({ id, character }) => id === picked && character === when.character,
        )
      );
    case 'pickedBeside':
      return isPick(moment) && besideClue(incident, picked) !== null;
    case 'placedSomeone':
      return moment === 'placed' && told !== null;
    case 'countedHint':
      return moment === 'countedHint';
    case 'undoneNext':
      return moment === 'undoneNext';
    case 'clickedFaces':
      return moment === 'clicked' && clicks >= when.times;
    default: {
      const unhandled: never = when;
      return unhandled;
    }
  }
};

/** About whoever is picked: comes and goes with them */
export const isAboutPick = ({ when }: GhostLine): boolean =>
  when.kind === 'pickedCharacter' || when.kind === 'pickedBeside';

/**
 * Whether a line about whoever has just been picked takes the place of
 * `line`: of one that only tells something, as the next placement would. One
 * that still asks for something stays, and the other comes once it is closed
 */
export const givesWay = (line: GhostLine): boolean =>
  isAboutPick(line) ||
  line.when.kind === 'openedIncident' ||
  line.when.kind === 'placedSomeone' ||
  line.when.kind === 'clickedFaces';

/** The first line due that the player has not heard; the others wait for their next chance */
export const lineFor = (
  moment: LineMoment,
  listener: Listener,
): GhostLine | null =>
  GHOST_LINES.find(
    line => !listener.said.includes(line.id) && isDue(line, moment, listener),
  ) ?? null;
