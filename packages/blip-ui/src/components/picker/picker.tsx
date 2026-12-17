'use client';

import {
  Children,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
  createContext,
  isValidElement,
  useCallback,
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import {
  KeyLayerContext,
  ReachContext,
  useKeyLayer,
  useKeyScope,
  useKeydown,
} from '../../hooks/key-layer';
import { useInputKind } from '../../hooks/use-input-kind';
import { useKeys } from '../../hooks/use-keys';
import { type Scroll, overflows, useScroll } from '../../hooks/use-scroll';
import { useAnnounce } from '../../providers/announcer';
import { useFeedback } from '../../providers/feedback';
import { usePixels } from '../../providers/pixels';
import { building } from '../../utils/dev';
import { useMergedRef } from '../../utils/refs';
import { FOCUSABLE } from '../../utils/stops';
import { cn } from '../../utils/styles';
import { DescribedByContext, TitleIdContext } from '../parts/parts';
import { Setting } from '../setting/setting';
import { Text } from '../text/text';
import { Window } from '../window/window';
import { notePlace } from './note-place';
import { picker as styles } from './picker.styles';

/** The rail beside a list that does not fit: an arrow lit where there is more, the track */
export const ScrollRail = ({
  scroll,
  shown = true,
  className,
}: {
  scroll: Scroll;
  /** Unseen, it keeps its room: a list that keeps its size as it narrows */
  shown?: boolean;
  className?: string;
}) => (
  <div aria-hidden className={styles.rail({ shown, className })}>
    <span className={styles.arrow({ up: true, more: scroll.top > 1 })} />
    <span className={styles.track()}>
      <span
        className={styles.thumb()}
        style={{
          top: `${(scroll.top / scroll.height) * 100}%`,
          height: `${(scroll.view / scroll.height) * 100}%`,
        }}
      />
    </span>
    <span
      className={styles.arrow({
        up: false,
        more: scroll.top + scroll.view < scroll.height - 1,
      })}
    />
  </div>
);

interface NotePlace {
  root: HTMLElement;
  left: number;
  top: number;
  width: number;
}

/** The boxes of the windows in `root` that don't hold the row; not the note's own */
const windowsIn = (root: HTMLElement, row: HTMLElement, note: Element | null) =>
  [...root.querySelectorAll('[data-slot=window]')]
    .filter(box => box !== note && !box.contains(row))
    .map(box => box.getBoundingClientRect());

/** The boxes of the words in `root`, line by line; not the note's own */
const wordsIn = (root: HTMLElement, note: Element | null) => {
  const boxes: DOMRect[] = [];
  const range = document.createRange();
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let text = texts.nextNode(); text; text = texts.nextNode()) {
    if (!text.nodeValue?.trim() || note?.contains(text)) continue;
    // Words only for a screen reader have no room on the screen
    const parent = text.parentElement;
    if (!parent || parent.clientWidth === 1) continue;
    range.selectNodeContents(text);
    boxes.push(...range.getClientRects());
  }
  return boxes;
};

/**
 * Where the description box goes (`notePlace`): beside the window the list
 * sits in, 4 stage pixels apart, at the row's height; where there is no room or
 * something stands there, the next place that covers nothing. Rendered into
 * the stage itself, over everything, so no window it sits in can cut it off;
 * in a dialog, into the dialog, over its scrim.
 */
const useNotePlace = (
  rowRef: RefObject<HTMLElement | null>,
  shown: boolean,
  scrollTop: number,
  /** Its words, once they are there: their window is measured */
  words: HTMLElement | null,
): NotePlace | null => {
  const { scale, tall } = usePixels();
  const [place, setPlace] = useState<NotePlace | null>(null);
  useLayoutEffect(() => {
    const row = shown ? rowRef.current : null;
    // Found from the row: on the first render the list's ref is not set yet
    const picker = row?.closest<HTMLElement>('[data-slot=picker]');
    const list = picker?.querySelector('ul');
    // Over the stage, or over a dialog's scrim when the menu is in one
    const root =
      row?.closest<HTMLElement>('[data-slot=dialog]') ??
      row?.closest<HTMLElement>('[data-stage]');
    if (!row || !picker || !list || !root) {
      setPlace(null);
      return;
    }
    const note = words?.closest('[data-slot=window]') ?? null;
    const frame = row.closest<HTMLElement>('[data-slot=window]') ?? picker;
    const measure = () => {
      const origin = root.getBoundingClientRect();
      const toStage = (n: number) => Math.round(n / scale);
      const boxOf = (box: DOMRect) => ({
        left: toStage(box.left - origin.left),
        top: toStage(box.top - origin.top),
        right: toStage(box.right - origin.left),
        bottom: toStage(box.bottom - origin.top),
      });
      const values = [
        ...list.querySelectorAll('[data-slot=picker-item-value]'),
      ].map(value => boxOf(value.getBoundingClientRect()).left);
      setPlace({
        root,
        ...notePlace({
          stage: {
            width: toStage(origin.width),
            height: toStage(origin.height),
          },
          tall,
          height: note ? toStage(note.getBoundingClientRect().height) : 0,
          row: boxOf(row.getBoundingClientRect()),
          list: boxOf(list.getBoundingClientRect()),
          frame: boxOf(frame.getBoundingClientRect()),
          values: values.length ? Math.min(...values) : undefined,
          taken: [
            ...windowsIn(root, row, note),
            // Upright it may cover what stands under the list, never the list
            ...(tall ? [] : wordsIn(root, note)),
          ].map(boxOf),
        }),
      });
    };
    measure();
    // Again when the window or the stage changes size: a font that loads
    // late widens the window after the first measure, and the box would
    // sit over its edge
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(root);
    if (note) observer.observe(note);
    return () => observer.disconnect();
  }, [rowRef, shown, scrollTop, scale, tall, words]);
  return shown ? place : null;
};

