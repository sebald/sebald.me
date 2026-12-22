import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, CELL_HEIGHT, MIN_DENSITY } from '../assets/manifest';
import { act, emptyBoard } from '../lib/play';
import { INCIDENTS } from './incidents';
import { markSlots, shakerOf, takenCells, TILE } from './mark-layout';

const { board, cast } = INCIDENTS[0]!;

describe('markSlots', () => {
  it('centres one, and two rows of three with six', () => {
    assert.deepEqual(markSlots(1), [{ x: 8, y: 7 }]);
    assert.deepEqual(
      markSlots(6).map(({ x, y }) => [x, y]),
      [
        [0, 3],
        [8, 3],
        [16, 3],
        [0, 11],
        [8, 11],
        [16, 11],
      ],
    );
  });

  it('centres any number up and down, on art pixels, none hidden', () => {
    for (let count = 1; count <= 10; count++) {
      const slots = markSlots(count);
      assert.equal(slots.length, count);
      const ys = slots.map(({ y }) => y);
      assert.equal(Math.min(...ys), CELL_HEIGHT - (Math.max(...ys) + TILE));
      for (const { x } of slots) {
        assert.ok(x >= 0 && x + TILE <= CELL, `${count}: x ${x}`);
        assert.ok(Number.isInteger(x * MIN_DENSITY));
      }
      for (const [i, a] of slots.entries())
        for (const b of slots.slice(i + 1))
          assert.ok(a.y !== b.y || Math.abs(a.x - b.x) >= TILE / 2);
    }
  });
});

describe('takenCells', () => {
  it('takes nothing on an empty board', () => {
    assert.deepEqual(takenCells(board, emptyBoard()), []);
  });

  it('takes the row and column someone holds, not the cell they stand on', () => {
    const state = act(emptyBoard(), {
      kind: 'place',
      member: cast[0]!.id,
      position: [2, 3],
    });
    const taken = takenCells(board, state);
    assert.equal(taken.length, (board.size - 1) * 2);
    assert.ok(taken.every(([row, column]) => row === 2 || column === 3));
    assert.ok(!taken.some(([row, column]) => row === 2 && column === 3));
  });
});

describe('shakerOf', () => {
  it('shakes the piece that refuses, or who holds the row, column or cell', () => {
    assert.deepEqual(
      shakerOf({ reason: 'furniture', furniture: 'plant' }, [1, 2]),
      { kind: 'furniture', position: [1, 2] },
    );
    const by = cast[0]!.id;
    for (const reason of ['row', 'column', 'occupied'] as const)
      assert.deepEqual(shakerOf({ reason, by }, [1, 2]), {
        kind: 'figure',
        member: by,
      });
    assert.equal(shakerOf({ reason: 'nobody' }, [1, 2]), null);
  });
});
