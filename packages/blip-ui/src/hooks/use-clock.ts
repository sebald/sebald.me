'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

/** One step of the clock, 8 frames a second (`--bui-tick`) */
export const TICK_MS = 125;

/** The visitor asked the OS for less motion: nothing blinks or slides */
export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;

const onMotionChange = (change: () => void) => {
  if (typeof matchMedia === 'undefined') return () => {};
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};

/**
 * `prefersReducedMotion()` for a render: false on the server, so a page
 * rendered there hydrates without a mismatch, and it follows the setting
 * when the player changes it. Call `prefersReducedMotion()` only outside
 * a render (in a handler or an effect)
 */
export const useReducedMotion = (): boolean =>
  useSyncExternalStore(onMotionChange, prefersReducedMotion, () => false);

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
