import { GHOST_LINES, type GhostLine } from '../incidents/ghost-lines';
import type { Incident } from '../lib/incident';

/** What just happened on a board after Day One */
export type LineMoment = 'opened' | 'placed' | 'countedHint' | 'undoneNext';

export interface Listener {
  incident: Pick<Incident, 'id' | 'severity'>;
  /** Ids of the lines said before */
  said: readonly string[];
  hasMadeMaybe: boolean;
}

const isDue = (
  { when }: GhostLine,
  moment: LineMoment,
  { incident, hasMadeMaybe }: Listener,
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
    case 'placedSomeone':
      return moment === 'placed';
    case 'countedHint':
      return moment === 'countedHint';
    case 'undoneNext':
      return moment === 'undoneNext';
    default: {
      const unhandled: never = when;
      return unhandled;
    }
  }
};

/** The first line due that the player has not heard; the others wait for their next chance */
export const lineFor = (
  moment: LineMoment,
  listener: Listener,
): GhostLine | null =>
  GHOST_LINES.find(
    line => !listener.said.includes(line.id) && isDue(line, moment, listener),
  ) ?? null;
