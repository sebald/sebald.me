/** The most of a stall that is caught up: after a hidden tab a scene goes on, not forward */
const CATCH_UP_MS = 100;

/** Bounds an elapsed frame delta so negative timestamps and hidden-tab spikes never distort timers */
export const clampDelta = (delta: number, max: number): number =>
  Math.max(0, Math.min(max, delta));

/**
 * Steps a scene at its own rate whatever the screen's, and draws it once
 * after the steps a frame brought. Returns what stops it.
 */
export const runTicks = (
  perSecond: number,
  step: () => void,
  draw: () => void,
) => {
  const tick = 1000 / perSecond;
  let frame = 0;
  let last = performance.now();
  let behind = 0;
  const loop = (now: number) => {
    behind += clampDelta(now - last, CATCH_UP_MS);
    last = now;
    let moved = false;
    // A screen's own 60 Hz is a hair off: half a millisecond short of a
    // tick is a tick, or every few seconds a frame would show nothing new
    while (behind >= tick - 0.5) {
      behind -= tick;
      step();
      moved = true;
    }
    if (moved) draw();
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(frame);
};
