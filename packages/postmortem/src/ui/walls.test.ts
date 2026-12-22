import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, CELL_HEIGHT, sizeOf, WALLS } from '../assets/manifest';
import { INCIDENT_FILES } from '../incidents';
import { parseIncident } from '../lib/incident';
import { samePosition } from '../lib/rules';
import { buildingSize, CELLS_AT, floorDepth, wallsOf } from './walls';

const boards = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok);
  return parsed.incident;
});

const board = boards.find(({ id }) => id === 'INC-003')!.board;

describe('buildingSize', () => {
  it('puts the outer walls outside the cells', () => {
    const side = sizeOf('wall/side').width;
    const front = sizeOf('wall/front').height;
    assert.deepEqual(buildingSize(6), {
      width: side + 6 * CELL + side,
      height: WALLS.top + WALLS.back.above + 6 * CELL_HEIGHT + front,
    });
  });
});

describe('floorDepth', () => {
  it('leaves out what a wall covers: the back wall, and one between rooms', () => {
    for (const { board } of boards)
      for (const [r, row] of board.cells.entries())
        for (const [c, { room }] of row.entries()) {
          const above = board.cells[r - 1]?.[c];
          assert.equal(
            floorDepth(board, [r + 1, c + 1]),
            !above ? 10 : above.room === room ? 22 : 13,
          );
        }
  });
});

describe('wallsOf', () => {
  it('keeps every piece inside the building and inside its sprite', () => {
    for (const { id, board } of boards) {
      const { width, height } = buildingSize(board.size);
      for (const wall of wallsOf(board)) {
        const name = `${id} ${wall.sprite} at ${wall.x},${wall.y}`;
        assert.ok(wall.x >= 0 && wall.x + wall.width <= width, name);
        assert.ok(wall.y >= 0 && wall.y + wall.height <= height, name);
        const whole = sizeOf(wall.sprite);
        const runsDown =
          whole.height === CELL_HEIGHT && whole.width === WALLS.top;
        const length = runsDown ? wall.height : wall.width;
        assert.ok(wall.from + length <= (runsDown ? CELL_HEIGHT : CELL), name);
      }
    }
  });

  it('shows a window for every window cell', () => {
    for (const { id, board } of boards) {
      const shown = wallsOf(board).filter(({ sprite }) =>
        sprite.endsWith('-window'),
      );
      const windows = board.cells.flat().filter(({ window }) => window);
      assert.equal(shown.length, windows.length, id);
    }
  });

  it('leaves one entrance, under its cell', () => {
    for (const { id, board } of boards) {
      const entrances = wallsOf(board).filter(
        ({ sprite }) => sprite === 'wall/front-entrance',
      );
      assert.equal(entrances.length, 1, id);
      assert.equal(
        entrances[0]!.x,
        CELLS_AT.x + (board.entrance[1] - 1) * CELL,
        id,
      );
    }
  });

  it('cuts a door into both sides without shifting the pattern', () => {
    const [[row, column]] = board.doors.find(([a, b]) => a[1] === b[1])!;
    const x = CELLS_AT.x + (column - 1) * CELL;
    const y = CELLS_AT.y + row * CELL_HEIGHT - WALLS.inside.rise;
    const edge = wallsOf(board).filter(
      wall => wall.sprite === 'wall/top' && wall.y === y,
    );
    const pieces = edge.filter(wall => wall.x >= x && wall.x < x + CELL);
    assert.deepEqual(
      pieces.map(wall => [wall.x - x, wall.width, wall.from, wall.cut]),
      [
        [0, 5, 0, 'end'],
        [19, 5, 19, 'start'],
      ],
    );
  });

  it('draws an inside wall in the look of the room below it', () => {
    const kinds = new Map(board.rooms.map(room => [room.id, room.kind]));
    for (const { sprite, x, y } of wallsOf(board)) {
      if (!sprite.startsWith('wall/inside/')) continue;
      const row = Math.floor((y - CELLS_AT.y) / CELL_HEIGHT) + 1;
      const column = Math.floor((x - CELLS_AT.x) / CELL) + 1;
      const cell = board.cells
        .flat()
        .find(({ position }) => samePosition(position, [row, column]))!;
      assert.equal(sprite, `wall/inside/${kinds.get(cell.room)}`);
    }
  });

  it('shows each window in the wall its cell stands at', () => {
    for (const { id, board } of boards) {
      const walls = wallsOf(board);
      for (const { position, window } of board.cells.flat()) {
        if (!window) continue;
        const [row, column] = position;
        const x = CELLS_AT.x + (column - 1) * CELL;
        const y = CELLS_AT.y + (row - 1) * CELL_HEIGHT;
        const [sprite, atX, atY] =
          row === 1
            ? ['wall/back-window', x, WALLS.top]
            : row === board.size
              ? ['wall/front-window', x, y + CELL_HEIGHT]
              : ['wall/side-window', column === 1 ? 0 : x + CELL, y];
        assert.ok(
          walls.some(
            wall => wall.sprite === sprite && wall.x === atX && wall.y === atY,
          ),
          `${id} ${position}`,
        );
      }
    }
  });

  it('runs a wall beside the back wall on into row 1 without a seam', () => {
    for (const { id, board } of boards) {
      const upper = wallsOf(board).filter(
        ({ sprite, y }) => sprite === 'wall/side' && y < CELLS_AT.y,
      );
      assert.ok(upper.length >= 2, id);
      for (const wall of upper) {
        assert.equal(wall.y, WALLS.top, id);
        assert.equal(wall.y + wall.height, CELLS_AT.y, id);
        assert.equal(wall.from + wall.height, CELL_HEIGHT, id);
      }
    }
  });

  it('ends the wall over a door running down below the face it meets', () => {
    let doors = 0;
    for (const { id, board } of boards) {
      for (const [a, b] of board.doors) {
        if (a[0] !== b[0]) continue;
        doors++;
        const x =
          CELLS_AT.x + (Math.max(a[1], b[1]) - 1) * CELL - WALLS.top / 2;
        const y = CELLS_AT.y + (a[0] - 1) * CELL_HEIGHT;
        const pieces = wallsOf(board).filter(
          wall => wall.x === x && wall.y >= y && wall.y < y + CELL_HEIGHT,
        );
        assert.deepEqual(
          pieces
            .filter(({ sprite }) => sprite === 'wall/side')
            .map(wall => [wall.y - y, wall.height, wall.from, wall.cut]),
          [
            [0, 10, 0, 'end'],
            [18, 4, 18, 'start'],
          ],
          id,
        );
      }
    }
    assert.ok(doors > 0);
  });
});
