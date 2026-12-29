import * as z from 'zod/mini';

import type { Position } from './board';
import { checkPlacement } from './engine';
import {
  type CastId,
  CastIdSchema,
  type Incident,
  IncidentIdSchema,
} from './incident';
import { type BoardState, emptyBoard } from './play';
import { blockingAt, refusingAt } from './rules';
import { type KeyValueStorage, readJson, writeJson } from './storage';
import { reopened } from './tick-off';

export const SAVE_KEY = 'postmortem';

/** Drafts are played before they ship, so their progress is kept apart */
export const DRAFTS_SAVE_KEY = 'postmortem:drafts';

export const SAVE_VERSION = 7;

const PositionSchema = z.readonly(
  z.tuple([z.int().check(z.minimum(1)), z.int().check(z.minimum(1))]),
);

const count = z.int().check(z.minimum(0));

/** The board in progress as JSON. Undo history is not kept */
const SavedBoardSchema = z.object({
  placements: z.record(CastIdSchema, PositionSchema),
  crossed: z.array(PositionSchema),
  marks: z.record(CastIdSchema, z.array(PositionSchema)),
  ticked: z.array(count),
  /** Those that ticked themselves; a board from before has only the player's own */
  selfTicked: z._default(z.array(count), []),
});

export type SavedBoard = z.infer<typeof SavedBoardSchema>;

const RunSchema = z.object({
  timeMs: count,
  hints: count,
  rejected: count,
  /** Full boards that did not fit, each arrangement once; saves from before have none */
  misses: z._default(count, 0),
});

/** `rejected` counts wrong guesses: saves already carry that name */
export type Run = z.infer<typeof RunSchema>;

const IncidentProgressSchema = z.object({
  /** The attempt in play; null when none is, or the last one resolved */
  current: z.nullable(
    z.extend(RunSchema, {
      board: SavedBoardSchema,
      /** The hints counted so far (`shownHintKey`), so asking for one again is free */
      hinted: z._default(z.array(z.string()), []),
      /** The arrangements counted in `misses` (`arrangementKey`), so one made again is not a new one */
      missed: z._default(z.array(z.string()), []),
    }),
  ),
  /** The best resolved run (`better`); resolved when not null */
  best: z.nullable(RunSchema),
});

export type IncidentProgress = z.infer<typeof IncidentProgressSchema>;

export const SaveSchema = z.object({
  version: z.literal(SAVE_VERSION),
  /**
   * Day One's ghost. It is done when INC-000 is resolved (its `best`), so
   * only skipping and how far the ghost got are kept here
   */
  onboarding: z.object({
    skipped: z.boolean(),
    /** How many beats are done, in order (`DAY_ONE_BEATS`) */
    beats: count,
  }),
  incidents: z.partialRecord(IncidentIdSchema, IncidentProgressSchema),
  /** The incident played last, which Continue opens while its board is in progress */
  last: z._default(z.nullable(IncidentIdSchema), null),
  /**
   * The incident solved last for the first time, never Day One: the next one
   * is as hard, or harder (`nextUp`). Saves from before have none
   */
  solvedLast: z._default(z.nullable(IncidentIdSchema), null),
  /** The ghost's lines already said (`GHOST_LINES`): each comes once per player */
  said: z._default(z.array(z.string()), []),
});

export type Save = z.infer<typeof SaveSchema>;

interface VersionOne {
  onboarding?: { skipped?: unknown };
  incidents?: Record<string, { current: unknown } | undefined>;
}

/** For a version in which Day One got other steps (in 2 another board, too): one left half done starts over, a best run stays */
const dayOneOver =
  (version: number) =>
  ({ onboarding, incidents, ...save }: VersionOne) => ({
    ...save,
    version,
    onboarding: { skipped: onboarding?.skipped, beats: 0 },
    incidents: incidents?.['INC-000']
      ? {
          ...incidents,
          'INC-000': { ...incidents['INC-000'], current: null },
        }
      : incidents,
  });

interface NumberedAnew {
  incidents?: Record<string, unknown>;
  last?: unknown;
  solvedLast?: unknown;
}

/**
 * For a version in which the incidents got new boards: a run or a best time
 * would stand on one it was not played on, so only Day One keeps its progress
 */
const incidentsAnew =
  (version: number) =>
  ({ incidents, last, ...save }: NumberedAnew) => ({
    ...save,
    version,
    incidents: incidents?.['INC-000']
      ? { 'INC-000': incidents['INC-000'] }
      : {},
    last: last === 'INC-000' ? last : null,
  });

/** These incidents got new statements, so what was played there is over; the rest stays */
const statementsAnew =
  (version: number, anew: readonly string[]) =>
  ({ incidents, last, ...save }: NumberedAnew) => ({
    ...save,
    version,
    incidents: Object.fromEntries(
      Object.entries(incidents ?? {}).filter(([id]) => !anew.includes(id)),
    ),
    last: typeof last === 'string' && anew.includes(last) ? null : last,
  });

/**
 * For a version in which only the numbers are new: all progress moves along.
 * `order` has the old numbers in their new order, from INC-001 on; one that
 * is not in it stays, as Day One's does
 */
