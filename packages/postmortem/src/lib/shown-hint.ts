import { FURNITURE, type Position, type RoomId } from './board';
import { isPerson } from './cast';
import { type Hint, type Step, stepAction } from './engine';
import { hintKey } from './hint-key';
import { onBoard } from './hints';
import type { CastId, Clue, Incident } from './incident';
import {
  type Axis,
  type Because,
  type Marks,
  type MarkingState,
  type MarkingStep,
  applyMarks,
  cellsFor,
} from './marking';
import { namedIn, nameOf, capital, isNegative, isTheirOwn } from './named';
import { draftStatement } from './phrases';
import type { Action, BoardState } from './play';
import { hasCell, sameLine, AXES, samePosition } from './position';
import { clueCells } from './press';
import {
  allCells,
  clueStatus,
  furnitureAt,
  refusingAt,
  roomAt,
  roomOf,
} from './rules';

/** A person as a faded figure on every cell they could be on */
export interface Figure {
  member: CastId;
  cells: readonly Position[];
  /** The one a “what if” puts there; the others follow from it */
  assumed?: true;
}

/** What the ghost shows at once, complete in itself */
export interface Picture {
  text: string;
  /** Statements that light up, indexes into `incident.clues` */
  clues: readonly number[];
  /** Cells that stay lit, everything drawn among them */
  lit: readonly Position[];
  could: readonly Figure[];
  /** The one cell left, when nobody is named for it yet */
  here?: Position;
  /** Cells the step rules out, for one person or (null) for everyone; without those already crossed */
  out: { member: CastId | null; cells: readonly Position[] } | null;
  /** A question: the next picture answers it */
  asks?: true;
}

/**
 * A hint as the ghost shows it: the picture, at most two short sentences
 * on what it shows, and the move to make. The ghost points, so the text
 * names no rows or columns
 */
export interface ShownHint extends Picture {
  /** Which step it is: two that read the same can be about different lines or cells */
  about: string;
  /**
   * What the ghost shows after it, one in place of the other: where the step
   * rests on facts, those come first and the step itself last. All are one hint
   */
  next: readonly Picture[];
  /** Where the people of a broken statement stand: which of them is wrong, nobody can tell */
  amiss: readonly Position[];
  /** The step itself, for the player to ask for. Null where the ghost only points: it never undoes the player's moves */
  action: Action | null;
}

const distinct = (cells: readonly Position[]) =>
  cells.filter(
    (cell, i) => cells.findIndex(other => samePosition(other, cell)) === i,
  );

const lineCells = (
  { board }: Incident,
  axis: Axis,
  line: number,
): readonly Position[] =>
  allCells(board).filter(cell => cell[axis === 'row' ? 0 : 1] === line);

const sharedLine = (cells: readonly Position[]) => {
  const [first] = cells;
  const shared = AXES.find(([, index]) =>
    cells.every(cell => cell[index] === first![index]),
  );
  return shared ? { axis: shared[0], line: first![shared[1]] } : null;
};

const COUNTS = ['', '', 'two ', 'three ', 'four '];

/** “this chair”, “these two cells”: a seat by its name when they all are one */
const these = (incident: Incident, cells: readonly Position[]) => {
  const types = new Set(
    cells.map(cell => furnitureAt(incident.board, cell)?.type),
  );
  const [type] = types;
  const noun = types.size === 1 && type ? FURNITURE[type].name : 'cell';
  return cells.length === 1
    ? `this ${noun}`
    : `these ${COUNTS[cells.length] ?? ''}${noun}s`;
};

/** What `member`'s own statements talk about; where they were not would light the wrong part of the board */
const spokenOf = (
  incident: Incident,
  member: CastId,
  clues: readonly number[],
) =>
  clues
    .map(clue => incident.clues[clue]!)
    .filter(
      clue =>
        clue.subject === member &&
        clue.type !== 'roomCount' &&
        !isNegative(clue),
    )
    .flatMap(clue => clueCells(incident, clue));

/** From here on, statements are shown as a set and not lit up cell by cell */
const MANY = 3;

/** An object is often what went missing in the story, so “still missing” would say something else */
const missing = (incident: Incident, id: CastId) => {
  const { name, character } = incident.cast.find(member => member.id === id)!;
  const who = capital(name);
  return isPerson(character)
    ? `${who} is still missing.`
    : `${who} still needs a place.`;
};

