import { FURNITURE, type Position } from './board';
import type { CharacterId, ObjectId } from './cast';
import {
  type Hint,
  type SeenStep,
  type SolverStep,
  type Step,
  stepAction,
} from './engine';
import { onBoard } from './hints';
import type { CastId, Clue, Incident } from './incident';
import { type Axis, type Because, cellsFor } from './marking';
import { draftStatement } from './phrases';
import type { Action, BoardState } from './play';
import { clueCells, namedIn } from './press';
import { furnitureAt, roomAt, samePosition } from './rules';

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
  /** Cells the step rules out, for one person or (null) for everyone; without those already crossed */
  out: { member: CastId | null; cells: readonly Position[] } | null;
}

/**
 * A hint as the ghost shows it: the picture, at most two short sentences
 * on what it shows, and the step to make. The ghost points, so the text
 * names no rows or columns
 */
export interface ShownHint extends Picture {
  /** Which step it is: two that read the same can be about different lines or cells */
  about: string;
  /** A “what if” only: what goes wrong, shown in place of the first picture. Both are one hint */
  next: Picture | null;
  /** Where the people of a broken statement stand: which of them is wrong, nobody can tell */
  amiss: readonly Position[];
  /** Null where the ghost only points: it never undoes the player's moves */
  action: { label: string; make: Action } | null;
}

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

const distinct = (cells: readonly Position[]) =>
  cells.filter(
    (cell, i) => cells.findIndex(other => samePosition(other, cell)) === i,
  );

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const nameOf = (incident: Incident, id: CastId) =>
  incident.cast.find(member => member.id === id)!.name;

const roomCells = (incident: Incident, room: string) =>
  incident.board.rooms.find(({ id }) => id === room)!.cells;

const AXES = [
  ['row', 0],
  ['column', 1],
] as const;

const lineCells = (
  { board }: Incident,
  axis: Axis,
  line: number,
): readonly Position[] =>
  board.cells
    .flat()
    .map(cell => cell.position)
    .filter(cell => cell[axis === 'row' ? 0 : 1] === line);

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

const NEGATIVE: readonly Clue['type'][] = [
  'notInRoom',
  'notBesideFurniture',
  'differentRoomFrom',
];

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
        !NEGATIVE.includes(clue.type),
    )
    .flatMap(clue => clueCells(incident, clue));

/** From here on, statements are shown as a set and not lit up cell by cell */
const MANY = 3;

const personPicture = (
  incident: Incident,
  because: Extract<Because, { kind: 'person' }>,
  { deduction }: Step,
  out: ShownHint['out'],
): Picture => {
  const { member, cells, clues, culpritRule } = because;
  const who = nameOf(incident, member);
  const places = these(incident, cells);
  const many = clues.length >= MANY;
  const line = sharedLine(cells);
  const alone = `Only one suspect was alone with ${nameOf(incident, incident.target)}.`;
  const reading = many
    ? `Together these statements leave ${who} only ${places}.`
    : `${capital(who)} was on one of ${places}.`;
  const text = () => {
    if (deduction.kind === 'place') {
      if (culpritRule) return `${alone} So ${who} fits only on ${places}.`;
      return many ? reading : `This is the only cell left for ${who}.`;
    }
    const nobody = line
      ? `nobody else fits in this ${line.axis}`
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
    case 'whatIf':
      return [];
  }
};

