import { nameplateSize } from '@sebald/blip-ui';

import {
  BASELINE,
  CELL,
  CELL_HEIGHT,
  type Size,
  sizeOf,
  TOKEN,
  WALLS,
} from '../assets/manifest';
import type {
  Board,
  Furniture,
  Position,
  RoomId,
  RoomKind,
} from '../lib/board';
import { CELLS_AT } from './walls';

/** What a room's sign reads and the colour of its plate, a dark tone of the room's floor */
export const ROOM_SIGNS: Record<RoomKind, { name: string; plate: string }> = {
  meetingRoom: { name: 'Meeting', plate: '#2f4468' },
  openSpace: { name: 'Open', plate: '#4a4e5c' },
  lounge: { name: 'Lounge', plate: '#6e3a30' },
  kitchen: { name: 'Kitchen', plate: '#6b4520' },
  reception: { name: 'Reception', plate: '#684823' },
  bossOffice: { name: 'Boss’s', plate: '#4f2d1e' },
  designStudio: { name: 'Design', plate: '#5c3a68' },
  phoneBooth: { name: 'Phone', plate: '#2c5546' },
  hallway: { name: 'Hallway', plate: '#514c46' },
  itCorner: { name: 'IT corner', plate: '#35414d' },
  serverRoom: { name: 'Server', plate: '#2b3743' },
};

/**
 * How high a sign's letters are, in stage pixels, where nothing asks for
 * another size. Larger ones make a higher plate, which hides more of whoever
 * stands there
 */
export const SIGN_LETTERS = 4.75;

/** On the wide stage, in the kit's pixels: as high as its small text */
const WIDE_LETTERS = 4;

/** On a phone, in CSS pixels, where that is larger */
const TALL_LETTERS = 12;

/**
 * How high the letters of a board's signs may be, in its stage pixels, the
 * best first (`roomSignsOf`): on the wide stage they keep the size of the
 * text beside the board, however large that is, on a small phone they grow
 * to be read
 */
export const signLetters = ({
  tall,
  scale,
  art,
}: {
  tall: boolean;
  /** CSS pixels per stage pixel of the kit's, and of the board's */
  scale: number;
  art: number;
}): readonly number[] =>
  tall
    ? [Math.max(SIGN_LETTERS, TALL_LETTERS / art), SIGN_LETTERS]
    : [Math.min(SIGN_LETTERS, (WIDE_LETTERS * scale) / art)];

/** How far a sign keeps from the middle of the walls beside it: clear of them, or on them where it is too long for one cell */
const WALL_HALF = 1.5;
const ON_WALLS = 0.5;
const STEP = 0.5;

/** Between the walls of one cell */
const ONE_CELL = CELL - WALL_HALF * 2;

/** Of a letter's size: the least room beside a long name. With less the plate makes its letters smaller */
const TIGHT = 0.14;

/** A long name's plate gives up the room beside its letters for one cell, so it hides less and has more places to go */
export const signSize = (kind: RoomKind, letters = SIGN_LETTERS): Size => {
  const options = { variant: 'place', letters } as const;
  const { width, height } = nameplateSize(ROOM_SIGNS[kind].name, options);
  const sides = nameplateSize('', options).width;
  const tight = width - sides + TIGHT * 2 * letters;
  return { width: Math.min(width, Math.max(tight, ONE_CELL)), height };
};

export interface Box extends Size {
  x: number;
  y: number;
}

/** A room's sign, in stage pixels from the building's corner */
export interface RoomSign extends Box {
  room: RoomId;
  kind: RoomKind;
  /** How high its letters are, in stage pixels */
  letters: number;
}

// From the line under the row to the middle of the white edge there, of a wall
// between rooms and of the front wall: a sign is centred on it, so the room
// over a sign is always the one it names
const ON_WALL = WALLS.top / 2 - WALLS.inside.rise;
const ON_FRONT = WALLS.top / 2;

/** How much of two boxes overlaps */
export const area = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

const cellLeft = (column: number) => CELLS_AT.x + (column - 1) * CELL;
const cellBottom = (row: number) => CELLS_AT.y + row * CELL_HEIGHT;