const isTaken = ({ placed, crossed }: MarkingState, cell: Position) =>
  hasCell(crossed, cell) || [...placed.values()].some(by => sameLine(by, cell));

const isStandable = (incident: Incident, cell: Position) =>
  incident.cast.some(({ id }) => refusingAt(incident, id, cell) === null);

type PersonReason = Extract<Because, { kind: 'person' }>;

/** What a statement says after “was”, with the space before it: “ beside the printer” */
const placeIn = (incident: Incident, clue: Clue) =>
  draftStatement(incident, clue)
    .slice(nameOf(incident, clue.subject).length, -1)
    .replace(/^ was /, ' ');

/** The free place a statement speaks of: “cell beside the printer”, “sofa” */
const whereOf = (incident: Incident, clue: Clue): string | null => {
  switch (clue.type) {
    case 'rowOrColumn':
      return `cell in this ${clue.axis}`;
    case 'inRoom':
    case 'byWindow':
    case 'besideFurniture':
      return `cell${placeIn(incident, clue)}`;
    case 'onFurniture':
      return FURNITURE[clue.furniture].name;
    case 'alone':
      return clue.room === null ? null : 'cell in this room';
    default:
      return null;
  }
};

/**
 * “cell beside the printer”, where that alone says why only `cell` is left: no
 * other cell there is free, for anyone
 */
const onlyFreeWhere = (
  incident: Incident,
  state: MarkingState,
  { member, clues, culpritRule }: PersonReason,
  cell: Position,
): string | null => {
  const clue = incident.clues[clues[0] ?? -1];
  if (clues.length !== 1 || clue?.subject !== member) return null;
  if (culpritRule || state.facts.has(member)) return null;
  const others = allCells(incident.board).filter(
    at =>
      !samePosition(at, cell) &&
      clueStatus(incident, clue, new Map([[member, at]])) !== 'broken' &&
      isStandable(incident, at),
  );
  return others.every(at => isTaken(state, at))
    ? whereOf(incident, clue)
    : null;
};

/**
 * “sofa in the row just above Bo’s”, where Bo has no place yet but the row is
 * certain, and `cell` is the only free one of its kind there
 */
const onlyFreeNextTo = (
  incident: Incident,
  state: MarkingState,
  { member, clue: index, partner }: Extract<Because, { kind: 'pair' }>,
  cell: Position,
): string | null => {
  const clue = incident.clues[index]!;
  if (clue.type !== 'relativePosition' || clue.subject !== member) return null;
  const axis = clue.direction === 'above' || clue.direction === 'below' ? 0 : 1;
  if (new Set(partner.cells.map(at => at[axis])).size !== 1) return null;
  const free = allCells(incident.board).filter(
    at =>
      at[axis] === cell[axis] &&
      !samePosition(at, cell) &&
      isStandable(incident, at) &&
      !isTaken(state, at),
  );
  const seat = furnitureAt(incident.board, cell)?.type;
  const kind = free.length > 0 ? seat : undefined;
  if (free.some(at => !kind || furnitureAt(incident.board, at)?.type === kind))
    return null;
  return `${kind ? FURNITURE[kind].name : 'cell'}${placeIn(incident, clue)}`;
};

/** Every way to pick some of `items`, the fewest first and earlier items before later ones */
const picksOf = <T>(items: readonly T[]): T[][] =>
  items
    .reduce<T[][]>(
      (picks, item) => [...picks, ...picks.map(pick => [...pick, item])],
      [[]],
    )
    .toSorted((a, b) => a.length - b.length);

/**
 * The statements it takes on the board as it stands: one whose cells all
 * have an X or a dark line already explains nothing any more
 */
const neededOf = (
  incident: Incident,
  state: MarkingState,
  { member, clues, cells }: PersonReason,
) => {
  const gone = allCells(incident.board).filter(
    at =>
      refusingAt(incident, member, at) === null &&
      !isTaken(state, at) &&
      !hasCell(cells, at),
  );
  const ruledOut = (clue: number) =>
    gone.filter(
      at =>
        clueStatus(
          incident,
          incident.clues[clue]!,
          new Map(state.placed).set(member, at),
        ) === 'broken',
    );
  const isOwn = (clue: number) => isTheirOwn(incident.clues[clue]!, member);
  const own = clues.filter(isOwn);
  const needed =
    picksOf([...own, ...clues.filter(clue => !isOwn(clue))]).find(pick => {
      const explained = pick.flatMap(ruledOut);
      return gone.every(at => hasCell(explained, at));
    }) ?? clues;
  const byOwn = needed.filter(isOwn).flatMap(ruledOut);
  const others = needed.filter(clue => !isOwn(clue));
  return {
    needed: needed.toSorted((a, b) => a - b),
    others,
    /** What is left for the other people's statements to rule out */
    byOthers: distinct(others.flatMap(ruledOut)).filter(
      at => !hasCell(byOwn, at),
    ),
  };
};

