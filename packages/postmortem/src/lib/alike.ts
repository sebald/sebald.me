import type { Incident } from './incident';
import { solveByMarking } from './marking';
import { HARDEST } from './playable';

/**
 * Where two incidents start to feel like the same one. Set from the first
 * 21, not from playing: half of their pairs are below 0.45, 95% at 0.59 or below
 */
export const LOOK = 0.6;
export const TOO_ALIKE = 0.7;

export interface Likeness {
  /** The average of the three below, each 0 to 1 */
  all: number;
  /** The types of the statements, in any order */
  statements: number;
  /** The techniques of the solve and its placements, in order */
  techniques: number;
  /** The walls between rooms, whichever way the plan is turned over */
  walls: number;
}

type Plan = readonly (readonly string[])[];

/** What two incidents are compared by */
export interface Traits {
  statements: readonly string[];
  techniques: readonly string[];
  /** The plan as it is, turned over left to right, back to front and both */
  walls: readonly ReadonlySet<string>[];
}

const wallsOf = (plan: Plan): ReadonlySet<string> =>
  new Set(
    plan.flatMap((row, i) =>
      row.flatMap((room, j) => [
        ...(j + 1 < row.length && row[j + 1] !== room ? [`${i} ${j} |`] : []),
        ...(i + 1 < plan.length && plan[i + 1]![j] !== room
          ? [`${i} ${j} _`]
          : []),
      ]),
    ),
  );

export const traitsOf = (incident: Incident): Traits => {
  const { board, clues, severity } = incident;
  const plan: Plan = board.cells.map(row => row.map(({ room }) => room));
  const turned = plan.map(row => row.toReversed());
  return {
    statements: clues.map(({ type }) => type),
    techniques: solveByMarking(incident, HARDEST[severity]).steps.map(
      ({ marks, technique }) => (marks.kind === 'place' ? 'place' : technique),
    ),
    walls: [plan, turned, plan.toReversed(), turned.toReversed()].map(wallsOf),
  };
};

/** How much of the longer list the two have in common, each entry counted once */
const shared = (a: readonly string[], b: readonly string[]) => {
  const rest = [...b];
  const both = a.filter(entry => {
    const at = rest.indexOf(entry);
    if (at >= 0) rest.splice(at, 1);
    return at >= 0;
  });
  return both.length / Math.max(a.length, b.length);
};

/** 1 less the share of entries to change, add or leave out to get from one list to the other (Levenshtein) */
const inOrder = (a: readonly string[], b: readonly string[]) => {
  let row = [0, ...b.map((_, i) => i + 1)];
  a.forEach((entry, i) => {
    const next = [i + 1];
    b.forEach((other, j) => {
      next.push(
        Math.min(
          row[j + 1]! + 1,
          next[j]! + 1,
          row[j]! + (entry === other ? 0 : 1),
        ),
      );
    });
    row = next;
  });
  return 1 - row.at(-1)! / Math.max(a.length, b.length);
};

const overlap = (a: ReadonlySet<string>, b: ReadonlySet<string>) => {
  const both = [...a].filter(wall => b.has(wall)).length;
  return both / (a.size + b.size - both);
};

export const likeness = (a: Traits, b: Traits): Likeness => {
  const statements = shared(a.statements, b.statements);
  const techniques = inOrder(a.techniques, b.techniques);
  const walls = Math.max(...b.walls.map(plan => overlap(a.walls[0]!, plan)));
  return {
    all: (statements + techniques + walls) / 3,
    statements,
    techniques,
    walls,
  };
};
