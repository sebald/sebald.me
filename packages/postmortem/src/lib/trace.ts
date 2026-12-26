import type { Position } from './board';
import type { CastId, Incident } from './incident';
import {
  type Because,
  type Marks,
  type MarkingState,
  type MarkingStep,
  applyMarks,
  imagineMarks,
  cellsFor,
  markingStart,
  sheetOf,
} from './marking';
import { namedIn } from './named';
import {
  allCells,
  clueStatus,
  culpritRuleStatus,
  roomAt,
  samePosition,
} from './rules';

/** What a step rests on: statements, and earlier steps by their index */
export interface Support {
  clues: ReadonlySet<number>;
  steps: ReadonlySet<number>;
}

interface Moment {
  step: MarkingStep;
  before: MarkingState;
  after: MarkingState;
  /** Only imagined, inside a “what if” */
  imagined: boolean;
}

type Reason = { clues: readonly number[]; steps: readonly number[] };

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const sameLine = (a: Position, b: Position) => a[0] === b[0] || a[1] === b[1];

const timeline = (
  steps: readonly MarkingStep[],
  start: MarkingState = markingStart(),
  imagined = false,
): Moment[] => {
  let state = start;
  return steps.map(step => {
    const before = state;
    state = (imagined ? imagineMarks : applyMarks)(state, step.marks);
    return { step, before, after: state, imagined };
  });
};

const placedAt = (past: readonly Moment[], member: CastId) =>
  past.findIndex(
    ({ step }) => step.marks.kind === 'place' && step.marks.member === member,
  );

/** The placement steps of these people, as far as they are placed */
const placementsOf = (past: readonly Moment[], members: Iterable<CastId>) =>
  [...members].map(id => placedAt(past, id)).filter(i => i >= 0);

const stateAfter = (past: readonly Moment[]): MarkingState =>
  past.at(-1)?.after ?? markingStart();

/** Facts from before this were forgotten with the X or placement they led to */
const heldFrom = (past: readonly Moment[]) =>
  past.findLastIndex(
    ({ step, imagined }) => !imagined && step.marks.kind !== 'narrow',
  ) + 1;

/** Dark lines and X marks: what keeps everyone off the cell */
const closedBy = (past: readonly Moment[], cell: Position): Reason[] =>
  past.flatMap(({ step: { marks } }, i) =>
    (marks.kind === 'place' && sameLine(marks.position, cell)) ||
    (marks.kind === 'cross' && has(marks.cells, cell))
      ? [{ clues: [], steps: [i] }]
      : [],
  );

/** Everything that alone keeps `member` off the cell, dark lines first: every solve has those anyway */
const reasonsAgainst = (
  incident: Incident,
  past: readonly Moment[],
  member: CastId,
  cell: Position,
): Reason[] => {
  const { board } = incident;
  const { placed } = stateAfter(past);
  const alone = new Map([[member, cell]]);
  const at = new Map(placed).set(member, cell);
  const roommates = [...placed]
    .filter(([, where]) => roomAt(board, where) === roomAt(board, cell))
    .map(([id]) => id);
  const from = heldFrom(past);
  const narrowed = past.flatMap(({ step: { marks }, before }, i) =>
    i >= from &&
    marks.kind === 'narrow' &&
    marks.member === member &&
    !has(marks.cells, cell) &&
    has(cellsFor(incident, before, member, 'relation').cells, cell)
      ? [{ clues: [], steps: [i] }]
      : [],
  );
  const said = incident.clues.flatMap((clue, i): Reason[] => {
    const direct =
      clue.subject === member ||
      (clue.type === 'roomCount' && clue.count === 0);
    if (direct && clueStatus(incident, clue, alone) === 'broken')
      return [{ clues: [i], steps: [] }];
    if (clueStatus(incident, clue, at) !== 'broken') return [];
    return [
      {
        clues: [i],
        steps: placementsOf(past, new Set([...namedIn(clue), ...roommates])),
      },
    ];
  });
  const rule =
    culpritRuleStatus(incident, at) === 'broken'
      ? [
          {
            clues: [],
            steps: placementsOf(past, new Set([incident.target, ...roommates])),
          },
        ]
      : [];
  return [...closedBy(past, cell), ...narrowed, ...said, ...rule];
};

/**
 * One reason per cell, as few as possible: first the cells with a single
 * reason, then only what those leave open. Otherwise a statement would
 * count as used for ruling out what something else rules out too
 */
const cover = (perCell: readonly Reason[][]): Reason => {
  const clues = new Set<number>();
  const steps = new Set<number>();
  const take = (reason: Reason) => {
    reason.clues.forEach(clue => clues.add(clue));
    reason.steps.forEach(step => steps.add(step));
  };
  for (const reasons of perCell) if (reasons.length === 1) take(reasons[0]!);
  for (const reasons of perCell) {
    const covered = reasons.some(
      reason =>
        reason.clues.every(clue => clues.has(clue)) &&
        reason.steps.every(step => steps.has(step)),
    );
    if (!covered && reasons[0]) take(reasons[0]);
  }
  return { clues: [...clues], steps: [...steps] };
};