/** The picture of a piece: the meeting table has one of its own standing upright */
export const furnitureName = ({ type, cells }: Furniture) =>
  type === 'meetingTable' && cells[0]![0] !== cells.at(-1)![0]
    ? ('furniture/meetingTable-upright' as const)
    : (`furniture/${type}` as const);

const furnitureBox = (piece: Furniture): Box => {
  const [first, last] = [piece.cells[0]!, piece.cells.at(-1)!];
  const { width, height } = sizeOf(furnitureName(piece));
  const middle = (cellLeft(first[1]) + cellLeft(last[1]) + CELL) / 2;
  return {
    x: middle - width / 2,
    y: cellBottom(last[0]) - BASELINE - height,
    width,
    height,
  };
};

/** How far over their cell's lower edge the plate with someone's name begins: under their feet */
export const NAME_ABOVE = 1.5;

/** The lower part of a figure, which hides less of them than the rest */
const FOOT = 6.5;

/** As high as the plate of a short name gets */
const NAME_HEIGHT = 8.5;

/** What a sign should not hide of someone: their figure, the foot of their cell, and their name under it */
export const personBoxes = ([row, column]: Position): {
  figure: Box;
  foot: Box;
  name: Box;
} => {
  const height = TOKEN.height + BASELINE;
  return {
    figure: {
      x: cellLeft(column) + (CELL - TOKEN.width) / 2,
      y: cellBottom(row) - height,
      width: TOKEN.width,
      height,
    },
    foot: {
      x: cellLeft(column),
      y: cellBottom(row) - FOOT,
      width: CELL,
      height: FOOT,
    },
    name: {
      x: cellLeft(column),
      y: cellBottom(row) - NAME_ABOVE,
      width: CELL,
      height: NAME_HEIGHT,
    },
  };
};

// Their name can make room and feet say little about who it is; a head in
// the row below is worth the most
const HEAD = 4;

const hides = (sign: Box, people: readonly Position[]) =>
  people.reduce((sum, position) => {
    const { figure, foot, name } = personBoxes(position);
    const low = area(sign, foot) + area(sign, name);
    return sum + (low > 0 ? low : area(sign, figure) * HEAD);
  }, 0);

/** The front wall's double door and its windows, which a sign must not cover */
const openingsOf = (board: Board): Box[] => {
  const y = cellBottom(board.size);
  const { height } = sizeOf('wall/front');
  return [
    { x: cellLeft(board.entrance[1]) + 4, y, width: 16, height },
    ...board.cells
      .at(-1)!
      .filter(({ window }) => window)
      .map(({ position }) => ({
        x: cellLeft(position[1]) + 2.5,
        y,
        width: 19,
        height,
      })),
  ];
};

/** The doors in the walls between rooms with their frames, which a sign keeps clear of where it can */
const doorsOf = (board: Board): Box[] =>
  board.doors
    .filter(([[a], [b]]) => a !== b)
    .map(([[a, column], [b]]) => ({
      x: cellLeft(column) + 7,
      y: cellBottom(Math.min(a, b)) - WALLS.inside.rise,
      width: 10,
      height: sizeOf('wall/door').height,
    }));

interface Strip {
  row: number;
  from: number;
  to: number;
}

/** Where a room has a wall under its floor, each stretch of it from wall to wall */
const stripsOf = (board: Board, room: RoomId): Strip[] => {
  const roomAt = (row: number, column: number) =>
    board.cells[row - 1]?.[column - 1]?.room;
  const strips: Strip[] = [];
  for (let row = 1; row <= board.size; row++) {
    let first: number | null = null;
    for (let column = 1; column <= board.size + 1; column++) {
      const walled =
        roomAt(row, column) === room && roomAt(row + 1, column) !== room;
      if (walled) first ??= column;
      else if (first !== null) {
        strips.push({
          row,
          from: cellLeft(first),
          to: cellLeft(column),
        });
        first = null;
      }
    }
  }
  return strips;
};

