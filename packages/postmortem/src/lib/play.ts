import type { Position } from './board';
import type { CastId, Incident } from './incident';

const same = (a: Position, b: Position) => a[0] === b[0] && a[1] === b[1];

const without = (cells: readonly Position[], cell: Position) =>
  cells.filter(other => !same(other, cell));

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => same(other, cell));

/**
 * The board in progress: what the player placed and noted, and which
 * statements they ticked. Hints and the accusation read it; only `act`
 * changes it
 */
export interface BoardState {
  placements: ReadonlyMap<CastId, Position>;
  /** X marks: these cells hold nobody */
  crossed: readonly Position[];
  /** Person marks: "maybe this person here" */
  marks: ReadonlyMap<CastId, readonly Position[]>;
  /** Indexes into `incident.clues` */
  ticked: ReadonlySet<number>;
  /** Those of `ticked` that ticked themselves as their people were placed (`tickOff`), not the player */
  selfTicked: ReadonlySet<number>;
}

export const emptyBoard = (): BoardState => ({
  placements: new Map(),
  crossed: [],
  marks: new Map(),
  ticked: new Set(),
  selfTicked: new Set(),
});

/**
 * What the player (or a hint's third level) does. Rule conflicts are
 * refused before an action is made (`checkPlacement`), so every action
 * here is allowed
 */
export type Action =
  /** Onto a free cell, from the cast row or from another cell */
  | { kind: 'place'; member: CastId; position: Position }
  /** Back to the cast row */
  | { kind: 'pickUp'; member: CastId }
  | { kind: 'cross'; position: Position }
  | { kind: 'mark'; member: CastId; position: Position }
  | { kind: 'tick'; clue: number }
  /** Rule cells out without toggling: `member` null crosses them, else drops that member's marks there */
  | { kind: 'exclude'; member: CastId | null; cells: readonly Position[] }
  /** Set one person's marks to exactly these cells: a hint that rules cells out for them alone */
  | { kind: 'narrow'; member: CastId; cells: readonly Position[] };

const toggle = (cells: readonly Position[], cell: Position) =>
  has(cells, cell) ? without(cells, cell) : [...cells, cell];

export const act = (state: BoardState, action: Action): BoardState => {
  switch (action.kind) {
    case 'place': {
      // Placing clears the X under the person and the person's own marks
      const placements = new Map(state.placements);
      placements.set(action.member, action.position);
      const marks = new Map(state.marks);
      marks.delete(action.member);
      return {
        ...state,
        placements,
        crossed: without(state.crossed, action.position),
        marks,
      };
    }
    case 'pickUp': {
      const placements = new Map(state.placements);
      placements.delete(action.member);
      return { ...state, placements };
    }
    case 'cross':
      return { ...state, crossed: toggle(state.crossed, action.position) };
    case 'mark': {
      const marks = new Map(state.marks);
      marks.set(
        action.member,
        toggle(state.marks.get(action.member) ?? [], action.position),
      );
      return { ...state, marks };
    }
    case 'tick': {
      const ticked = new Set(state.ticked);
      if (!ticked.delete(action.clue)) ticked.add(action.clue);
      const selfTicked = new Set(state.selfTicked);
      selfTicked.delete(action.clue);
      return { ...state, ticked, selfTicked };
    }
    case 'exclude': {
      const { member, cells } = action;
      if (member === null)
        return {
          ...state,
          crossed: [
            ...state.crossed,
            ...cells.filter(cell => !has(state.crossed, cell)),
          ],
        };
      const marks = new Map(state.marks);
      marks.set(
        member,
        (state.marks.get(member) ?? []).filter(cell => !has(cells, cell)),
      );
      return { ...state, marks };
    }
    case 'narrow': {
      const marks = new Map(state.marks);
      marks.set(action.member, action.cells);
      return { ...state, marks };
    }
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
};

/** Unlimited undo and redo, for placements, notes and ticks alike */
export interface History {
  past: readonly BoardState[];
  present: BoardState;
  future: readonly BoardState[];
}

export const startHistory = (present: BoardState = emptyBoard()): History => ({
  past: [],
  present,
  future: [],
});

/** `follow` is what a move brings with it, taken back with it by one Undo */
export const record = (
  history: History,
  action: Action,
  follow: (before: BoardState, after: BoardState) => BoardState = (_, after) =>
    after,
): History => ({
  past: [...history.past, history.present],
  present: follow(history.present, act(history.present, action)),
  future: [],
});

export const undo = (history: History): History => {
  const previous = history.past.at(-1);
  if (!previous) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
};

export const redo = (history: History): History => {
  const [next, ...future] = history.future;
  if (!next) return history;
  return { past: [...history.past, history.present], present: next, future };
};

/** Who the incident's cast still has to place */
export const unplaced = (incident: Incident, state: BoardState) =>
  incident.cast.filter(member => !state.placements.has(member.id));
