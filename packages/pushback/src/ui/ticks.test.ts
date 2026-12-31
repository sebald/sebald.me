import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clampDelta, runTicks } from './ticks';

describe('ticks', () => {
  it('clamps negative deltas to zero and tab-switch spikes to max', () => {
    assert.equal(clampDelta(-12, 250), 0);
    assert.equal(clampDelta(16, 250), 16);
    assert.equal(clampDelta(60_000, 250), 250);
  });

  it('does not accumulate negative debt when the first frame timestamp precedes performance.now()', () => {
    const callbacks: FrameRequestCallback[] = [];
    const origRaf = globalThis.requestAnimationFrame;
    const origCancel = globalThis.cancelAnimationFrame;
    const origNow = performance.now;
    let fakeNow = 1000;
    performance.now = () => fakeNow;
    globalThis.requestAnimationFrame = cb => {
      callbacks.push(cb);
      return callbacks.length;
    };
    globalThis.cancelAnimationFrame = () => {};
    try {
      let steps = 0;
      const stop = runTicks(
        60,
        () => steps++,
        () => {},
      );
      // Frame 1 arrives with a vsync timestamp earlier than performance.now()
      callbacks.shift()!(990);
      assert.equal(steps, 0);
      // Next frame is 17 ms after 990 (1007): should step once immediately
      callbacks.shift()!(1007);
      assert.equal(steps, 1);
      stop();
    } finally {
      performance.now = origNow;
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCancel;
    }
  });
});
