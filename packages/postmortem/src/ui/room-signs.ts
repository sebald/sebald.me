import {
  BASELINE,
  CELL,
  CELL_HEIGHT,
  FURNITURE_SIZE,
  type Size,
  sizeOf,
  TOKEN,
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
  reception: { name: 'Reception', plate: '#6b4a24' },
  bossOffice: { name: 'Boss’s', plate: '#4f2d1e' },
  designStudio: { name: 'Design', plate: '#5c3a68' },
  phoneBooth: { name: 'Phone', plate: '#2c5546' },
  hallway: { name: 'Hallway', plate: '#514c46' },
  itCorner: { name: 'IT corner', plate: '#35414d' },
  serverRoom: { name: 'Server', plate: '#2b3743' },
};

export const SIGN_TEXT = '#fff8e8';
export const SIGN_RIM = '#2a2438';

/** In stage pixels: the letters are 5 high and 3 wide in the game's monospaced font */
export const SIGN_FONT = 5;
const LETTER = 3;
const HEIGHT = 6.5;

/**
 * `scale` makes it smaller than drawn, since a large board would blow it
 * up, or larger, for a small phone. There its sides are narrow, or six
 * letters would no longer fit over one cell
 */
export const signSize = (kind: RoomKind, scale = 1): Size => ({
  width:
    ROOM_SIGNS[kind].name.length * LETTER * scale + (scale > 1 ? 1 : 3 * scale),
  height: HEIGHT * scale,
});

export interface Box extends Size {
  x: number;
  y: number;
}

/** A room's sign, in stage pixels from the building's corner */
export interface RoomSign extends Box {
  room: RoomId;
  kind: RoomKind;
  scale: number;
}

const WALL_HALF = 1.5;
const STEP = 0.5;

// From the line under the row: the foot of a sign on the floor, at the wall's
// top edge, or the head of one on the front wall
const ON_FLOOR = -1.5;
const ON_FRONT = 0.5;

/** How far two boxes overlap, from side to side and up and down */
const overlap = (a: Box, b: Box) => ({
  width: Math.max(
    0,
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  ),
  height: Math.max(
    0,
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
  ),
});

export const area = (a: Box, b: Box) => {
  const { width, height } = overlap(a, b);
  return width * height;
};

const cellLeft = (column: number) => CELLS_AT.x + (column - 1) * CELL;
const cellBottom = (row: number) => CELLS_AT.y + row * CELL_HEIGHT;

const furnitureBox = ({ type, cells }: Furniture): Box => {
  const [first, last] = [cells[0]!, cells.at(-1)!];
  const upright = first[0] !== last[0];
  const { width, height } =
    type === 'meetingTable' && upright
      ? sizeOf('furniture/meetingTable-upright')
      : FURNITURE_SIZE[type];
  const middle = (cellLeft(first[1]) + cellLeft(last[1]) + CELL) / 2;
  return {
    x: middle - width / 2,
    y: cellBottom(last[0]) - BASELINE - height,
    width,
    height,
  };
};

/** What a sign should not hide of someone: their figure, and the foot of their cell, where the name tag is */
export const personBoxes = ([row, column]: Position): {
  figure: Box;
  foot: Box;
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
      y: cellBottom(row) - HEIGHT,
      width: CELL,
      height: HEIGHT,
    },
  };
};

// Over someone's feet the name tag can make room; over the head of someone
// in the row below nothing can
const HEAD = 4;

const hides = (sign: Box, people: readonly Position[]) =>
  people.reduce((sum, position) => {
    const { figure, foot } = personBoxes(position);
    const feet = area(sign, foot);
    return sum + (feet > 0 ? feet : area(sign, figure) * HEAD);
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
          from: cellLeft(first) + WALL_HALF,
          to: cellLeft(column) - WALL_HALF,
        });
        first = null;
      }
    }
  }
  return strips;
};

/** Every place a sign fits, best first: low in the room, clear of furniture, near the middle */
const placesOf = (board: Board, room: RoomId, { width, height }: Size) => {
  const furniture = board.furniture.map(furnitureBox);
  const openings = openingsOf(board);
  return stripsOf(board, room)
    .flatMap(({ row, from, to }) => {
      const isFront = row === board.size;
      const y = cellBottom(row) + (isFront ? ON_FRONT : ON_FLOOR - height);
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

/** The rooms whose sign has no place: too narrow at every lower wall, or only the entrance and windows there */
export const roomsWithoutSign = (board: Board): RoomId[] =>
  board.rooms
    .filter(({ id, kind }) => !placesOf(board, id, signSize(kind)).length)
    .map(({ id }) => id);

/**
 * Each room's sign: at the bottom of the room, on the front wall where the
 * room reaches it and else on its last strip of floor, out of the way of
 * everyone on the board, the target too. Where they leave it no place it
 * hides as little of them as it can, and `tagLift` moves the name tag there.
 * Of `scales` it takes the first that fits the room, whoever stands there,
 * so a sign keeps its size while people move
 */
export const roomSignsOf = (
  board: Board,
  people: readonly Position[],
  scales: readonly number[] = [1],
): RoomSign[] =>
  board.rooms.flatMap(({ id, kind }) => {
    for (const scale of scales) {
      const [place] = placesOf(board, id, signSize(kind, scale))
        .map(box => ({ box, hidden: hides(box, people) }))
        .sort((a, b) => a.hidden - b.hidden);
      if (place) return [{ room: id, kind, scale, ...place.box }];
    }
    return [];
  });

/** How far up a person's name tag moves so that no sign covers it, in stage pixels */
export const tagLift = (
  signs: readonly RoomSign[],
  position: Position,
): number => {
  const { foot } = personBoxes(position);
  const sign = signs.find(box => area(box, foot) > 0);
  return sign ? cellBottom(position[0]) - sign.y : 0;
};
