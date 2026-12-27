import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, CELL_HEIGHT } from '../assets/manifest';
import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import type { Position } from '../lib/board';
import { type Clue, parseIncident } from '../lib/incident';
import { keepsColour, litBoxes, lightOf } from './statement-light';
import { buildingSize, CELLS_AT } from './walls';

const parsed = parseIncident(inc001);
assert.ok(parsed.ok);
const { incident } = parsed;
const { board } = incident;

const clue = (type: Clue['type']) =>
  incident.clues.find(clue => clue.type === type);

describe('lightOf', () => {
  it('is null for a statement that names no place', () => {
    const [a, b] = incident.cast;
    assert.equal(
      lightOf(incident, {
        type: 'sameRoomAs',
        subject: a!.id,
        other: b!.id,
        text: '',
      }),
      null,
    );
  });

  it('takes the wall along only for the windows', () => {
    for (const { type } of incident.clues) {
      const light = lightOf(incident, clue(type)!);
      if (light) assert.equal(light.walls, type === 'byWindow');
    }
  });
});

describe('keepsColour', () => {
  const named: Position[] = [[2, 3]];

  it('keeps a piece in colour once one of its cells is named', () => {
    const light = { cells: named, walls: false };
    assert.ok(keepsColour(light, [[2, 3]]));
    assert.ok(
      keepsColour(light, [
        [2, 2],
        [2, 3],
      ]),
    );
  });

  it('leaves its neighbours grey', () => {
    const light = { cells: named, walls: false };
    for (const next of [
      [1, 3],
      [3, 3],
      [2, 2],
      [2, 4],
    ] as Position[])
      assert.ok(!keepsColour(light, [next]));
  });
});

describe('litBoxes', () => {
  const { width, height } = buildingSize(board.size);

  it('is the floor alone, not the wall over it', () => {
    const [box] = litBoxes({ cells: [[1, 1]], walls: false }, board);
    assert.deepEqual(box, {
      x: CELLS_AT.x,
      y: CELLS_AT.y + CELL_HEIGHT - 10,
      width: CELL,
      height: 10,
    });
  });

  it('reaches over the outer wall for a window', () => {
    const size = board.size;
    const [corner, opposite] = litBoxes(
      {
        cells: [
          [1, 1],
          [size, size],
        ],
        walls: true,
      },
      board,
    );
    assert.deepEqual([corner!.x, corner!.y], [0, 0]);
    assert.deepEqual(
      [opposite!.x + opposite!.width, opposite!.y + opposite!.height],
      [width, height],
    );
  });
});
