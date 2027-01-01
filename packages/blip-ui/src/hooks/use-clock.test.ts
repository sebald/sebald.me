import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { subscribeClock } from './use-clock';

describe('shared clock ticker', () => {
  const withFakeRaf = (
    fn: (raf: {
      callbacks: FrameRequestCallback[];
      cancelled: () => number;
      track: (unsub: () => void) => () => void;
    }) => void,
  ) => {
    const callbacks: FrameRequestCallback[] = [];
    let cancelled = 0;
    const unsubs: (() => void)[] = [];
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
      fn({
        callbacks,
        cancelled: () => cancelled,
        track: unsub => {
          unsubs.push(unsub);
          return unsub;
        },
      });
    } finally {
      for (const unsub of unsubs) unsub();
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    }
  };

  it('runs a single requestAnimationFrame across multiple subscribers, stops when empty, and restarts cleanly', () => {
    withFakeRaf(({ callbacks, cancelled, track }) => {
      const seenA: number[] = [];
      const seenB: number[] = [];
      const unsubA = track(subscribeClock(now => seenA.push(now)));
      const unsubB = track(subscribeClock(now => seenB.push(now)));
      assert.equal(callbacks.length, 1, 'two subscribers share one rAF');
      callbacks.shift()!(125);
      assert.deepEqual(seenA, [125]);
      assert.deepEqual(seenB, [125]);
      assert.equal(callbacks.length, 1, 'next frame scheduled once');
      unsubA();
      assert.equal(
        cancelled(),
        0,
        'loop stays active while one subscriber remains',
      );
      unsubB();
      assert.equal(
        cancelled(),
        1,
        'loop cancels once the last subscriber leaves',
      );
      // Stale rAF firing after cancel is ignored
      callbacks.shift()!(250);
      assert.deepEqual(seenB, [125]);
      // Restarting schedules a fresh rAF
      const seenC: number[] = [];
      const unsubC = track(subscribeClock(now => seenC.push(now)));
      assert.equal(callbacks.length, 1);
      callbacks.shift()!(375);
      assert.deepEqual(seenC, [375]);
      unsubC();
    });
  });

  it('never leaks a duplicate rAF loop when the last subscriber unsubscribes and a new one subscribes mid-tick', () => {
    withFakeRaf(({ callbacks, track }) => {
      const seenNew: number[] = [];
      let unsubA: () => void = () => {};
      unsubA = track(
        subscribeClock(() => {
          unsubA();
          track(subscribeClock(now => seenNew.push(now)));
        }),
      );
      assert.equal(callbacks.length, 1);
      callbacks.shift()!(125);
      // Newly subscribed listener does not fire synchronously on the old tick
      assert.deepEqual(seenNew, []);
      // Only a single rAF is queued for the next frame
      assert.equal(callbacks.length, 1);
      callbacks.shift()!(250);
      assert.deepEqual(seenNew, [250]);
    });
  });

  it('skips a sibling unsubscribed mid-tick and keeps ticking after a listener throws', () => {
    withFakeRaf(({ callbacks, track }) => {
      const seenB: number[] = [];
      const seenC: number[] = [];
      const seenD: number[] = [];
      let unsubB: () => void = () => {};
      track(
        subscribeClock(() => {
          unsubB();
        }),
      );
      unsubB = track(subscribeClock(now => seenB.push(now)));
      let failOnce = true;
      track(
        subscribeClock(now => {
          if (failOnce) {
            failOnce = false;
            throw new Error('boom');
          }
          seenC.push(now);
        }),
      );
      track(subscribeClock(now => seenD.push(now)));
      assert.throws(() => callbacks.shift()!(125), /boom/);
      assert.deepEqual(seenB, []);
      assert.deepEqual(
        seenD,
        [125],
        'subscribers after a throwing listener still receive the tick',
      );
      assert.equal(
        callbacks.length,
        1,
        'next frame still scheduled after throw',
      );
      callbacks.shift()!(250);
      assert.deepEqual(seenC, [250]);
      assert.deepEqual(seenD, [125, 250]);
    });
  });
});
