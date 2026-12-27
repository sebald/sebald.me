import type { Position, RoomId } from './board';
import type { CastId, Incident } from './incident';
import { hasCell, sameLine, AXES, samePosition } from './position';
import {
  type Placements,
  allCells,
  clueStatus,
  culpritRuleStatus,
  refusingAt,
  roomAt,
} from './rules';

/**
 * The techniques of docs/postmortem/puzzle-design.md, simplest first.
 * Up to `relation` they need only the statements, the X marks and the
 * people placed; from `pairRelation` on they can need a fact held in the head
 */
export const MARKING_TECHNIQUES = [
  'read',
  'oneCell',
  'lineLock',
  'seenByAll',
  'lastCells',
  'relation',
  'company',
  'pairRelation',
  'groupLock',
  'whatIf',
] as const;

export type MarkingTechnique = (typeof MARKING_TECHNIQUES)[number];

/** The guide: at most two facts held at once on the way to an X or a placement */
export const MAX_FACTS = 2;

/** The guide: a "what if" is found wrong within two steps */
export const WHAT_IF_STEPS = 2;

export type Axis = 'row' | 'column';

/** What the player looks at to see a step */
export type Because =
  /** Everywhere `member` can still be, and the statements that say so */
  | {
      kind: 'person';
      member: CastId;
      clues: readonly number[];
      /** The culprit rule, with the people placed, ruled some out too */
      culpritRule: boolean;
      cells: readonly Position[];
    }
  /** The cells left in a line that still needs someone */
  | { kind: 'line'; axis: Axis; index: number; cells: readonly Position[] }
  /** A room nobody else fits in; `clue` is null for the culprit rule */
  | { kind: 'room'; room: RoomId; clue: number | null }
  /** A statement about two people, neither placed: `member` has to go with one of the partner's cells */
  | {
      kind: 'pair';
      member: CastId;
      clue: number;
      partner: { member: CastId } & Reading;
    }
  /** The target's room is certain and only `member` of the suspects still fits in it, on `cells` */
  | {
      kind: 'company';
      member: CastId;
      room: RoomId;
      cells: readonly Position[];
    }
  /** As many people as lines: they use up all of them */
  | {
      kind: 'group';
      members: readonly CastId[];
      /** The members' statements that keep them there */
      clues: readonly number[];
      axis: Axis;
      lines: readonly number[];
      cells: readonly Position[];
    }
  /** `member` on `cell` goes wrong after these steps, as `stuck` then shows */
  | {
      kind: 'whatIf';
      member: CastId;
      cell: Position;
      steps: readonly MarkingStep[];
      stuck: Because;
    };

/** What the step writes on the board; `narrow` writes nothing, it is a fact to hold until the next X or placement */
export type Marks =
  | { kind: 'place'; member: CastId; position: Position }
  | { kind: 'cross'; cells: readonly Position[] }
  | { kind: 'narrow'; member: CastId; cells: readonly Position[] };

export interface MarkingStep {
  /** The hardest technique it needs */
  technique: MarkingTechnique;
  /** What the player does: a line lock read off a relation is a `relation` whose move is `lineLock` */
  move: MarkingTechnique;
  because: Because;
  marks: Marks;
}

/** A step the board shows once it is made */
export type VisibleStep = MarkingStep & {
  marks: Exclude<Marks, { kind: 'narrow' }>;
};

/** An X or a placement, and the facts to hold on the way to it, in order */
export interface Thought {
  facts: readonly MarkingStep[];
  step: VisibleStep;
}

/** What is on the board, and the facts held in the head, nothing else: no list of cells per person */
export interface MarkingState {
  placed: Placements;
  crossed: readonly Position[];
  facts: ReadonlyMap<CastId, readonly Position[]>;
}

export interface MarkingRecord {
  steps: readonly MarkingStep[];
  solved: boolean;
}

export const markingRank = (technique: MarkingTechnique) =>
  MARKING_TECHNIQUES.indexOf(technique);

const reaches = (limit: MarkingTechnique, technique: MarkingTechnique) =>
  markingRank(limit) >= markingRank(technique);

export const markingStart = (placed: Placements = new Map()): MarkingState => ({
  placed,
  crossed: [],
  facts: new Map(),
});