/** What an item gives the picker, for the keys */
interface Entry {
  disabled: boolean;
  variant: NonNullable<PickerItemProps['variant']>;
  /** Picked, it bumps and says why instead */
  refusal?: string;
  onRefused?: () => void;
  onSelect: () => void;
  onStep?: (step: 1 | -1) => void;
}

interface PickerContextValue {
  current: string | undefined;
  setCurrent: (id: string) => void;
  /** Pick an item, with its sound: a bump for one that is off or refused */
  choose: (entry: Entry) => void;
  entries: Map<string, Entry>;
  active: boolean;
  /** Another menu on the layer has the keys: no cursor, no note */
  resting: boolean;
  touch: boolean;
  overflow: boolean;
  scrollTop: number;
  listRef: RefObject<HTMLUListElement | null>;
  /** The columns' names, the name's first, where the list has columns */
  columns: readonly string[] | undefined;
  /** The items' ids in the list's order, across its groups */
  ids: readonly string[];
  /**
   * What the places count, in order: every row, or in columns the rows
   * with values (`counted`); the position and a screen reader's `3 of 12`
   * say the same
   */
  places: readonly string[];
  /** Whether the keys moved the cursor to this row, asked once by the row it reaches: it takes the focus */
  takeKeyMove: (id: string) => boolean;
  /** The item a `PickerWindow` is open about: its cursor holds, hollow, and the list hears nothing */
  held: string | undefined;
  setHeld: (id: string | undefined) => void;
  /** The item whose window is open beside the list: its cursor holds there, hollow, while that window has the keys */
  opened: string | undefined;
}

/** The column a value sits in: its name, read out before it, and whether it is the last */
const ColumnContext = createContext<
  { name: string; last: boolean } | undefined
>(undefined);

const PickerContext = createContext<PickerContextValue | null>(null);

const usePicker = () => {
  const context = use(PickerContext);
  if (!context) throw new Error('A PickerItem goes in a Picker');
  return context;
};

/**
 * The cursor's place in the list, `3 of 12`: for the eye, as each row
 * carries its own place for a screen reader (`aria-posinset`)
 */
const Position = ({
  ids,
  current,
}: {
  ids: readonly string[];
  current: string | undefined;
}) => {
  const at = current === undefined ? -1 : ids.indexOf(current);
  return (
    <p aria-hidden data-slot="picker-position" className={styles.position()}>
      {/* No cursor yet: the line keeps its height, so the list stays put.
          On a row it does not count (a filter, a Back), how many there are */}
      {current === undefined
        ? '\u00a0'
        : `${at < 0 ? '\u2013' : at + 1} of ${ids.length}`}
    </p>
  );
};

export interface PickerProps {
  /** Its items: `PickerItem`s and `PickerSetting`s, in `PickerGroup`s where they belong together */
  children: ReactNode;
  /** The item the cursor is on at first, by id; by default the first enabled entry, never a row in a pinned group (in `columns`, the first enabled row with values) */
  initial?: string;
  /**
   * Keyboard handling on. With several on one layer the keys go to the
   * one the player last clicked or focused (the first until then); a
   * `Dialog` over it takes the keys by itself
   * @default true
   */
  active?: boolean;
  /**
   * The item whose window is open beside the list (a menu of kinds, the
   * settings of one beside it): while that window has the keys, the
   * item's cursor stays on it, hollow, as under a `PickerWindow`, so the
   * menu says which is open. The list still answers a tap
   */
  opened?: string;
  /**
   * The list's accessible name, only where nothing names it: in a window
   * or a dialog with a `Title`, the title is its name
   */
  label?: string;
  /**
   * Its columns' names, for a list whose rows have more than one value (a
   * shop's Item, Price, Owned): the name's column first, then one per
   * `PickerItemValue`, in the order a row writes them. A header row over
   * the list names them, each row's values line up under it, and a screen
   * reader hears each value with its column's name (`Tonic Price 25g`)
   */
  columns?: readonly string[];
  /**
   * Where the cursor is, `3 of 12`, under the list at its end: for a list
   * longer than its window, whose rail shows how far down it is but not
   * which. A short list needs none. In `columns` it counts the rows
   * with values, not a filter, a Search or Back beside them
   * @default false
   */
  position?: boolean;
  /** Its root, for `focusPart` */
  ref?: Ref<HTMLDivElement>;
  /** On the list itself */
  className?: string;
}

/**
 * A list the player moves through with the arrow keys (or W/S), confirms
 * with Enter or Space, and taps on touch, built from `PickerItem`s and
 * `PickerSetting`s. Disabled items are stops too (so their note can say
 * why) but bump when chosen; a setting takes left and right (or A/D) as
 * well. Given less room than its items need, the list scrolls, keeps the
 * current item in view, and shows a pixel rail beside it: an arrow lit
 * at each end where there is more, and a track with where the list is.
 */
