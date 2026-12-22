import type { Position, RoomId } from './board';
import type { Deduction, SolverStep, Technique } from './engine';
import {
  CLUE_TIERS,
  type CastId,
  type Clue,
  type ClueTier,
  type Incident,
} from './incident';
import {
  type Placements,
  allCells,
  clueStatus,
  culpritRuleStatus,
  refusingAt,
  roomAt,
  samePosition,
} from './rules';

/**
 * How far a "what if" may look ahead before it must have found the
 * contradiction: the spec's "within a few steps", to be tuned by playtesting
 */
export const WHAT_IF_DEPTH = 8;

/** The hardest technique and clue tier a solve may use */
export interface Limits {
  hardest: Technique;
  tier: ClueTier;
}

const NO_LIMITS: Limits = { hardest: 'whatIf', tier: 3 };

/** Where each cast member can still be, and who is placed */
export interface State {
  candidates: Map<CastId, Position[]>;
  placed: Map<CastId, Position>;
  limits: Limits;
}

const usable = (state: State, clue: Clue) =>
  CLUE_TIERS[clue.type] <= state.limits.tier;

const lineOf = (axis: 'row' | 'column') => (axis === 'row' ? 0 : 1);

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const sameLine = (a: Position, b: Position) => a[0] === b[0] || a[1] === b[1];

/**
 * The board's placements, with their rows and columns already out for
 * everyone else: the board greys them, so that is bookkeeping, not a step
 */
export const startState = (
  incident: Incident,
  placements: Placements,
  limits: Limits = NO_LIMITS,
): State => {
  const placed = new Map(placements);
  const taken = [...placed.values()];
  return {
    placed,
    limits,
    candidates: new Map(
      incident.cast.map(({ id }) => {
        const at = placed.get(id);
        const free = allCells(incident.board).filter(
          cell =>
            refusingAt(incident, id, cell) === null &&
            !taken.some(t => sameLine(t, cell)),
        );
        return [id, at ? [at] : free];
      }),
    ),
  };
};

const unplaced = (incident: Incident, state: State) =>
  incident.cast.map(({ id }) => id).filter(id => !state.placed.has(id));

export const applyDeduction = (state: State, deduction: Deduction): State => {
  const candidates = new Map(state.candidates);
  const placed = new Map(state.placed);
  if (deduction.kind === 'place') {
    placed.set(deduction.member, deduction.position);
    for (const [id, cells] of candidates)
      candidates.set(
        id,
        id === deduction.member
          ? [deduction.position]
          : cells.filter(cell => !samePosition(cell, deduction.position)),
      );
  } else if (deduction.kind === 'narrow') {
    if (!placed.has(deduction.member))
      candidates.set(
        deduction.member,
        candidates
          .get(deduction.member)!
          .filter(cell => has(deduction.cells, cell)),
      );
  } else
    for (const [id, cells] of candidates)
      if (deduction.member === null || deduction.member === id)
        if (!placed.has(id))
          candidates.set(
            id,
            cells.filter(cell => !has(deduction.cells, cell)),
          );
  return { candidates, placed, limits: state.limits };
};

const exclude = (
  technique: Technique,
  clue: number | null,
  member: CastId | null,
  cells: readonly Position[],
): SolverStep => ({
  technique,
  clue,
  cells,
  deduction: { kind: 'exclude', member, cells },
});

const place = (
  technique: Technique,
  clue: number | null,
  member: CastId,
  position: Position,
): SolverStep => ({
  technique,
  clue,
  cells: [position],
  deduction: { kind: 'place', member, position },
});

const cellsOf = (state: State, id: CastId): readonly Position[] =>
  state.candidates.get(id)!;

const roomsOf = (incident: Incident, cells: readonly Position[]) =>
  new Set(cells.map(cell => roomAt(incident.board, cell)));

const mustBeIn = (incident: Incident, state: State, id: CastId, room: RoomId) =>
  cellsOf(state, id).every(cell => roomAt(incident.board, cell) === room);

const mayBeIn = (incident: Incident, state: State, id: CastId, room: RoomId) =>
  cellsOf(state, id).some(cell => roomAt(incident.board, cell) === room);

