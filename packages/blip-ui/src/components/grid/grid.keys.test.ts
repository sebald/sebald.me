import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { stepCell } from './grid.keys.ts';

const size = { rows: 6, columns: 6 };
const step = (key: string, at: [number, number], ctrl = false) =>
  stepCell({ key, ctrlKey: ctrl, metaKey: false }, at, size);

describe('stepCell', () => {
  it('moves one cell with the arrows', () => {
    assert.deepEqual(step('ArrowUp', [3, 3]), [2, 3]);
    assert.deepEqual(step('ArrowDown', [3, 3]), [4, 3]);
    assert.deepEqual(step('ArrowLeft', [3, 3]), [3, 2]);
    assert.deepEqual(step('ArrowRight', [3, 3]), [3, 4]);
  });

  it('stops at the edges', () => {
    assert.deepEqual(step('ArrowUp', [1, 3]), [1, 3]);
    assert.deepEqual(step('ArrowDown', [6, 3]), [6, 3]);
    assert.deepEqual(step('ArrowLeft', [3, 1]), [3, 1]);
    assert.deepEqual(step('ArrowRight', [3, 6]), [3, 6]);
  });

  it('goes to the ends of the row with Home and End, of the grid with Ctrl', () => {
    assert.deepEqual(step('Home', [3, 4]), [3, 1]);
    assert.deepEqual(step('End', [3, 4]), [3, 6]);
    assert.deepEqual(step('Home', [3, 4], true), [1, 1]);
    assert.deepEqual(step('End', [3, 4], true), [6, 6]);
  });

  it('takes no other key', () => {
    assert.equal(step('x', [3, 3]), null);
    assert.equal(step('Enter', [3, 3]), null);
    assert.equal(step('s', [3, 3]), null);
  });

  it('brings a position outside the grid back in', () => {
    assert.deepEqual(step('ArrowRight', [9, 9]), [6, 6]);
  });
});