/** “cell in this column and by a window”, where no other cell like that is free, for anyone */
const onlyFreeWithAll = (
  incident: Incident,
  state: MarkingState,
  member: CastId,
  clues: readonly number[],
  cell: Position,
): string | null => {
  const own = clues
    .map(index => incident.clues[index]!)
    .toSorted((a, b) => Number(isNegative(a)) - Number(isNegative(b)));
  const seat = own.find(clue => clue.type === 'onFurniture');
  const wheres = own
    .filter(clue => clue !== seat)
    .map(clue =>
      isNegative(clue) && clue.type !== 'differentRoomFrom'
        ? placeIn(incident, clue)
        : whereOf(incident, clue)?.replace(/^cell/, ''),
    );
  if (wheres.some(where => !where)) return null;
  const isAlike = (at: Position) =>
    isStandable(incident, at) &&
    !isTaken(state, at) &&
    own.every(
      clue => clueStatus(incident, clue, new Map([[member, at]])) !== 'broken',
    );
  if (
    allCells(incident.board).some(at => !samePosition(at, cell) && isAlike(at))
  )
    return null;
  const noun = seat ? whereOf(incident, seat) : 'cell';
  return `${noun}${wheres.join(' and')}`;
};

/** What someone else's statement says, and what follows for `member` */
const sayOf = (incident: Incident, clue: Clue, member: CastId) => {
  const who = nameOf(incident, member);
  const statement = draftStatement(incident, clue).slice(0, -1);
  const so = (() => {
    if (clue.type === 'alone') return `, so ${who} wasn’t there`;
    if (clue.type !== 'aloneWith') return '';
    return clue.other === member
      ? `, so ${who} was in that room`
      : `, so ${who} wasn’t with them`;
  })();
  return { statement, so };
};

/** “Rosa had the kitchen to themselves, so Theo wasn’t there.” */
const othersSay = (
  incident: Incident,
  member: CastId,
  others: readonly number[],
): string => {
  const clues = others.map(index => incident.clues[index]!);
  const says = clues.map(clue => sayOf(incident, clue, member));
  const [first, second] = clues;
  if (
    clues.length === 2 &&
    first?.type === 'alone' &&
    second?.type === 'alone' &&
    second.room !== null
  )
    return `${says[0]!.statement} and ${nameOf(incident, second.subject)} the ${roomOf(incident.board, second.room).name}, so ${nameOf(incident, member)} was in neither.`;
  return says.map(({ statement, so }) => `${statement}${so}.`).join(' ');
};

/** A line someone else's statement puts `member` in, which the board shows as a whole */
const linesSaid = (
  incident: Incident,
  others: readonly number[],
  [row, column]: Position,
) =>
  others.flatMap(index => {
    const clue = incident.clues[index]!;
    if (clue.type !== 'relativePosition') return [];
    return clue.direction === 'above' || clue.direction === 'below'
      ? lineCells(incident, 'row', row)
      : lineCells(incident, 'column', column);
  });

/** Where the statement keeps `member` out of a room, and doesn't say where they were */
const keepsOut = (clue: Clue, member: CastId) =>
  clue.type === 'alone' || (clue.type === 'aloneWith' && clue.other !== member);

