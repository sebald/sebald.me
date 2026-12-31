'use client';

import { useEffect, useState } from 'react';

/** One step of the clock, 8 frames a second (`--bui-tick`) */
export const TICK_MS = 125;

type ClockListener = (now: number) => void;

const listeners = new Set<ClockListener>();
let frame = 0;

const tickAll = (now: number) => {
  for (const listener of listeners) listener(now);
  if (listeners.size > 0) frame = requestAnimationFrame(tickAll);
  else frame = 0;
};

/** Subscribe to a single shared requestAnimationFrame loop across all active clocks */
export const subscribeClock = (listener: ClockListener): (() => void) => {
  listeners.add(listener);
  if (!frame) frame = requestAnimationFrame(tickAll);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
};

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
    let last = -1;
    const start = performance.now();
    return subscribeClock(now => {
      const steps = Math.floor((now - start) / tick);
      if (steps !== last) {
        last = steps;
        setElapsed(steps * tick);
      }
    });
  }, [running, tick]);
  return running ? elapsed : 0;
};
