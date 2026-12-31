import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { subscribeClock } from './use-clock';

describe('shared clock ticker', () => {
  it('runs a single requestAnimationFrame across multiple subscribers and stops when empty', () => {
    const callbacks: FrameRequestCallback[] = [];
    let cancelled = 0;
    const origRaf = globalThis.requestAnimationFrame;
    const origCancel = globalThis.cancelAnimationFrame;
    globalThis.requestAnimationFrame = cb => {
      callbacks.push(cb);
      return callbacks.length;
    };
    globalThis.cancelAnimationFrame = () => {
      cancelled++;
    };
    try {
      const seenA: number[] = [];
      const seenB: number[] = [];
      const unsubA = subscribeClock(now => seenA.push(now));
      const unsubB = subscribeClock(now => seenB.push(now));
      assert.equal(callbacks.length, 1, 'two subscribers share one rAF');
      callbacks.shift()!(125);
      assert.deepEqual(seenA, [125]);
      assert.deepEqual(seenB, [125]);
      assert.equal(callbacks.length, 1, 'next frame scheduled once');
      unsubA();
      assert.equal(
        cancelled,
        0,
        'loop stays active while one subscriber remains',
      );
      unsubB();
      assert.equal(
        cancelled,
        1,
        'loop cancels once the last subscriber leaves',
      );
    } finally {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    }
  });
});