/** One cell is left by several statements, or by someone else's: which of them still matter, and why */
const togetherPicture = (
  incident: Incident,
  state: MarkingState,
  because: PersonReason,
  cell: Position,
): Picture => {
  const { member, clues } = because;
  const { needed, others, byOthers } = neededOf(incident, state, because);
  const lacking = missing(incident, member);
  const place = these(incident, [cell]);
  const picture = (
    text: string,
    using: readonly number[],
    out: Picture['out'] = null,
  ): Picture => ({
    text: `${lacking} ${text}`,
    clues: using,
    lit: [
      cell,
      ...spokenOf(incident, member, using),
      ...linesSaid(incident, others, cell),
    ],
    could: [{ member, cells: [cell] }],
    out,
  });
  for (const clue of clues) {
    const where = onlyFreeWhere(
      incident,
      state,
      { ...because, clues: [clue] },
      cell,
    );
    if (where) return picture(`This is the only free ${where}.`, [clue]);
  }
  if (others.length > 0)
    return picture(
      `${othersSay(incident, member, others)} That leaves only ${place}.`,
      needed,
      // Where they were instead would be most of the board
      needed.length > others.length ||
        others.every(clue => keepsOut(incident.clues[clue]!, member))
        ? { member, cells: byOthers }
        : null,
    );
  if (needed.length === 0)
    return picture(
      `This is the only cell left for ${nameOf(incident, member)}.`,
      [],
    );
  if (needed.length === 1)
    return picture(`This statement leaves only ${place}.`, needed);
  const where = onlyFreeWithAll(incident, state, member, needed, cell);
  return picture(
    where
      ? `This is the only free ${where}.`
      : `Together these statements leave only ${place}.`,
    needed,
  );
};

const personPicture = (
  incident: Incident,
  state: MarkingState,
  because: PersonReason,
  marks: Marks,
  out: ShownHint['out'],
): Picture => {
  const { member, cells, culpritRule } = because;
  const isPlain = !culpritRule && !state.facts.has(member);
  const hasOthers = because.clues.some(clue => {
    const { subject, type } = incident.clues[clue]!;
    return subject !== member && type !== 'roomCount';
  });
  if (
    marks.kind === 'place' &&
    isPlain &&
    (because.clues.length > 1 || hasOthers)
  )
    return togetherPicture(incident, state, because, marks.position);
  const several =
    marks.kind === 'cross' &&
    isPlain &&
    (because.clues.length >= MANY || hasOthers)
      ? neededOf(incident, state, because)
      : null;
  const clues = several?.needed ?? because.clues;
  const others = several?.others ?? [];
  const who = nameOf(incident, member);
  const places = these(incident, cells);
  const many = clues.length >= MANY;
  const line = sharedLine(cells);
  const alone = `The culprit was alone with ${nameOf(incident, incident.target)}.`;
  const reading = (() => {
    if (others.length > 0) {
      const said = others
        .map(clue => sayOf(incident, incident.clues[clue]!, member).statement)
        .join(' and ');
      return `${said}, so ${who} was on one of ${places}.`;
    }
    return many
      ? `Together these statements leave ${who} only ${places}.`
      : `${capital(who)} was on one of ${places}.`;
  })();
  const text = () => {
    if (marks.kind === 'place') {
      if (culpritRule) return `${alone} So ${who} fits only on ${places}.`;
      if (state.facts.has(member))
        return `So this is the only cell left for ${who}.`;
      const lacking = missing(incident, member);
      const where = onlyFreeWhere(incident, state, because, marks.position);
      if (where) return `${lacking} This is the only free ${where}.`;
      if (clues.length === 1)
        return `${lacking} This statement leaves only ${places}.`;
      return state.placed.size === incident.cast.length - 1
        ? `${lacking} This is the only free cell on the board.`
        : `${lacking} This is the only cell left for ${who}.`;
    }
    const nobody = line
      ? `the rest of this ${line.axis} stays empty`
      : 'nobody else fits where the X goes';
    return culpritRule
      ? `${alone} So ${who} was on one of ${places}, and ${nobody}.`
      : `${reading} So ${nobody}.`;
  };
  return {
    text: text(),
    clues,
    lit: [
      ...cells,
      ...(line && out ? lineCells(incident, line.axis, line.line) : []),
      ...(many ? [] : spokenOf(incident, member, clues)),
    ],
    could: [{ member, cells }],
    out,
  };
};

/** The statements that make the target's room certain; once it is placed, everyone can see it */
const placesTarget = (incident: Incident, state: MarkingState) =>
  state.placed.has(incident.target)
    ? []
    : cellsFor(incident, state, incident.target, 'relation').clues;

const cluesOf = (because: Because): readonly number[] => {
  switch (because.kind) {
    case 'person':
    case 'group':
      return because.clues;
    case 'pair':
      return [because.clue, ...because.partner.clues];
    case 'room':
      return because.clue === null ? [] : [because.clue];
    case 'line':
    case 'company':
    case 'whatIf':
      return [];
  }
};

