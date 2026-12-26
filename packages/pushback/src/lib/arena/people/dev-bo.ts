import drawings from '../../../assets/arena/dev-bo.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Effect } from '../effects';
import { hop } from '../gestures';
import {
  ahead,
  breathe,
  drawing,
  driven,
  dust,
  easeOut,
  fall,
  glide,
  hold,
  home,
  jump,
  land,
  light,
  linear,
  pointOf,
  quake,
  reel,
  rise,
  scare,
  show,
  showHere,
  squash,
  still,
  watch,
} from '../steps';

const { floor: FLOOR } = ARENA;

/** Shoved by a belly: both feet slide */
function* shoved(arena: Arena, f: Fighter): Act {
  show(f, reel(f, 'h1'));
  const start = f.x;
  const far = -driven(arena, f, arena.deciding ? -16 : -46);
  // Nowhere to slide to: straight out of the chair
  const ticks = far ? 26 : 8;
  for (let i = 0; i < ticks; i++) {
    if (i % 6 === 0) dust(arena, ahead(f, 60), f.dir);
    f.x = Math.round(start - far * easeOut((i + 1) / ticks));
    yield;
  }
  if (arena.deciding) {
    yield* fall(arena, f);
    return;
  }
  yield* hold(9);
  show(f, 'k1');
  yield* breathe(f, [2], 14);
  yield* home(arena, f);
}

/** Bo runs up on tiptoe and shoves with his belly */
function* shove(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  show(f, 'a1');
  yield* hold(26);
  for (let i = 0; i < 5; i++) {
    show(f, 'a2');
    yield* jump(f, f.x + 17, 5, 6);
    dust(arena, ahead(f, 6), -f.dir);
  }
  const hit = drawing(foe, reel(foe, 'h1'));
  const touch = foe.base + foe.dir * (hit.turn - hit.anchor + 26);
  const x = Math.round(
    (touch - f.base) * f.dir - 84 + f.actor.drawings.a4.anchor,
  );
  show(f, 'a3');
  yield* glide(f, x - 14, 9, linear);
  show(f, 'a4');
  arena.front = foe;
  f.x = x;
  arena.add({ kind: 'pop', x: touch, y: FLOOR - 60, big: true, life: 9 });
  arena.hit(f, shoved, 11);
  yield* hold(26);
  const [cupX, cupY] = pointOf(f, 108, 20);
  arena.add({ kind: 'drop', x: cupX, y: cupY, life: 40 });
  show(f, 'a5');
  yield* jump(f, x - 24, 7, 13);
  show(f, 'a6');
  land(arena, f);
  yield* breathe(f, [2], 4);
  yield* breathe(f, [0], 26);
  yield* home(arena, f);
}

/** The floor itself throws them up */
function* slammed(arena: Arena, f: Fighter): Act {
  showHere(f, reel(f, 'h4'));
  yield* jump(f, -20, 88, 44);
  showHere(f, 'h5');
  arena.thud();
  land(arena, f);
  yield* squash(f, 4);
  yield* jump(f, -30, 16, 17);
  land(arena, f);
  yield* squash(f, 3);
  yield* jump(f, -34, 5, 9);
  yield* squash(f, 3, 1);
  yield* hold(62);
  yield* rise(arena, f, 18);
}

/** Bo's cannonball, half as wide as it is long */
const BALL = 36;