export const Picker = ({
  children,
  initial,
  active = true,
  label,
  columns,
  position = false,
  opened,
  ref: outer,
  className,
}: PickerProps) => {
  const play = useFeedback();
  // On a tab's page not open it is no menu yet: no keys, no note
  const inReach = use(ReachContext);
  const live = active && inReach;
  const [current, setCurrent] = useState<string | undefined>(initial);
  const [held, setHeld] = useState<string | undefined>();
  const [entries] = useState(() => new Map<string, Entry>());
  const listRef = useRef<HTMLUListElement>(null);
  // The row the keys last moved the cursor to, until a row that becomes
  // current asks: whichever asks, it is cleared, so a later hover or tap
  // never takes the focus by an old move
  const movedByKeys = useRef<string | null>(null);
  const takeKeyMove = (id: string) => {
    const moved = movedByKeys.current === id;
    movedByKeys.current = null;
    return moved;
  };
  const rootRef = useRef<HTMLDivElement>(null);
  const rootRefs = useMergedRef(rootRef, outer);
  // The window about a row closed: the focus back on that row, as the
  // list takes it again (not before: under the window it is inert)
  const wasHeld = useRef<string | undefined>(undefined);
  useEffect(() => {
    const was = wasHeld.current;
    wasHeld.current = held;
    if (held !== undefined || was === undefined) return;
    [
      ...(listRef.current?.querySelectorAll<HTMLElement>(
        '[data-slot=picker-item]',
      ) ?? []),
    ]
      .find(row => row.dataset.id === was)
      ?.querySelector('button')
      ?.focus({ preventScroll: true });
  }, [held]);
  const { holds: hasKeys, resting } = useKeyScope('menu', rootRef, live);
  const scroll = useScroll(listRef, Children.count(children));
  const overflow = overflows(scroll);
  const touch = useInputKind() === 'touch';
  const titleId = use(TitleIdContext);
  const described = use(DescribedByContext);
  const hasColumns = Boolean(columns?.length);

  /** The items' ids in the order the list shows them */
  const rows = () => [
    ...(listRef.current?.querySelectorAll<HTMLElement>(
      '[data-slot=picker-item]',
    ) ?? []),
  ];
  const order = () => rows().map(row => row.dataset.id!);
  // In columns an entry is a row with a value under it, not a row that acts
  // on the list (a filter, a Search, Back); without columns every row is
  const hasValues = (row: HTMLElement) =>
    !hasColumns || row.querySelector('[data-slot=picker-item-value]') !== null;
  // What the position counts
  const counted = () =>
    rows()
      .filter(hasValues)
      .map(row => row.dataset.id!);

  // A menu has a name: its window's title, or its label where nothing
  // names it. Say so while building one
  useEffect(() => {
    if (!building()) return;
    const named =
      label !== undefined ||
      (titleId !== undefined && document.getElementById(titleId));
    if (!named)
      console.error(
        'Blip UI: a Picker with no name. Give its window a Title (it names the menu), or the Picker a label where nothing names it.',
      );
  }, [label, titleId]);

  // The items in the list's order, kept for each row's place in it (a
  // screen reader's `3 of 12`, across groups) and for the position
  const [ids, setIds] = useState<readonly string[]>([]);
  const [countedIds, setCountedIds] = useState<readonly string[]>([]);
  useLayoutEffect(() => {
    const next = order();
    // Synced with the DOM's order after every render, an item's own too
    // (one that comes or goes inside a wrapper); set only when it changed,
    // so this settles at once
    // oxlint-disable-next-line react/set-state-in-effect
    setIds(previous =>
      previous.join('\n') === next.join('\n') ? previous : next,
    );
    const entries = counted();
    // oxlint-disable-next-line react/set-state-in-effect
    setCountedIds(previous =>
      previous.join('\n') === entries.join('\n') ? previous : entries,
    );
  });

  // The groups `pinned` to the list's top (a Search, over the columns'
  // names) or its bottom (Back), as each says. In sight while the rows
  // scroll between them; with the position, in the same place when the
  // list is short, so narrowed it never moves the cursor's row. Each is
  // pinned against the ones nearer the edge; the rows before the bottom
  // ones take their height, the room left goes above the first of them
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const parts = [...list.children].filter(
      (part): part is HTMLElement =>
        part instanceof HTMLElement &&
        /^picker-(header|item|group)$/.test(part.dataset.slot ?? ''),
    );
    const pin = (part?: HTMLElement) => part?.dataset.pin;
    // The bottom ones are the last children, the top ones go first
    let last = parts.length;
    while (pin(parts[last - 1]) === 'bottom') last -= 1;
    if (
      building() &&
      parts.some((part, at) => pin(part) === 'bottom' && at < last)
    )
      console.error(
        "Blip UI: a PickerGroup pinned to the bottom before other rows. Write it last among the Picker's children, or leave it unpinned.",
      );
    const header = parts.find(part => part.dataset.slot === 'picker-header');
    // The top: its groups, then the columns' names under them (their
    // styles take the list's gap back, as below)
    let above = 0;
    for (const part of parts) {
      if (part === header) continue;
      if (pin(part) === 'top') {
        part.dataset.leading = '';
        part.style.setProperty('--picker-top', `${above}px`);
        above += part.offsetHeight;
      } else if (part.dataset.leading !== undefined) {
        delete part.dataset.leading;
        part.style.removeProperty('--picker-top');
      }
    }
    if (header) header.style.setProperty('--picker-top', `${above}px`);
    // The bottom
    let below = 0;
    for (let at = parts.length - 1; at >= 0; at -= 1) {
      const part = parts[at]!;
      if (at < last) {
        delete part.dataset.trailing;
        part.style.removeProperty('--picker-pinned');
        continue;
      }
      part.dataset.trailing = at === last ? 'first' : '';
      part.style.setProperty('--picker-pinned', `${below}px`);
      below += part.offsetHeight;
    }
    list.dataset.covered = String(above + (header?.offsetHeight ?? 0));
    if (last < parts.length) {
      list.dataset.pinned = String(below);
      list.style.setProperty('--picker-lead', String(last));
    } else {
      delete list.dataset.pinned;
      list.style.removeProperty('--picker-lead');
    }
  });

  // The cursor on an item that is there: the first enabled entry at first
  // (a row the position counts), and again when its item goes
  useLayoutEffect(() => {
    const ids = order();
    if (current !== undefined && ids.includes(current)) return;
    // The first entry, never a row in a pinned group (a Search, Back)
    const enabled = (id: string) => !entries.get(id)?.disabled;
    const entryIds = rows()
      .filter(
        row =>
          hasValues(row) && !row.closest('[data-slot=picker-group][data-pin]'),
      )
      .map(row => row.dataset.id!);
    const first = entryIds.find(enabled) ?? ids.find(enabled) ?? ids[0];
    // The items' order is the DOM's, which is there only after a render:
    // this effect syncs with it, once, before the frame is painted
    // oxlint-disable-next-line react/set-state-in-effect
    if (first !== undefined) setCurrent(first);
  }, [children, current, entries, hasColumns]);

  // An item chosen: refused with a bump when disabled, or out of reach
  // (its refusal said in its note)
  const choose = (entry: Entry) => {
    if (entry.disabled || entry.refusal) {
      play('bump');
      if (!entry.disabled) entry.onRefused?.();
      return;
    }
    play(entry.variant === 'back' ? 'back' : 'confirm');
    entry.onSelect();
  };

  useKeydown(event => {
    // Another menu on this layer has the keys
    if (!hasKeys()) return;
    const move = (step: number) => {
      const ids = order();
      if (!ids.length) return;
      play('move');
      const at = current === undefined ? -1 : ids.indexOf(current);
      const next = ids[(at + step + ids.length) % ids.length]!;
      // A list of one goes nowhere: no row to take the focus
      movedByKeys.current = next === current ? null : next;
      setCurrent(next);
    };
    const entry = current === undefined ? undefined : entries.get(current);
    switch (event.key) {
      case 'ArrowDown':
      case 's':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
      case 'w':
        event.preventDefault();
        move(-1);
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'a':
      case 'd':
        if (entry?.onStep && !entry.disabled) {
          event.preventDefault();
          play('move');
          entry.onStep(event.key === 'ArrowLeft' || event.key === 'a' ? -1 : 1);
        }
        break;
      case 'Enter':
      case ' ':
        if (entry) {
          event.preventDefault();
          choose(entry);
        }
        break;
    }
  }, live);

  // The list and the rail beside it: under it the position, where shown
  const list = (
    <>
      <ul
        ref={listRef}
        className={styles.menu({ columned: hasColumns, className })}
        style={
          hasColumns
            ? ({ '--picker-values': columns!.length - 1 } as CSSProperties)
            : undefined
        }
        aria-label={label}
        aria-labelledby={label === undefined ? titleId : undefined}
        // In an `Empty`: why the list is empty
        aria-describedby={described}
      >
        {hasColumns && (
          // For the eye: each value says its column's name itself, and
          // the names are no item of the list
          <li
            aria-hidden
            role="presentation"
            data-slot="picker-header"
            className={styles.header()}
          >
            <span />
            {columns!.map((name, at) => (
              <span key={at}>{name}</span>
            ))}
          </li>
        )}
        {children}
      </ul>
      {/* With its position the rail keeps its room when the list fits,
          so a narrowed list's values stay where they were */}
      {(overflow || position) && (
        <ScrollRail scroll={scroll} shown={overflow} />
      )}
    </>
  );

  return (
    <PickerContext
      value={{
        current,
        setCurrent,
        choose,
        entries,
        active: live,
        resting,
        touch,
        overflow,
        scrollTop: scroll.top,
        listRef,
        columns: hasColumns ? columns : undefined,
        ids,
        places: countedIds,
        takeKeyMove,
        held,
        setHeld,
        opened,
      }}
    >
      <div
        ref={rootRefs}
        data-slot="picker"
        // A list with its position keeps its room as it narrows: its
        // parents give it the height and width they have (`Actions`,
        // `Screen`), so nothing moves under the cursor
        data-positioned={position || undefined}
        // Under a window about one of its rows: no focus, no pointer, not
        // read, as under a dialog; the window has them
        inert={held !== undefined}
        className={styles.root({ positioned: position })}
      >
        {position ? (
          <>
            <div data-slot="picker-body" className={styles.body()}>
              {list}
            </div>
            <Position ids={countedIds} current={current} />
          </>
        ) : (
          list
        )}
      </div>
    </PickerContext>
  );
};

