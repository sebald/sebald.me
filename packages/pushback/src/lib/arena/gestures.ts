import type { Act, Arena, Fighter } from './arena';
import type { DrawingId } from './cast';
import { asks, busy, caught, enter, outside, waits } from './entrances';
import { BREATH } from './guard';
import { LIPS } from './mouths';
import { LEAD, speechFor } from './speech';
import { breathe, hold, home, jump, land, show } from './steps';
import { pleasedOf } from './still';

/** Breathing and, now and then, a blink: what a fighter does between things */
export function* idle(arena: Arena, f: Fighter): Act {
  f.doing = 'idle';
  f.busy = false;
  show(f, 'k1');
  for (;;) {
    for (const [sink, ticks] of BREATH) {
      for (let i = 0; i < ticks; i++) {
        f.sink = sink;
        f.drawing = --f.blink < 0 ? 'blink' : 'k1';
        if (f.blink < -6) f.blink = 130 + Math.floor(arena.random() * 170);
        yield;
      }
    }
  }
}

/**
 * For as long as the line types (`Arena.hush`). A line so short that it
 * is typed at once still gets its first opening.
 */
function* speak(f: Fighter, drawing: DrawingId, line: string): Act {
  yield* breathe(f, [2], LEAD);
  show(f, drawing);
  const beats = speechFor(line);
  for (const [i, [mouth, ticks, sink]] of beats.entries()) {
    f.mouth = mouth;
    f.sink = sink;
    for (let j = 0; j < ticks && (f.talking || i === 0); j++) yield;
  }
  f.mouth = 'shut';
  while (f.talking) yield;
  f.mouth = null;
  show(f, 'k1');
  yield* breathe(f, [1], 3);
}

/** Up with both arms, and down into a crouch */
export function* hop(
  arena: Arena,
  f: Fighter,
  height: number,
  ticks: number,
  then: DrawingId,
): Act {
  show(f, 'k5');
  const { drop } = f.actor.drawings.k5;
  yield* jump(f, 0, height, ticks, Math.round(drop * 0.6));
  show(f, then);
  f.sink = 2;
  land(arena, f, -10);
  yield* hold(6);
  f.sink = 0;
}

function* win(arena: Arena, f: Fighter): Act {
  yield* breathe(f, [2], 6);
  yield* f.actor.win(arena, f);
  // Home ends on guard, a blink between two pleased drawings
  if (Math.abs(f.x) < 3) f.x = 0;
  else yield* home(arena, f);
  yield* pleased(f);
}

/** The duel is won: nobody left to be on guard against */
function* pleased(f: Fighter): Act {
  f.busy = false;
  show(f, pleasedOf(f.actor));
  for (;;) for (const [sink, ticks] of BREATH) yield* breathe(f, [sink], ticks);
}

/** Sitting where they fell, for as long as it takes */
export function* beaten(f: Fighter): Act {
  f.doing = 'beaten';
  f.busy = false;
  show(f, 'k6');
  yield* breathe(f, [2], 4);
  for (;;) yield* breathe(f, [0, 1], 30);
}

/** Down on the floor, and there to stay: the duel is over */
function* lose(arena: Arena, f: Fighter): Act {
  show(f, 'k4');
  yield* hold(16);
  if (!f.actor.seated) {
    show(f, 'h4');
    yield* jump(f, 0, 8, 13);
  }
  show(f, 'k6');
  f.sink = 2;
  land(arena, f);
  yield* hold(4);
  for (;;) yield* breathe(f, [0, 1], 30);
}

export type GestureId =
  | 'talk'
  | 'boast'
  | 'win'
  | 'lose'
  | 'outside'
  | 'busy'
  | 'enter'
  | 'caught'
  | 'asks'
  | 'waits';

export const GESTURES: Record<
  GestureId,
  (arena: Arena, f: Fighter, line: string) => Act
> = {
  talk: (_, f, line) => speak(f, 'k2', line),
  // A finishing line is said looking pleased, if the mouth shows
  boast: (_, f, line) => speak(f, LIPS[f.actor.id].k3 ? 'k3' : 'k2', line),
  win,
  lose,
  outside: (_, f) => outside(f),
  busy: (_, f) => busy(f),
  enter,
  caught,
  asks: (_, f) => asks(f),
  waits: (_, f) => waits(f),
};
