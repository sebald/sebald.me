import type { Scroll } from '@sebald/blip-ui';

/** The least a statement takes on a phone, in CSS pixels: two lines of text */
export const LEAST_LINE = 41;

/** The most room between two statements */
const MOST_AIR = 12;

/** A line cut by less than this counts as whole */
export const WHOLE = 1;

interface List {
  /** How high each statement's words are, in CSS pixels */
  words: readonly number[];
  /** The height they are seen in */
  room: number;
}

const heightOf = (words: number, air: number) =>
  Math.max(LEAST_LINE, words) + air;

const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);

/** The first statement after `first` that is no longer whole */
const endFrom = (first: number, { words, room }: List, air: number) => {
  let used = 0;
  let to = first;
  while (to < words.length) {
    used += heightOf(words[to]!, air);
    // Air never makes use of the pixel that may be cut
    if (used > room + (air > 0 ? 0 : WHOLE)) break;
    to += 1;
  }
  return to;
};

export interface Spot {
  /** The statement on top */
  first: number;
  /** How many are whole from there */
  count: number;
}

/**
 * Where most statements are whole with one of `wanted` among them, or with
 * `together` as many of those as there can be. That one on top, if a place
 * further up shows no more
 */
const spotWith = (
  wanted: readonly number[],
  list: List,
  air: number,
  together: boolean,
): Spot => {
  let best: Spot & { seen: number } = {
    first: wanted[0] ?? 0,
    count: 0,
    seen: 0,
  };
  for (const line of wanted)
    for (let first = line; first >= 0; first--) {
      const to = endFrom(first, list, air);
      if (to <= line) break;
      const count = to - first;
      const seen = together
        ? wanted.filter(n => n >= first && n < to).length
        : 1;
      if (seen > best.seen || (seen === best.seen && count > best.count))
        best = { first, count, seen };
    }
  return { first: best.first, count: best.count };
};

/**
 * The room between the statements: what is left over, but never so much that
 * a pick shows fewer than a list `needed` high does without any
 */
export const airOf = (list: List, needed: number): number => {
  const least = { ...list, room: Math.min(list.room, needed) };
  const all = list.words.map((_, line) => ({
    line,
    count: spotWith([line], least, 0, false).count,
  }));
  let air = MOST_AIR;
  while (
    air > 0 &&
    all.some(
      ({ line, count }) => spotWith([line], list, air, false).count < count,
    )
  )
    air -= 0.5;
  return air;
};

/** Free room under the last statement, or it could never be on top of as many as fit */
export const roomAfter = (list: List, air: number): number => {
  const { words, room } = list;
  let first = words.length;
  while (first > 0 && endFrom(first - 1, list, air) === words.length)
    first -= 1;
  if (first === words.length) return 0;
  const used = sum(words.slice(first).map(high => heightOf(high, air)));
  return first === 0 ? 0 : Math.max(0, room - used);
};

interface Wish {
  /** The statements one of which has to be seen, the most important first */
  wanted: readonly number[];
  /** All of them, if they fit */
  together: boolean;
  /** Whole now, by index */
  whole: readonly number[];
  /** The question over them goes, and its room is theirs */
  gainsRoom?: boolean;
}

/** Where the list goes, or null: it stays where it shows what it has to, and as much as it can */
export const moveTo = (
  list: List,
  air: number,
  { wanted, together, whole, gainsRoom = false }: Wish,
): Spot | null => {
  if (wanted.length === 0)
    return whole.length > 0 ? null : spotWith([0], list, air, false);
  const best = spotWith(wanted, list, air, together);
  const seenAt = ({ first, count }: Spot) =>
    wanted.filter(n => n >= first && n < first + count).length;
  const now = wanted.filter(n => whole.includes(n)).length;
  const isEnough = now >= (together ? Math.max(1, seenAt(best)) : 1);
  if (gainsRoom) {
    const first = whole[0] ?? 0;
    const same = { first, count: endFrom(first, list, air) - first };
    return isEnough && same.count >= best.count ? same : best;
  }
  return isEnough && whole.length >= best.count ? null : best;
};

/** The snap space after the last line contains nothing more to read. */
export const statementScroll = (
  { top, height, view }: Scroll,
  after: number,
): Scroll => {
  const end = Math.max(view, height - after);
  return { top: Math.max(0, Math.min(top, end - view)), height: end, view };
};
