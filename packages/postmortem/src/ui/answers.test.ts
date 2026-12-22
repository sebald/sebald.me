import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Rect } from '../assets/art';
import { ANSWERS, answerOf } from './answers';
import { INCIDENTS } from './incidents';
import { ANSWER_AT, WAVE_STEPS } from './late-wave';

/** A canvas that only takes note of what is copied where from */
const recorded = () => {
  const from: Rect[] = [];
  const g = {
    fillRect: () => {},
    getTransform: () => ({ e: 0, f: 0 }),
    getImageData: () => ({ data: new Uint8ClampedArray(0) }),
    putImageData: () => {},
  } as unknown as CanvasRenderingContext2D;
  return { from, g };
};

describe('what the target does once its culprit is named', () => {
  it('has an answer for the target of every incident', () => {
    for (const { cast, target, id } of INCIDENTS)
      assert.ok(answerOf(cast.find(who => who.id === target)!.character), id);
  });

  it('copies only from the target’s own picture, wherever that is in its atlas', () => {
    // As the atlas gives it, its place there included
    const size = { x: 300, y: 200, width: 40, height: 64 };
    for (const [target, { at }] of Object.entries(ANSWERS))
      for (let step = 0; step < WAVE_STEPS - ANSWER_AT; step++) {
        const { from, g } = recorded();
        at(step, 1).paint({ g, size, copy: rect => from.push(rect) });
        assert.ok(from.length > 0, target);
        for (const { x, y, width, height } of from)
          assert.ok(
            x >= 0 && y >= 0 && x + width <= 40 && y + height <= 64,
            `${target}, step ${step}: ${x} ${y}`,
          );
      }
  });
});
