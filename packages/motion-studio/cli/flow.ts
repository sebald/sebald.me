import type { Picture, Place } from './trace';

export interface Break {
  rule: 'jerky' | 'sliding' | 'flash' | 'stiff';
  /** The drawing it shows in */
  key: string;
  score: number;
  text: string;
  /** The picture it shows at */
  at: number;
}

// Pixels. In Pushback's moves the speed changes by 6 at most within a movement,
// a slap that throws the head back
const JUMP = 8;
/** Pixels in one picture from which a stop in between is seen as a hitch */
const MOVING = 3;
const HITCH = 6;
// A step or a lunge glides up to 21 pixels
const SLIDE = 24;
/** Standing this long ends a slide */
const RESTED = 10;
// Sixtieths of a second. Three is Pushback's shortest pose
const TOO_SHORT = 2;
// Pushback's usual moves hold still for 65 at most
export const TOO_LONG = 90;

/** Judges how one person's movement flows. `guard` is the drawing a blink belongs to */
export function breaksIn(
  pictures: Picture[],
  side: 0 | 1,
  { guard, wheels }: { guard: string; wheels: boolean },
): Break[] {
  const breaks: Break[] = [];
  const track = pictures.map(({ sides }) => sides[side]);
  const drawingOf = ({ f }: Place) => (f === 'blink' ? guard : f);
  /** Shown in one drawing, on the stage and without a freeze, from one picture to another */
  const steady = (from: number, to: number) => {
    if (from < 0 || to >= track.length) return false;
    for (let i = from; i <= to; i++)
      if (
        track[i].off ||
        pictures[i].frozen ||
        drawingOf(track[i]) !== drawingOf(track[from])
      )
        return false;
    return true;
  };
  /** The other one moves, or something else does. A breath or a blink is not enough to look at */
  const elsewhere = (i: number) => {
    const now = pictures[i].sides[1 - side];
    const before = pictures[i - 1].sides[1 - side];
    return (
      pictures[i].stir ||
      drawingOf(now) !== drawingOf(before) ||
      now.x !== before.x ||
      now.y !== before.y
    );
  };
  const speed = (i: number, axis: 'x' | 'y') =>
    track[i][axis] - track[i - 1][axis];

  let shown = 1;
  let still = 1;
  let resting = 0;
  let travelled = 0;
  for (let i = 1; i < track.length; i++) {
    const before = track[i - 1];
    const now = track[i];
    const key = now.f;
    const same = drawingOf(now) === drawingOf(before) && !now.off;

    if (same) shown++;
    else {
      const start = i - shown;
      if (
        shown <= TOO_SHORT &&
        start > 0 &&
        !now.off &&
        !before.off &&
        !track[start - 1].off
      )
        breaks.push({
          rule: 'flash',
          key: before.f,
          score: 1 / shown,
          text: `shown for ${shown} of 60 pictures a second, too short to see`,
          at: start,
        });
      shown = 1;
    }

    const held =
      now.f === before.f &&
      now.x === before.x &&
      now.y === before.y &&
      now.sink === before.sink &&
      !now.off &&
      !elsewhere(i);
    if (!held && still >= TOO_LONG && !before.off)
      breaks.push({
        rule: 'stiff',
        key: before.f,
        score: still,
        text: `does not move at all for ${(still / 60).toFixed(1)} seconds, and nothing else on the stage does`,
        at: i - 1,
      });
    still = held ? still + 1 : 1;

    const step = Math.abs(now.x - before.x);
    resting = step === 0 ? resting + 1 : 0;
    if (!same || now.y !== 0 || before.y !== 0 || resting >= RESTED)
      travelled = 0;
    else {
      travelled += step;
      if (travelled >= SLIDE && step > 0 && !wheels)
        breaks.push({
          rule: 'sliding',
          key,
          score: travelled,
          text: `glides ${travelled} px over the floor in one drawing, without a step`,
          at: i,
        });
    }

    if (!steady(i - 2, i + 1)) continue;
    for (const axis of ['x', 'y'] as const) {
      const jump = speed(i, axis);
      const [last, next] = [speed(i - 1, axis), speed(i + 1, axis)];
      if (
        Math.min(Math.abs(jump - last), Math.abs(jump - next)) >= JUMP &&
        (jump - last) * (jump - next) > 0
      )
        breaks.push({
          rule: 'jerky',
          key,
          score: Math.abs(jump),
          text: `jumps ${Math.abs(jump)} px in one picture, ${Math.abs(last)} px before and ${Math.abs(next)} px after`,
          at: i,
        });
    }

    // Moving, standing for a moment, moving on the same way. A crouch in
    // between is a landing
    const pace = speed(i - 1, 'x');
    if (speed(i, 'x') !== 0 || Math.abs(pace) < MOVING) continue;
    let on = i + 1;
    while (on < track.length && speed(on, 'x') === 0) on++;
    if (
      on - i <= HITCH &&
      steady(i - 2, on) &&
      speed(on, 'x') * Math.sign(pace) >= MOVING &&
      track.slice(i - 1, on + 1).every(({ y, sink }) => !y && !sink)
    )
      breaks.push({
        rule: 'jerky',
        key,
        score: Math.abs(pace),
        text: `stops for ${on - i} pictures in the middle of a movement`,
        at: i,
      });
  }
  if (still >= TOO_LONG && !track.at(-1)?.off)
    breaks.push({
      rule: 'stiff',
      key: track.at(-1)!.f,
      score: still,
      text: `does not move at all for ${(still / 60).toFixed(1)} seconds, and nothing else on the stage does`,
      at: track.length - 1,
    });
  return breaks;
}
