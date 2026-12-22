import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, CELL_HEIGHT } from '../assets/manifest';
import { INCIDENT_FILES } from '../incidents';
import { type Board, type Position, ROOM_KINDS } from '../lib/board';
import { parseIncident } from '../lib/incident';
import {
  type Box,
  ROOM_SIGNS,
  roomSignsOf,
  roomsWithoutSign,
  SIGN_TEXT,
  signSize,
  tagLift,
} from './room-signs';
import { CELLS_AT } from './walls';

const incidents = INCIDENT_FILES.map(file => {
  const parsed = parseIncident(file);
  assert.ok(parsed.ok);
  return parsed.incident;
});

const cellBox = ([row, column]: Position): Box => ({
  x: CELLS_AT.x + (column - 1) * CELL,
  y: CELLS_AT.y + (row - 1) * CELL_HEIGHT,
  width: CELL,
  height: CELL_HEIGHT,
});

const touch = (a: Box, b: Box) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

/** Nobody, everyone where they belong, and one person on each cell in turn */
const crowds = (board: Board, solution: Iterable<Position>): Position[][] => [
  [],
  [...solution],
  ...board.cells.flat().map(({ position }) => [position]),
];

const luminance = (hex: string, dim = 1) => {
  const [r, g, b] = [1, 3, 5].map(at => {
    const value = (parseInt(hex.slice(at, at + 2), 16) / 255) * dim;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe('roomSignsOf', () => {
  it('gives every room of every incident one sign, wherever people stand', () => {
    for (const { id, board, solution } of incidents) {
      assert.deepEqual(roomsWithoutSign(board), [], id);
      for (const people of crowds(board, solution.values()))
        assert.deepEqual(
          roomSignsOf(board, people).map(({ room }) => room),
          board.rooms.map(room => room.id),
          id,
        );
    }
  });

  it('keeps a sign on its own floor or on the front wall below it', () => {
    for (const { id, board, solution } of incidents)
      for (const people of crowds(board, solution.values()))
        for (const sign of roomSignsOf(board, people)) {
          const front = CELLS_AT.y + board.size * CELL_HEIGHT;
          const onFront = sign.y >= front;
          const row = onFront
            ? board.size
            : Math.floor((sign.y - CELLS_AT.y) / CELL_HEIGHT) + 1;
          for (const { position, room } of board.cells[row - 1]!) {
            const cell = cellBox(position);
            const over = touch(sign, onFront ? { ...cell, y: sign.y } : cell);
            assert.ok(!over || room === sign.room, `${id} ${sign.kind}`);
          }
        }
  });

  it('leaves the yoghurt in sight with Nadia standing below it', () => {
    const { board } = incidents.find(({ id }) => id === 'INC-001')!;
    const yoghurt: Position = [2, 1];
    const kitchen = roomSignsOf(board, [yoghurt, [3, 2]]).find(
      ({ kind }) => kind === 'kitchen',
    )!;
    assert.ok(!touch(kitchen, cellBox(yoghurt)));
    assert.ok(kitchen.x >= cellBox([3, 2]).x + 22);
  });

  it('covers neither the entrance nor a window of the front wall', () => {
    for (const { id, board } of incidents) {
      const front = CELLS_AT.y + board.size * CELL_HEIGHT;
      const doorway = {
        x: cellBox(board.entrance).x + 4,
        y: front,
        width: 16,
        height: 11,
      };
      for (const sign of roomSignsOf(board, [])) {
        assert.ok(!touch(sign, doorway), `${id} ${sign.kind}`);
        for (const { position, window } of board.cells.at(-1)!)
          assert.ok(
            !window ||
              !touch(sign, {
                x: cellBox(position).x + 2.5,
                y: front,
                width: 19,
                height: 11,
              }),
            `${id} ${sign.kind}`,
          );
      }
    }
  });
});

describe('tagLift', () => {
  it('moves a name tag above the sign it would lie under, and no other', () => {
    let lifted = 0;
    for (const { id, board, solution } of incidents)
      for (const people of crowds(board, solution.values())) {
        const signs = roomSignsOf(board, people);
        for (const person of people) {
          const lift = tagLift(signs, person);
          const cell = cellBox(person);
          const tag = {
            ...cell,
            y: cell.y + CELL_HEIGHT - 6 - lift,
            height: 6,
          };
          assert.ok(
            signs.every(sign => !touch(sign, tag)),
            `${id} ${person}`,
          );
          const unmoved = { ...tag, y: tag.y + lift };
          if (lift > 0) {
            lifted++;
            assert.ok(signs.some(sign => touch(sign, unmoved)));
          }
        }
      }
    assert.ok(lifted > 0);
  });
});

describe('a sign', () => {
  it('fits one cell with up to six letters, two with more', () => {
    for (const kind of ROOM_KINDS) {
      const { width } = signSize(kind);
      const cells = ROOM_SIGNS[kind].name.length <= 6 ? 1 : 2;
      assert.ok(width <= cells * CELL - 3, kind);
      assert.ok(cells === 1 || width > CELL - 3, kind);
    }
  });

  it('reads at 7:1 in the light, and at 4.5:1 where a taken row dims it', () => {
    const TAKEN = 0.68; // the brightness in TAKEN_FILTER
    for (const kind of ROOM_KINDS) {
      const ratio = (dim: number) =>
        (luminance(SIGN_TEXT, dim) + 0.05) /
        (luminance(ROOM_SIGNS[kind].plate, dim) + 0.05);
      assert.ok(ratio(1) >= 7, kind);
      assert.ok(ratio(TAKEN) >= 4.5, kind);
    }
  });
});