const directClue = (incident: Incident, state: State): SolverStep[] =>
  incident.clues.flatMap((clue, i) => {
    if (
      CLUE_TIERS[clue.type] !== 1 ||
      !usable(state, clue) ||
      state.placed.has(clue.subject)
    )
      return [];
    const ruledOut = cellsOf(state, clue.subject).filter(
      cell =>
        clueStatus(incident, clue, new Map([[clue.subject, cell]])) ===
        'broken',
    );
    return ruledOut.length > 0
      ? [exclude('directClue', i, clue.subject, ruledOut)]
      : [];
  });

const blockedCells = (incident: Incident, state: State): SolverStep[] =>
  [...state.placed].flatMap(([id, at]) => {
    const cells = unplaced(incident, state)
      .filter(other => other !== id)
      .flatMap(other => cellsOf(state, other))
      .filter(cell => sameLine(cell, at) && !samePosition(cell, at));
    const unique = cells.filter(
      (cell, i) => cells.findIndex(other => samePosition(other, cell)) === i,
    );
    return unique.length > 0
      ? [exclude('blockedCells', null, null, unique)]
      : [];
  });

/** A room that must hold exactly `count` of `who`: a room count, or the culprit rule */
interface RoomQuota {
  clue: number | null;
  room: RoomId;
  count: number;
  who: readonly CastId[];
}

const quotas = (incident: Incident, state: State): RoomQuota[] => {
  const everyone = incident.cast.map(({ id }) => id);
  const fromClues = incident.clues.flatMap((clue, i) =>
    clue.type === 'roomCount' && usable(state, clue)
      ? [{ clue: i, room: clue.room, count: clue.count, who: everyone }]
      : [],
  );
  const targetRooms = roomsOf(incident, cellsOf(state, incident.target));
  const suspects = everyone.filter(id => id !== incident.target);
  const fromRule =
    targetRooms.size === 1
      ? [{ clue: null, room: [...targetRooms][0]!, count: 1, who: suspects }]
      : [];
  return [...fromClues, ...fromRule];
};

const lastCell = (incident: Incident, state: State): SolverStep[] => {
  const steps: SolverStep[] = [];
  const open = unplaced(incident, state);
  for (const id of open) {
    const cells = cellsOf(state, id);
    if (cells.length === 1) steps.push(place('lastCell', null, id, cells[0]!));
  }
  for (const axis of ['row', 'column'] as const) {
    const index = lineOf(axis);
    for (let line = 1; line <= incident.board.size; line++) {
      if ([...state.placed.values()].some(at => at[index] === line)) continue;
      const who = open.filter(id =>
        cellsOf(state, id).some(cell => cell[index] === line),
      );
      if (who.length !== 1) continue;
      const id = who[0]!;
      const inLine = cellsOf(state, id).filter(cell => cell[index] === line);
      const outside = cellsOf(state, id).filter(cell => cell[index] !== line);
      if (inLine.length === 1)
        steps.push(place('lastCell', null, id, inLine[0]!));
      else if (outside.length > 0)
        steps.push(exclude('lastCell', null, id, outside));
    }
  }
  for (const { clue, room, count, who } of quotas(incident, state)) {
    const must = who.filter(id => mustBeIn(incident, state, id, room));
    const may = who.filter(id => mayBeIn(incident, state, id, room));
    const undecided = may.filter(id => !must.includes(id));
    for (const id of undecided) {
      const cells = cellsOf(state, id);
      const inRoom = cells.filter(c => roomAt(incident.board, c) === room);
      const outside = cells.filter(c => roomAt(incident.board, c) !== room);
      if (must.length === count)
        steps.push(exclude('lastCell', clue, id, inRoom));
      else if (may.length === count)
        steps.push(exclude('lastCell', clue, id, outside));
    }
  }
  if (!state.placed.has(incident.target)) {
    const suspects = incident.cast
      .map(({ id }) => id)
      .filter(id => id !== incident.target);
    const ruledOut = cellsOf(state, incident.target).filter(cell => {
      const room = roomAt(incident.board, cell);
      const may = suspects.filter(id => mayBeIn(incident, state, id, room));
      const must = suspects.filter(id => mustBeIn(incident, state, id, room));
      return may.length === 0 || must.length > 1;
    });
    if (ruledOut.length > 0)
      steps.push(exclude('lastCell', null, incident.target, ruledOut));
  }
  return steps;
};

