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
 * another size: the largest with which “Reception” fits beside the entrance
 * of INC-026, the tightest room there is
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

export const signSize = (kind: RoomKind, letters = SIGN_LETTERS): Size =>
  nameplateSize(ROOM_SIGNS[kind].name, { variant: 'place', letters });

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

/** How far a sign keeps from the middle of the walls beside it: clear of them, or on them where it is too long for one cell */
const WALL_HALF = 1.5;
const ON_WALLS = 0.5;
const STEP = 0.5;

// From the line under the row: the foot of a sign on the floor, at the wall's
// top edge, or of one on the front wall, as low as it goes, so the name of
// whoever stands over it hangs low too and leaves their legs in sight
const ON_FLOOR = -1.5;
const ON_FRONT = WALLS.top + WALLS.front;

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

/** How far over their cell's lower edge the plate with someone's name begins: under their feet, and under a sign on the floor there */
export const NAME_ABOVE = -ON_FLOOR;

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

/** Every place a sign fits `apart` from the middle of the walls beside it, best first: low in the room, clear of furniture, near the middle */
const placesApart = (
  board: Board,
  room: RoomId,
  { width, height }: Size,
  apart: number,
) => {
  const furniture = board.furniture.map(furnitureBox);
  const openings = openingsOf(board);
  return stripsOf(board, room)
    .flatMap(({ row, ...strip }) => {
      const [from, to] = [strip.from + apart, strip.to - apart];
      const isFront = row === board.size;
      const y = cellBottom(row) + (isFront ? ON_FRONT : ON_FLOOR) - height;
      return Array.from(
        { length: Math.max(0, Math.floor((to - from - width) / STEP) + 1) },
        (_, step): Box => ({ x: from + step * STEP, y, width, height }),
      )
        .filter(box => openings.every(opening => area(box, opening) === 0))
        .map(box => ({
          box,
          cost:
            (board.size - row) * 4 +
            furniture.reduce((sum, piece) => sum + area(box, piece), 0) +
            Math.abs(box.x + width / 2 - (from + to) / 2) * 0.02,
        }));
    })
    .sort((a, b) => a.cost - b.cost)
    .map(({ box }) => box);
};

const placesOf = (board: Board, room: RoomId, size: Size) => {
  const clear = placesApart(board, room, size, WALL_HALF);
  return clear.length ? clear : placesApart(board, room, size, ON_WALLS);
};

/** The rooms whose sign has no place: too narrow at every lower wall, or only the entrance and windows there */
export const roomsWithoutSign = (board: Board): RoomId[] =>
  board.rooms
    .filter(({ id, kind }) => !placesOf(board, id, signSize(kind)).length)
    .map(({ id }) => id);

/**
 * Each room's sign: at the bottom of the room, on the front wall where the
 * room reaches it and else on its last strip of floor, out of the way of
 * everyone on the board, the target too. Where they leave it no place it
 * hides as little of them as it can, and `nameSpot` moves the name there.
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

/** Someone this low is an object or lies down: a plate over their feet would cover all of them */
const LOW = 20;

/**
 * Where someone's name goes: under their feet, half in the cell below, where
 * nobody else can be. Where a sign on the front wall is in its way it stands
 * on the sign, over their shoes, and over the head of someone low, as far
 * as a sign on the floor behind them leaves room. All in stage pixels, `width`
 * and `height` its plate's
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
  if (head >= LOW) return { bottom: line - sign.y };
  const over = { ...plate, y: line - head - height };
  const behind = signs.find(box => area(box, over) > 0);
  return {
    bottom: behind ? line - behind.y - behind.height - height : head,
  };
};
