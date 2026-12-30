'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { airOf, moveTo, roomAfter, WHOLE } from './statement-spot';

/** Between two statements, and the free room under the last one (`statement-spot.ts`) */
export const AIR = '--statement-air';
export const AFTER = '--statements-after';

/** ScrollRail’s arrows are five pixels wide at 2.6 CSS pixels each. */
export const RAIL_WIDTH = 13;
export const RAIL_START = '--rail-start';

/**
 * On a line that is not whole at rest: unseen, and it does nothing. Not cut
 * off with a clip: that takes no touch, so a finger there scrolled nothing,
 * and Chrome gives a tap on the bare list to the nearest line in sight
 */
const UNSEEN = 'data-unseen';
export const isUnseen = (line: Element) => line.hasAttribute(UNSEEN);
const showAll = (list: Element) => {
  for (const line of list.children) line.removeAttribute(UNSEEN);
};

/** Safari 26.1 and older never say that a scroll has ended */
const STILL_MS = 150;

interface TallListOptions {
  tall: boolean;
  /** The height the list needs for as many statements as a board has to show */
  needed: number;
  /** What it was last moved for: only a new one moves it, never a tick or a redraw */
  moved: string;
}

/**
 * The statements under a phone's board: a list for the finger, which goes to
 * those about the picked person or in the hint by itself. At rest only whole
 * ones show. Returns the list's ref callback, and the rail’s measurements
 */
export const useTallList = ({ tall, needed, moved }: TallListOptions) => {
  const list = useRef<HTMLUListElement>(null);
  const attach = useCallback((root: HTMLUListElement | null) => {
    list.current = root;
  }, []);
  const [size, setSize] = useState({ height: 0, view: 0 });
  const last = useRef('');
  /** What it opened for, until something else is picked */
  const opened = useRef<string | null>(moved);
  const place = useRef(() => {});
  const show = () => {
    const root = list.current;
    if (!root || !tall) return;
    const lines = [...root.querySelectorAll<HTMLElement>('[data-point]')];
    const question = root.querySelector('[data-question]');
    const box = root.getBoundingClientRect();
    // Lowered while the ghost's bubble lies over the top of the list
    const style = getComputedStyle(root);
    const top = box.top + parseFloat(style.paddingTop);
    const words = lines.map(
      line => line.lastElementChild!.getBoundingClientRect().height,
    );
    const now = { words, room: box.bottom - top };
    const state = [moved, needed, now.room, ...words].join(' ');
    if (state !== last.current && lines.length > 0) {
      last.current = state;
      const air = airOf(now, needed);
      root.style.setProperty(AIR, `${air}px`);
      root.style.setProperty(AFTER, `${roomAfter(now, air)}px`);
      const having = (name: string) =>
        lines.flatMap((line, n) => (line.hasAttribute(name) ? [n] : []));
      const whole = lines.flatMap((line, n) => {
        const { top: head, bottom } = line.getBoundingClientRect();
        return head >= top - WHOLE && bottom <= box.bottom + WHOLE ? [n] : [];
      });
      const pinned = having('data-held');
      const hinted = having('data-hinted');
      const about = having('data-about');
      // A press on a statement selects, and the next press may be meant for
      // the same one: it stays under the finger
      const held =
        pinned.length > 0
          ? pinned
          : hinted.length > 0
            ? []
            : having('data-looked').filter(n => about.includes(n));
      // It opens on the question, though that may cost a statement, but not
      // the last one in sight
      const isOpening =
        opened.current === moved &&
        root.scrollTop === 0 &&
        hinted.length === 0 &&
        whole.length > 0 &&
        (about.length === 0 || about.some(n => whole.includes(n)));
      // Then it scrolls past the question even with one of theirs in sight, or
      // that would keep its room from the statements
      const hasLeft = !isOpening && opened.current !== null;
      if (hasLeft) opened.current = null;
      const spot =
        isOpening || held.some(n => whole.includes(n))
          ? null
          : moveTo(now, air, {
              wanted:
                [pinned, hinted, about].find(some => some.length > 0) ?? [],
              together: pinned.length === 0 && hinted.length > 0,
              whole,
              gainsRoom: hasLeft,
            });
      if (spot) {
        const asks = question?.getBoundingClientRect().height ?? 0;
        const first = lines[spot.first]!.getBoundingClientRect().top;
        const until =
          lines[spot.first + spot.count - 1]?.getBoundingClientRect();
        // The question over them where it costs none
        const isRoomy =
          spot.first === 0 && until && until.bottom - first + asks <= now.room;
        root.scrollTop = isRoomy ? 0 : root.scrollTop + first - top;
      }
    }
    const inset = parseFloat(style.getPropertyValue(RAIL_START)) || 0;
    rest(root, box.top + inset);
  };
  const rest = (root: HTMLElement, start: number) => {
    const { top, bottom } = root.getBoundingClientRect();
    const ends = [...root.children].map(
      line => line.getBoundingClientRect().bottom,
    );
    // scrollHeight includes snap space and rounds off the last line’s edge.
    const view = Math.max(0, bottom - start);
    const height = root.scrollTop + (ends.at(-1) ?? start) - start;
    setSize(last =>
      last.height === height && last.view === view ? last : { height, view },
    );
    const whole = ends.filter(end => end <= bottom + WHOLE).at(-1);
    // Not where even one is too high: it shows cut, and goes on
    const isCut = whole === undefined || whole <= top + WHOLE;
    for (const [n, line] of [...root.children].entries())
      line.toggleAttribute(UNSEEN, !isCut && ends[n]! > bottom + WHOLE);
  };
  useLayoutEffect(() => {
    place.current = show;
    show();
  });
  useEffect(() => {
    const root = list.current;
    if (!root || !tall) return;
    let still: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      showAll(root);
      clearTimeout(still);
      still = setTimeout(() => place.current(), STILL_MS);
    };
    const watch = new ResizeObserver(() => place.current());
    watch.observe(root);
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(still);
      watch.disconnect();
      root.removeEventListener('scroll', onScroll);
      showAll(root);
    };
  }, [tall]);
  return { attach, size };
};
