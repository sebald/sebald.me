import { type Incident, type IncidentId, SEVERITIES } from './incident';
import { type BoardState, emptyBoard } from './play';
import {
  type IncidentProgress,
  type Run,
  type Save,
  type SavedBoard,
  toSaved,
} from './save';

export const DAY_ONE: IncidentId = 'INC-000';

/** The first real incident: every other one opens once it is resolved */
export const FIRST: IncidentId = 'INC-001';

/** What the list needs of an incident */
export type Listed = Pick<Incident, 'id' | 'severity'>;

export type IncidentStatus = 'locked' | 'open' | 'resolved';

type Current = NonNullable<IncidentProgress['current']>;

const progressOf = (save: Save, id: IncidentId): IncidentProgress =>
  save.incidents[id] ?? { current: null, best: null };

const isResolved = (save: Save, id: IncidentId) =>
  progressOf(save, id).best !== null;

/** The ending plays in full for the first two incidents a player solves, not when one is played again */
export const endsInFull = (save: Save, id: IncidentId) =>
  !isResolved(save, id) &&
  Object.values(save.incidents).filter(progress => progress?.best).length < 2;

export const onboarded = (save: Save) =>
  save.onboarding.skipped || isResolved(save, DAY_ONE);

/** `unlocked` opens every incident (the drafts) */
export const statusOf = (
  save: Save,
  id: IncidentId,
  unlocked = false,
): IncidentStatus => {
  if (isResolved(save, id)) return 'resolved';
  if (unlocked || id === DAY_ONE) return 'open';
  if (id === FIRST) return onboarded(save) ? 'open' : 'locked';
  return isResolved(save, FIRST) ? 'open' : 'locked';
};

export const inProgress = (save: Save, id: IncidentId) =>
  progressOf(save, id).current !== null;

/** By severity, easiest first; within one, by id */
export const listed = <T extends Listed>(incidents: readonly T[]): T[] =>
  incidents.toSorted(
    (a, b) =>
      SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );

/**
 * The first open incident as hard as the one solved last, or harder; with
 * none left, or none solved, the easiest. Day One not once skipped
 */
export const nextUp = <T extends Listed>(
  save: Save,
  incidents: readonly T[],
  unlocked = false,
): T | null => {
  const open = listed(incidents).filter(
    ({ id }) =>
      statusOf(save, id, unlocked) === 'open' &&
      !(id === DAY_ONE && save.onboarding.skipped),
  );
  const level = ({ severity }: Listed) => SEVERITIES.indexOf(severity);
  const solved = incidents.find(({ id }) => id === save.solvedLast);
  return (
    (solved && open.find(incident => level(incident) >= level(solved))) ??
    open[0] ??
    null
  );
};

/** Every incident resolved; Day One may have been skipped instead */
export const isComplete = (save: Save, incidents: readonly Listed[]) =>
  incidents.length > 0 && nextUp(save, incidents) === null;

export interface ContinueTarget {
  id: IncidentId;
  /** Its board in progress, rather than a fresh start from the briefing */
  resume: boolean;
}

/**
 * The incident played last while its board is in progress, or any board
 * in progress, or else the next up; null once everything is resolved
 */
export const continueTarget = (
  save: Save,
  incidents: readonly Listed[],
): ContinueTarget | null => {
  const ids = listed(incidents).map(({ id }) => id);
  const playing =
    save.last !== null && ids.includes(save.last) && inProgress(save, save.last)
      ? save.last
      : ids.find(id => inProgress(save, id));
  if (playing) return { id: playing, resume: true };
  const next = nextUp(save, incidents);
  return next && { id: next.id, resume: false };
};

const withProgress = (
  save: Save,
  id: IncidentId,
  progress: IncidentProgress,
): Save => ({ ...save, incidents: { ...save.incidents, [id]: progress } });

const withCurrent = (
  save: Save,
  id: IncidentId,
  change: (current: Current) => Current,
): Save => {
  const progress = progressOf(save, id);
  if (!progress.current) return save;
  return withProgress(save, id, {
    ...progress,
    current: change(progress.current),
  });
};

const blank = (): SavedBoard => toSaved(emptyBoard());

/** Day One's ghost follows its board: an empty one starts it over */
const withFreshGhost = (save: Save, id: IncidentId): Save =>
  id === DAY_ONE
    ? { ...save, onboarding: { ...save.onboarding, beats: 0 } }
    : save;

/**
 * A fresh run on an empty board, replacing any in progress; Day One's
 * ghost starts over with it. A locked incident does not start
 */
export const startIncident = (
  save: Save,
  id: IncidentId,
  unlocked = false,
): Save => {
  if (statusOf(save, id, unlocked) === 'locked') return save;
  const started: Save = {
    ...withProgress(save, id, {
      ...progressOf(save, id),
      current: {
        timeMs: 0,
        hints: 0,
        rejected: 0,
        misses: 0,
        board: blank(),
        hinted: [],
        missed: [],
      },
    }),
    last: id,
  };
  return withFreshGhost(started, id);
};

