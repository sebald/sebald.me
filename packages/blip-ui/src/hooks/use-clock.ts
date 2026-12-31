'use client';

import { useEffect, useState } from 'react';

/** One step of the clock, 8 frames a second (`--bui-tick`) */
export const TICK_MS = 125;

type ClockListener = (now: number) => void;

type ClockEntry = { fn: ClockListener };

const listeners = new Set<ClockEntry>();
let snapshot: ClockEntry[] | null = null;
let frame: number | null = null;
let generation = 0;

const schedule = () => {
  if (frame !== null || listeners.size === 0) return;
  const token = ++generation;
  frame = requestAnimationFrame(now => {
    if (token !== generation) return;
    frame = null;
    const list = (snapshot ??= Array.from(listeners));
    let error: unknown;
    let failed = false;
    try {
      for (const entry of list) {
        if (!listeners.has(entry)) continue;
        try {
          entry.fn(now);
        } catch (err) {
          if (!failed) {
            error = err;
            failed = true;
          }
        }
      }
    } finally {
      schedule();
    }
    if (failed) throw error;
  });
};

export const subscribeClock = (listener: ClockListener): (() => void) => {
  const entry: ClockEntry = { fn: listener };
  let active = true;
  listeners.add(entry);
  snapshot = null;
  schedule();
  return () => {
    if (!active) return;
    active = false;
    listeners.delete(entry);
    snapshot = null;
    if (listeners.size === 0 && frame !== null) {
      generation++;
      cancelAnimationFrame(frame);
      frame = null;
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
      const steps = Math.max(0, Math.floor((now - start) / tick));
      if (steps !== last) {
        last = steps;
        setElapsed(steps * tick);
      }
    });
  }, [running, tick]);
  return running ? elapsed : 0;
};
