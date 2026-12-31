import { isPerson } from './cast';
import {
  type CastId,
  type Incident,
  type Severity,
  SEVERITIES,
} from './incident';
import {
  type MarkingRecord,
  type MarkingState,
  type MarkingStep,
  type MarkingTechnique,
  applyMarks,
  markingRank,
  markingStart,
  openSteps,
  seenLimit,
  sheetOf,
  solveByMarking,
  stepsFor,
  upTo,
} from './marking';
import { clueStatus, roomAt } from './rules';
import { findSolutions } from './solutions';
import { type Support, supportsOf, traceBack } from './trace';

/** The hardest technique a severity may ask for (puzzle-design.md, Severity) */
export const HARDEST: Record<Severity, MarkingTechnique> = {
  onboarding: 'lineLock',
  'SEV-4': 'seenByAll',
  'SEV-3': 'company',
  'SEV-2': 'groupLock',
  'SEV-1': 'whatIf',
};

/** Different places to start: a person's statements, or an empty room, that lead to a mark on the empty board */
export const MIN_OPENING = 2;
/** Marking steps the first placement needs behind it; on a SEV-4, which starts with a foothold, any placement */
export const MIN_CHAIN = 2;
export const MAX_WHAT_IFS = 2;
/** Facts held at once on the way to an X or a placement: the player has nowhere to note them */
export const MAX_HELD: Record<Severity, number> = {
  onboarding: 0,
  'SEV-4': 0,
  'SEV-3': 0,
  'SEV-2': 1,
  'SEV-1': 2,
};
/** Steps in a row with only one way on, for SEV-4 and SEV-3: three quarters or more of the drafts found for these stay within it */
const MAX_NARROW_RUN = 2;

export interface Playability {
  /** The easiest severity whose techniques finish it, or null */
  severity: Severity | null;
  /** The solve with the techniques of the stated severity */
  record: MarkingRecord;
  hardest: MarkingTechnique;
  /** Per step, how many different marks were open before it; the end, where only placements are left, is not in it */
  open: readonly number[];
  /** Places to start on the empty board, see `MIN_OPENING` */
  opening: number;
  /** Steps a placement rests on, themselves included, by index */
  needed: ReadonlySet<number>;
  /** Broken rules of the guide: empty when it can be played */
  faults: readonly string[];
  /** Worth a look, not wrong */
  notes: readonly string[];
}

const isPlacement = (step: MarkingStep) => step.marks.kind === 'place';

/** `record` is the solve at the stated severity, which is not done twice */
const severityBy = (
  incident: Incident,
  record: MarkingRecord,
): Severity | null =>
  SEVERITIES.find(
    severity =>
      (severity !== 'onboarding' || incident.board.size === 4) &&
      (severity === incident.severity
        ? record
        : solveByMarking(incident, HARDEST[severity])
      ).solved,
  ) ?? null;

export const openingOf = (incident: Incident, limit: MarkingTechnique) => {
  const leads = upTo(seenLimit(limit))
    .flatMap(technique => stepsFor(incident, markingStart(), technique))
    .flatMap(({ because, marks }): (CastId | number | null)[] => {
      if (marks.kind === 'narrow') return [];
      if (because.kind === 'person' && because.clues.length > 0)
        return [because.member];
      return because.kind === 'room' ? [because.clue] : [];
    });
  return new Set(leads).size;
};

/** Marking steps the first placement rests on */
export const chainOf = (
  incident: Incident,
  steps: readonly MarkingStep[],
): number => {
  const first = steps.findIndex(isPlacement);
  if (first < 0) return 0;
  const supports = supportsOf(incident, steps.slice(0, first + 1));
  return traceBack(supports, [first]).steps.size - 1;
};

/** Marking steps the placement with the most of them rests on */
export const longestChainOf = (
  incident: Incident,
  steps: readonly MarkingStep[],
): number => {
  const supports = supportsOf(incident, steps);
  return Math.max(
    0,
    ...steps.flatMap((step, i) =>
      isPlacement(step)
        ? [
            [...traceBack(supports, [i]).steps].filter(
              other => !isPlacement(steps[other]!),
            ).length,
          ]
        : [],
    ),
  );
};