const merged = (reasons: readonly Reason[]): Reason => ({
  clues: reasons.flatMap(reason => reason.clues),
  steps: reasons.flatMap(reason => reason.steps),
});

const readingRests = (
  incident: Incident,
  past: readonly Moment[],
  member: CastId,
  cells: readonly Position[],
  matters: (cell: Position) => boolean = () => true,
): Reason =>
  cover(
    sheetOf(incident)
      .standable.get(member)!
      .filter(cell => !has(cells, cell) && matters(cell))
      .map(cell => reasonsAgainst(incident, past, member, cell)),
  );

const directly = (
  incident: Incident,
  past: readonly Moment[],
  because: Because,
  marks: Marks | null,
): Reason => {
  const state = stateAfter(past);
  const reading = (member: CastId, matters?: (cell: Position) => boolean) =>
    readingRests(
      incident,
      past,
      member,
      cellsFor(incident, state, member, 'relation').cells,
      matters,
    );
  switch (because.kind) {
    case 'person':
      // A cell in line with every X would allow them as well, so nothing has to rule it out
      return readingRests(
        incident,
        past,
        because.member,
        because.cells,
        marks?.kind === 'cross'
          ? cell =>
              has(marks.cells, cell) ||
              !marks.cells.every(out => sameLine(out, cell))
          : undefined,
      );
    case 'line': {
      const index = because.axis === 'row' ? 0 : 1;
      return cover(
        allCells(incident.board)
          .filter(
            cell => cell[index] === because.index && !has(because.cells, cell),
          )
          .map(cell => closedBy(past, cell))
          .filter(reasons => reasons.length > 0),
      );
    }
    case 'room': {
      const inside = [...state.placed]
        .filter(([, at]) => roomAt(incident.board, at) === because.room)
        .map(([id]) => id);
      return {
        clues: because.clue === null ? [] : [because.clue],
        steps: placementsOf(past, inside),
      };
    }
    case 'company': {
      const { member, room, cells } = because;
      const isInside = (cell: Position) =>
        roomAt(incident.board, cell) === room;
      const { target, cast } = incident;
      const others = cast
        .map(({ id }) => id)
        .filter(id => id !== target && id !== member);
      return merged([
        state.placed.has(target)
          ? { clues: [], steps: placementsOf(past, [target]) }
          : reading(target, cell => !isInside(cell)),
        ...others.map(id =>
          state.placed.has(id)
            ? { clues: [], steps: placementsOf(past, [id]) }
            : reading(id, isInside),
        ),
        readingRests(incident, past, member, cells, isInside),
      ]);
    }
    case 'pair':
      // Not what already ruled out cells of the member: that is no part of this step
      return merged([
        { clues: [because.clue], steps: [] },
        reading(because.partner.member),
      ]);
    case 'group': {
      const index = because.axis === 'row' ? 0 : 1;
      const crossed = marks?.kind === 'cross' ? marks.cells : [];
      return merged(
        because.members.map(member =>
          reading(
            member,
            cell => !because.lines.includes(cell[index]) || has(crossed, cell),
          ),
        ),
      );
    }
    case 'whatIf': {
      const guess: MarkingStep = {
        technique: 'whatIf',
        move: 'whatIf',
        because,
        marks: {
          kind: 'place',
          member: because.member,
          position: because.cell,
        },
      };
      const imagined = [
        ...past,
        ...timeline([guess, ...because.steps], state, true),
      ];
      const clues = new Set<number>();
      const outside = new Set<number>();
      const follow = (upTo: number, why: Because, wrote: Marks | null) => {
        const rests = directly(incident, imagined.slice(0, upTo), why, wrote);
        rests.clues.forEach(clue => clues.add(clue));
        for (const i of rests.steps)
          if (i < past.length) outside.add(i);
          else if (i > past.length)
            follow(i, imagined[i]!.step.because, imagined[i]!.step.marks);
      };
      follow(imagined.length, because.stuck, null);
      return { clues: [...clues], steps: [...outside] };
    }
  }
};

/** What each step of a solve from the empty board rests on directly */
export const supportsOf = (
  incident: Incident,
  steps: readonly MarkingStep[],
): readonly Support[] => {
  const moments = timeline(steps);
  return moments.map(({ step }, i) => {
    const rests = directly(
      incident,
      moments.slice(0, i),
      step.because,
      step.marks,
    );
    return { clues: new Set(rests.clues), steps: new Set(rests.steps) };
  });
};

/** Everything these steps rest on, themselves included, however far back */
export const traceBack = (
  supports: readonly Support[],
  from: Iterable<number>,
): Support => {
  const clues = new Set<number>();
  const steps = new Set<number>();
  const queue = [...from];
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    if (steps.has(i)) continue;
    steps.add(i);
    supports[i]!.clues.forEach(clue => clues.add(clue));
    queue.push(...supports[i]!.steps);
  }
  return { clues, steps };
};