const seenPicture = (
  incident: Incident,
  state: MarkingState,
  { because, marks }: Pick<MarkingStep, 'because' | 'marks'>,
  /** Next to another fact: the statement only lights up, it is not quoted */
  brief = false,
): Picture => {
  const name = (id: CastId) => nameOf(incident, id);
  const readingOf = (id: CastId) => cellsFor(incident, state, id, 'relation');
  const reading = (id: CastId) => readingOf(id).cells;
  const out = ((): ShownHint['out'] => {
    if (marks.kind === 'place') return null;
    if (marks.kind === 'cross') return { member: null, cells: marks.cells };
    return {
      member: marks.member,
      cells: reading(marks.member).filter(cell => !hasCell(marks.cells, cell)),
    };
  })();
  switch (because.kind) {
    case 'person':
      return personPicture(incident, state, because, marks, out);
    case 'line': {
      const other = because.axis === 'row' ? 'column' : 'row';
      return {
        text: `This ${because.axis} has only one cell left, so one of the cast must go here. The rest of its ${other} stays empty.`,
        clues: [],
        lit: lineCells(incident, because.axis, because.index),
        could: [],
        here: because.cells[0],
        out,
      };
    }
    case 'room': {
      const clue = because.clue === null ? null : incident.clues[because.clue]!;
      const text = () => {
        if (clue === null)
          return `The culprit is alone with ${name(incident.target)}. So nobody else fits in this room.`;
        return clue.type === 'roomCount' && clue.count === 0
          ? 'None of the cast was in this room. So it stays empty.'
          : 'Everyone who was in this room is here. So nobody else fits.';
      };
      return {
        text: text(),
        clues: because.clue === null ? [] : [because.clue],
        lit: roomOf(incident.board, because.room).cells,
        could: [],
        out,
      };
    }
    case 'company': {
      const { member, room, cells } = because;
      const who = name(member);
      const so =
        marks.kind === 'cross'
          ? 'nobody else fits where the X goes'
          : `${who} was in here`;
      return {
        text: `Someone was alone with ${name(incident.target)}, and only ${who} still fits in this room. So ${so}.`,
        clues: placesTarget(incident, state),
        lit: roomOf(incident.board, room).cells,
        could: [{ member, cells }],
        out,
      };
    }
    case 'pair': {
      const { member, clue, partner } = because;
      const cells = marks.kind === 'narrow' ? marks.cells : [];
      const [only] = cells;
      const where =
        only && cells.length === 1
          ? onlyFreeNextTo(incident, state, because, only)
          : null;
      const fits = `${name(member)} fits only on ${these(incident, cells)}.`;
      return {
        text: brief
          ? capital(fits)
          : where
            ? `${missing(incident, member)} This is the only free ${where}.`
            : `${draftStatement(incident, incident.clues[clue]!)} So ${fits}`,
        clues: [
          ...new Set([clue, ...partner.clues, ...readingOf(member).clues]),
        ],
        lit: [...cells, ...partner.cells],
        could: [{ member, cells }],
        out,
      };
    }
    case 'group': {
      const { members, clues, axis, lines } = because;
      const who = members.map(name).join(' and ');
      const rest =
        marks.kind === 'narrow'
          ? `${name(marks.member)} doesn’t fit`
          : 'nobody else fits';
      return {
        text: brief
          ? `${capital(rest)} in ${lines.length === 1 ? `this ${axis}` : `these two ${axis}s`}.`
          : members.length === 1
            ? `${capital(who)} has to be in this ${axis}. So ${marks.kind === 'narrow' ? `${rest} there` : `the rest of it stays empty`}.`
            : `${capital(who)} take these two ${axis}s between them. So ${marks.kind === 'narrow' ? `${name(marks.member)} can’t be in either` : `the rest of both ${axis}s stays empty`}.`,
        clues,
        lit: lines.flatMap(line => lineCells(incident, axis, line)),
        could: members.map(member => ({ member, cells: reading(member) })),
        out,
      };
    }
    case 'whatIf': {
      const { member, cell, steps, stuck } = because;
      const follow = steps.flatMap(({ marks }): Figure[] =>
        marks.kind === 'place'
          ? [{ member: marks.member, cells: [marks.position] }]
          : [],
      );
      // The culprit rule is no statement that could light up, so the text says it
      const rule =
        stuck.kind === 'person' && stuck.culpritRule && !brief
          ? `The culprit was alone with ${name(incident.target)}. `
          : '';
      const wrong =
        stuck.kind === 'line'
          ? `nobody could stand in this ${stuck.axis}`
          : `${stuck.kind === 'person' ? name(stuck.member) : 'someone'} would have no cell left`;
      return {
        text: `${rule}If ${name(member)} were here, ${wrong}, so ${name(member)} wasn’t.`,
        clues: [
          ...new Set(
            [...steps.map(step => step.because), stuck].flatMap(cluesOf),
          ),
        ],
        // What the one left without a cell could still use now, and would lose
        lit:
          stuck.kind === 'line'
            ? lineCells(incident, stuck.axis, stuck.index)
            : stuck.kind === 'person'
              ? reading(stuck.member)
              : [],
        could: [{ member, cells: [cell], assumed: true }, ...follow],
        out: { member, cells: [cell] },
      };
    }
    default: {
      const unhandled: never = because;
      return unhandled;
    }
  }
};

