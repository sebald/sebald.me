import type { Act, Arena, Fighter } from './arena';
import type { DrawingId } from './cast';
import { hold, home, land, middle, reel, show, showHere } from './steps';

/**
 * Whoever a finishing move has caught hangs on strings: the attacker's own
 * script says where they are and how they look, until it cuts them.
 */
export interface Strings {
  drawing: DrawingId;
  x: number;
  y: number;
  flip: boolean;
  sink: number;
  hidden: boolean;
  cut: boolean;
  /** Ticks they stay down before they get up */
  rest: number;
}

const hang = (strings: Strings) =>
  function* (arena: Arena, f: Fighter): Act {
    let last: DrawingId | null = null;
    let flipped = false;
    while (!strings.cut) {
      const { drawing, flip } = strings;
      if (drawing !== last || flip !== flipped) {
        showHere(f, drawing, flip);
        last = drawing;
        flipped = flip;
      }
      f.x = Math.round(strings.x);
      f.y = Math.round(strings.y);
      f.sink = strings.sink;
      f.hidden = strings.hidden;
      yield;
    }
    f.hidden = false;
    f.y = 0;
    f.sink = 0;
    if (f.drawing !== 'h5') {
      showHere(f, 'h5');
      f.y = 0;
    }
    yield* hold(strings.rest);
    show(f, 'h6');
    yield* hold(18);
    yield* home(arena, f);
  };

/** Catches the other one: this is the hit, and it freezes for `ticks` */
export const grab = (arena: Arena, by: Fighter, ticks: number): Strings => {
  const strings: Strings = {
    drawing: reel(arena.foe(by), 'h1'),
    x: 0,
    y: 0,
    flip: false,
    sink: 0,
    hidden: false,
    cut: false,
    rest: 30,
  };
  arena.hit(by, hang(strings), ticks);
  return strings;
};

/** Down from any height, flat on the back, one small bounce */
export function* plump(
  arena: Arena,
  f: Fighter,
  strings: Strings,
  ticks: number,
): Act {
  const from = strings.y;
  strings.drawing = 'h4';
  for (let i = 1; i <= ticks; i++) {
    strings.y = from * (1 - (i / ticks) ** 2);
    yield;
  }
  strings.y = 0;
  strings.drawing = 'h5';
  yield;
  land(arena, f);
  arena.add({ kind: 'ring', x: middle(f), life: 22 });
  arena.freeze(6, f);
  yield;
  const { x } = strings;
  for (let i = 1; i <= 14; i++) {
    const q = i / 14;
    strings.y = 44 * q * (1 - q);
    strings.x = x - 6 * q;
    yield;
  }
  strings.y = 0;
  land(arena, f);
  strings.sink = 1;
  yield* hold(3);
  strings.sink = 0;
}
