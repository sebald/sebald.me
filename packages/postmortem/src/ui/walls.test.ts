import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, sizeOf, WALLS } from '../assets/manifest';
import { INCIDENT_FILES } from '../incidents';
import { parseIncident } from '../lib/incident';
import { samePosition } from '../lib/rules';
import { buildingSize, CELLS_AT, wallsOf } from './walls';

const boards = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok);
  return parsed.incident;
});

const board = boards.find(({ id }) => id === 'INC-003')!.board;

describe('buildingSize', () => {
  it('puts the outer walls outside the cells', () => {
    assert.deepEqual(buildingSize(6), { width: 150, height: 177 });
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
        const runsDown = whole.height === CELL && whole.width === WALLS.top;
        const length = runsDown ? wall.height : wall.width;
        assert.ok(wall.from + length <= CELL, name);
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
    const y = CELLS_AT.y + row * CELL - WALLS.inside.rise;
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
      const row = Math.floor((y - CELLS_AT.y) / CELL) + 1;
      const column = Math.floor((x - CELLS_AT.x) / CELL) + 1;
      const cell = board.cells
        .flat()
        .find(({ position }) => samePosition(position, [row, column]))!;
      assert.equal(sprite, `wall/inside/${kinds.get(cell.room)}`);
    }
  });
});
