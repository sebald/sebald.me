'use client';

import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

const subscribeVisibility = (listener: () => void) => {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
};

const useVisible = () =>
  useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === 'visible',
    () => false,
  );

/**
 * The hidden clock: runs while `running` and the tab is in front, and
 * hands each stretch to `onElapsed` when it stops (pause, a hidden tab,
 * leaving). `Date.now`, so the game's flows can hold the time
 */
export const useHiddenClock = (
  running: boolean,
  onElapsed: (ms: number) => void,
) => {
  const visible = useVisible();
  const ticking = running && visible;
  const report = useEffectEvent(onElapsed);
  useEffect(() => {
    if (!ticking) return;
    const from = Date.now();
    return () => report(Date.now() - from);
  }, [ticking]);
};