const numbersAnew = (version: number, order: readonly number[]) => {
  const renumbered = (id: unknown) => {
    const at = typeof id === 'string' ? order.indexOf(Number(id.slice(4))) : -1;
    return at < 0 ? id : `INC-${String(at + 1).padStart(3, '0')}`;
  };
  return ({ incidents, last, solvedLast, ...save }: NumberedAnew) => ({
    ...save,
    version,
    incidents: Object.fromEntries(
      Object.entries(incidents ?? {}).map(([id, progress]) => [
        renumbered(id),
        progress,
      ]),
    ),
    last: renumbered(last),
    solvedLast: renumbered(solvedLast),
  });
};

/**
 * Lifts a save of version `n` to `n + 1`. Every new version adds one
 * with a test: what still holds is carried over, never the whole save dropped
 */
export type Migration = (previous: unknown) => unknown;

// Every id and number in here is from its version's time and never follows a new one
export const MIGRATIONS: Partial<Record<number, Migration>> = {
  1: previous => dayOneOver(2)(previous as VersionOne),
  2: previous => incidentsAnew(3)(previous as NumberedAnew),
  3: previous =>
    statementsAnew(4, ['INC-010', 'INC-011', 'INC-021', 'INC-045'])(
      previous as NumberedAnew,
    ),
  4: previous =>
    statementsAnew(5, ['INC-039', 'INC-050'])(previous as NumberedAnew),
  5: previous =>
    // prettier-ignore
    numbersAnew(6, [
      1, 14, 13, 12, 2, 28, 3, 34, 41, 23,
      6, 16, 46, 25, 35, 40, 36, 17, 5, 15, 29, 22, 47, 30, 24, 4,
      42, 9, 18, 19, 8, 7, 37, 44, 32, 31, 49, 26, 33, 39, 48, 43,
      20, 10, 11, 38, 21, 27, 45, 50,
    ])(previous as NumberedAnew),
  6: previous => dayOneOver(7)(previous as VersionOne),
};

export const emptySave = (): Save => ({
  version: SAVE_VERSION,
  onboarding: { skipped: false, beats: 0 },
  incidents: {},
  last: null,
  solvedLast: null,
  said: [],
});

const versionOf = (data: unknown): number | null =>
  typeof data === 'object' &&
  data !== null &&
  'version' in data &&
  typeof data.version === 'number'
    ? data.version
    : null;

/**
 * A stored save, migrated to this version and checked; anything
 * unreadable is a fresh save, so a broken one never stops the game
 */
export const parseSave = (raw: string | null): Save => {
  if (!raw) return emptySave();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptySave();
  }
  for (
    let version = versionOf(data);
    version !== null && version < SAVE_VERSION;
  ) {
    const migrate = MIGRATIONS[version];
    if (!migrate) return emptySave();
    data = migrate(data);
    const next = versionOf(data);
    if (next === null || next <= version) return emptySave();
    version = next;
  }
  const parsed = SaveSchema.safeParse(data);
  return parsed.success ? parsed.data : emptySave();
};

export const loadSave = (storage?: KeyValueStorage, key = SAVE_KEY): Save =>
  readJson(key, parseSave, emptySave(), storage);

export const writeSave = (
  save: Save,
  storage?: KeyValueStorage,
  key = SAVE_KEY,
): void => writeJson(key, save, storage);

export const toSaved = (board: BoardState): SavedBoard => ({
  placements: Object.fromEntries(board.placements) as SavedBoard['placements'],
  crossed: [...board.crossed],
  marks: Object.fromEntries(
    [...board.marks].map(([id, cells]) => [id, [...cells]]),
  ) as SavedBoard['marks'],
  ticked: [...board.ticked],
  selfTicked: [...board.selfTicked],
});

/**
 * A saved board for this incident, keeping only what its rules still
 * allow: a hand edit after the save may have changed the cast, board or
 * clues. Of two people who now clash the first one placed stays
 */
export const fromSaved = (
  incident: Incident,
  saved: SavedBoard,
): BoardState => {
  const cast = new Set<string>(incident.cast.map(member => member.id));
  const size = incident.board.size;
  const onBoard = ([row, column]: Position) => row <= size && column <= size;
  const members = <T>(entries: Record<string, T>) =>
    Object.entries(entries).flatMap(([id, value]) =>
      cast.has(id) ? [[CastIdSchema.parse(id), value] as const] : [],
    );
  const placements = new Map<CastId, Position>();
  for (const [member, position] of members(saved.placements)) {
    const board = { ...emptyBoard(), placements };
    if (
      onBoard(position) &&
      checkPlacement({ incident, board, member, position }).ok
    )
      placements.set(member, position);
  }
  const isClue = (clue: number) => clue < incident.clues.length;
  const ticked = saved.ticked.filter(isClue);
  const selfTicked = saved.selfTicked.filter(clue => ticked.includes(clue));
  // Whoever is dropped takes along the ticks that came by themselves; those by hand stay
  return reopened(incident, {
    placements,
    crossed: saved.crossed.filter(
      cell => onBoard(cell) && !blockingAt(incident.board, cell),
    ),
    marks: new Map(
      members(saved.marks).map(([member, cells]) => [
        member,
        cells.filter(
          cell => onBoard(cell) && !refusingAt(incident, member, cell),
        ),
      ]),
    ),
    ticked: new Set(ticked),
    selfTicked: new Set(selfTicked),
  });
};