/** How many of Day One's beats are done; the ghost only moves forward */
export const advanceBeats = (save: Save, done: number): Save =>
  done > save.onboarding.beats
    ? { ...save, onboarding: { ...save.onboarding, beats: done } }
    : save;

/** The board cleared; time and what was counted stay, as the spec's reset says */
export const restartIncident = (save: Save, id: IncidentId): Save =>
  inProgress(save, id)
    ? withFreshGhost(
        {
          ...withCurrent(save, id, current => ({ ...current, board: blank() })),
          last: id,
        },
        id,
      )
    : startIncident(save, id);

export const keepBoard = (
  save: Save,
  id: IncidentId,
  board: BoardState,
): Save =>
  withCurrent(save, id, current => ({ ...current, board: toSaved(board) }));

/** Time on the hidden clock, which runs only while the board is on show */
export const playFor = (save: Save, id: IncidentId, ms: number): Save =>
  // NaN or Infinity would be written as null and fail the next read, losing the whole save
  Number.isFinite(ms) && ms > 0
    ? withCurrent(save, id, current => ({
        ...current,
        timeMs: current.timeMs + Math.round(ms),
      }))
    : save;

/** Hints are free in Day One and the yoghurt: the card counts them from INC-002 on */
export const hintsCount = (id: IncidentId) => id !== DAY_ONE && id !== FIRST;

/** Once per hint (`shownHintKey`), however often it is asked for */
export const countHint = (save: Save, id: IncidentId, hint: string): Save =>
  progressOf(save, id).current?.hinted.includes(hint)
    ? save
    : withCurrent(save, id, current => ({
        ...current,
        hints: current.hints + 1,
        hinted: [...current.hinted, hint],
      }));

/** Whether asking for this hint would add to the result: not where hints are free, nor for one counted already */
export const wouldCountHint = (
  save: Save,
  id: IncidentId,
  hint: string,
): boolean =>
  hintsCount(id) && !progressOf(save, id).current?.hinted.includes(hint);

/** One of the ghost's lines, said once per player */
export const keepSaid = (save: Save, line: string): Save =>
  save.said.includes(line) ? save : { ...save, said: [...save.said, line] };

/** On any board in progress */
export const hasMadeMaybe = ({ incidents }: Save): boolean =>
  Object.values<IncidentProgress | undefined>(incidents).some(progress =>
    Object.values<readonly unknown[]>(
      progress?.current?.board.marks ?? {},
    ).some(cells => cells.length > 0),
  );

export const countRejection = (save: Save, id: IncidentId): Save =>
  withCurrent(save, id, current => ({
    ...current,
    rejected: current.rejected + 1,
  }));

/** Day One only teaches: a full board that does not fit costs nothing there */
export const missesCount = (id: IncidentId) => id !== DAY_ONE;

/** Who stands where, whatever the order they were placed in */
const arrangementKey = (board: BoardState) =>
  JSON.stringify(
    [...board.placements].toSorted(([a], [b]) => (a < b ? -1 : 1)),
  );

/** A full board that does not fit, once per arrangement: Undo and Redo pass by it for free */
export const countMiss = (
  save: Save,
  id: IncidentId,
  board: BoardState,
): Save => {
  const key = arrangementKey(board);
  if (!missesCount(id) || progressOf(save, id).current?.missed.includes(key))
    return save;
  return withCurrent(save, id, current => ({
    ...current,
    misses: current.misses + 1,
    missed: [...current.missed, key],
  }));
};

/** Fewer hints where they count, then faster; a tie keeps the old best */
const better = (id: IncidentId, run: Run, best: Run | null): boolean => {
  if (best === null) return true;
  if (hintsCount(id) && run.hints !== best.hints) return run.hints < best.hints;
  return run.timeMs < best.timeMs;
};

export interface Resolution {
  save: Save;
  /** The run just finished, for the result screen, whether or not it is the best */
  run: Run;
  best: boolean;
}

/** Ends the run in play; it becomes the best run when it beats the last best */
export const resolveIncident = (
  save: Save,
  id: IncidentId,
): Resolution | null => {
  const { current, best } = progressOf(save, id);
  if (!current) return null;
  const { board: _board, hinted: _hinted, missed: _missed, ...run } = current;
  const isBest = better(id, run, best);
  return {
    save: {
      ...withProgress(save, id, { current: null, best: isBest ? run : best }),
      // Day One only teaches: solved late, it does not lead back to the easiest
      solvedLast: best === null && id !== DAY_ONE ? id : save.solvedLast,
    },
    run,
    best: isBest,
  };
};

/** Day One's board goes with it: it is replayed fresh from the list */
export const skipOnboarding = (save: Save): Save => {
  const skipped: Save = {
    ...save,
    onboarding: { ...save.onboarding, skipped: true },
  };
  const progress = progressOf(save, DAY_ONE);
  if (!progress.current) return skipped;
  return {
    ...withProgress(skipped, DAY_ONE, { ...progress, current: null }),
    last: save.last === DAY_ONE ? null : save.last,
  };
};

/** Anything played or decided yet: a returning player */
export const hasProgress = (save: Save) =>
  save.onboarding.skipped ||
  save.onboarding.beats > 0 ||
  Object.keys(save.incidents).length > 0;