/** Whether `id` at `cell` can still go with the partner of a two-person clue */
const pairSupported = (
  incident: Incident,
  state: State,
  clue: Extract<Clue, { other: CastId }>,
  id: CastId,
  cell: Position,
) => {
  const partner = id === clue.subject ? clue.other : clue.subject;
  return cellsOf(state, partner).some(
    other =>
      !sameLine(other, cell) &&
      clueStatus(
        incident,
        clue,
        new Map([
          [id, cell],
          [partner, other],
        ]),
      ) !== 'broken',
  );
};

const supported = (
  incident: Incident,
  state: State,
  clue: Clue,
  id: CastId,
  cell: Position,
): boolean => {
  const room = roomAt(incident.board, cell);
  const others = incident.cast
    .map(member => member.id)
    .filter(other => other !== id);
  switch (clue.type) {
    case 'besideFurniture':
    case 'notBesideFurniture':
      return (
        id !== clue.subject ||
        clueStatus(incident, clue, new Map([[id, cell]])) !== 'broken'
      );
    case 'sameRoomAs':
    case 'differentRoomFrom':
    case 'besidePerson':
    case 'relativePosition':
      return (
        (id !== clue.subject && id !== clue.other) ||
        pairSupported(incident, state, clue, id, cell)
      );
    case 'aloneWith': {
      const pair = [clue.subject, clue.other];
      if (!pair.includes(id))
        return !pair.some(member => mustBeIn(incident, state, member, room));
      return (
        pairSupported(incident, state, clue, id, cell) &&
        !others.some(
          other =>
            !pair.includes(other) && mustBeIn(incident, state, other, room),
        )
      );
    }
    case 'alone':
      if (id === clue.subject)
        return (
          (clue.room === null || clue.room === room) &&
          !others.some(other => mustBeIn(incident, state, other, room))
        );
      return (
        clue.room !== room && !mustBeIn(incident, state, clue.subject, room)
      );
    default:
      return true;
  }
};

const combinedClue = (incident: Incident, state: State): SolverStep[] =>
  incident.clues.flatMap((clue, i) => {
    if (CLUE_TIERS[clue.type] === 1 || !usable(state, clue)) return [];
    return unplaced(incident, state).flatMap(id => {
      const ruledOut = cellsOf(state, id).filter(
        cell => !supported(incident, state, clue, id, cell),
      );
      return ruledOut.length > 0
        ? [exclude('combinedClue', i, id, ruledOut)]
        : [];
    });
  });

const lockedPair = (incident: Incident, state: State): SolverStep[] => {
  const steps: SolverStep[] = [];
  const open = unplaced(incident, state);
  for (const axis of ['row', 'column'] as const) {
    const index = lineOf(axis);
    const linesOf = (id: CastId) =>
      [...new Set(cellsOf(state, id).map(cell => cell[index]))].sort();
    for (const [n, a] of open.entries())
      for (const b of open.slice(n + 1)) {
        const lines = linesOf(a);
        if (lines.length !== 2 || linesOf(b).join() !== lines.join()) continue;
        const pairCells = [...cellsOf(state, a), ...cellsOf(state, b)];
        for (const other of open) {
          if (other === a || other === b) continue;
          const ruledOut = cellsOf(state, other).filter(cell =>
            lines.includes(cell[index]),
          );
          if (ruledOut.length > 0)
            steps.push({
              ...exclude('lockedPair', null, other, ruledOut),
              cells: pairCells,
            });
        }
      }
  }
  return steps;
};

