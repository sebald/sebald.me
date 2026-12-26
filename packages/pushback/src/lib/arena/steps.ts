import type { Act, Arena, Fighter } from './arena';
import { ARENA, type DrawingId } from './cast';
import type { NoteBit } from './effects';

/** The building blocks of every move: holds, slides, jumps, and what they stir up */

const { floor: FLOOR } = ARENA;

export function* hold(ticks: number): Act {
  for (let i = 0; i < ticks; i++) yield;
}

export type Ease = (q: number) => number;
export const easeOut: Ease = q => 1 - (1 - q) * (1 - q);
export const easeIn: Ease = q => q * q;
export const easeInOut: Ease = q =>
  q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
export const linear: Ease = q => q;

export const drawing = (f: Fighter, id: DrawingId) => f.actor.drawings[id]!;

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

/** How far apart the two stand */
export const apart = (arena: Arena, f: Fighter): number =>
  Math.abs(arena.foe(f).base - f.base);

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

/** Down with both legs, for this many ticks, and up again */
export function* squash(f: Fighter, ticks: number, depth = 2): Act {
  yield* breathe(f, [depth], ticks);
  f.sink = 0;
}

/** Breathing at an even pace, and up again */
export function* nod(
  f: Fighter,
  depths: readonly number[],
  ticks: number,
): Act {
  yield* breathe(f, depths, ticks);
  f.sink = 0;
}

/** The drawing for being hit: whoever sits in a chair only throws up the arms */
export const reel = (f: Fighter, id: DrawingId): DrawingId =>
  f.actor.seated ? 'k4' : id;

/** The middle of the body, whatever is shown */
export const middle = (f: Fighter): number =>
  pointOf(f, drawing(f, f.drawing).width >> 1, 0)[0];

/** Back to the own place in small guard hops, with a crouch and a landing */
export function* home(arena: Arena, f: Fighter): Act {
  const { heavy, seated } = f.actor;
  f.homeward = true;
  if (seated) {
    show(f, 'k1');
    if (Math.abs(f.x) <= 2) return;
    yield* squash(f, 3);
    yield* glide(f, 0, Math.floor(10 + Math.abs(f.x) / 6), easeInOut);
    return;
  }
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

/**
 * Up from the floor, `ticks` on the way, and home. After the blow that ends
 * the duel nobody gets up: they lie `rest` ticks longer, slump, and sit there
 * beaten (`gestures.ts`)
 */
export function* rise(
  arena: Arena,
  f: Fighter,
  ticks: number,
  rest = ticks,
): Act {
  if (!arena.deciding) {
    show(f, 'h6');
    yield* hold(ticks);
    yield* home(arena, f);
    return;
  }
  arena.floored();
  // Hurried on, the fall is over; what it leads to is worth a look
  arena.unrush();
  if (f.chair) {
    // Beaten in a chair: it has to roll back under them first
    show(f, 'h6');
    for (let i = 0; i < 16 || Math.abs(f.x - f.chair.x) > 2; i++) yield;
  } else yield* hold(rest);
  // The change comes at the lowest point: `beaten` starts there. Too short
  // to hurry: nobody would see it
  arena.steady = true;
  yield* breathe(f, [1, 2], 4);
  const { back = 0, between = [] } = f.actor;
  f.x -= back;
  for (const id of between) {
    show(f, id);
    yield* breathe(f, [1], 8);
  }
  arena.steady = false;
  f.beaten = true;
}

/** The columns behind a fighter's place that the smallest stage shows (`LEAST`), more for whoever stands `nearer` */
export const BEHIND = 50;

/** What the bounce after a fall takes them back by */
const BOUNCE = 4;

/** The furthest back anybody may land, to lie and then sit inside the picture */
const limit = (f: Fighter): number =>
  Math.max(
    drawing(f, 'h5').anchor,
    drawing(f, 'k6').anchor + (f.actor.back ?? 0),
  ) +
  BOUNCE -
  BEHIND;

/**
 * Where a hit drives somebody back to. Before the fall that ends a duel no
 * further than they may land: the fall would carry them forward again
 */
export const driven = (arena: Arena, f: Fighter, x: number): number =>
  arena.deciding ? Math.max(Math.min(0, limit(f)), x) : x;

type Fall = Record<'back' | 'height' | 'ticks', number>;

/** Thrown off their feet, or only out of balance: these go down on the spot */
const THROWN = { back: 14, height: 24, ticks: 20 } as const;
export const TOPPLED = { back: 3, height: 7, ticks: 14 } as const;

/**
 * Off their feet and flat on the back, not to get up again: how every
 * everyday attack ends that decides the duel. Hurried on, the landing is
 * still seen
 */
export function* fall(
  arena: Arena,
  f: Fighter,
  how: Fall = THROWN,
  rest = 10,
): Act {
  // Whoever sits only slips off the front of the seat as it rolls away
  const { back, height, ticks } = f.actor.seated ? TOPPLED : how;
  // Out of the chair already, or thrown out of it
  show(f, f.chair ? 'h4' : reel(f, 'h4'));
  yield* jump(f, Math.max(limit(f), f.x - back), height, ticks);
  show(f, 'h5');
  yield* touchdown(arena, f);
  yield* jump(f, f.x - BOUNCE, 6, 10);
  land(arena, f);
  yield* squash(f, 3, 1);
  yield* hold(rest);
  yield* rise(arena, f, 0, 14);
}

/** Down on the floor with all their weight */
export function* touchdown(arena: Arena, f: Fighter): Act {
  land(arena, f);
  if (arena.deciding) {
    arena.floored();
    arena.thud();
    arena.unrush();
  }
  yield* squash(f, 3);
}

/** The other one watches with this drawing, until something happens to them */
export const watch = (arena: Arena, by: Fighter, act: Act) =>
  arena.run(arena.foe(by), act, 'look');

/** Whoever is free looks up at what is coming, for as long as it takes */
export const gaze = (arena: Arena, by: Fighter, id: DrawingId) => {
  if (!arena.foe(by).busy) watch(arena, by, still(arena.foe(by), id));
};

export function* still(f: Fighter, id: DrawingId, flip = false): Act {
  show(f, id, flip);
  yield* hold(Infinity);
}

/** The other one sees it coming and trembles */
export const scare = (arena: Arena, f: Fighter) =>
  arena.run(f, tremble(f), 'look');

function* tremble(f: Fighter): Act {
  for (;;) {
    show(f, reel(f, 'h2'));
    yield* breathe(f, [0, 1], 3);
  }
}

/** One sticky note in the air */
export const bit = (
  arena: Arena,
  x: number,
  y: number,
  vx: number,
  vy: number,
  rest: Partial<Omit<NoteBit, 'kind'>> & { life?: number } = {},
) =>
  arena.add({
    kind: 'bit',
    x,
    y,
    vx,
    vy,
    gravity: 0.12,
    colour: 0,
    seed: arena.effects.length,
    life: 90,
    ...rest,
  });