/** Every place a sign fits `apart` from the middle of the walls beside it, best first: low in the room, clear of furniture and doors, near the middle */
const placesApart = (
  board: Board,
  room: RoomId,
  { width, height }: Size,
  apart: number,
) => {
  const obstacles = [...board.furniture.map(furnitureBox), ...doorsOf(board)];
  const openings = openingsOf(board);
  return stripsOf(board, room)
    .flatMap(({ row, ...strip }) => {
      const [from, to] = [strip.from + apart, strip.to - apart];
      const isFront = row === board.size;
      const y = cellBottom(row) + (isFront ? ON_FRONT : ON_WALL) - height / 2;
      return Array.from(
        { length: Math.max(0, Math.floor((to - from - width) / STEP) + 1) },
        (_, step): Box => ({ x: from + step * STEP, y, width, height }),
      )
        .filter(box => openings.every(opening => area(box, opening) === 0))
        .map(box => ({
          box,
          cost:
            (board.size - row) * 4 +
            obstacles.reduce((sum, obstacle) => sum + area(box, obstacle), 0) +
            Math.abs(box.x + width / 2 - (from + to) / 2) * 0.02,
        }));
    })
    .sort((a, b) => a.cost - b.cost)
    .map(({ box }) => box);
};

/** Those on the walls last, for where the others hide more of someone */
const placesOf = (board: Board, room: RoomId, size: Size) => [
  ...placesApart(board, room, size, WALL_HALF),
  ...placesApart(board, room, size, ON_WALLS),
];

/** The rooms whose sign has no place: too narrow at every lower wall, or only the entrance and windows there */
export const roomsWithoutSign = (board: Board): RoomId[] =>
  board.rooms
    .filter(({ id, kind }) => !placesOf(board, id, signSize(kind)).length)
    .map(({ id }) => id);

/**
 * Each room's sign: on the white edge of the wall under the room, the front
 * wall where the room reaches it and else the one under its last strip of
 * floor, out of the way of everyone on the board, the target too. Where they leave it no
 * place it hides as little of them as it can, and `nameSpot` moves the name there.
 * Of `letters` it takes the first that fits the room, whoever stands there,
 * so a sign keeps its size while people move
 */
export const roomSignsOf = (
  board: Board,
  people: readonly Position[],
  letters: readonly number[] = [SIGN_LETTERS],
): RoomSign[] =>
  board.rooms.flatMap(({ id, kind }) => {
    for (const size of letters) {
      const [place] = placesOf(board, id, signSize(kind, size))
        .map(box => ({ box, hidden: hides(box, people) }))
        .sort((a, b) => a.hidden - b.hidden);
      if (place) return [{ room: id, kind, letters: size, ...place.box }];
    }
    return [];
  });

/** An edge of a name's plate, in stage pixels over the lower edge of its cell */
export type NameSpot = { top: number } | { bottom: number };

/** Someone this low is an object or lies down: a plate over their legs would cover all of them */
const LOW = 20;

/** How far a name may hang over the building's foot: on a phone the faces begin right there */
const OVERHANG = 1;

/**
 * Where someone's name goes: under their feet, half in the cell below, where
 * nobody else can be, and right under a sign on the wall there. Where the
 * front wall's bricks have too little room for it under the sign, on a phone,
 * it stands on the sign, over their legs, and over the head of someone low.
 * Where a sign behind them leaves too little room for that, it is where it
 * hides less of them. All in stage pixels, `width` and `height` its plate's
 */
export const nameSpot = (
  signs: readonly RoomSign[],
  [row, column]: Position,
  {
    width,
    height,
    head,
  }: Size & {
    /** The top of the figure, in stage pixels over the lower edge of its cell */
    head: number;
  },
): NameSpot => {
  const plate = {
    ...personBoxes([row, column]).name,
    x: cellLeft(column) + (CELL - width) / 2,
    width,
    height,
  };
  const line = cellBottom(row);
  const sign = signs.find(box => area(box, plate) > 0);
  if (!sign) return { top: NAME_ABOVE };
  const foot = sign.y + sign.height - line;
  const isFront = sign.y + sign.height / 2 > line;
  if (!isFront || foot + height <= WALLS.top + WALLS.front + OVERHANG)
    return { top: -foot };
  const onSign = line - sign.y;
  if (head >= LOW) return { bottom: onSign };
  const over = { ...plate, y: line - head - height };
  const behind = signs.find(box => area(box, over) > 0);
  if (!behind) return { bottom: head };
  const underIt = line - behind.y - behind.height - height;
  const feetHidden = onSign + height - BASELINE;
  return { bottom: feetHidden < head - underIt ? onSign : underIt };
};