export interface PickerItemProps {
  /** Names the item, for `initial` */
  id: string;
  /** The label */
  children: ReactNode;
  /**
   * What kind of item: `accent`, the loud one, in the primary colour and
   * blinking (the closer on offer; drawn as any other while `disabled`);
   * `back`, it leaves (Back, Cancel), and
   * sounds like stepping back, not like confirming
   * @default 'default'
   */
  variant?: 'default' | 'accent' | 'back';
  /**
   * Shown, dimmed, and reachable by the cursor, but picking it bumps:
   * nothing in a menu is hidden, so give it a `note` that says why. For
   * what is not on offer at all (locked, sold out); one only out of reach
   * for now (too little currency) takes a `refusal`
   * @default false
   */
  disabled?: boolean;
  /**
   * Out of reach for now: the row looks as any, but picking it bumps and
   * its note says this instead, in the danger colour, until the cursor
   * leaves (`Not enough gold.`). What it lacks shows on the row as well,
   * a `PickerItemValue` with `variant="short"`
   */
  refusal?: string;
  /**
   * What it does, or why it is off: a small window of its own beside the
   * menu's, at its row, while the cursor is on it
   */
  note?: string;
  /**
   * How far a hint has ruled it out, from 0 (not at all) to 1: it fades
   * as the hint grows, still there to be picked
   * @default 0
   */
  ruledOut?: number;
  onSelect: () => void;
}

