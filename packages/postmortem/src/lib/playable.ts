import type { CastId, Incident, Severity } from './incident';
import {
  type MarkingRecord,
  type MarkingState,
  type MarkingStep,
  type MarkingTechnique,
  applyMarks,
  markingRank,
  markingStart,
  openSteps,
  sheetOf,
  solveByMarking,
  stepsFor,
  MARKING_TECHNIQUES,
} from './marking';
import { supportsOf, traceBack } from './trace';

/** The hardest technique a severity may ask for (puzzle-design.md, Severity) */
export const HARDEST: Record<Severity, MarkingTechnique> = {
  onboarding: 'lineLock',
  'SEV-4': 'seenByAll',
  'SEV-3': 'relation',
  'SEV-2': 'groupLock',
  'SEV-1': 'whatIf',
};

const LADDER = ['onboarding', 'SEV-4', 'SEV-3', 'SEV-2', 'SEV-1'] as const;

/** Different places to start: a person's statements, or an empty room, that lead to a mark on the empty board */
export const MIN_OPENING = 2;
/** Marking steps the first placement needs behind it */
export const MIN_CHAIN = 2;
export const MAX_WHAT_IFS = 2;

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
  /** Steps that something later rests on, by index */
  needed: ReadonlySet<number>;
  /** Broken rules of the guide: empty when it can be played */
  faults: readonly string[];
  /** Worth a look, not wrong */
  notes: readonly string[];
}

const isPlacement = (step: MarkingStep) => step.marks.kind === 'place';

/** Without "what if": those are looked for only once nothing else is left */
const seenLimit = (limit: MarkingTechnique): MarkingTechnique =>
  limit === 'whatIf' ? 'groupLock' : limit;

const severityBy = (incident: Incident): Severity | null =>
  LADDER.find(
    severity =>
      (severity !== 'onboarding' || incident.board.size === 4) &&
      solveByMarking(incident, HARDEST[severity]).solved,
  ) ?? null;

const openingOf = (incident: Incident, limit: MarkingTechnique) => {
  const techniques = MARKING_TECHNIQUES.slice(
    0,
    markingRank(seenLimit(limit)) + 1,
  );
  const leads = techniques
    .flatMap(technique => stepsFor(incident, markingStart(), technique))
    .flatMap(({ because, marks }): (CastId | number | null)[] => {
      if (marks.kind === 'narrow') return [];
      if (because.kind === 'person' && because.clues.length > 0)
        return [because.member];
      return because.kind === 'room' ? [because.clue] : [];
    });
  return new Set(leads).size;
};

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

const quoted = (incident: Incident, i: number) =>
  `clues[${i}] "${incident.clues[i]!.text}"`;

/** One cell left by their own statements on the empty board */
const fromOwnStatement = (incident: Incident): CastId[] =>
  [...sheetOf(incident).direct]
    .filter(([, { cells }]) => cells.length === 1)
    .map(([id]) => id);

/**
 * The hard rules of docs/postmortem/puzzle-design.md, for an incident
 * `validate` finds sound: can it be solved by looking and marking, and
 * does it feel like a chain
 */
export const playability = (incident: Incident): Playability => {
  const { severity: stated, cast } = incident;
  const limit = HARDEST[stated];
  const record = solveByMarking(incident, limit);
  const { steps, solved } = record;
  const supports = supportsOf(incident, steps);
  const placements = steps.flatMap((step, i) => (isPlacement(step) ? [i] : []));
  const { clues: used, steps: needed } = traceBack(supports, placements);
  const severity = severityBy(incident);
  const opening = openingOf(incident, limit);
  const faults: string[] = [];
  const notes: string[] = [];

  if (!solved)
    faults.push(
      `solve: stuck with ${placements.length} of ${cast.length} placed, with the techniques of ${stated}`,
    );
  else {
    if (severity !== stated)
      faults.push(`severity: rates ${severity}, the file says ${stated}`);
    incident.clues.forEach((_, i) => {
      if (!used.has(i)) {
        faults.push(
          `${quoted(incident, i)}: never used, no placement rests on it`,
        );
        return;
      }
      const without = {
        ...incident,
        clues: incident.clues.filter((_clue, other) => other !== i),
      };
      if (solveByMarking(without, limit).solved)
        notes.push(`${quoted(incident, i)}: the solve finishes without it`);
    });
  }
  if (opening < MIN_OPENING)
    faults.push(
      `opening: ${opening} places to start on the empty board, at least ${MIN_OPENING}`,
    );
  const own = fromOwnStatement(incident);
  if (own.length > cast.length / 2)
    faults.push(
      `chain: ${own.join(', ')} can be placed from their own statement, at most half the cast`,
    );
  if (stated !== 'onboarding' && placements.length > 0) {
    const chain = [...traceBack(supports, [placements[0]!]).steps].length - 1;
    if (chain < MIN_CHAIN)
      faults.push(
        `chain: the first placement rests on ${chain} marking steps, at least ${MIN_CHAIN}`,
      );
  }
  const whatIfs = steps.filter(step => step.technique === 'whatIf').length;
  if (whatIfs > MAX_WHAT_IFS)
    faults.push(`what if: ${whatIfs} needed, at most ${MAX_WHAT_IFS}`);

  return {
    severity,
    record,
    hardest: steps.reduce<MarkingTechnique>(
      (worst, { technique }) =>
        markingRank(technique) > markingRank(worst) ? technique : worst,
      'read',
    ),
    open: openAlong(incident, steps, limit),
    opening,
    needed,
    faults,
    notes,
  };
};