/** Inside a “what if” the facts stay: it is one thought */
export const imagineMarks = (
  state: MarkingState,
  marks: Marks,
): MarkingState => {
  switch (marks.kind) {
    case 'place':
      return {
        ...state,
        placed: new Map(state.placed).set(marks.member, marks.position),
      };
    case 'cross':
      return { ...state, crossed: [...state.crossed, ...marks.cells] };
    case 'narrow':
      return {
        ...state,
        facts: new Map(state.facts).set(marks.member, marks.cells),
      };
  }
};

/** An X or a placement is what the facts led to, so they can be forgotten */
export const applyMarks = (state: MarkingState, marks: Marks): MarkingState => {
  const next = imagineMarks(state, marks);
  return marks.kind === 'narrow' ? next : { ...next, facts: new Map() };
};

export interface Reading {
  cells: readonly Position[];
  /** The statements that ruled a cell out */
  clues: readonly number[];
  culpritRule: boolean;
}

interface Sheet {
  standable: ReadonlyMap<CastId, readonly Position[]>;
  direct: ReadonlyMap<CastId, Reading>;
}

const sheets = new WeakMap<Incident, Sheet>();

/** What each person's own statements and an empty room say on an empty board: it never changes in a solve */
export const sheetOf = (incident: Incident): Sheet => {
  const known = sheets.get(incident);
  if (known) return known;
  const standable = new Map<CastId, readonly Position[]>();
  const direct = new Map<CastId, Reading>();
  for (const { id } of incident.cast) {
    let cells = allCells(incident.board).filter(
      cell => refusingAt(incident, id, cell) === null,
    );
    standable.set(id, cells);
    const clues: number[] = [];
    incident.clues.forEach((clue, i) => {
      const emptyRoom = clue.type === 'roomCount' && clue.count === 0;
      if (clue.subject !== id && !emptyRoom) return;
      const left = cells.filter(
        cell => clueStatus(incident, clue, new Map([[id, cell]])) !== 'broken',
      );
      if (left.length < cells.length) clues.push(i);
      cells = left;
    });
    direct.set(id, { cells, clues, culpritRule: false });
  }
  const sheet = { standable, direct };
  sheets.set(incident, sheet);
  return sheet;
};

const unplacedOf = (incident: Incident, state: MarkingState) =>
  incident.cast.map(({ id }) => id).filter(id => !state.placed.has(id));

const isFree = (state: MarkingState, cell: Position) =>
  !hasCell(state.crossed, cell) &&
  ![...state.placed.values()].some(at => sameLine(at, cell));

interface Seen {
  incident: Incident;
  free?: readonly Position[];
  readings: Map<string, Reading>;
}

const seenOn = new WeakMap<MarkingState, Seen>();

/** Every technique asks the same of a board, thousands of times in a “what if”: a state never changes, so each answer is worked out once */
const seenOf = (incident: Incident, state: MarkingState): Seen => {
  const known = seenOn.get(state);
  if (known?.incident === incident) return known;
  const seen: Seen = { incident, readings: new Map() };
  seenOn.set(state, seen);
  return seen;
};

/** Cells without an X or a dark line where someone could still stand */
const freeCells = (
  incident: Incident,
  state: MarkingState,
): readonly Position[] => {
  const seen = seenOf(incident, state);
  return (seen.free ??= readFree(incident, state));
};

const readFree = (incident: Incident, state: MarkingState): Position[] => {
  const { standable } = sheetOf(incident);
  const open = unplacedOf(incident, state).map(id => standable.get(id)!);
  return allCells(incident.board).filter(
    cell => isFree(state, cell) && open.some(cells => hasCell(cells, cell)),
  );
};

/**
 * Where `member` can be, read off the board: their statements, the X
 * marks and dark lines, the facts held about them, and from `relation` on
 * what the people already placed say
 */
export const cellsFor = (
  incident: Incident,
  state: MarkingState,
  member: CastId,
  limit: MarkingTechnique,
): Reading => {
  const { readings } = seenOf(incident, state);
  const isRelated = reaches(limit, 'relation');
  const key = `${member} ${isRelated}`;
  const known = readings.get(key);
  if (known) return known;
  const reading = readCells(incident, state, member, isRelated);
  readings.set(key, reading);
  return reading;
};