/**
 * An item's parts sorted into the columns: the name and its tag in the
 * name's column, each value in the next column, with that column's name
 * to read out, a detail under them. Parts are the item's own children,
 * as `PickerItem` documents them
 */
const inColumns = (children: ReactNode, columns: readonly string[]) => {
  const all = Children.toArray(children);
  const isA = (child: ReactNode, part: unknown) =>
    isValidElement(child) && child.type === part;
  const values = all.filter(child => isA(child, PickerItemValue));
  const details = all.filter(child => isA(child, PickerItemDetail));
  const name = all.filter(
    child => !isA(child, PickerItemValue) && !isA(child, PickerItemDetail),
  );
  const count = columns.length - 1;
  // A value for every column, in its order: one more has no column
  if (building() && values.length > count)
    console.error(
      `Blip UI: a PickerItem with ${values.length} values in a Picker with ${count} value columns. Give the Picker a column for each, or write fewer values; the rest are left out.`,
    );
  return (
    <>
      <span data-slot="picker-item-name">{name}</span>
      {values.slice(0, count).map((value, at) => (
        <ColumnContext
          key={at}
          value={{ name: columns[at + 1]!, last: at === count - 1 }}
        >
          {value}
        </ColumnContext>
      ))}
      {details}
    </>
  );
};

