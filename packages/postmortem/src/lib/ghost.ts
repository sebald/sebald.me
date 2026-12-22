import type { Position } from './board';
import { type Hint, explain, stepAction } from './engine';
import type { CastId, Incident } from './incident';
import type { Action, BoardState } from './play';
import { clueCells } from './press';

/**
 * A hint as the ghost gives it: the nudge first, then the reasoning, and
 * for a step the step itself, made on the board (`action`)
 */
export interface HintView {
  nudge: string;
  explanation: string;
  /** Cells that light up with the nudge: what its statement talks about */
  lit: readonly Position[];
  /** Cells that light up with the reasoning: what it reasons about */
  explained: readonly Position[];
  /** The statement the hint is about, an index into `incident.clues` */
  clue: number | null;
  /** The third level: null where the ghost only points (it never undoes the player's moves) */
  action: Action | null;
}

/**
 * What makes two hints the same one: who stands where, what it says and
 * what it does, to whom. Not its cells: a note of the player's leaves
 * fewer of them, and the hint is still the one already counted
 */
export const hintKey = (
  { placements }: BoardState,
  { nudge, explanation, action }: HintView,
): string =>
  JSON.stringify([
    [...placements].toSorted(([a], [b]) => (a < b ? -1 : 1)),
    nudge,
    explanation,
    action?.kind,
    action && 'member' in action ? action.member : null,
  ]);

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

export const viewHint = (incident: Incident, hint: Hint): HintView => {
  switch (hint.kind) {
    case 'wrong': {
      const clue = incident.clues[hint.clue]!;
      return {
        nudge: `Something on the board does not fit ${nameOf(incident, clue.subject)}’s statement.`,
        explanation: `It says: “${clue.text}”`,
        lit: clueCells(incident, clue),
        explained: clueCells(incident, clue),
        clue: hint.clue,
        action: null,
      };
    }
    case 'misplaced':
      return {
        nudge: 'Someone is in the wrong place.',
        explanation: 'Look again at who is in the lit cells.',
        lit: hint.cells,
        explained: hint.cells,
        clue: null,
        action: null,
      };
    case 'wrongNote':
      return {
        nudge: 'One of your X marks is wrong.',
        explanation:
          'Someone has to be on a cell you crossed out in the lit room.',
        lit: hint.cells,
        explained: hint.cells,
        clue: null,
        action: null,
      };
    case 'file':
      return {
        nudge: 'Everything fits. Now name the culprit.',
        explanation: `The culprit is the one suspect alone with ${nameOf(incident, incident.target)}.`,
        lit: [],
        explained: [],
        clue: null,
        action: null,
      };
    case 'step': {
      const { step } = hint;
      const statement = step.clue === null ? null : incident.clues[step.clue]!;
      const named = statement ? clueCells(incident, statement) : [];
      const lit = named.length > 0 ? named : step.cells;
      return {
        nudge: statement
          ? `Look at ${nameOf(incident, statement.subject)}’s statement: “${statement.text}”`
          : 'Look at the lit cells.',
        explanation: explain(incident, step),
        lit,
        // The step solver's cells say what it does, not what to look at
        explained: step.because ? step.cells : lit,
        clue: step.clue,
        action: stepAction(step),
      };
    }
    default: {
      const unhandled: never = hint;
      return unhandled;
    }
  }
};
