'use client';

import { useSyncExternalStore } from 'react';

/** Kept beside the save, as the sound settings are: a preference, not progress */
export const NAMES_KEY = 'postmortem:names';

const listeners = new Set<() => void>();

const read = () => {
  try {
    return localStorage.getItem(NAMES_KEY) === 'on';
  } catch {
    return false;
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const setShowNames = (on: boolean) => {
  try {
    localStorage.setItem(NAMES_KEY, on ? 'on' : 'off');
  } catch {
    // Private mode: the switch still works until the page is left
  }
  shown = on;
  for (const listener of listeners) listener();
};

let shown: boolean | undefined;

/** Whether every placed figure wears its name tag: off unless the player turns it on */
export const useShowNames = () =>
  useSyncExternalStore(
    subscribe,
    () => (shown ??= read()),
    () => false,
  );