/** The row itself, for an item and a setting */
const Row = ({
  id,
  children,
  variant = 'default',
  disabled = false,
  refusal,
  note,
  ruledOut = 0,
  onSelect,
  onStep,
}: PickerItemProps & { onStep?: (step: 1 | -1) => void }) => {
  const picker = usePicker();
  const rowRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isCurrent = picker.current === id;
  // A window open about this row, stacked over the list or beside it
  // with the keys: the cursor stays on it, hollow
  const held = picker.held === id || (picker.opened === id && picker.resting);

  // Moved here by the keys, the row takes the focus: a screen reader says
  // it as the cursor reaches it, its name and its place (`3 of 12`), as
  // the cursor is the focus. Never when the list opens or a pointer
  // moves the cursor, so a menu takes no focus the player didn't move.
  // The list scrolls itself (below), never the page
  const { takeKeyMove } = picker;
  const takeFocus = useEffectEvent(() => {
    if (takeKeyMove(id)) buttonRef.current?.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (isCurrent) takeFocus();
  }, [isCurrent]);

  // The keys reach the item through the picker: its latest handlers
  // Refused: its note says why until the cursor leaves the row
  const [refused, setRefused] = useState(false);
  if (refused && (!isCurrent || !refusal)) setRefused(false);
  const announce = useAnnounce();
  const entry: Entry = {
    disabled,
    variant,
    refusal,
    // Read out at each refusal, the same words again too
    onRefused: () => {
      setRefused(true);
      if (refusal) announce(refusal);
    },
    onSelect,
    onStep,
  };
  useLayoutEffect(() => {
    picker.entries.set(id, entry);
  });
  useLayoutEffect(
    () => () => {
      picker.entries.delete(id);
    },
    [picker.entries, id],
  );

  // The current item stays in view inside a list that scrolls. The list
  // is scrolled itself, never the page: `scrollIntoView` would also move
  // the page to a row off the screen (a demo picking on its own)
  const { listRef } = picker;
  useEffect(() => {
    const list = listRef.current;
    const row = rowRef.current;
    if (!isCurrent || !picker.overflow || !list || !row) return;
    // The row's place in the list's content, whatever is positioned
    const top =
      row.getBoundingClientRect().top -
      list.getBoundingClientRect().top +
      list.scrollTop;
    const bottom = top + row.offsetHeight;
    // A pinned row is always in sight; the others come into view between
    // what is pinned to the top (the columns' names, a Search over them)
    // and to the bottom
    if (row.closest('[data-leading], [data-trailing]')) return;
    const covered = Number(list.dataset.covered ?? 0);
    const pinned = Number(list.dataset.pinned ?? 0);
    // The first row brings the list back to its top, not a gap short of it
    if (top - covered < list.scrollTop)
      list.scrollTop =
        list.querySelector(':scope > [data-slot=picker-item]') === row
          ? 0
          : top - covered;
    else if (bottom > list.scrollTop + list.clientHeight - pinned)
      list.scrollTop = bottom - list.clientHeight + pinned;
  }, [isCurrent, picker.overflow, listRef]);

  // Not under a window about a row: it has the player's eye and the keys
  const said = refused ? refusal : note;
  const shownNote =
    picker.active &&
    !picker.resting &&
    picker.held === undefined &&
    isCurrent &&
    Boolean(said);
  // The note read out as it shows, after the item's own name (a refusal
  // is read as it is made)
  useEffect(() => {
    if (shownNote && note) announce(note);
  }, [shownNote, note, announce]);
  const [words, setWords] = useState<HTMLElement | null>(null);
  const place = useNotePlace(rowRef, shownNote, picker.scrollTop, words);
  // Under a finger there is no cursor to move, and a marked row would read
  // as chosen already: only the row a description is about is marked
  const marked =
    isCurrent && !picker.resting && (!picker.touch || Boolean(said));

  // Its place among what the list counts: none for a row that acts on
  // the list (a filter, Back) beside rows with values
  const at = picker.places.indexOf(id);

  // Disabled, the loud one is as quiet as any: what can't be picked is not
  // the next step, so no primary colour and no blinking
  const look = variant === 'accent' && disabled ? 'default' : variant;

  const { columns } = picker;
  const parts = columns ? inColumns(children, columns) : children;
  const placed = columns ? styles.columns() : styles.parts();

  return (
    <li
      ref={rowRef}
      data-slot="picker-item"
      data-id={id}
      // Its place in the list, groups and all, read with its name
      aria-posinset={at >= 0 ? at + 1 : undefined}
      aria-setsize={at >= 0 ? picker.places.length : undefined}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-disabled={disabled || undefined}
        aria-current={isCurrent ? 'true' : undefined}
        className={styles.item({
          selected: marked,
          stepsShown: marked || picker.touch,
          variant: look,
          className: columns && styles.itemColumned(),
        })}
        onPointerEnter={() => picker.setCurrent(id)}
        // Tab (or any keyboard focus) puts the cursor here, so there is one
        // cursor, not the keys' and another where the focus is
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible'))
            picker.setCurrent(id);
        }}
        onClick={() => {
          picker.setCurrent(id);
          picker.choose(entry);
        }}
      >
        <span
          aria-hidden
          data-slot="cursor"
          data-held={held || undefined}
          className={styles.cursor({ shown: marked || held, held })}
        />
        <span
          data-cursor-target
          className={styles.label({
            disabled,
            // An accent item's call holds its parts, so it places them; in
            // columns it spans them, as the label does
            setting: Boolean(onStep) && !columns,
            className:
              look !== 'accent' ? placed : columns && 'grid grid-cols-subgrid',
          })}
          style={ruledOut ? { opacity: 1 - 0.75 * ruledOut } : undefined}
        >
          {/* The loud one blinks; the cursor beside it does not */}
          {look === 'accent' ? (
            <Text
              variant="call"
              className={cn(placed, columns && 'col-span-full', 'text-inherit')}
            >
              {parts}
            </Text>
          ) : (
            parts
          )}
        </span>
      </button>
      {shownNote &&
        place &&
        createPortal(
          <Window
            className={styles.note()}
            style={{
              left: `calc(var(--px) * ${place.left})`,
              top: `calc(var(--px) * ${place.top})`,
              width: `calc(var(--px) * ${place.width})`,
            }}
          >
            <p ref={setWords} className={styles.noteText({ refused })}>
              {said}
            </p>
          </Window>,
          place.root,
        )}
    </li>
  );
};

/** One item of a Picker: something to pick */
export const PickerItem = (props: PickerItemProps) => <Row {...props} />;

/** A stacked window's gap under the row it is about, and the stage's margin */
const STACK = { gap: 4, margin: 4 } as const;

interface StackPlace {
  root: HTMLElement;
  left: number;
  top: number;
  /** Held upright: as wide as the menu's window */
  width?: number;
}

/**
 * Where a window about a row goes, in stage pixels: hung from the row,
 * over the menu's window, as an RPG's menus stack. Its top under the row,
 * its left at the row's name, so the menu's title, the row picked and
 * its cursor stay in sight while the window covers the rows below; above
 * the row where there is no room under it. Held upright: as wide as the
 * menu's window, under the row. Always on the stage.
 */
