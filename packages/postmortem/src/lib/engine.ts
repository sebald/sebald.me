import type { FurnitureType, Position } from './board';
import { accuseOn, explainStep, hintOn } from './hints';
import type { CastId, ClueTier, Incident, Severity } from './incident';
import type { Because, MarkingStep, MarkingTechnique } from './marking';
import type { Action, BoardState } from './play';
import { rateRecord } from './rating';
import { clueStatus, refusingAt, samePosition } from './rules';
import { findSolutions } from './solutions';
import { solveFrom } from './solver';

/** The step solver's techniques, simplest first */
export const TECHNIQUES = [
  'directClue',
  'blockedCells',
  'lastCell',
  'combinedClue',
  'lockedPair',
  'whatIf',
] as const;

export type Technique = (typeof TECHNIQUES)[number];

/** Why the board refuses a placement: a rule conflict, never a wrong deduction */
export type Refusal =
  | { reason: 'furniture'; furniture: FurnitureType }
  | { reason: 'row' | 'column' | 'occupied'; by: CastId };

export type PlacementCheck = { ok: true } | ({ ok: false } & Refusal);

/**
 * What a step establishes: the actions a hint's third level makes. The step
 * solver also rules cells out for one person; a hint never does, as the
 * board could not show it
 */
export type Deduction = Extract<Action, { kind: 'place' | 'exclude' }>;

interface Deduced {
  /** The statement it used, an index into `incident.clues`, or null */
  clue: number | null;
  /** What lights up on the board when the step has no statement: the cells to look at, or those it places on or rules out */
  cells: readonly Position[];
  deduction: Deduction;
}

/** A step of the step solver, which knows more than the board shows */
export interface SolverStep extends Deduced {
  technique: Technique;
  because?: undefined;
  facts?: undefined;
}

/** A step of the marking solver, which the player can see on the board */
export interface SeenStep extends Deduced {
  technique: MarkingTechnique;
  /** What the player looks at to see it */
  because: Because;
  /** What has to be found out first, in order: facts about one person each, which the board does not show */
  facts: readonly MarkingStep[];
}

/** One deduction as a person would make it: a ready-made hint */
export type Step = SolverStep | SeenStep;

export interface SolveRecord {
  steps: readonly SolverStep[];
  /** False when the techniques ran out before the board was full: it needs guessing */
  solved: boolean;
}

export interface Rating {
  severity: Severity;
  /** The highest clue tier a step used; the severity caps it */
  tier: ClueTier;
  hardest: Technique;
  steps: number;
  /** Steps where only one deduction was available */
  narrow: number;
}

/**
 * The ghost's next hint. A `step` has three levels: the statement or
 * cells light up, the reasoning (`explain`), then the step is made
 * (`stepAction`). `wrong`, `misplaced` and `wrongNote` have the first two
 * only: the ghost never moves a person back or clears a note for the player
 */
export type Hint =
  /** The board breaks this statement; said before any new deduction */
  | { kind: 'wrong'; clue: number }
  /** Wrong, but no single statement shows it: the row or room to look at */
  | { kind: 'misplaced'; cells: readonly Position[] }
  /** An X sits on someone's cell: the room to look at */
  | { kind: 'wrongNote'; cells: readonly Position[] }
  | { kind: 'step'; step: Step }
  /** Full and correct: file the postmortem */
  | { kind: 'file' };

export type Verdict =
  | { kind: 'incomplete' }
  | { kind: 'rejected'; because: { kind: 'clue'; clue: number } }
  /** Every statement holds, but `suspect` is not alone with the target */
  | { kind: 'rejected'; because: { kind: 'culprit'; suspect: CastId } }
  | { kind: 'resolved' };

/**
 * The incident and the board in progress. A hint reads what the player
 * sees: the placements and the X marks. Everything else reads the placements alone
 */
export interface Play {
  incident: Incident;
  board: BoardState;
}

/** A move the board would refuse; the moving person's own cell is never in the way */
export const checkPlacement = ({
  incident,
  board,
  member,
  position,
}: Play & { member: CastId; position: Position }): PlacementCheck => {
  const furniture = refusingAt(incident, member, position);
  if (furniture) return { ok: false, reason: 'furniture', furniture };
  const others = [...board.placements].filter(([id]) => id !== member);
  const by = (reason: 'occupied' | 'row' | 'column') => {
    const found = others.find(([, at]) =>
      reason === 'occupied'
        ? samePosition(at, position)
        : at[reason === 'row' ? 0 : 1] === position[reason === 'row' ? 0 : 1],
    );
    return found ? ({ ok: false, reason, by: found[0] } as const) : null;
  };
  return by('occupied') ?? by('row') ?? by('column') ?? { ok: true };
};

/** Statements the placements break, as indexes into `incident.clues` */
export const brokenClues = ({ incident, board }: Play): readonly number[] =>
  incident.clues.flatMap((clue, i) =>
    clueStatus(incident, clue, board.placements) === 'broken' ? [i] : [],
  );

/** Solutions by the rules alone, the culprit rule included, counted up to `limit` */
export const countSolutions = (incident: Incident, limit = 2): number =>
  findSolutions(incident, limit).length;

/** The step solver, from the board's placements (an empty board: from the start) */
export const solve = ({ incident, board }: Play): SolveRecord =>
  solveFrom(incident, board.placements);

/** The severity a solve from the empty board earns: `rate(incident, solve(…))` */
export const rate = (incident: Incident, record: SolveRecord): Rating =>
  rateRecord(incident, record);

export const hint = (play: Play): Hint => hintOn(play);

/** The step's reasoning in one sentence, for the hint's second level */
export const explain = (incident: Incident, step: Step): string =>
  explainStep(incident, step);

export const accuse = (play: Play & { suspect: CastId }): Verdict =>
  accuseOn(play);

/** The hint's third level: the step, made on the board like a player's own move */
export const stepAction = (step: Step): Action => step.deduction;
