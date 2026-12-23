import type { Act, Arena, Fighter } from './arena';
import { ACTORS, ARENA, type DrawingId } from './cast';

/** The building blocks of every move: holds, slides, jumps, and what they stir up */

const { floor: FLOOR } = ARENA;

export function* hold(ticks: number): Act {
  for (let i = 0; i < ticks; i++) yield;
}

export type Ease = (q: number) => number;
export const easeOut: Ease = q => 1 - (1 - q) * (1 - q);
export const easeIn: Ease = q => q * q;
export const linear: Ease = q => q;

const drawing = (f: Fighter, id: DrawingId) => ACTORS[f.who].drawings[id];

export function* glide(
  f: Fighter,
  x: number,
  ticks: number,
  ease: Ease = easeOut,
): Act {
  const start = f.x;
  for (let i = 1; i <= ticks; i++) {
    f.x = Math.round(start + (x - start) * ease(i / ticks));
    yield;
  }
}

/** A jump to `x`, `height` high, landing on the floor or `to` above it */
export function* jump(
  f: Fighter,
  x: number,
  height: number,
  ticks: number,
  to = 0,
): Act {
  const start = f.x;
  const from = f.from;
  f.from = 0;
  for (let i = 1; i <= ticks; i++) {
    const q = i / ticks;
    f.x = Math.round(start + (x - start) * q);
    f.y = Math.round(from * (1 - q) + to * q + 4 * height * q * (1 - q));
    yield;
  }
  f.y = 0;
}

/**
 * The next drawing. One whose body hangs above the floor starts at the
 * height the last one's was, so the change itself moves nobody.
 */
export const show = (f: Fighter, id: DrawingId, flip = false) => {
  const last = drawing(f, f.drawing);
  const next = drawing(f, id);
  f.from =
    next.drop && f.drawing !== id
      ? Math.max(
          id.startsWith('h') ? 0 : Math.round(next.drop * 0.6),
          Math.min(30, last.centre - next.centre + f.y),
        )
      : 0;
  f.drawing = id;
  f.flip = flip;
  f.sink = 0;
  if (f.from) f.y = f.from;
};

/** The next drawing at the height the fighter is at */
export const showHere = (f: Fighter, id: DrawingId, flip = false) => {
  show(f, id, flip);
  f.from = 0;
};

/** A place in the arena, `ahead` of where the fighter stands */
export const ahead = (f: Fighter, by = 0): number =>
  f.base + f.dir * (f.x + by);

/** A point of the drawing now shown, given in the drawing's own pixels */
export const pointOf = (f: Fighter, x: number, y: number): [number, number] => {
  const d = drawing(f, f.drawing);
  return [
    ahead(f, f.flip ? 2 * d.turn - d.anchor - x : x - d.anchor),
    FLOOR - f.y + d.down - d.height + y,
  ];
};

export const dust = (arena: Arena, x: number, d: number, clouds = 1) => {
  for (let i = 0; i < clouds; i++)
    arena.add({ kind: 'dust', x: x + (i ? -d * 9 * i : 0), d, life: 20 });
};

/** Both feet, or a whole back, come down */
export const land = (arena: Arena, f: Fighter, by = 0) => {
  dust(arena, ahead(f, by), -f.dir);
  dust(arena, ahead(f, by + 60), f.dir);
};

export const quake = (arena: Arena, x: number, ticks: number) => {
  arena.add({ kind: 'ring', x, life: 30 });
  arena.add({ kind: 'quake', x, ticks, life: ticks });
};

/** The room gets darker or lighter, in hard steps */
export function* light(arena: Arena, to: number, ticks: number): Act {
  while (arena.dark !== to) {
    arena.dark += Math.sign(to - arena.dark);
    yield* hold(ticks);
  }
}

/** Breathing in and out: each depth held as long */
export function* breathe(
  f: Fighter,
  depths: readonly number[],
  ticks: number,
): Act {
  for (const depth of depths) {
    f.sink = depth;
    yield* hold(ticks);
  }
}

/** Back to the own place in small guard hops, with a crouch and a landing */
export function* home(arena: Arena, f: Fighter): Act {
  const { heavy } = ACTORS[f.who];
  let hops = Math.ceil(Math.abs(f.x) / 46);
  if (Math.abs(f.x) < 3) {
    f.x = 0;
    hops = 0;
  }
  for (; hops > 0; hops--) {
    show(f, 'k1');
    yield* breathe(f, [2], 3);
    f.sink = 0;
    yield* jump(f, f.x - Math.round(f.x / hops), heavy ? 5 : 9, 11);
    f.sink = 2;
    dust(arena, ahead(f, 10), -f.dir);
    yield* hold(3);
  }
  show(f, 'k1');
  yield* breathe(f, [1], 5);
}

/** The other one watches with this drawing, until something happens to them */
export const watch = (arena: Arena, by: Fighter, act: Act) =>
  arena.run(arena.foe(by), act, 'look');

export function* still(f: Fighter, id: DrawingId, flip = false): Act {
  show(f, id, flip);
  yield* hold(900);
}

/** The other one sees it coming and trembles */
export const scare = (arena: Arena, f: Fighter) =>
  arena.run(f, tremble(f), 'look');

function* tremble(f: Fighter): Act {
  for (;;) {
    show(f, 'h2');
    yield* breathe(f, [0, 1], 3);
  }
}
