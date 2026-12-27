import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CELL, MARKER_HEIGHTS, type MarkerHeight } from '../assets/manifest';
import { tilePaths } from './tile-paths';

const pixelsOf = (depth: MarkerHeight) => {
  const at = new Map<string, number>();
  for (const [i, { d }] of tilePaths(depth).entries())
    for (const [, x, y, to] of d.matchAll(/M(\d+) (\d+)H(\d+)/g))
      for (let column = Number(x); column < Number(to); column++) {
        const key = `${column},${y}`;
        assert.ok(!at.has(key), `${key} is painted once`);
        at.set(key, i);
      }
  return at;
};

describe('tilePaths', () => {
  for (const depth of MARKER_HEIGHTS)
    it(`leaves floor around a tile ${depth} deep and has its shape on all four sides`, () => {
      const pixels = pixelsOf(depth);
      for (let y = 0; y < depth; y++)
        for (let x = 0; x < CELL; x++) {
          const isPainted = pixels.has(`${x},${y}`);
          if (x === 0 || y === 0 || x === CELL - 1 || y === depth - 1)
            assert.ok(!isPainted);
          assert.equal(pixels.has(`${CELL - 1 - x},${y}`), isPainted);
          assert.equal(pixels.has(`${x},${depth - 1 - y}`), isPainted);
        }
    });

  it('has a middle lighter than its rings, however low', () => {
    for (const depth of MARKER_HEIGHTS) {
      const paths = tilePaths(depth);
      const middle = pixelsOf(depth).get(
        `${CELL / 2},${Math.floor(depth / 2)}`,
      );
      assert.ok(paths[middle!]!.opacity <= 0.46);
    }
  });
});