export const isWhatIf = ({ could }: Picture) =>
  could.some(({ assumed }) => assumed);

/** Everything a hint needs from its facts, in one picture before the X or placement they lead to */
const factsPicture = (
  incident: Incident,
  start: MarkingState,
  facts: readonly MarkingStep[],
): Picture | null => {
  const hasGuess = facts.some(({ because }) => because.kind === 'whatIf');
  let state = start;
  const pictures = facts.map(fact => {
    const picture = seenPicture(
      incident,
      state,
      fact,
      facts.length > 1 && !hasGuess,
    );
    state = applyMarks(state, fact.marks);
    return picture;
  });
  const last = pictures.at(-1);
  if (!last) return null;
  const clues = [...new Set(pictures.flatMap(({ clues }) => clues))];
  // A “what if” already shows where the others would have to go, and frames what it leaves empty: a second person's cells beside that would be mistaken for it
  const guess = pictures.find(isWhatIf);
  if (guess) return { ...guess, clues };
  return {
    text: pictures.map(({ text }) => text).join(' '),
    clues,
    lit: pictures.flatMap(({ lit }) => lit),
    could: pictures.flatMap(({ could }) => could),
    out: last.out,
  };
};

/**
 * Naming who was with the target all but names the culprit, so the ghost
 * asks first and a player can still find them alone
 */
const questionOf = (
  incident: Incident,
  state: MarkingState,
  room: RoomId,
): Picture => ({
  text: `Someone was alone with ${nameOf(incident, incident.target)}. Who still fits in this room?`,
  clues: placesTarget(incident, state),
  lit: roomOf(incident.board, room).cells,
  could: [],
  out: null,
  asks: true,
});

/** The fact leaves the one cell the step places on: a second picture would repeat it */
const saysItAll = ({ because, deduction, facts }: Step) => {
  const fact = facts.at(-1);
  return (
    because.kind === 'person' &&
    deduction.kind === 'place' &&
    fact?.because.kind === 'pair' &&
    fact.marks.kind === 'narrow' &&
    fact.marks.member === deduction.member &&
    fact.marks.cells.length === 1
  );
};

/** Everything the ghost shows for a step, in order. Facts share a picture, but who was with the target gets a question and an answer */
const picturesOf = (
  incident: Incident,
  start: MarkingState,
  step: Step,
): readonly Picture[] => {
  const pictures: Picture[] = [];
  let state = start;
  let shared: MarkingStep[] = [];
  let sharedFrom = start;
  const share = () => {
    const picture = factsPicture(incident, sharedFrom, shared);
    if (picture) pictures.push(picture);
    shared = [];
  };
  for (const fact of step.facts) {
    const { because } = fact;
    if (because.kind === 'company') {
      share();
      pictures.push(
        questionOf(incident, state, because.room),
        seenPicture(incident, state, fact),
      );
    } else {
      if (shared.length === 0) sharedFrom = state;
      shared.push(fact);
    }
    state = applyMarks(state, fact.marks);
  }
  share();
  if (step.because.kind === 'company')
    pictures.push(questionOf(incident, state, step.because.room));
  return saysItAll(step)
    ? pictures
    : [...pictures, stepPicture(incident, state, step)];
};

const stepPicture = (
  incident: Incident,
  state: MarkingState,
  { because, deduction }: Step,
): Picture => {
  const marks: Marks =
    deduction.kind === 'exclude'
      ? { kind: 'cross', cells: deduction.cells }
      : deduction;
  return seenPicture(incident, state, { because, marks });
};

