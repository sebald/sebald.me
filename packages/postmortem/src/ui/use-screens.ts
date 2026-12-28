import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

type Screens = typeof import('./screens');
type State = Screens | 'loading' | 'late' | 'failed';

/** Nobody waits longer than this without a word. What comes after it still counts */
export const LATE_MS = 15_000;

let state: State = 'loading';
let asked = false;
const listeners = new Set<() => void>();

const become = (next: State) => {
  state = next;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Loads them, or tries once more where that failed (offline, or a deploy took the file away) */
export const loadScreens = () => {
  if (asked) return;
  asked = true;
  if (state === 'failed') become('loading');
  const late = setTimeout(become, LATE_MS, 'late');
  import('./screens').then(
    screens => {
      clearTimeout(late);
      become(screens);
      screens.loadBoardArt();
    },
    () => {
      clearTimeout(late);
      asked = false;
      become('failed');
    },
  );
};

const useLoading = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => 'loading' as const,
  );

/**
 * Every screen and dialog behind the title, or null until they are there.
 * They are most of the game's code, and the title is on show without them:
 * it asks for them as soon as it is
 */
export const useScreens = (onFail?: () => void): Screens | null => {
  const now = useLoading();
  const fail = useEffectEvent(() => onFail?.());
  useEffect(loadScreens, []);
  useEffect(() => {
    if (now === 'failed' || now === 'late') fail();
  }, [now]);
  return typeof now === 'string' ? null : now;
};

export const useScreensMissing = () => {
  const now = useLoading();
  return now === 'failed' || now === 'late' ? now : null;
};
