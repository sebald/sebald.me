'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

import { moved } from '../utils/pointer';

interface Open {
  layer: symbol;
  /** The event it closed in, once it has */
  closedBy?: Event;
}

const stack: Open[] = [];

/**
 * Whether a layer that has closed lets this key past: a new press, not the
 * one that closed it. A browser may deliver a press before a timer that was
 * due earlier, so on a busy page the timer alone would lose it. Only for
 * keys: a tap's `click` follows its `pointerup` as an event of its own, and
 * is the same tap
 */
const letsPast = ({ closedBy }: Open) => {
  const now = window.event;
  return (
    closedBy !== undefined &&
    now !== closedBy &&
    now?.type === 'keydown' &&
    !(now as KeyboardEvent).repeat
  );
};

/** The layer a part is in; `null` is the screen under every dialog */
export const KeyLayerContext = createContext<symbol | null>(null);

export const ReachContext = createContext(true);

/**
 * Whether the keys reach the layer a part is in: a check for the
 * moment a key comes in, not a value to render with
 */
export const useOnTop = () => {
  const layer = useContext(KeyLayerContext);
  return useCallback(
    () => (stack.findLast(open => !letsPast(open))?.layer ?? null) === layer,
    [layer],
  );
};

/**
 * A layer of its own while `open`, above the layers open before it.
 * Give it to its parts through `KeyLayerContext`.
 */
export const useKeyLayer = (open: boolean) => {
  const [layer] = useState(() => Symbol('layer'));
  useLayoutEffect(() => {
    if (!open) return;
    const entry: Open = { layer };
    stack.push(entry);
    return () => {
      entry.closedBy = window.event;
      // A task later: the key that closed the layer is still on its
      // way to the screen's other listeners, which must not hear it too
      setTimeout(() => {
        const at = stack.indexOf(entry);
        if (at !== -1) stack.splice(at, 1);
      });
    };
  }, [open, layer]);
  return layer;
};

interface Scope {
  members: HTMLElement[];
  claimed: HTMLElement | null;
}
/**
 * A scope per layer and per kind of keys: a menu takes up and down, tabs
 * left and right, and a menu inside tabs must not take them from it
 */
const scopes = new Map<string, Map<symbol | null, Scope>>();
const scopeOf = (kind: string) => {
  const found = scopes.get(kind);
  if (found) return found;
  const created = new Map<symbol | null, Scope>();
  scopes.set(kind, created);
  return created;
};

export type KeyKind = 'menu' | 'tabs';

/** `Node.DOCUMENT_POSITION_FOLLOWING`, which is not there outside a page */
const FOLLOWING = 4;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const joinKeyScope = (
  kind: KeyKind,
  layer: symbol | null,
  element: HTMLElement,
) => {
  const layers = scopeOf(kind);
  const scope = layers.get(layer) ?? { members: [], claimed: null };
  layers.set(layer, scope);
  scope.members.push(element);
  const claim = () => {
    if (scope.claimed === element) return;
    scope.claimed = element;
    emit();
  };
  const claimMoved = (event: PointerEvent) => {
    if (moved(event)) claim();
  };
  element.addEventListener('pointerdown', claim, true);
  // Not `pointerenter`: a menu that opens under a resting mouse gets one
  element.addEventListener('pointermove', claimMoved);
  element.addEventListener('focusin', claim);
  emit();
  return () => {
    element.removeEventListener('pointerdown', claim, true);
    element.removeEventListener('pointermove', claimMoved);
    element.removeEventListener('focusin', claim);
    scope.members.splice(scope.members.indexOf(element), 1);
    if (scope.claimed === element) scope.claimed = null;
    if (!scope.members.length) layers.delete(layer);
    emit();
  };
};

export const holdsKeys = (
  kind: KeyKind,
  layer: symbol | null,
  element: HTMLElement,
) => {
  const scope = scopeOf(kind).get(layer);
  if (!scope) return false;
  // Members mount in render order, which is not always the page's
  const [first] = [...scope.members].sort((a, b) =>
    a.compareDocumentPosition(b) & FOLLOWING ? -1 : 1,
  );
  return (scope.claimed ?? first) === element;
};

export const restsInScope = (
  kind: KeyKind,
  layer: symbol | null,
  element: HTMLElement,
) =>
  Boolean(scopeOf(kind).get(layer)?.members.includes(element)) &&
  !holdsKeys(kind, layer, element);

/**
 * Whether the keys on a layer are this part's, for parts that take
 * navigation keys (a menu) and may share a layer with others. The keys
 * go to the one the player last pointed at, pressed on or moved the
 * focus into; until the player has done any, to the first of them on the
 * page, so a screen with one menu works with no click. Only while
 * `active` and in reach (`ReachContext`); the part's own `ref` is its edge.
 *
 * `holds()` is the check for the moment a key comes in; `resting` is
 * render state, true while another part on the layer has the keys, for
 * showing this one at rest (no cursor): a menu that does not answer
 * must not look as if it does.
 */