const readCells = (
  incident: Incident,
  state: MarkingState,
  member: CastId,
  isRelated: boolean,
): Reading => {
  const direct = sheetOf(incident).direct.get(member)!;
  const fact = state.facts.get(member);
  let cells = direct.cells.filter(
    cell => isFree(state, cell) && (!fact || hasCell(fact, cell)),
  );
  const clues = [...direct.clues];
  if (!isRelated || state.placed.size === 0)
    return { cells, clues, culpritRule: false };
  const at = (cell: Position) => new Map(state.placed).set(member, cell);
  incident.clues.forEach((clue, i) => {
    const left = cells.filter(
      cell => clueStatus(incident, clue, at(cell)) !== 'broken',
    );
    if (left.length < cells.length && !clues.includes(i)) clues.push(i);
    cells = left;
  });
  const left = cells.filter(
    cell => culpritRuleStatus(incident, at(cell)) !== 'broken',
  );
  return { cells: left, clues, culpritRule: left.length < cells.length };
};

const onlyLine = (cells: readonly Position[]) =>
  AXES.find(([, index]) =>
    cells.every(cell => cell[index] === cells[0]![index]),
  );

/** Techniques 2 to 4, for everyone still to be placed, the fewest cells first: those are seen first */
const personSteps = (
  incident: Incident,
  state: MarkingState,
  limit: MarkingTechnique,
): MarkingStep[] => {
  const free = freeCells(incident, state);
  const step = (
    move: MarkingTechnique,
    member: CastId,
    reading: Reading,
    marks: Marks,
  ): MarkingStep => ({
    technique: move,
    move,
    because: { kind: 'person', member, ...reading },
    marks,
  });
  return unplacedOf(incident, state)
    .map(member => ({
      member,
      reading: cellsFor(incident, state, member, limit),
    }))
    .sort((a, b) => a.reading.cells.length - b.reading.cells.length)
    .flatMap(({ member, reading }) => {
      const { cells } = reading;
      if (cells.length === 0) return [];
      if (cells.length === 1)
        return [
          step('oneCell', member, reading, {
            kind: 'place',
            member,
            position: cells[0]!,
          }),
        ];
      const out = free.filter(
        cell =>
          !hasCell(cells, cell) && cells.every(from => sameLine(from, cell)),
      );
      if (out.length === 0) return [];
      const move = onlyLine(cells) ? 'lineLock' : 'seenByAll';
      return [step(move, member, reading, { kind: 'cross', cells: out })];
    });
};

const emptyRooms = (incident: Incident, state: MarkingState): MarkingStep[] => {
  const free = freeCells(incident, state);
  return incident.clues.flatMap((clue, i): MarkingStep[] => {
    if (clue.type !== 'roomCount' || clue.count !== 0) return [];
    const cells = free.filter(
      cell => roomAt(incident.board, cell) === clue.room,
    );
    if (cells.length === 0) return [];
    return [
      {
        technique: 'read',
        move: 'read',
        because: { kind: 'room', room: clue.room, clue: i },
        marks: { kind: 'cross', cells },
      },
    ];
  });
};

/** A line down to one cell has someone on it, so nobody else is in the line that crosses it there */
const lastCells = (incident: Incident, state: MarkingState): MarkingStep[] => {
  const free = freeCells(incident, state);
  return AXES.flatMap(([axis, index]) =>
    Array.from({ length: incident.board.size }, (_, i) => i + 1).flatMap(
      (line): MarkingStep[] => {
        const cells = free.filter(cell => cell[index] === line);
        if (cells.length !== 1) return [];
        const out = free.filter(
          cell => cell[index] !== line && sameLine(cell, cells[0]!),
        );
        if (out.length === 0) return [];
        return [
          {
            technique: 'lastCells',
            move: 'lastCells',
            because: { kind: 'line', axis, index: line, cells },
            marks: { kind: 'cross', cells: out },
          },
        ];
      },
    ),
  );
};

