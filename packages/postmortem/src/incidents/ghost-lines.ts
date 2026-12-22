import type { IncidentId, Severity } from '../lib/incident';

/** What brings a line up. Day One has its own words: nothing done there counts, a replay included */
export type GhostMoment =
  | { kind: 'openedIncident'; incident: IncidentId }
  /** The first incident of one of these severities */
  | { kind: 'openedSeverity'; severities: readonly Severity[] }
  | { kind: 'placedSomeone' }
  /**
   * Hint is pressed for one the result would count, so not in INC-001 and
   * not for one already counted. The line comes instead of the hint and
   * that press counts nothing: the player can still decide against it
   */
  | { kind: 'countedHint' }
  | { kind: 'marked' };

/**
 * Something the ghost says once per player, also to one who skipped Day
 * One. It floats and never blocks play
 */
export interface GhostLine {
  /** Kept in the save once said, so an id never changes */
  id: string;
  when: GhostMoment;
  say: string;
  /** How to do it, where keys and touch differ: a line of its own under `say` */
  how?: { keys: string; touch: string };
}

/** When several could be said at once, the first is, and the others wait for their next chance */
export const GHOST_LINES: readonly GhostLine[] = [
  {
    id: 'first-incident',
    when: { kind: 'openedIncident', incident: 'INC-001' },
    say: 'This one is yours. If you get stuck, ask me. Hints are free in this one.',
    how: { keys: 'H asks.', touch: 'Hint is in the bar below.' },
  },
  {
    id: 'tick',
    when: { kind: 'placedSomeone' },
    say: 'Finished with a statement? Tick it off, then you won’t read it twice.',
    how: {
      keys: 'S opens the statements, T ticks one.',
      touch: 'Tap its box.',
    },
  },
  {
    id: 'hints-count',
    when: { kind: 'countedHint' },
    say: 'I still help. But from here on, hints are counted in your result.',
  },
  {
    id: 'notes',
    when: { kind: 'openedSeverity', severities: ['SEV-2', 'SEV-1'] },
    say: 'An X isn’t enough here. Turn on Notes, pick someone, and mark where they could be.',
    how: { keys: 'N turns Notes on.', touch: 'Notes is in the bar below.' },
  },
  {
    id: 'mark',
    when: { kind: 'marked' },
    say: 'An X counts for everyone. A mark is only about one person.',
  },
];
