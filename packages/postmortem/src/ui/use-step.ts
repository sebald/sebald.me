'use client';

import { useEffect, useState } from 'react';

import { STEP_MS } from './ghost-moves';

/** The game's step since `running` became true, up to `last` */
export const useStep = (running: boolean, last: number) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!running) return;
    const started = performance.now();
    // Looked at more often than it changes, or a late timer skips a step
    const timer = setInterval(() => {
      const now = Math.floor((performance.now() - started) / STEP_MS);
      setStep(Math.min(last, now));
    }, STEP_MS / 4);
    return () => clearInterval(timer);
  }, [running, last]);
  return step;
};
