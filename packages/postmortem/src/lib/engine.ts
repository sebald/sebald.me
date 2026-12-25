import type { FurnitureType, Position } from './board';
import { accuseOn, hintOn } from './hints';
import type { CastId, Incident } from './incident';
import type { Because, MarkingStep } from './marking';
import type { Action, BoardState } from './play';
import { clueStatus, refusingAt, samePosition } from './rules';
import { findSolutions } from './solutions';

/** Why the board refuses a placement: a rule conflict, never a wrong deduction */
export type Refusal =
  | { reason: 'furniture'; furniture: FurnitureType }
  | { reason: 'row' | 'column' | 'occupied'; by: CastId };

export type PlacementCheck = { ok: true } | ({ ok: false } & Refusal);

/**
 * What a step establishes: the actions a hint's third level makes. A hint
 * never rules cells out for one person, as the board could not show it
 */
export type Deduction = Extract<Action, { kind: 'place' | 'exclude' }>;

/** One deduction as a person would make it, which the player can see on the board: a ready-made hint */
export interface Step {
  deduction: Deduction;
  /** What the player looks at to see it */
  because: Because;
  /** What has to be found out first, in order: facts about one person each, which the board does not show */
  facts: readonly MarkingStep[];
}

/**
 * The ghost's next hint. When asked it makes its step (`stepAction`): adds
 * X marks, or places someone on the only cell left for them. It never moves
 * anyone back or clears an X: that is the player's
 */
export type Hint =
  /** The board breaks this statement; said before any new deduction */
  | { kind: 'wrong'; clue: number }
  /** Wrong, but no single statement shows it: the row or room to look at */
  | { kind: 'misplaced'; cells: readonly Position[] }
  /** An X sits on someone's cell: the room to look at */
  | { kind: 'wrongNote'; cells: readonly Position[] }
  | { kind: 'step'; step: Step }
  /** No step in sight: never on a board of ours without a mistake (tested), so a case that needs guessing says so instead of giving a cell away */
  | { kind: 'none' }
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

export const hint = (play: Play): Hint => hintOn(play);

export const accuse = (play: Play & { suspect: CastId }): Verdict =>
  accuseOn(play);

/** The hint's third level: the step, made on the board like a player's own move */
export const stepAction = (step: Step): Action => step.deduction;