/** The slowest person in the building empties the mug, and cannot be seen any more */
function* coffee(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;

  // The whole mug, and then it works
  yield* breathe(f, [2], 4);
  show(f, 'e1');
  arena.call('Too Much Coffee');
  yield* light(arena, 1, 5);
  for (let i = 0; i < 4; i++) {
    f.sink = 1;
    const [x, y] = pointOf(f, 50, 32);
    arena.add({ kind: 'drop', x, y, life: 40 });
    yield* hold(6);
    yield* breathe(f, [0], 8);
  }
  show(f, 'e2');
  yield* hold(34);
  yield* light(arena, 3, 3);
  arena.spot = f;
  const [eyeX, eyeY] = pointOf(f, 45, 34);
  arena.add({ kind: 'tick', x: eyeX, y: eyeY, life: 10 });
  for (let i = 0; i < 58; i++) {
    f.x = i < 20 ? (i >> 2) % 2 : (i >> 1) % 2 ? 1 : -1;
    if (i % (i < 30 ? 9 : 4) === 0) {
      for (const ear of [0, 1]) {
        const [x, y] = pointOf(f, ear ? 46 : 12, 36);
        arena.add({ kind: 'puff', x, y, d: ear ? d : -d, life: 26 });
      }
    }
    yield;
  }
  f.x = 0;
  scare(arena, foe);
  showHere(f, 'e3');
  f.sink = 2;
  for (let i = 0; i < 16; i++) {
    if (i % 4 === 0) dust(arena, ahead(f), -d, 2);
    f.x = -(i >> 1);
    yield;
  }
  f.sink = 0;
  arena.spot = null;
  arena.front = f;

  // Across the stage and back, faster than anyone can turn round
  const near = -150;
  const far = 520;
  const fly = function* (
    from: number,
    to: number,
    low: number,
    high: number,
    ticks: number,
    flip: boolean,
  ): Act {
    showHere(f, 'e4', flip);
    const start = { x: f.base + d * from, y: FLOOR - low - 42 };
    const streak = arena.add({
      kind: 'streak',
      x0: start.x,
      y0: start.y,
      x1: start.x,
      y1: start.y,
      life: Infinity,
    }) as Extract<Effect, { kind: 'streak' }>;
    for (let i = 1; i <= ticks; i++) {
      f.x = Math.round(from + ((to - from) * i) / ticks);
      f.y = Math.round(low + ((high - low) * i) / ticks);
      streak.x1 = f.base + d * f.x;
      streak.y1 = FLOOR - f.y - 42;
      yield;
    }
    streak.life = streak.t + 20;
    streak.fadeFrom = streak.t;
    f.x = -600;
  };
  const whoosh = (x: number, y: number) =>
    arena.add({ kind: 'pop', x, y: FLOOR - y, big: true, life: 10 });
  const past = foe.base - foe.dir * 88;
  yield* fly(-8, far, 0, 14, 13, false);
  whoosh(past, 50);
  watch(arena, f, still(foe, reel(foe, 'h2'), true));
  yield* hold(7);
  yield* fly(far, near, 30, 70, 14, true);
  watch(arena, f, still(foe, reel(foe, 'h2')));
  whoosh(f.base - d * 88, 100);
  yield* hold(6);
  yield* fly(near, far, 52, 24, 13, false);
  whoosh(past, 60);
  watch(arena, f, still(foe, reel(foe, 'h2'), true));
  yield* hold(5);
  yield* fly(far, 120, 40, 190, 13, true);

  // Nothing. And a shadow
  const x = foe.base + foe.dir * 40;
  const target =
    Math.round((x - f.base) * d) + f.actor.drawings.e5.anchor - BALL;
  yield* hold(16);
  watch(arena, f, still(foe, 'k1'));
  arena.add({ kind: 'shade', x, life: 58 });
  yield* hold(20);
  scare(arena, foe);
  yield* hold(26);
  showHere(f, 'e5');
  f.x = target;
  arena.front = f;
  for (let i = 1; i <= 10; i++) {
    f.y = Math.round(215 * (1 - i / 10));
    f.turns = (i >> 1) & 3;
    yield;
  }
  f.y = 0;
  f.turns = 0;
  quake(arena, x, 34);
  arena.add({ kind: 'burst', x, life: 20 });
  arena.add({ kind: 'chips', x, life: 70 });
  arena.add({ kind: 'crack', x, life: 170 });
  arena.dark = 0;
  dust(arena, x - 40, -1, 2);
  dust(arena, x + 40, 1, 2);
  arena.hit(f, slammed, 20);
  yield;
  arena.dark = 2;
  yield* hold(5);

  // The ball bounces home
  let turns = 0;
  for (const [part, height, ticks] of [
    [0.45, 58, 30],
    [0.8, 26, 20],
    [1, 9, 12],
  ] as const) {
    const start = f.x;
    const end = Math.round(target * (1 - part));
    for (let i = 1; i <= ticks; i++) {
      const q = i / ticks;
      f.x = Math.round(start + (end - start) * q);
      f.y = Math.round(4 * height * q * (1 - q));
      if (i % 4 === 0) f.turns = turns = (turns + 3) % 4;
      yield;
    }
    f.y = 0;
    dust(arena, ahead(f, 10), -d);
    dust(arena, ahead(f, 40), d);
    if (part < 0.5) arena.dark = 1;
  }
  arena.dark = 0;
  f.turns = 0;
  yield* hold(16);
  showHere(f, 'e6');
  yield* breathe(f, [2], 4);
  yield* breathe(f, [0, 1, 0, 1, 0], 15);
  yield* hold(12);
  yield* home(arena, f);
}

function* win(arena: Arena, f: Fighter): Act {
  yield* hop(arena, f, 9, 17, 'k1');
  yield* hold(8);
  show(f, 'k3');
  yield* hold(60);
}

export const actor: Actor = {
  id: 'dev-bo',
  drawings: drawings,
  face: [46, 17],
  nape: [23, 17],
  bust: [33, 20, 20, 21],
  back: 12,
  heavy: true,
  attack: shove,
  epic: coffee,
  win,
};