/** What stays the same about a step however many of its cells the player has noted already */
const aboutOf = ({ because, deduction }: Step): string => {
  const whom = 'member' in deduction ? deduction.member : null;
  const what = () => {
    switch (because.kind) {
      case 'person':
        return [because.member];
      case 'line':
        return [because.axis, because.index];
      case 'room':
      case 'company':
        return [because.room];
      case 'pair':
        return [because.clue];
      case 'group':
        return [because.axis, ...because.lines, ...because.members];
      case 'whatIf':
        return [because.member, ...because.cell];
    }
  };
  return [because.kind, deduction.kind, whom, ...what()].join(' ');
};

/** Everyone placed who may be the one that breaks it: who it names, and who is in the room it is about */
const amissIn = (
  incident: Incident,
  { placements }: BoardState,
  clue: Clue,
): Position[] => {
  const at = namedIn(clue).flatMap(id => {
    const cell = placements.get(id);
    return cell ? [cell] : [];
  });
  const rooms = (() => {
    switch (clue.type) {
      case 'roomCount':
        return [clue.room];
      case 'alone':
        if (clue.room !== null) return [clue.room];
        return at.map(cell => roomAt(incident.board, cell));
      case 'aloneWith':
        return at.map(cell => roomAt(incident.board, cell));
      default:
        return [];
    }
  })();
  return distinct([
    ...at,
    ...[...placements.values()].filter(cell =>
      rooms.includes(roomAt(incident.board, cell)),
    ),
  ]);
};

const pointing = (
  about: string,
  text: string,
  lit: readonly Position[] = [],
): ShownHint => ({
  about,
  text,
  clues: [],
  lit,
  could: [],
  out: null,
  next: [],
  amiss: [],
  action: null,
});

/** Everything it draws lit, and no X where the player already has one */
const onto = (board: BoardState, picture: Picture): Picture => {
  const ruled = (picture.out?.cells ?? []).filter(
    cell => !hasCell(board.crossed, cell),
  );
  const out =
    picture.out && ruled.length > 0 ? { ...picture.out, cells: ruled } : null;
  return {
    ...picture,
    out,
    lit: distinct([
      ...picture.lit,
      ...(picture.here ? [picture.here] : []),
      ...picture.could.flatMap(({ cells }) => cells),
      ...(out?.cells ?? []),
    ]),
  };
};

export const showHint = (
  incident: Incident,
  board: BoardState,
  hint: Hint,
): ShownHint => {
  switch (hint.kind) {
    case 'wrong': {
      const clue = incident.clues[hint.clue]!;
      const amiss = amissIn(incident, board, clue);
      return {
        ...pointing(
          `wrong ${hint.clue}`,
          `This doesn’t fit yet. ${draftStatement(incident, clue)}`,
          distinct([...amiss, ...clueCells(incident, clue)]),
        ),
        clues: [hint.clue],
        amiss,
      };
    }
    case 'misplaced':
      return pointing(
        `misplaced ${hint.cells.join(' ')}`,
        'Someone in this room doesn’t fit yet.',
        hint.cells,
      );
    case 'wrongNote':
      return pointing(
        `wrongNote ${hint.cells.join(' ')}`,
        'An X in this room is wrong. Someone was there.',
        hint.cells,
      );
    case 'none':
      return pointing('none', 'I can’t see the next step from here.');
    case 'file':
      return pointing('file', 'Everything fits. Now name the culprit.');
    case 'step': {
      const { step } = hint;
      const [first, ...next] = picturesOf(incident, onBoard(board), step).map(
        picture => onto(board, picture),
      );
      return {
        about: aboutOf(step),
        ...first!,
        next,
        amiss: [],
        action: stepAction(step),
      };
    }
    default: {
      const unhandled: never = hint;
      return unhandled;
    }
  }
};

/**
 * What a hint is counted by: who stands where, which step it is, and the
 * cells it puts an X on. Not its words, which an X of the player's can change
 */
export const shownHintKey = (
  { placements, crossed }: BoardState,
  { about, action }: ShownHint,
): string =>
  hintKey(
    JSON.stringify([
      [...placements].toSorted(([a], [b]) => (a < b ? -1 : 1)),
      about,
    ]),
    action?.kind === 'exclude' ? action.cells : [],
    crossed,
  );