/** Rooms that hold everyone they may, by the people placed */
const fullRooms = (incident: Incident, state: MarkingState): MarkingStep[] => {
  const { board, target } = incident;
  const { placed } = state;
  const inside = (room: RoomId) =>
    [...placed].filter(([, at]) => roomAt(board, at) === room).length;
  const full = incident.clues.flatMap((clue, i) => {
    if (clue.type === 'roomCount')
      return clue.count > 0 && inside(clue.room) === clue.count
        ? [{ room: clue.room, clue: i }]
        : [];
    if (clue.type !== 'alone' && clue.type !== 'aloneWith') return [];
    const at = placed.get(clue.subject);
    if (!at || (clue.type === 'aloneWith' && !placed.has(clue.other)))
      return [];
    return [{ room: roomAt(board, at), clue: i }];
  });
  const scene = placed.get(target);
  const rooms: { room: RoomId; clue: number | null }[] = [...full];
  if (scene && inside(roomAt(board, scene)) === 2)
    rooms.push({ room: roomAt(board, scene), clue: null });
  const free = freeCells(incident, state);
  return rooms.flatMap(({ room, clue }): MarkingStep[] => {
    const cells = free.filter(cell => roomAt(board, cell) === room);
    if (cells.length === 0) return [];
    return [
      {
        technique: 'relation',
        move: 'relation',
        because: { kind: 'room', room, clue },
        marks: { kind: 'cross', cells },
      },
    ];
  });
};

/** Someone was with the target: when only one suspect still fits in that room, it was them */
const companies = (incident: Incident, state: MarkingState): MarkingStep[] => {
  const { board, target, cast } = incident;
  const scene = state.placed.get(target);
  const where = scene
    ? [scene]
    : cellsFor(incident, state, target, 'relation').cells;
  const rooms = new Set(where.map(cell => roomAt(board, cell)));
  if (rooms.size !== 1) return [];
  const [room] = rooms as Set<RoomId>;
  const suspects = cast.map(({ id }) => id).filter(id => id !== target);
  const isInside = (cell: Position) => roomAt(board, cell) === room;
  const able = suspects.flatMap(member => {
    const at = state.placed.get(member);
    const all = at ? [at] : cellsFor(incident, state, member, 'relation').cells;
    return all.some(isInside) ? [{ member, all }] : [];
  });
  const [only] = able;
  if (!only || able.length > 1) return [];
  const { member, all } = only;
  const cells = all.filter(isInside);
  if (cells.length === all.length) return [];
  const step = (marks: Marks): MarkingStep => ({
    technique: 'company',
    move: 'company',
    because: { kind: 'company', member, room: room!, cells },
    marks,
  });
  if (cells.length === 1)
    return [step({ kind: 'place', member, position: cells[0]! })];
  const out = freeCells(incident, state).filter(
    cell => !hasCell(cells, cell) && cells.every(from => sameLine(from, cell)),
  );
  return [
    ...(out.length > 0 ? [step({ kind: 'cross', cells: out })] : []),
    step({ kind: 'narrow', member, cells }),
  ];
};

const pairRelations = (
  incident: Incident,
  state: MarkingState,
): MarkingStep[] =>
  incident.clues.flatMap((clue, i) => {
    if (!('other' in clue)) return [];
    const pair = [clue.subject, clue.other];
    if (pair.some(id => state.placed.has(id))) return [];
    const read = (id: CastId) => cellsFor(incident, state, id, 'relation');
    return [
      [clue.subject, clue.other],
      [clue.other, clue.subject],
    ].flatMap(([member, partner]): MarkingStep[] => {
      const { cells } = read(member!);
      const theirs = read(partner!);
      const left = cells.filter(cell =>
        theirs.cells.some(
          other =>
            !sameLine(cell, other) &&
            clueStatus(
              incident,
              clue,
              new Map(state.placed).set(member!, cell).set(partner!, other),
            ) !== 'broken',
        ),
      );
      if (left.length === cells.length) return [];
      return [
        {
          technique: 'pairRelation',
          move: 'pairRelation',
          because: {
            kind: 'pair',
            member: member!,
            clue: i,
            partner: { member: partner!, ...theirs },
          },
          marks: { kind: 'narrow', member: member!, cells: left },
        },
      ];
    });
  });

/**
 * One person in one line, or two in the same two. The cells they may use
 * themselves cannot get an X, so for those it is a fact about each other person
 */