/** The board can no longer be completed by the rules and statements */
export const contradicted = (incident: Incident, state: State): boolean => {
  const open = unplaced(incident, state);
  if (open.some(id => cellsOf(state, id).length === 0)) return true;
  const placed = [...state.placed.values()];
  for (const index of [0, 1] as const)
    for (let line = 1; line <= incident.board.size; line++)
      if (
        placed.filter(at => at[index] === line).length > 1 ||
        (!placed.some(at => at[index] === line) &&
          !open.some(id =>
            cellsOf(state, id).some(cell => cell[index] === line),
          ))
      )
        return true;
  if (culpritRuleStatus(incident, state.placed) === 'broken') return true;
  if (
    incident.clues.some(
      clue =>
        usable(state, clue) &&
        clueStatus(incident, clue, state.placed) === 'broken',
    )
  )
    return true;
  return quotas(incident, state).some(({ room, count, who }) => {
    const must = who.filter(id => mustBeIn(incident, state, id, room));
    const may = who.filter(id => mayBeIn(incident, state, id, room));
    return must.length > count || may.length < count;
  });
};

type Runner = (incident: Incident, state: State) => SolverStep[];

const SIMPLE: readonly [Technique, Runner][] = [
  ['directClue', directClue],
  ['blockedCells', blockedCells],
  ['lastCell', lastCell],
  ['combinedClue', combinedClue],
  ['lockedPair', lockedPair],
];

const ORDER: readonly Technique[] = [...SIMPLE.map(([name]) => name), 'whatIf'];

export const techniqueRank = (technique: Technique) => ORDER.indexOf(technique);

const simpleRunners = (state: State) =>
  SIMPLE.filter(
    ([name]) => techniqueRank(name) <= techniqueRank(state.limits.hardest),
  );

const firstSimple = (incident: Incident, state: State): SolverStep | null => {
  for (const [, technique] of simpleRunners(state)) {
    const [step] = technique(incident, state);
    if (step) return step;
  }
  return null;
};

const leadsToContradiction = (incident: Incident, start: State) => {
  let state = start;
  for (let depth = 0; depth <= WHAT_IF_DEPTH; depth++) {
    if (contradicted(incident, state)) return true;
    const step = firstSimple(incident, state);
    if (!step) return false;
    state = applyDeduction(state, step.deduction);
  }
  return false;
};

const whatIf: Runner = (incident, state) => {
  if (state.limits.hardest !== 'whatIf') return [];
  for (const id of unplaced(incident, state))
    for (const cell of cellsOf(state, id)) {
      const assumed = applyDeduction(state, {
        kind: 'place',
        member: id,
        position: cell,
      });
      if (leadsToContradiction(incident, assumed))
        return [exclude('whatIf', null, id, [cell])];
    }
  return [];
};

/** Deductions on offer without a "what if", told apart by what they do: the rating's narrow path */
export const availableDeductions = (incident: Incident, state: State): number =>
  new Set(
    simpleRunners(state).flatMap(([, technique]) =>
      technique(incident, state).map(step => JSON.stringify(step.deduction)),
    ),
  ).size;

/** A "what if" only once the other techniques run out, since it is the costly one */
export function* stepsOnOffer(
  incident: Incident,
  state: State,
): Generator<SolverStep> {
  if (contradicted(incident, state)) return;
  for (const [, technique] of simpleRunners(state))
    yield* technique(incident, state);
  yield* whatIf(incident, state);
}

/** One technique's steps alone, whatever simpler ones offer */
export const stepsOf = (
  technique: Technique,
  incident: Incident,
  state: State,
): SolverStep[] =>
  technique === 'whatIf'
    ? whatIf(incident, state)
    : SIMPLE.find(([name]) => name === technique)![1](incident, state);

export const nextStep = (
  incident: Incident,
  state: State,
): SolverStep | null => {
  const [step] = stepsOnOffer(incident, state);
  return step ?? null;
};

/** `solved` is false when the techniques run out, or when the placements break a rule or statement */
export const solveFrom = (
  incident: Incident,
  placements: Placements,
  limits: Limits = NO_LIMITS,
): { steps: SolverStep[]; solved: boolean } => {
  let state = startState(incident, placements, limits);
  const steps: SolverStep[] = [];
  for (;;) {
    if (state.placed.size === incident.cast.length)
      return { steps, solved: !contradicted(incident, state) };
    const step = nextStep(incident, state);
    if (!step) return { steps, solved: false };
    steps.push(step);
    state = applyDeduction(state, step.deduction);
  }
};
