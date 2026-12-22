import type { BoardSize } from './board';
import type { Rating, SolveRecord, SolverStep, Technique } from './engine';
import {
  CLUE_TIERS,
  type ClueTier,
  type Incident,
  type Severity,
} from './incident';
import {
  type Limits,
  applyDeduction,
  availableDeductions,
  solveFrom,
  startState,
  techniqueRank,
} from './solver';

/**
 * The spec's severity table: the easiest severity whose techniques and
 * clue tiers cover the solve. Onboarding is the 4×4 board's alone
 */
export const severityOf = (
  size: BoardSize,
  hardest: Technique,
  tier: ClueTier,
): Severity => {
  if (hardest === 'whatIf') return 'SEV-1';
  if (hardest === 'lockedPair') return 'SEV-2';
  if (
    size === 4 &&
    tier === 1 &&
    techniqueRank(hardest) <= techniqueRank('lastCell')
  )
    return 'onboarding';
  return tier === 3 ? 'SEV-3' : 'SEV-4';
};

const LADDER: readonly (Limits & { severity: Severity })[] = [
  { severity: 'onboarding', hardest: 'lastCell', tier: 1 },
  { severity: 'SEV-4', hardest: 'combinedClue', tier: 2 },
  { severity: 'SEV-3', hardest: 'combinedClue', tier: 3 },
  { severity: 'SEV-2', hardest: 'lockedPair', tier: 3 },
  { severity: 'SEV-1', hardest: 'whatIf', tier: 3 },
];

/**
 * Solves again under each severity's limits, easiest first, and rates
 * the first solve that gets through: the solver's own order picks the
 * first statement that helps, so an early tier 3 statement would
 * otherwise rate a puzzle harder than it is
 */
export const rateRecord = (incident: Incident, record: SolveRecord): Rating => {
  if (!record.solved)
    throw new Error(`${incident.id}: an unsolved record has no rating`);
  const size = incident.board.size;
  for (const limits of LADDER) {
    if (limits.severity === 'onboarding' && size !== 4) continue;
    const { steps, solved } = solveFrom(incident, new Map(), limits);
    if (solved) return rateSteps(incident, steps, limits);
  }
  throw new Error(`${incident.id}: solved, yet not under the loosest limits`);
};

const rateSteps = (
  incident: Incident,
  steps: readonly SolverStep[],
  limits: Limits,
): Rating => {
  const hardest = steps.reduce<Technique>(
    (worst, step) =>
      techniqueRank(step.technique) > techniqueRank(worst)
        ? step.technique
        : worst,
    'directClue',
  );
  const tier = steps.reduce<ClueTier>((highest, step) => {
    if (step.clue === null) return highest;
    const used = CLUE_TIERS[incident.clues[step.clue]!.type];
    return used > highest ? used : highest;
  }, 1);
  let state = startState(incident, new Map(), limits);
  let narrow = 0;
  for (const step of steps) {
    if (availableDeductions(incident, state) <= 1) narrow++;
    state = applyDeduction(state, step.deduction);
  }
  return {
    severity: severityOf(incident.board.size, hardest, tier),
    tier,
    hardest,
    steps: steps.length,
    narrow,
  };
};
