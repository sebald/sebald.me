'use client';

import { useSyncExternalStore } from 'react';

/**
 * An on and off setting of the board's own, kept under its key beside the
 * save, as the sound settings are: a preference, not progress. `initial`
 * says what it is until the player chooses
 */
const createSwitch = (key: string, initial: () => boolean) => {
  const listeners = new Set<() => void>();
  let current: boolean | undefined;

  const read = () => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial() : saved === 'on';
    } catch {
      return initial();
    }
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const set = (on: boolean) => {
    try {
      localStorage.setItem(key, on ? 'on' : 'off');
    } catch {
      // Private mode: the switch still works until the page is left
    }
    current = on;
    for (const listener of listeners) listener();
  };

  const useValue = () =>
    useSyncExternalStore(
      subscribe,
      () => (current ??= read()),
      () => false,
    );

  return [useValue, set] as const;
};

/** Whether every placed figure wears its name tag */
export const [useShowNames, setShowNames] = createSwitch(
  'postmortem:names',
  () => false,
);

/** Whether taken floor has dots besides being darker: on from the start for whoever asks their system for more contrast */
export const [useTakenDots, setTakenDots] = createSwitch(
  'postmortem:dots',
  () => window.matchMedia('(prefers-contrast: more)').matches,
);

/** Whether statements tick themselves off once everyone in them has a place */
export const [useTickOff, setTickOff] = createSwitch(
  'postmortem:ticks',
  () => true,
);

/** Whether the cells where the selected person can still go are yellow */
export const [useShowCanGo, setShowCanGo] = createSwitch(
  'postmortem:can-go',
  () => true,
);
