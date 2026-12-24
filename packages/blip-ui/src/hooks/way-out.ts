import {
  createContext,
  type RefObject,
  use,
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from 'react';

import { KeyLayerContext } from './key-layer';

/** Moves the list's cursor to its first or last row and focuses it; false with no rows */
type Enter = (end: 'first' | 'last') => boolean;

interface List {
  element: HTMLElement;
  layer: symbol | null;
  enter: Enter;
}

/** What the tall stage's bar shows */
export interface Shown {
  place: string;
  leave: () => void;
}

const FOLLOWING = 4;

/**
 * What a stage's way out, its lists and its bar of controls know of each
 * other: they are siblings anywhere in it, so it is kept by the stage
 */
export const createWayOut = () => {
  const lists = new Set<List>();
  const listeners = new Set<() => void>();
  let button: { element: HTMLElement; layer: symbol | null } | null = null;
  let shown: Shown | null = null;
  return {
    addList: (list: List) => {
      lists.add(list);
      return () => void lists.delete(list);
    },
    // Each takes back only its own: a screen that fades out may go after the
    // next one has come
    setButton: (next: NonNullable<typeof button>) => {
      button = next;
      return () => {
        if (button === next) button = null;
      };
    },
    button: () => button,
    /** The list the way out belongs to: the first on its layer, which it stands under */
    list: (layer: symbol | null): List | undefined =>
      [...lists]
        .filter(list => list.layer === layer)
        .sort((a, b) =>
          a.element.compareDocumentPosition(b.element) & FOLLOWING ? -1 : 1,
        )[0],
    show: (next: Shown) => {
      const tell = (now: Shown | null) => {
        shown = now;
        listeners.forEach(listener => listener());
      };
      tell(next);
      return () => {
        if (shown === next) tell(null);
      };
    },
    shown: () => shown,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
};

export const WayOutContext = createContext(createWayOut());

// The list and the way out both hear the key that hands the cursor from one
// to the other, in either order: whoever hears it second leaves it alone
const spent = new WeakSet<KeyboardEvent>();
export const isSpent = (event: KeyboardEvent) => spent.has(event);
export const spend = (event: KeyboardEvent) => void spent.add(event);

/**
 * A list's side: `leave` puts the focus on the way out where this list has
 * one, and says whether it did
 */
export const useBesideWayOut = (
  ref: RefObject<HTMLElement | null>,
  onEnter: Enter,
  active: boolean,
) => {
  const store = use(WayOutContext);
  const layer = use(KeyLayerContext);
  const enter = useEffectEvent(onEnter);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!active || !element) return;
    return store.addList({ element, layer, enter: end => enter(end) });
  }, [store, layer, ref, active]);
  return useCallback(
    (event: KeyboardEvent) => {
      const button = store.button();
      if (!button || button.layer !== layer) return false;
      if (store.list(layer)?.element !== ref.current) return false;
      spend(event);
      focusMarked(button.element);
      return true;
    },
    [store, layer, ref],
  );
};

/** Focus with the kit's mark, also right after a click */
export const focusMarked = (element: HTMLElement) =>
  element.focus({ preventScroll: true, focusVisible: true } as FocusOptions);

export const useShownWayOut = () => {
  const store = use(WayOutContext);
  const [shown, setShown] = useState<Shown | null>(null);
  // Not `useSyncExternalStore`, which looks again only after the first paint:
  // the bar would show without its button for a frame
  useLayoutEffect(() => {
    const update = () => setShown(store.shown());
    update();
    return store.subscribe(update);
  }, [store]);
  return shown;
};
