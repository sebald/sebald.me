import { TYPING_SPEED } from '../stage';
import { TICKS } from './cast';
import type { Mouth } from './mouths';

/** What the mouth does, for how many ticks, and how many rows the body is down */
export type Beat = readonly [mouth: Mouth, ticks: number, sink: 0 | 1];

/**
 * The least and the most ticks of each, which comes to three openings a
 * second. People say three to four syllables a second, and a mouth is seen
 * to move two to seven times a second (Chandrasekaran et al. 2009). Shapes
 * held for only 50 to 120 ms looked hectic, half as many openings slow.
 */
export const LENGTHS = {
  open: [8, 13],
  shut: [6, 10],
  pause: [14, 21],
} as const;

/** The body stays up or down this long: moving with every opening, it shook */
const BODY_LEAST = TICKS / 4;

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
 * comma or a full stop. The body goes up and down at half that pace, and is
 * down in a pause where it can be. The first beat is always open, so the shortest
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
  let sink: 0 | 1 = 0;
  let held = 0;
  let said = LEAD;
  const beat = (mouth: Mouth, ticks: number, breath = false) => {
    const lasts = said + BODY_LEAST <= end;
    if (held >= BODY_LEAST && lasts && !(breath && sink === 1)) {
      sink = sink === 0 ? 1 : 0;
      held = 0;
    }
    held += ticks;
    said += ticks;
    beats.push([mouth, ticks, sink]);
  };
  do {
    const [least] = LENGTHS.open;
    const wanted = between(LENGTHS.open);
    // Up to the comma, unless it comes so soon that the mouth would only
    // twitch. One that would fall into the shut mouth after it counts too, or
    // its pause is lost
    const breath = breaths.find(
      tick => tick > at && tick <= at + wanted + LENGTHS.shut[1],
    );
    const open = breath === undefined ? wanted : Math.max(least, breath - at);
    beat(at > 0 && random() < 0.35 ? 'half' : 'open', open);
    const shut = between(breath === undefined ? LENGTHS.shut : LENGTHS.pause);
    beat('shut', shut, breath !== undefined);
    at += open + shut;
    // No opening the end of the line would cut to a twitch
  } while (at + LENGTHS.open[0] + LEAD <= end);
  return beats;
};
