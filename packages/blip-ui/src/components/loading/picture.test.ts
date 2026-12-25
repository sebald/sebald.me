import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DOTS } from './dots.ts';
import { FULL_WEEK } from './full-week.ts';
import { type LoadingPicture, type Shape, boxPath, cuesOf } from './picture.ts';

const LAMP: Shape = [['info', boxPath(0, 0, 1, 1)]];
const picture = (at: LoadingPicture['at']): LoadingPicture => ({
  width: 4,
  height: 4,
  length: 4,
  still: 0,
  at,
});

describe('cuesOf', () => {
  it('shows what stays where it is as one cue', () => {
    const cues = cuesOf(picture(() => [{ shape: LAMP, x: 1, y: 1 }]));
    assert.deepEqual(
      cues.map(({ from, to }) => [from, to]),
      [[0, 4]],
    );
  });

  it('begins another where it moves or comes back', () => {
    const cues = cuesOf(
      picture(t =>
        t === 2 ? [] : [{ shape: LAMP, x: t === 3 ? 0 : 1, y: 1 }],
      ),
    );
    assert.deepEqual(
      cues.map(({ x, from, to }) => [x, from, to]),
      [
        [1, 0, 2],
        [0, 3, 4],
      ],
    );
  });

  it('puts a higher z over a lower one, whichever came first', () => {
    const cues = cuesOf(
      picture(() => [
        { shape: LAMP, x: 0, y: 0, z: 2 },
        { shape: LAMP, x: 1, y: 0 },
      ]),
    );
    assert.deepEqual(
      cues.map(cue => cue.x),
      [1, 0],
    );
  });
});

for (const [name, own] of Object.entries({ DOTS, FULL_WEEK }))
  describe(name, () => {
    it('draws every picture of a round, whole pixels only', () => {
      for (const { shape, x, y, from, to } of cuesOf(own)) {
        assert.ok(Number.isInteger(x) && Number.isInteger(y), `${x} ${y}`);
        assert.ok(from < to && to <= own.length);
        for (const [, path] of shape) assert.doesNotMatch(path, /NaN|\./);
      }
      for (let t = 0; t < own.length; t++) assert.ok(own.at(t).length, `${t}`);
    });

    it('starts and stands still within the round', () => {
      assert.ok(own.still < own.length && (own.start ?? 0) < own.length);
    });
  });