const groupLocks = (incident: Incident, state: MarkingState): MarkingStep[] => {
  const free = freeCells(incident, state);
  const open = unplacedOf(incident, state).map(member => ({
    member,
    ...cellsFor(incident, state, member, 'relation'),
  }));
  const groups = [
    ...open.map(one => [one]),
    ...open.flatMap((a, i) => open.slice(i + 1).map(b => [a, b])),
  ].filter(group => group.every(({ cells }) => cells.length > 0));
  return AXES.flatMap(([axis, index]) =>
    groups.flatMap((group): MarkingStep[] => {
      const cells = group.flatMap(one => one.cells);
      const lines = [...new Set(cells.map(cell => cell[index]))].sort(
        (a, b) => a - b,
      );
      if (lines.length !== group.length) return [];
      const members = group.map(({ member }) => member);
      const clues = [...new Set(group.flatMap(one => one.clues))];
      const step = (marks: Marks): MarkingStep => ({
        technique: 'groupLock',
        move: 'groupLock',
        because: { kind: 'group', members, clues, axis, lines, cells },
        marks,
      });
      const inLines = (cell: Position) => lines.includes(cell[index]);
      const out = free.filter(cell => inLines(cell) && !hasCell(cells, cell));
      const narrowed = open.flatMap(({ member, cells: theirs }) => {
        if (members.includes(member)) return [];
        const left = theirs.filter(cell => !inLines(cell));
        return left.length < theirs.length
          ? [step({ kind: 'narrow', member, cells: left })]
          : [];
      });
      return [
        ...(out.length > 0 ? [step({ kind: 'cross', cells: out })] : []),
        ...narrowed,
      ];
    }),
  );
};

/** Someone has nowhere left to be, or a line nobody left to hold it */
export const stuckBecause = (
  incident: Incident,
  state: MarkingState,
): Because | null => {
  for (const member of unplacedOf(incident, state)) {
    const reading = cellsFor(incident, state, member, 'relation');
    if (reading.cells.length === 0)
      return { kind: 'person', member, ...reading };
  }
  const held = [...state.placed.values(), ...freeCells(incident, state)];
  for (const [axis, index] of AXES)
    for (let line = 1; line <= incident.board.size; line++)
      if (!held.some(cell => cell[index] === line))
        return { kind: 'line', axis, index: line, cells: [] };
  return null;
};

const failsAfter = (
  incident: Incident,
  start: MarkingState,
): { steps: readonly MarkingStep[]; stuck: Because } | null => {
  let state = start;
  const steps: MarkingStep[] = [];
  for (;;) {
    const stuck = stuckBecause(incident, state);
    if (stuck) return { steps, stuck };
    if (steps.length === WHAT_IF_STEPS) return null;
    const step = easiestStep(incident, state);
    if (!step) return null;
    steps.push(step);
    state = imagineMarks(state, step.marks);
  }
};

/** One at a time, since each is costly and a solve takes only the first */
function* whatIfs(
  incident: Incident,
  state: MarkingState,
): Generator<MarkingStep> {
  for (const member of unplacedOf(incident, state)) {
    const { cells } = cellsFor(incident, state, member, 'relation');
    for (const cell of cells) {
      const failure = failsAfter(
        incident,
        imagineMarks(state, { kind: 'place', member, position: cell }),
      );
      if (!failure) continue;
      yield {
        technique: 'whatIf',
        move: 'whatIf',
        because: { kind: 'whatIf', member, cell, ...failure },
        marks: {
          kind: 'narrow',
          member,
          cells: cells.filter(other => !samePosition(other, cell)),
        },
      };
    }
  }
}

/** The steps one technique offers, whatever simpler ones do */
export const stepsFor = (
  incident: Incident,
  state: MarkingState,
  technique: MarkingTechnique,
): MarkingStep[] => {
  switch (technique) {
    case 'read':
      return emptyRooms(incident, state);
    case 'oneCell':
    case 'lineLock':
    case 'seenByAll':
      return personSteps(incident, state, technique).filter(
        step => step.move === technique,
      );
    case 'lastCells':
      return lastCells(incident, state);
    case 'relation': {
      if (state.placed.size === 0) return [];
      const known = new Set(
        personSteps(incident, state, 'seenByAll').map(markKey),
      );
      return [
        ...personSteps(incident, state, 'relation')
          .filter(step => !known.has(markKey(step)))
          .sort((a, b) => markingRank(a.move) - markingRank(b.move))
          .map(step => ({ ...step, technique })),
        ...fullRooms(incident, state),
      ];
    }
    case 'company':
      return companies(incident, state);
    case 'pairRelation':
      return pairRelations(incident, state);
    case 'groupLock':
      return groupLocks(incident, state);
    case 'whatIf':
      return [...whatIfs(incident, state)];
  }
};

