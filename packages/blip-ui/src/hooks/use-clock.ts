'use client';

import { useEffect, useState } from 'react';

/** One step of the clock, 8 frames a second (`--bui-tick`) */
export const TICK_MS = 125;

/**
 * Milliseconds since mount, moving in whole `tick` steps (0, 125, 250, … by
 * default), for a piece that animates on its own (a character breathing, the
 * ghost hovering). It is time, not a count: the steps so far are
 * `Math.floor(clock / tick)`. Stopped, it stays at zero, which is every
 * animation's resting frame.
 */
export const useClock = (running = true, tick = TICK_MS): number => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = -1;
    const start = performance.now();
    const loop = (now: number) => {
      const steps = Math.floor((now - start) / tick);
      if (steps !== last) {
        last = steps;
        setElapsed(steps * tick);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, tick]);
  return running ? elapsed : 0;
};
