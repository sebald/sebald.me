'use client';

import { useEffect, useState } from 'react';

import { STEP_MS } from './ghost-moves';

/** The game's step since `running` became true, counted from `first` up to `last`, or the last one `cueAt` names a change */
export const useStep = (
  running: boolean,
  last: number,
  cueAt: (step: number) => number,
  first = 0,
) => {
  const [step, setStep] = useState(first);
  useEffect(() => {
    if (!running) return;
    const started = performance.now();
    // Looked at more often than it changes, or a late timer skips a step
    const timer = setInterval(() => {
      const now = first + Math.floor((performance.now() - started) / STEP_MS);
      setStep(cueAt(Math.min(last, now)));
    }, STEP_MS / 4);
    return () => clearInterval(timer);
  }, [running, last, cueAt, first]);
  return step;
};
