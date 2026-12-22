import {
  CELL,
  CELL_HEIGHT,
  ROOM_WALL_SIZE,
  MARKER_HEIGHTS,
  type MarkerHeight,
  type RoomWallPiece,
  WALL_SIZE,
  WALLS,
  type WallPiece,
} from '../assets/manifest';
import type { Board, Position, RoomKind } from '../lib/board';
import { samePosition } from '../lib/rules';

export type WallSprite =
  | `wall/${WallPiece}`
  | `wall/${RoomWallPiece}/${RoomKind}`;

/** A piece of wall, in stage pixels from the building's corner */
export interface Wall {
  sprite: WallSprite;
  x: number;
  y: number;
  width: number;
  height: number;
  /**
   * The part of the sprite it shows, from its left or top edge: a door
   * cuts pieces and never shifts them, or their pattern would break
   */
  from: number;
  /** Which ends a door cut, to be closed with a line */
  cut?: 'start' | 'end';
}

/** Where the cells start in the building: past its left wall, under the back one */
export const CELLS_AT = {
  x: WALLS.top,
  y: WALLS.top + WALLS.back.above,
} as const;

export const buildingSize = (size: number) => ({
  width: size * CELL + WALLS.top * 2,
  height: CELLS_AT.y + size * CELL_HEIGHT + WALLS.top + WALLS.front,
});

/** How much of a cell's floor shows, from its front edge up: the rest is behind a wall's face */
export const floorDepth = (
  { cells }: Board,
  [row, column]: Position,
): MarkerHeight => {
  const [open, underWall, underBack] = MARKER_HEIGHTS;
  if (row === 1) return underBack;
  const walled =
    cells[row - 2]![column - 1]!.room !== cells[row - 1]![column - 1]!.room;
  return walled ? underWall : open;
};

const JAMB = (CELL - WALLS.door) / 2;

// A door in a wall running front to back: the face of the wall above hangs
// 9 into the cell, so the upper end stops below it, or it would not show
const UPPER_JAMB = 10;
const LOWER_JAMB = 4;

interface Span {
  from: number;
  to: number;
  cut?: Wall['cut'];
}

const ACROSS: Span[] = [{ from: 0, to: CELL }];
const DOWN: Span[] = [{ from: 0, to: CELL_HEIGHT }];
const ACROSS_DOOR: Span[] = [
  { from: 0, to: JAMB, cut: 'end' },
  { from: CELL - JAMB, to: CELL, cut: 'start' },
];
const DOWN_DOOR: Span[] = [
  { from: 0, to: UPPER_JAMB, cut: 'end' },
  { from: CELL_HEIGHT - LOWER_JAMB, to: CELL_HEIGHT, cut: 'start' },
];

// Beside the back wall's upper part: the lower end of a piece, so its
// pattern runs on into row 1's
const BESIDE_BACK: Span[] = [
  { from: CELL_HEIGHT - WALLS.back.above, to: CELL_HEIGHT },
];

const across = (
  sprite: WallSprite,
  x: number,
  y: number,
  height: number,
  spans: Span[] = ACROSS,
): Wall[] =>
  spans.map(({ from, to, cut }) => ({
    sprite,
    x: x + from,
    y,
    width: to - from,
    height,
    from,
    cut,
  }));

const down = (
  sprite: WallSprite,
  x: number,
  y: number,
  spans: Span[] = DOWN,
): Wall[] =>
  spans.map(({ from, to, cut }) => ({
    sprite,
    x,
    y: y + from,
    width: WALLS.top,
    height: to - from,
    from,
    cut,
  }));

/**
 * Every wall of the building, in the order they are drawn: the back
 * wall's face, the walls between rooms, the outer walls round them
 */
export const wallsOf = (board: Board): Wall[] => {
  const { size, cells } = board;
  const kinds = new Map(board.rooms.map(room => [room.id, room.kind]));
  const at = ([row, column]: Position) => cells[row - 1]?.[column - 1];
  const left = (column: number) => CELLS_AT.x + (column - 1) * CELL;
  const top = (row: number) => CELLS_AT.y + (row - 1) * CELL_HEIGHT;
  const door = (a: Position, b: Position) =>
    board.doors.some(
      ([c, d]) =>
        (samePosition(a, c) && samePosition(b, d)) ||
        (samePosition(a, d) && samePosition(b, c)),
    );
  const right = CELLS_AT.x + size * CELL;
  const front = CELLS_AT.y + size * CELL_HEIGHT;

  const back: Wall[] = [];
  const faces: Wall[] = [];
  const edges: Wall[] = [];
  const outer: Wall[] = [];

  for (const { position, room, window } of cells.flat()) {
    const [row, column] = position;
    const kind = kinds.get(room)!;
    const x = left(column);
    const y = top(row);
    const above = at([row - 1, column]);
    const before = at([row, column - 1]);

    if (row === 1) {
      const { height } = ROOM_WALL_SIZE.back;
      back.push(...across(`wall/back/${kind}`, x, WALLS.top, height));
      if (window)
        back.push(...across('wall/back-window', x, WALLS.top, height));
      outer.push(...across('wall/top', x, 0, WALLS.top));
    } else if (above && above.room !== room) {
      const spans = door(position, above.position) ? ACROSS_DOOR : ACROSS;
      const edge = y - WALLS.inside.rise;
      faces.push(
        ...across(
          `wall/inside/${kind}`,
          x,
          edge + WALLS.top,
          WALLS.inside.face,
          spans,
        ),
      );
      edges.push(...across('wall/top', x, edge, WALLS.top, spans));
    }

    if (before && before.room !== room) {
      const line = x - WALLS.top / 2;
      if (row === 1)
        edges.push(...down('wall/side', line, y - CELL_HEIGHT, BESIDE_BACK));
      edges.push(
        ...down(
          'wall/side',
          line,
          y,
          door(position, before.position) ? DOWN_DOOR : DOWN,
        ),
      );
    }

    for (const [edge, edgeX] of [
      [1, 0],
      [size, right],
    ] as const) {
      if (column !== edge) continue;
      if (row === 1)
        outer.push(...down('wall/side', edgeX, y - CELL_HEIGHT, BESIDE_BACK));
      // A corner's window is in the back or the front wall, which face the player
      const glazed = window && row !== 1 && row !== size;
      outer.push(...down(glazed ? 'wall/side-window' : 'wall/side', edgeX, y));
    }

    if (row === size) {
      const { height } = WALL_SIZE.front;
      outer.push(
        ...across(
          samePosition(board.entrance, position)
            ? 'wall/front-entrance'
            : window
              ? 'wall/front-window'
              : 'wall/front',
          x,
          front,
          height,
        ),
      );
    }
  }

  // The front runs on under the side walls: the ends of one more piece
  const { height } = WALL_SIZE.front;
  outer.push(
    ...across('wall/front', -CELL + CELLS_AT.x, front, height, [
      { from: CELL - WALLS.top, to: CELL },
    ]),
    ...across('wall/front', right, front, height, [{ from: 0, to: WALLS.top }]),
  );
  return [...back, ...faces, ...edges, ...outer];
};