const markKey = (step: MarkingStep) => JSON.stringify(step.marks);

export const upTo = (limit: MarkingTechnique) =>
  MARKING_TECHNIQUES.slice(0, markingRank(limit) + 1);

/** Without "what if": those are looked for only once nothing else is left */
export const seenLimit = (limit: MarkingTechnique): MarkingTechnique =>
  limit === 'whatIf' ? 'groupLock' : limit;

/** The simplest step inside a “what if”, a fact included */
const easiestStep = (
  incident: Incident,
  state: MarkingState,
): MarkingStep | null => {
  for (const technique of upTo('groupLock')) {
    const [step] = stepsFor(incident, state, technique);
    if (step) return step;
  }
  return null;
};

const isVisible = (step: MarkingStep): step is VisibleStep =>
  step.marks.kind !== 'narrow';

/** The simplest step that writes on the board */
const visibleStep = (
  incident: Incident,
  state: MarkingState,
  limit: MarkingTechnique,
): VisibleStep | null => {
  for (const technique of upTo(seenLimit(limit))) {
    const step = stepsFor(incident, state, technique).find(isVisible);
    if (step) return step;
  }
  return null;
};

const factSteps = (
  incident: Incident,
  state: MarkingState,
  limit: MarkingTechnique,
): MarkingStep[] =>
  upTo(reaches(limit, 'pairRelation') ? limit : 'relation')
    .filter(technique => markingRank(technique) > markingRank('relation'))
    .flatMap(technique =>
      stepsFor(incident, state, technique).filter(step => !isVisible(step)),
    );

const factsKey = ({ facts }: MarkingState) =>
  JSON.stringify([...facts].toSorted(([a], [b]) => (a < b ? -1 : 1)));

/**
 * The next X or placement, with as few facts as possible and the
 * simplest of those. Null when it takes more than `factLimit`
 */
export const nextThought = (
  incident: Incident,
  start: MarkingState,
  limit: MarkingTechnique,
  factLimit = MAX_FACTS,
): Thought | null => {
  const known = new Set([factsKey(start)]);
  let level: { state: MarkingState; facts: readonly MarkingStep[] }[] = [
    { state: start, facts: [] },
  ];
  for (let held = 0; ; held++) {
    for (const { state, facts } of level) {
      const step = visibleStep(incident, state, limit);
      if (step) return { facts, step };
    }
    if (held === factLimit) return null;
    level = level.flatMap(({ state, facts }) =>
      factSteps(incident, state, limit).flatMap(fact => {
        const next = applyMarks(state, fact.marks);
        const key = factsKey(next);
        if (known.has(key)) return [];
        known.add(key);
        return [{ state: next, facts: [...facts, fact] }];
      }),
    );
  }
};

/** How many different steps a player could make next */
export const openSteps = (
  incident: Incident,
  state: MarkingState,
  limit: MarkingTechnique,
): number =>
  new Set(
    upTo(limit).flatMap(technique =>
      stepsFor(incident, state, technique).map(markKey),
    ),
  ).size;

/**
 * Solves as a player does: each step is read off the statements and the
 * board, with techniques up to `limit`, and few facts held in between. It
 * gives up once it needs more than `whatIfLimit` guesses, or more than
 * `factLimit` facts for one step
 */
export const solveByMarking = (
  incident: Incident,
  limit: MarkingTechnique = 'whatIf',
  whatIfLimit = Infinity,
  factLimit = MAX_FACTS,
): MarkingRecord => {
  let state = markingStart();
  let guesses = 0;
  const steps: MarkingStep[] = [];
  for (;;) {
    if (state.placed.size === incident.cast.length)
      return {
        steps,
        solved:
          culpritRuleStatus(incident, state.placed) === 'holds' &&
          incident.clues.every(
            clue => clueStatus(incident, clue, state.placed) === 'holds',
          ),
      };
    const thought = nextThought(incident, state, limit, factLimit);
    if (!thought) return { steps, solved: false };
    const { facts } = thought;
    guesses += facts.filter(fact => fact.technique === 'whatIf').length;
    if (guesses > whatIfLimit) return { steps, solved: false };
    for (const step of [...facts, thought.step]) {
      steps.push(step);
      state = applyMarks(state, step.marks);
    }
  }
};
