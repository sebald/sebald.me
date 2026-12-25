import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { stepFace } from './faces.keys';

const open = (n: number, ...closed: number[]) =>
  Array.from({ length: n }, (_, i) => !closed.includes(i));

describe('stepFace', () => {
  it('moves by the arrows and by W, A, S and D', () => {
    assert.equal(stepFace('ArrowRight', 0, 3, open(6)), 1);
    assert.equal(stepFace('d', 0, 3, open(6)), 1);
    assert.equal(stepFace('ArrowDown', 1, 3, open(6)), 4);
    assert.equal(stepFace('w', 4, 3, open(6)), 1);
  });

  it('goes round at the ends, in its row and its column', () => {
    assert.equal(stepFace('ArrowRight', 2, 3, open(6)), 0);
    assert.equal(stepFace('ArrowLeft', 3, 3, open(6)), 5);
    assert.equal(stepFace('ArrowUp', 1, 3, open(6)), 4);
  });

  it('passes over a face that can’t be chosen, and over a hole in the last row', () => {
    assert.equal(stepFace('ArrowRight', 0, 3, open(6, 1)), 2);
    assert.equal(stepFace('ArrowDown', 2, 3, open(5)), 2);
    assert.equal(stepFace('ArrowRight', 4, 3, open(5)), 3);
  });

  it('stays with nowhere to go, and on any other key', () => {
    assert.equal(stepFace('ArrowRight', 0, 3, open(3, 1, 2)), 0);
    assert.equal(stepFace('Enter', 1, 3, open(3)), 1);
  });
});