/** What the placements of a solve rest on: every statement and step it needs */
export const neededFor = (
  incident: Incident,
  steps: readonly MarkingStep[],
): Support =>
  traceBack(
    supportsOf(incident, steps),
    steps.flatMap((step, i) => (isPlacement(step) ? [i] : [])),
  );

const openAlong = (
  incident: Incident,
  steps: readonly MarkingStep[],
  limit: MarkingTechnique,
) => {
  const end = steps.findLastIndex(step => !isPlacement(step)) + 1;
  let state: MarkingState = markingStart();
  return steps.slice(0, end).map(step => {
    const open = openSteps(incident, state, seenLimit(limit));
    state = applyMarks(state, step.marks);
    return open;
  });
};

/** The most steps in a row that leave a single way on */
export const narrowRunOf = (open: readonly number[]): number => {
  let longest = 0;
  let run = 0;
  for (const ways of open) {
    run = ways < 2 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
};

/** The most facts in a row before an X or a placement */
export const heldAtOnce = (steps: readonly MarkingStep[]): number => {
  let most = 0;
  let held = 0;
  for (const { marks } of steps) {
    held = marks.kind === 'narrow' ? held + 1 : 0;
    most = Math.max(most, held);
  }
  return most;
};

/** The target's and the culprit's own statements put both in the same room, before anything is worked out */
const shownTogether = (incident: Incident): boolean => {
  const { direct } = sheetOf(incident);
  const rooms = [incident.target, incident.culprit].flatMap(id =>
    direct.get(id)!.cells.map(cell => roomAt(incident.board, cell)),
  );
  return new Set(rooms).size === 1;
};

/** Boards compared for the second reading of "alone"; more than this counts as unclear */
const READINGS = 500;

/**
 * "Alone" includes a target object, which a player may not count as
 * company. Fine as long as that reading leads to the same board
 */
const aloneIsClear = (incident: Incident): boolean => {
  const { clues, cast, target } = incident;
  const { character } = cast.find(({ id }) => id === target)!;
  const alone = clues.filter(
    clue => clue.type === 'alone' || clue.type === 'aloneWith',
  );
  if (isPerson(character) || alone.length === 0) return true;
  const others = {
    ...incident,
    clues: clues.filter(
      clue => clue.type !== 'alone' && clue.type !== 'aloneWith',
    ),
  };
  const boards = findSolutions(others, READINGS);
  if (boards.length === READINGS) return false;
  const loosely = boards.filter(placements => {
    const people = new Map(placements);
    people.delete(target);
    return alone.every(clue => clueStatus(incident, clue, people) !== 'broken');
  });
  return loosely.length === 1;
};

const quoted = (incident: Incident, i: number) =>
  `clues[${i}] "${incident.clues[i]!.text}"`;

const notesFor = (
  incident: Incident,
  used: ReadonlySet<number>,
  limit: MarkingTechnique,
) => {
  const notes: string[] = [];
  incident.clues.forEach((_, i) => {
    if (!used.has(i)) return;
    const without = {
      ...incident,
      clues: incident.clues.filter((_clue, other) => other !== i),
    };
    if (solveByMarking(without, limit).solved)
      notes.push(`${quoted(incident, i)}: the solve finishes without it`);
  });
  return notes;
};

/** The easy severities start with someone to place, so the first move is never a search for an X */
export const needsFoothold = (severity: Severity) =>
  severity === 'onboarding' || severity === 'SEV-4';

/**
 * People one statement alone leaves a single cell. A target object doesn't
 * count: that it never stands on a chair is nothing the player is told
 */
export const footholdsOf = (incident: Incident): CastId[] => {
  const people = incident.cast.filter(({ character }) => isPerson(character));
  return people
    .map(({ id }) => id)
    .filter(id =>
      incident.clues.some(
        clue =>
          clue.subject === id &&
          sheetOf({ ...incident, clues: [clue] }).direct.get(id)!.cells
            .length === 1,
      ),
    );
};

/** One cell left by their own statements on the empty board */
export const fromOwnStatement = (incident: Incident): CastId[] =>
  [...sheetOf(incident).direct]
    .filter(([, { cells }]) => cells.length === 1)
    .map(([id]) => id);

/**
 * The hard rules of docs/postmortem/puzzle-design.md, for a sound incident
 * (`soundness`): can it be solved by looking and marking, and does it feel
 * like a chain
 */
export const playability = (incident: Incident): Playability => {
  const { severity: stated, cast } = incident;
  const limit = HARDEST[stated];
  const record = solveByMarking(incident, limit);
  const { steps, solved } = record;
  const placements = steps.flatMap((step, i) => (isPlacement(step) ? [i] : []));
  const { clues: used, steps: needed } = neededFor(incident, steps);
  const severity = severityBy(incident, record);
  const opening = openingOf(incident, limit);
  const faults: string[] = [];

  if (!solved)
    faults.push(
      `solve: stuck with ${placements.length} of ${cast.length} placed, with the techniques of ${stated}`,
    );
  else {
    if (severity !== stated)
      faults.push(`severity: rates ${severity}, the file says ${stated}`);
    incident.clues.forEach((_, i) => {
      if (!used.has(i))
        faults.push(
          `${quoted(incident, i)}: never used, no placement rests on it`,
        );
    });
  }
  if (opening < MIN_OPENING)
    faults.push(
      `opening: ${opening} places to start on the empty board, at least ${MIN_OPENING}`,
    );
  if (stated !== 'onboarding' && shownTogether(incident))
    faults.push(
      'culprit: their own statement and the target’s put both in one room',
    );
  if (!aloneIsClear(incident))
    faults.push(
      'alone: a player who does not count the target as company gets another board',
    );
  const own = fromOwnStatement(incident);
  if (own.length > cast.length / 2)
    faults.push(
      `chain: ${own.join(', ')} can be placed from their own statement, at most half the cast`,
    );
  if (needsFoothold(stated) && footholdsOf(incident).length === 0)
    faults.push(
      'foothold: no person can be placed from a single statement on the empty board',
    );
  if (stated === 'SEV-4' && placements.length > 0) {
    const chain = longestChainOf(incident, steps);
    if (chain < MIN_CHAIN)
      faults.push(
        `chain: no placement rests on more than ${chain} marking steps, at least ${MIN_CHAIN}`,
      );
  }
  if (!needsFoothold(stated) && placements.length > 0) {
    const chain = chainOf(incident, steps);
    if (chain < MIN_CHAIN)
      faults.push(
        `chain: the first placement rests on ${chain} marking steps, at least ${MIN_CHAIN}`,
      );
  }
  const open = openAlong(incident, steps, limit);
  const narrow = narrowRunOf(open);
  if ((stated === 'SEV-4' || stated === 'SEV-3') && narrow > MAX_NARROW_RUN)
    faults.push(
      `dead stretch: ${narrow} steps in a row with one way on, at most ${MAX_NARROW_RUN}`,
    );
  const held = heldAtOnce(steps);
  if (held > MAX_HELD[stated])
    faults.push(
      `facts: ${held} to keep in mind at once, at most ${MAX_HELD[stated]}`,
    );
  const whatIfs = steps.filter(step => step.technique === 'whatIf').length;
  if (whatIfs > MAX_WHAT_IFS)
    faults.push(`what if: ${whatIfs} needed, at most ${MAX_WHAT_IFS}`);

  let notes: string[] | undefined;
  return {
    severity,
    record,
    hardest: steps.reduce<MarkingTechnique>(
      (worst, { technique }) =>
        markingRank(technique) > markingRank(worst) ? technique : worst,
      'read',
    ),
    open,
    opening,
    needed,
    faults,
    get notes() {
      return (notes ??= solved ? notesFor(incident, used, limit) : []);
    },
  };
};