export const useKeyScope = (
  kind: KeyKind,
  ref: RefObject<HTMLElement | null>,
  active = true,
) => {
  const layer = useContext(KeyLayerContext);
  const inReach = useContext(ReachContext);
  const joined = active && inReach;
  useLayoutEffect(() => {
    const element = ref.current;
    if (!joined || !element) return;
    return joinKeyScope(kind, layer, element);
  }, [kind, ref, joined, layer]);
  const holds = useCallback(() => {
    const element = ref.current;
    return element ? holdsKeys(kind, layer, element) : false;
  }, [kind, ref, layer]);
  const resting = useSyncExternalStore(
    subscribe,
    () => {
      const element = ref.current;
      return element ? restsInScope(kind, layer, element) : false;
    },
    () => false,
  );
  return { holds, resting };
};

const ROW = new Set(['ArrowLeft', 'ArrowRight', 'Home', 'End']);
const COLUMN = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End']);

const WIDGETS: Record<string, 'row' | 'column' | 'both'> = {
  tablist: 'row',
  toolbar: 'row',
  menubar: 'row',
  listbox: 'column',
  menu: 'column',
  radiogroup: 'both',
  slider: 'both',
  switch: 'row',
  grid: 'both',
};
const SELECTOR = Object.keys(WIDGETS)
  .map(role => `[role=${role}]`)
  .join(',');

/**
 * Whether the focused element handles this key itself: anything typed
 * in a text field, the arrows a focused tab list moves along. The kit
 * listens in the capture phase, before the focus does, so it leaves
 * those keys alone instead of doing a second thing with them; the other
 * arrows still reach it (up and down past a focused row of tabs).
 */
export const focusTakes = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target?.closest) return false;
  if (event.key === 'Enter' && target.closest('a[href]')) return true;
  if (target.closest('input,textarea,select,[contenteditable=true]'))
    return true;
  // A focused stepper steps on Enter and Space itself, a grid's cell
  // presses on them, a tab not open yet opens, a button of
  // the controls, which takes no focus from a click, is pressed. On the open
  // tab they are the menu's: it keeps the focus after a click
  if (
    (event.key === 'Enter' || event.key === ' ') &&
    target.closest(
      '[role=switch],[data-slot=stepper],[role=gridcell],[role=tab][aria-selected=false],[data-slot=icon-button],[data-slot=controls-button]',
    )
  )
    return true;
  const widget = target.closest<HTMLElement>(SELECTOR);
  if (!widget) return false;
  const orientation = widget.getAttribute('aria-orientation');
  const way =
    orientation === 'vertical'
      ? 'column'
      : orientation === 'horizontal'
        ? 'row'
        : WIDGETS[widget.getAttribute('role')!];
  return (
    (way !== 'column' && ROW.has(event.key)) ||
    (way !== 'row' && COLUMN.has(event.key))
  );
};

/**
 * A single line of text: of the arrows, only Left and Right move its
 * caret, and Enter does nothing. Not a number or a date, which step on
 * Up and Down, nor a file or a colour, which open on Enter
 */
export const LINE =
  'input:not([type]), input[type=text], input[type=search], input[type=email], input[type=tel], input[type=url], input[type=password]';

export interface KeydownOptions {
  fromLine?: string[];
}

/**
 * The kit's one way to listen for keys: `onKey` hears a key while
 * `active`, only on its layer, and never one the focus handles itself.
 * In the capture phase: a dialog's popup stops the arrow keys on their
 * way up, and the keys are the top layer's wherever the focus is. The
 * latest `onKey` hears it, without listening anew on a render.
 */
export const useKeydown = (
  onKey: (event: KeyboardEvent) => void,
  active = true,
  { fromLine = [] }: KeydownOptions = {},
) => {
  const onTop = useOnTop();
  const handle = useEffectEvent(onKey);
  const lineKeys = fromLine.join(' ');
  useEffect(() => {
    if (!active) return;
    const keys = new Set(lineKeys.split(' '));
    const listener = (event: KeyboardEvent) => {
      if (!onTop()) return;
      const target = event.target as HTMLElement | null;
      // While an input method composes, its keys pick the candidate
      const line =
        keys.has(event.key) && !event.isComposing && !!target?.matches?.(LINE);
      if (line || !focusTakes(event)) handle(event);
    };
    window.addEventListener('keydown', listener, true);
    return () => window.removeEventListener('keydown', listener, true);
  }, [active, onTop, lineKeys]);
};
