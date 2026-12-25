import { TYPING_SPEED } from '../stage';
import { TICKS } from './cast';
import type { Mouth } from './mouths';

/** What the mouth does, and for how many ticks */
export type Beat = readonly [mouth: Mouth, ticks: number];

/**
 * The least and the most ticks of each. A quarter of a second at least:
 * with changes every 50 to 120 ms the mouths looked hectic, so this
 * follows phrases, not the syllables of a line typed at 25 letters a
 * second.
 */
export const LENGTHS = {
  open: [15, 27],
  shut: [15, 21],
  pause: [21, 30],
} as const;

/** A comma, a full stop, "…": where a speaker takes a breath */
const BREATHS = /[.,;:!?…]+(?=\s|$)/g;

/** Ticks into the line before the mouth starts: the figure settles first */
export const LEAD = 3;

const tickOf = (letters: number) =>
  Math.round((letters / TYPING_SPEED) * TICKS);

/** Uneven, but the same for the same line, so every run shows the same frames */
const seeded = (line: string) => {
  let seed = 7;
  for (const letter of line)
    seed = (seed * 31 + letter.codePointAt(0)!) % 2_147_483_647;
  return () => {
    seed = (seed * 16_807 + 11) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
};

/**
 * How somebody says a line while it types: the mouth opens and closes in
 * uneven lengths and stays shut for a moment where the typing reaches a
 * comma or a full stop. The first beat is always open, so the shortest
 * line is seen to be spoken.
 */
export const speechFor = (line: string): readonly Beat[] => {
  const random = seeded(line);
  const between = ([least, most]: readonly [number, number]) =>
    least + Math.floor(random() * (most - least + 1));
  const end = tickOf(line.length);
  const breaths = [...line.matchAll(BREATHS)].map(m => tickOf(m.index));
  const beats: Beat[] = [];
  let at = 0;
  do {
    const [least] = LENGTHS.open;
    const wanted = between(LENGTHS.open);
    // Up to the comma, unless it comes so soon that the mouth would only twitch
    const breath = breaths.find(
      tick => tick > at && tick < at + wanted + LENGTHS.shut[0],
    );
    const open = breath === undefined ? wanted : Math.max(least, breath - at);
    beats.push([at > 0 && random() < 0.35 ? 'half' : 'open', open]);
    const shut = between(breath === undefined ? LENGTHS.shut : LENGTHS.pause);
    beats.push(['shut', shut]);
    at += open + shut;
    // No opening the end of the line would cut to a twitch
  } while (at + LENGTHS.open[0] + LEAD <= end);
  return beats;
};
