import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, CELL_HEIGHT, MIN_DENSITY } from '../assets/manifest';
import { act, emptyBoard } from '../lib/play';
import { INCIDENTS } from './incidents';
import {
  markSlots,
  previewOf,
  shakerOf,
  takenCells,
  TILE,
} from './mark-layout';

const { board, cast } = INCIDENTS[0]!;

describe('markSlots', () => {
  it('centres one row, and starts two at the far edge', () => {
    assert.deepEqual(markSlots(1), [{ x: 8, y: 7 }]);
    assert.deepEqual(
      markSlots(6).map(({ x, y }) => [x, y]),
      [
        [0, 0],
        [8, 0],
        [16, 0],
        [0, 8],
        [8, 8],
        [16, 8],
      ],
    );
  });

  it('keeps any number inside the cell, on art pixels, none hidden', () => {
    for (let count = 1; count <= 10; count++) {
      const slots = markSlots(count);
      assert.equal(slots.length, count);
      const ys = slots.map(({ y }) => y);
      assert.ok(Math.min(...ys) >= 0 && Math.max(...ys) + TILE <= CELL_HEIGHT);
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

describe('previewOf', () => {
  const incident = INCIDENTS[0]!;
  const [first, second] = cast;
  const free = board.cells
    .flat()
    .map(({ position }) => position)
    .filter(
      at =>
        !board.furniture.some(({ cells }) =>
          cells.some(cell => String(cell) === String(at)),
        ),
    );
  const [here, elsewhere] = free;
  const blocked = board.furniture.find(({ type }) => type === 'desk')!
    .cells[0]!;
  const aimAt = (
    position: typeof blocked,
    rest: Partial<Parameters<typeof previewOf>[0]> = {},
  ) =>
    previewOf({
      incident,
      board: emptyBoard(),
      selected: first!.id,
      notes: false,
      position,
      ...rest,
    });

  it('shows the picked person, their mark or an X where a press puts it', () => {
    assert.deepEqual(aimAt(here!), {
      kind: 'place',
      member: first!.id,
      position: here,
    });
    assert.deepEqual(aimAt(here!, { notes: true }), {
      kind: 'mark',
      member: first!.id,
      position: here,
    });
    assert.deepEqual(aimAt(here!, { crossing: true }), {
      kind: 'cross',
      position: here,
    });
  });

  it('refuses where the press would', () => {
    for (const rest of [{}, { notes: true }, { crossing: true }])
      assert.equal(aimAt(blocked, rest)?.kind, 'refuse');
  });

  it('shows nothing where a press takes away, selects or has nobody to place', () => {
    const crossed = act(emptyBoard(), { kind: 'cross', position: here! });
    assert.equal(aimAt(here!, { board: crossed, crossing: true }), null);
    const marked = act(emptyBoard(), {
      kind: 'mark',
      member: first!.id,
      position: here!,
    });
    assert.equal(aimAt(here!, { board: marked, notes: true }), null);
    const placed = act(emptyBoard(), {
      kind: 'place',
      member: second!.id,
      position: here!,
    });
    assert.equal(aimAt(here!, { board: placed }), null);
    assert.equal(aimAt(elsewhere!, { selected: null }), null);
  });
});