const seenPicture = (
  incident: Incident,
  board: BoardState,
  step: SeenStep,
): Picture => {
  const { because, deduction } = step;
  const name = (id: CastId) => nameOf(incident, id);
  const readingOf = (id: CastId) =>
    cellsFor(incident, onBoard(incident, board), id, 'relation');
  const reading = (id: CastId) => readingOf(id).cells;
  const out = ((): ShownHint['out'] => {
    if (deduction.kind === 'place') return null;
    if (deduction.kind === 'exclude')
      return { member: null, cells: deduction.cells };
    return {
      member: deduction.member,
      cells: reading(deduction.member).filter(
        cell => !has(deduction.cells, cell),
      ),
    };
  })();
  switch (because.kind) {
    case 'person':
      return personPicture(incident, because, step, out);
    case 'line': {
      const other = because.axis === 'row' ? 'column' : 'row';
      return {
        text: `Someone has to be in this ${because.axis}, and only one cell is left. So nobody else fits in that cell’s ${other}.`,
        clues: [],
        lit: lineCells(incident, because.axis, because.index),
        could: [],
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
        lit: roomCells(incident, because.room),
        could: [],
        out,
      };
    }
    case 'pair': {
      const { member, clue, partner } = because;
      const cells = deduction.kind === 'narrow' ? deduction.cells : [];
      return {
        text: `${draftStatement(incident, incident.clues[clue]!)} So ${name(member)} fits only on ${these(incident, cells)}.`,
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
        deduction.member === null
          ? 'nobody else fits'
          : `${name(deduction.member)} doesn’t fit`;
      return {
        text:
          members.length === 1
            ? `${capital(who)} has to be in this ${axis}. So ${rest} there.`
            : `${capital(who)} fill these two ${axis}s. So ${rest} there.`,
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
        stuck.kind === 'person' && stuck.culpritRule
          ? `Only one suspect was alone with ${name(incident.target)}, so`
          : 'Then';
      const wrong =
        stuck.kind === 'line'
          ? `nobody could stand in this ${stuck.axis}`
          : `${stuck.kind === 'person' ? name(stuck.member) : 'someone'} would have no cell left`;
      return {
        text: `${rule} ${wrong}.`,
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

const assumedPicture = (
  incident: Incident,
  because: Step['because'],
): Picture | null => {
  if (because?.kind !== 'whatIf') return null;
  const { member, cell } = because;
  return {
    text: `Say ${nameOf(incident, member)} stood here.`,
    clues: [],
    lit: [cell],
    could: [{ member, cells: [cell], assumed: true }],
    out: null,
  };
};

/** The step solver's steps have no reason the board shows; they go with the incidents that need them */
const solverPicture = (
  incident: Incident,
  { technique, clue, cells, deduction }: SolverStep,
): Picture => {
  const clues = clue === null ? [] : [clue];
  if (deduction.kind === 'place') {
    const { member, position } = deduction;
    return {
      text:
        technique === 'whatIf'
          ? `${capital(nameOf(incident, member))} was here.`
          : `This is the only cell left for ${nameOf(incident, member)}.`,
      clues,
      lit: [],
      could: [{ member, cells: [position] }],
      out: null,
    };
  }
  if (deduction.kind === 'exclude')
    return {
      text: 'Nobody fits where the X goes.',
      clues,
      lit: [],
      could: [],
      out: { member: null, cells: deduction.cells },
    };
  const { member, cells: left } = deduction;
  return {
    text: `${capital(nameOf(incident, member))} fits only on ${these(incident, left)}.`,
    clues,
    lit: [],
    could: [{ member, cells: left }],
    out: { member, cells: cells.filter(cell => !has(left, cell)) },
  };
};

/** What stays the same about a step however many of its cells the player has noted already */
const aboutOf = ({ because, technique, clue, deduction }: Step): string => {
  const whom = 'member' in deduction ? deduction.member : null;
  const what = () => {
    switch (because?.kind) {
      case undefined:
        return [technique, clue];
      case 'person':
        return [because.member];
      case 'line':
        return [because.axis, because.index];
      case 'room':
        return [because.room];
      case 'pair':
        return [because.clue];
      case 'group':
        return [because.axis, ...because.lines, ...because.members];
      case 'whatIf':
        return [because.member, ...because.cell];
    }
  };
  return [because?.kind ?? 'solver', deduction.kind, whom, ...what()].join(' ');
};

const SHORT_NAMES: Record<ObjectId, string> = {
  laptop: 'the laptop',
  yoghurt: 'the yoghurt',
  production: 'production',
  inbox: 'the inbox',
  'coffee-pot': 'the pot',
  roadmap: 'the roadmap',
  'main-branch': 'the branch',
  'rubber-duck': 'the duck',
  'birthday-cake': 'the cake',
  remote: 'the remote',
  parcel: 'the parcel',
  'label-maker': 'the maker',
  clock: 'the clock',
  marker: 'the marker',
};

const isObject = (id: CharacterId): id is ObjectId => id in SHORT_NAMES;

const shortNameOf = (incident: Incident, id: CastId) => {
  const { character, name } = incident.cast.find(member => member.id === id)!;
  return isObject(character) ? SHORT_NAMES[character] : name;
};

/** In characters: what fits in one row with “Got it” on a phone 390 px wide */
const LABEL_LENGTH = 17;

const labelOf = (incident: Incident, { deduction }: Step) => {
  switch (deduction.kind) {
    case 'place':
      return `Place ${shortNameOf(incident, deduction.member)}`;
    case 'exclude':
      return 'Add the X';
    case 'narrow': {
      const mark = `Mark ${shortNameOf(incident, deduction.member)}`;
      const full = `${mark}’s cells`;
      return full.length <= LABEL_LENGTH ? full : mark;
    }
  }
};

/** Everyone placed who may be the one that breaks it: who it names, and who is in the room it is about */
const amissIn = (
  incident: Incident,
  { placements }: BoardState,
  clue: Clue,
): Position[] => {
  const named = clue.type === 'roomCount' ? [] : namedIn(incident, clue);
  const at = named.flatMap(({ id }) => {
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
  next: null,
  amiss: [],
  action: null,
});

/** Everything it draws lit, and no X where the player already has one */
const onto = (board: BoardState, picture: Picture): Picture => {
  const ruled = (picture.out?.cells ?? []).filter(
    cell => !has(board.crossed, cell),
  );
  const out =
    picture.out && ruled.length > 0 ? { ...picture.out, cells: ruled } : null;
  return {
    ...picture,
    out,
    lit: distinct([
      ...picture.lit,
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
    case 'file':
      return pointing('file', 'Everything fits. Now name the culprit.');
    case 'step': {
      const { step } = hint;
      const picture = step.because
        ? seenPicture(incident, board, step)
        : solverPicture(incident, step);
      const shown = onto(board, picture);
      const assumed = assumedPicture(incident, step.because);
      return {
        about: aboutOf(step),
        ...(assumed ?? shown),
        next: assumed && shown,
        amiss: [],
        action: { label: labelOf(incident, step), make: stepAction(step) },
      };
    }
    default: {
      const unhandled: never = hint;
      return unhandled;
    }
  }
};

/**
 * What makes two hints the same one, so it counts once: who stands where,
 * which step it is and what it says. Not its cells: a note of the
 * player's leaves fewer of them
 */
export const shownHintKey = (
  { placements }: BoardState,
  { about, text, next }: ShownHint,
): string =>
  JSON.stringify([
    [...placements].toSorted(([a], [b]) => (a < b ? -1 : 1)),
    about,
    text,
    next?.text,
  ]);
