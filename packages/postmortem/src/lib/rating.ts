import type { BoardSize } from './board';
import {
  type Rating,
  type SolveRecord,
  TECHNIQUES,
  type Technique,
} from './engine';
import {
  CLUE_TIERS,
  type ClueTier,
  type Incident,
  type Severity,
} from './incident';
import { applyDeduction, availableDeductions, startState } from './solver';

const rank = (technique: Technique) => TECHNIQUES.indexOf(technique);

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
  if (size === 4 && tier === 1 && rank(hardest) <= rank('lastCell'))
    return 'onboarding';
  return tier === 3 ? 'SEV-3' : 'SEV-4';
};

/** Expects the record of a solve from the empty board */
export const rateRecord = (incident: Incident, record: SolveRecord): Rating => {
  const hardest = record.steps.reduce<Technique>(
    (worst, step) =>
      rank(step.technique) > rank(worst) ? step.technique : worst,
    'directClue',
  );
  const tier = record.steps.reduce<ClueTier>((highest, step) => {
    if (step.clue === null) return highest;
    const used = CLUE_TIERS[incident.clues[step.clue]!.type];
    return used > highest ? used : highest;
  }, 1);
  let state = startState(incident, new Map());
  let narrow = 0;
  for (const step of record.steps) {
    if (availableDeductions(incident, state) <= 1) narrow++;
    state = applyDeduction(state, step.deduction);
  }
  return {
    severity: severityOf(incident.board.size, hardest, tier),
    tier,
    hardest,
    steps: record.steps.length,
    narrow,
  };
};