const useStackPlace = (
  rowOf: () => HTMLElement | null,
  boxRef: RefObject<HTMLDivElement | null>,
  /** Where it renders, once known: the box is there to measure */
  ready: unknown,
): StackPlace | null => {
  const { scale, tall } = usePixels();
  const [place, setPlace] = useState<StackPlace | null>(null);
  useLayoutEffect(() => {
    const row = rowOf();
    const box = boxRef.current;
    const root =
      row?.closest<HTMLElement>('[data-slot=dialog]') ??
      row?.closest<HTMLElement>('[data-stage]');
    if (!row || !box || !root) return;
    const frame = row.closest<HTMLElement>('[data-slot=window]') ?? row;
    const name = row.querySelector<HTMLElement>('[data-cursor-target]') ?? row;
    const measure = () => {
      const origin = root.getBoundingClientRect();
      const toStage = (n: number) => Math.round(n / scale);
      const of = (rect: DOMRect) => ({
        left: toStage(rect.left - origin.left),
        right: toStage(rect.right - origin.left),
        top: toStage(rect.top - origin.top),
        bottom: toStage(rect.bottom - origin.top),
      });
      const stage = {
        width: toStage(origin.width),
        height: toStage(origin.height),
      };
      const win = of(frame.getBoundingClientRect());
      const line = of(row.getBoundingClientRect());
      const own = box.getBoundingClientRect();
      const width = toStage(own.width);
      const height = toStage(own.height);
      const { gap, margin } = STACK;
      const fit = (top: number) =>
        Math.max(margin, Math.min(top, stage.height - margin - height));
      const under = line.bottom + gap;
      const top = fit(
        under + height <= stage.height - margin
          ? under
          : line.top - gap - height,
      );
      const next: StackPlace = tall
        ? { root, left: win.left, width: win.right - win.left, top }
        : {
            root,
            left: Math.max(
              margin,
              Math.min(
                of(name.getBoundingClientRect()).left,
                stage.width - margin - width,
              ),
            ),
            top,
          };
      // Kept when nothing moved: the observer calls on every resize
      setPlace(previous =>
        previous &&
        previous.root === next.root &&
        previous.left === next.left &&
        previous.top === next.top &&
        previous.width === next.width
          ? previous
          : next,
      );
    };
    measure();
    // Again when its form, the menu's window or the stage changes size
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(frame);
    observer.observe(root);
    return () => observer.disconnect();
  }, [rowOf, boxRef, ready, scale, tall]);
  return place;
};

export interface PickerWindowProps {
  /** The item it is about, by id: it hangs from that row, whose cursor holds there */
  item: string;
  /** Closes it: Escape, a tap beside it, or a Back of its own */
  onClose: () => void;
  /** Its parts, as a `Window`'s: a `Title` naming the item, `Content` (a `Form`), a `Legend` */
  children: ReactNode;
  className?: string;
}

/** Its keys: Escape closes it, as Back, on the window's own layer */
const StackKeys = ({ onClose }: { onClose: () => void }) => {
  useKeys({ Escape: onClose });
  return null;
};

/**
 * A window about one item of a Picker, hung from its row over the menu
 * while it is open: rename a save, use an item. The menu stays in sight,
 * its cursor held on the row, hollow, and hears no key; the window has
 * the keys and the focus, on its first control. Escape, a tap beside it or its own
 * Back closes it, and the menu has the keys again on the same row, as
 * it was. Put it in the Picker, open while the item is being edited
 */
