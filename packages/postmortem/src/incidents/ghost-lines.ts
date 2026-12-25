import type { IncidentId, Severity } from '../lib/incident';

/** What brings a line up. Day One has its own words: nothing done there counts, a replay included */
export type GhostMoment =
  | { kind: 'openedIncident'; incident: IncidentId }
  /**
   * The first incident of one of these severities, while someone is
   * picked. Not for a player who has already made a maybe
   */
  | { kind: 'openedSeverity'; severities: readonly Severity[] }
  | { kind: 'placedSomeone' }
  /**
   * Someone is picked, by the player or the game, whose statement puts
   * them beside a piece of furniture, or not beside one
   */
  | { kind: 'pickedBeside' }
  /**
   * Hint is pressed for one the result would count, so not in INC-001 and
   * not for one already counted. The line comes instead of the hint and
   * that press counts nothing: the player can still decide against it
   */
  | { kind: 'countedHint' }
  /**
   * Undo of a placement that followed right on another, of the one the
   * game had picked by itself: the player probably meant to move the
   * first, which is who `{name}` is
   */
  | { kind: 'undoneNext' }
  /**
   * So many times in one incident a mouse picked someone by their face,
   * and no number key was pressed in it. `{name}` is who was picked last
   */
  | { kind: 'clickedFaces'; times: number };

/**
 * Something the ghost says once per player, also to one who skipped Day
 * One. It floats and never blocks play
 */
export interface GhostLine {
  /** Kept in the save once said, so an id never changes */
  id: string;
  when: GhostMoment;
  /** `{name}` is who it is about, whoever is picked unless `when` says otherwise, as statements name them, and `{key}` their number: `sayTo` fills both in */
  say: string;
  /** How to do it, where keys and touch differ: a line of its own under `say` */
  how?: { keys: string; touch: string };
  /** Its words where the player leaves the ticking to the game (Options): the same line, so only one of the two is ever said */
  whenTickedOff?: Required<Pick<GhostLine, 'say' | 'how'>>;
}

/** The line in the words that fit the player's options */
export const inWords = (line: GhostLine, ticksOff: boolean): GhostLine =>
  ticksOff && line.whenTickedOff ? { ...line, ...line.whenTickedOff } : line;

/** `who` is null while nobody is picked, for a line about nobody */
export const sayTo = (
  { say }: GhostLine,
  who: { name: string; key: number } | null,
) =>
  say
    .replaceAll('{name}', who?.name ?? '')
    .replaceAll('{key}', String(who?.key ?? ''));

/** When several could be said at once, the first is, and the others wait for their next chance */
export const GHOST_LINES: readonly GhostLine[] = [
  {
    id: 'first-incident',
    when: { kind: 'openedIncident', incident: 'INC-001' },
    say: 'This one is yours. If you get stuck, ask me. Hints are free in this one.',
    how: { keys: 'H asks.', touch: 'Hint is in the bar below.' },
  },
  {
    id: 'beside',
    when: { kind: 'pickedBeside' },
    say: '“Beside” means directly left, right, above or below. Sitting counts. So would floating.',
  },
  {
    id: 'tick',
    when: { kind: 'placedSomeone' },
    say: 'Finished with a statement? Tick it off, then you won’t read it twice.',
    how: {
      keys: 'S opens the statements, T ticks one.',
      touch: 'Tap its box.',
    },
    whenTickedOff: {
      say: 'I tick off most statements once everyone in them has a place. Options can stop me.',
      how: {
        keys: 'S opens the statements, T ticks one by hand.',
        touch: 'To tick by hand, tap a box.',
      },
    },
  },
  {
    id: 'hints-count',
    when: { kind: 'countedHint' },
    say: 'I still help. But from here on, hints are counted in your result.',
  },
  {
    id: 'maybe',
    when: { kind: 'openedSeverity', severities: ['SEV-2', 'SEV-1'] },
    say: 'Not sure? Tap {name} again.',
  },
  {
    id: 'move-first',
    when: { kind: 'undoneNext' },
    say: 'To move {name}, pick {name} first.',
  },
  {
    id: 'number-keys',
    when: { kind: 'clickedFaces', times: 4 },
    say: 'The numbers are keys, by the way. {key} picks {name}.',
  },
];