export const PickerWindow = ({
  item,
  onClose,
  children,
  className,
}: PickerWindowProps) => {
  const picker = usePicker();
  const play = useFeedback();
  const layer = useKeyLayer(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const { listRef, setHeld } = picker;
  const rowOf = useCallback(
    () =>
      [
        ...(listRef.current?.querySelectorAll<HTMLElement>(
          '[data-slot=picker-item]',
        ) ?? []),
      ].find(row => row.dataset.id === item) ?? null,
    [listRef, item],
  );
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const place = useStackPlace(rowOf, boxRef, root);

  // The row's cursor holds while it is open
  useLayoutEffect(() => {
    setHeld(item);
    return () => setHeld(undefined);
  }, [item, setHeld]);

  // Rendered into the stage (or the dialog the menu is in), over all.
  // After the layout effects: open from the start, it mounts inside the
  // list before the list's ref is there
  useEffect(() => {
    const row = rowOf();
    // Where it renders is in the DOM, there only after the list's commit
    // oxlint-disable-next-line react/set-state-in-effect
    setRoot(
      row?.closest<HTMLElement>('[data-slot=dialog]') ??
        row?.closest<HTMLElement>('[data-stage]') ??
        null,
    );
  }, [rowOf]);

  // The focus goes in as it opens, on its first control, so the cursor is
  // there at once and a screen reader says the window and the control.
  // Opened by a tap, on the window itself: a text field focused would open
  // a phone's keyboard before the player chose to type. The Picker puts
  // the focus back on the row as it closes
  const touch = picker.touch;
  // Once, as it is first placed: a later resize (a phone's keyboard) must
  // not pull the focus back after the player let go of a field
  const placed = Boolean(place);
  useEffect(() => {
    if (!placed) return;
    const box = boxRef.current;
    if (!box || box.contains(document.activeElement)) return;
    const title = box.querySelector<HTMLElement>('[data-slot=title]');
    if (title?.id) box.setAttribute('aria-labelledby', title.id);
    const first = box.querySelector<HTMLElement>(FOCUSABLE);
    (touch ? box : (first ?? box)).focus({ preventScroll: true });
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- on opening only
  }, [placed]);

  if (!root) return null;
  return createPortal(
    <KeyLayerContext value={layer}>
      <StackKeys onClose={onClose} />
      <div
        aria-hidden
        className={styles.outside()}
        // On the click, once the finger is up: closed on the press, the
        // tap's click would land on the row under it
        onClick={() => {
          play('back');
          onClose();
        }}
      />
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        data-slot="picker-window"
        className={styles.window({ placed: Boolean(place), className })}
        style={
          place
            ? {
                left: `calc(var(--px) * ${place.left})`,
                top: `calc(var(--px) * ${place.top})`,
                width:
                  place.width === undefined
                    ? undefined
                    : `calc(var(--px) * ${place.width})`,
              }
            : undefined
        }
      >
        <Window className="w-full">{children}</Window>
      </div>
    </KeyLayerContext>,
    root,
  );
};

export interface PickerSettingProps extends Omit<
  PickerItemProps,
  'variant' | 'onSelect'
> {
  /** The setting's name */
  children: ReactNode;
  /** The value shown between the arrows */
  value: ReactNode;
  /** The values it steps through, `value` one of them as a string: the value's box fits the longest, so the arrows stand by it and stay put. Six characters without */
  values?: readonly string[];
  /** Left or right on it: the value a step that way */
  onStep: (step: 1 | -1) => void;
  /** Enter or a tap; a step to the right by default, so it goes round */
  onSelect?: () => void;
  /** A range at its first value (a volume at 0): the left arrow is dim. A choice goes round and leaves it unset */
  first?: boolean;
  /** A range at its last value: the right arrow is dim */
  last?: boolean;
}

/**
 * A setting in a Picker: its name, and its value between the step
 * arrows at the row's end; left and right step it. A choice goes round
 * (both arrows lit); a range stops at its ends (`first`, `last`)
 */
export const PickerSetting = ({
  children,
  value,
  values,
  onStep,
  onSelect = () => onStep(1),
  first,
  last,
  ...props
}: PickerSettingProps) => {
  const { columns } = usePicker();
  return (
    <Row {...props} onSelect={onSelect} onStep={onStep}>
      <span className={styles.setting({ columned: Boolean(columns) })}>
        <span className="min-w-0">{children}</span>
        <Setting values={values} first={first} last={last}>
          {value}
        </Setting>
      </span>
    </Row>
  );
};

export interface PickerItemPartProps {
  children: ReactNode;
  className?: string;
}

/**
 * The space a screen reader reads between the name and a part beside it
 * (`Lantern New 12g`): the part sits in the name's line, with no space
 * written between them, so the words don't rely on how a browser builds
 * the name from inline boxes. The gap the eye sees is the part's margin
 */
const Gap = () => <span className="sr-only"> </span>;

/**
 * A second line under the item's name, quieter and smaller: who gave a
 * quest and what to do next, where a save was made, why a ware is out of
 * reach. The item's own text stays its name
 */
export const PickerItemDetail = ({
  className,
  children,
}: PickerItemPartProps) => (
  <span data-slot="picker-item-detail" className={styles.detail({ className })}>
    {children}
  </span>
);

export interface PickerItemFieldProps {
  /** What it holds: the text the row's window took; none while empty */
  children?: ReactNode;
  /** What it says while empty, muted: what an empty one means (`Any name`) */
  placeholder?: string;
  className?: string;
}

/**
 * A field's look in a row: what the window the row opens takes (a name
 * searched), on a field's underline after the item's name, its
 * placeholder muted while empty. Never typed in itself, as a menu has no
 * field: picking the row opens the window where it is typed (a
 * `PickerWindow`), as a console's search box opens its keyboard
 */
export const PickerItemField = ({
  placeholder,
  className,
  children,
}: PickerItemFieldProps) => {
  const empty = children === undefined || children === null || children === '';
  return (
    <span
      data-slot="picker-item-field"
      className={styles.field({ empty, className })}
    >
      <Gap />
      {empty ? placeholder : children}
    </span>
  );
};

export interface PickerItemValueProps extends PickerItemPartProps {
  /**
   * What it is: `default`, what the row is about (a price, a play time),
   * in the row's colour; `progress`, how far along it is (`3/8`), muted,
   * so the name stays what the eye reads first; `short`, what the player
   * has too little for (a price they can't afford), in the danger colour,
   * the row's `refusal` and note saying it in words too
   * @default 'default'
   */
  variant?: 'default' | 'progress' | 'short';
}

/**
 * A value at the row's end, where a menu's values end, its rows as wide
 * as the longest: a price, a play time, a count. Figures keep their width
 * as they change
 */
export const PickerItemValue = ({
  variant,
  className,
  children,
}: PickerItemValueProps) => {
  const column = use(ColumnContext);
  return (
    <span
      data-slot="picker-item-value"
      data-last-column={column?.last || undefined}
      className={styles.value({ variant, className })}
    >
      <Gap />
      {/* In columns, the column's name before it: `Price 25g` */}
      {column && <span className="sr-only">{column.name} </span>}
      {children}
      {/* Its colour in words, for a reader: `45g short` */}
      {variant === 'short' && <span className="sr-only">short</span>}
    </span>
  );
};

export interface PickerGroupProps {
  children: ReactNode;
  /**
   * Kept in sight while the rows scroll, at the list's `top` (over the
   * columns' names) or its `bottom`; written first or last among the
   * list's children. For the rows that act on the list (a Search, Back),
   * never for entries. With `position` the list also keeps its size, so
   * a pinned group stays put as the list is narrowed, even to nothing
   */
  pinned?: 'top' | 'bottom';
}

/** Items that belong together, apart from the rest: room above them */
export const PickerGroup = ({ children, pinned }: PickerGroupProps) => {
  const columns = use(PickerContext)?.columns;
  return (
    <li data-slot="picker-group" data-pin={pinned}>
      <ul className={styles.group({ columned: Boolean(columns) })}>
        {children}
      </ul>
    </li>
  );
};
