import drawings from '../../../assets/arena/dev-sam.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  apart,
  breathe,
  driven,
  dust,
  easeIn,
  easeInOut,
  easeOut,
  fall,
  glide,
  hold,
  home,
  jump,
  light,
  linear,
  middle,
  nod,
  pointOf,
  scare,
  TOPPLED,
  show,
  showHere,
  still,
  watch,
} from '../steps';
import { grab } from '../strings';

const { floor: FLOOR } = ARENA;

/** Whirled around on the spot, slower and slower, then staggers: once, if it decides the duel, and over */
function* whirled(arena: Arena, f: Fighter): Act {
  for (const [i, ticks] of [4, 4, 4, 5, 6, 8, 11].entries()) {
    show(f, 'h2', i % 2 === 1);
    if (i % 2 === 0) dust(arena, ahead(f, 24), i % 4 ? f.dir : -f.dir);
    yield* hold(ticks);
  }
  arena.add({ kind: 'stars', over: f, life: 58 });
  for (const [drawing, x] of [
    ['h1', -7],
    ['h2', 4],
    ['h1', -4],
  ] as const) {
    show(f, drawing);
    yield* jump(f, driven(arena, f, x), 3, 8);
    yield* hold(11);
    if (arena.deciding) {
      yield* fall(arena, f, TOPPLED);
      return;
    }
  }
  yield* home(arena, f);
}

/** Sam rides past in front and comes back behind, without getting up */
function* ride(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const way = apart(arena, f);
  show(f, 'a1');
  yield* hold(20);
  show(f, 'a2');
  dust(arena, ahead(f, -40), -f.dir, 2);
  arena.front = f;
  yield* glide(f, way - 85, 22, easeIn);
  arena.add({ kind: 'pop', x: foe.base, y: FLOOR - 60, life: 8 });
  arena.hit(f, whirled, 5);
  yield* glide(f, way + 40, 11, linear);
  arena.front = foe;
  const from = f.x;
  for (let i = 0; i < 28; i++) {
    f.x = Math.round(from + (22 - from) * easeInOut((i + 1) / 28));
    const turn = (i >> 2) & 3;
    show(f, turn % 2 ? 'a3' : 'a4', turn === 1 || turn === 2);
    yield;
  }
  show(f, 'a5');
  dust(arena, ahead(f, 24), -f.dir);
  yield* glide(f, 0, 20);
  show(f, 'a6');
  arena.add({ kind: 'stars', over: f, life: 40 });
  yield* hold(44);
  yield* home(arena, f);
}

/** Pleased with themselves, as long as it lasts */
function* gloat(f: Fighter): Act {
  showHere(f, f.actor.smug ?? 'k3');
  for (;;) yield* breathe(f, [0, 1], 14);
}

/** 99 % is a feeling, not a number */
function* forcePush(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;

  // It loads
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  dust(arena, ahead(f), -d);
  dust(arena, ahead(f, 76), d);
  arena.call('The Force Push');
  yield* light(arena, 2, 6);
  const hands = () => pointOf(f, 18, 49);
  const orb = arena.add({
    kind: 'orb',
    at: hands,
    size: 2,
    life: Infinity,
  }) as Of<'orb'>;
  const load = arena.add({
    kind: 'progress',
    percent: 0,
    life: Infinity,
  }) as Of<'progress'>;
  const pull = () => {
    const [x, y] = hands();
    arena.add({
      kind: 'pull',
      x,
      y,
      angle: orb.t * 2.4,
      from: 60 + ((orb.t * 7) % 40),
      colour: orb.t % 4,
      life: 16,
    });
  };
  for (let i = 0; i < 46; i++) {
    load.percent = Math.round(i * 0.7);
    orb.size = 2 + (i >> 4);
    if (i % 4 === 0) pull();
    f.sink = (i >> 3) % 2;
    yield;
  }
  f.sink = 0;
  showHere(f, 'e2');
  yield* light(arena, 3, 2);
  scare(arena, foe);
  for (let i = 0; i < 62; i++) {
    load.percent = Math.min(99, Math.round(32 + i * 1.2));
    orb.size = 5 + Math.round(i / 9);
    if (i % 2 === 0) pull();
    if (i % 12 === 0) {
      dust(arena, ahead(f, 6), -d);
      dust(arena, ahead(f, 70), d);
    }
    if (i % 16 === 0) arena.add({ kind: 'ring', x: ahead(f, 40), life: 22 });
    f.x = (i >> 1) % 2;
    yield;
  }
  f.x = 0;

  // It hangs, and the other one relaxes
  orb.still = true;
  showHere(f, 'e3');
  yield* hold(34);
  watch(arena, f, still(foe, 'k1'));
  yield* hold(30);
  watch(arena, f, gloat(foe));
  yield* hold(26);
  yield* breathe(f, [1], 8);
  yield* breathe(f, [0], 16);

  // It was only slow
  load.percent = 100;
  orb.still = false;
  arena.add({ kind: 'tick', x: 240, y: 52, life: 10 });
  showHere(f, 'e2');
  yield* hold(7);
  showHere(f, 'e4');
  f.x = 8;
  orb.life = 0;
  dust(arena, ahead(f), -d, 2);
  arena.front = f;
  const beam = arena.add({
    kind: 'beam',
    at: () => (f.drawing === 'e5' ? pointOf(f, 88, 24) : pointOf(f, 100, 34)),
    d,
    length: 0,
    height: 58,
    life: Infinity,
  }) as Of<'beam'>;
  const reach = Math.abs(middle(foe) - beam.at()[0]) - 16;
  while (beam.length < reach) {
    beam.length = Math.min(reach, beam.length + 44);
    yield;
  }
  arena.dark = 0;
  load.life = 0;
  arena.add({
    kind: 'pop',
    x: middle(foe),
    y: FLOOR - 66,
    big: true,
    life: 14,
  });
  const strings = grab(arena, f, 14);
  arena.front = f;
  yield;
  arena.dark = 2;
  for (let i = 0; i < 62; i++) {
    if (i === 8) showHere(f, 'e5');
    if (i >= 8) {
      f.x = Math.round(44 - 52 * easeOut((i - 8) / 54));
      if (i % 5 === 0) dust(arena, ahead(f, 50), d);
    }
    beam.length += 22;
    if (strings.x > -300) {
      strings.x -= 8 + i;
      strings.y = Math.min(24, i * 3);
    }
    yield;
  }
  strings.x = -500;
  for (const height of [40, 22, 8]) {
    beam.height = height;
    yield* hold(4);
  }
  beam.life = 0;
  arena.dark = 1;
  yield* breathe(f, [1], 10);
  showHere(f, 'e6');
  f.x = -28;
  arena.dark = 0;
  yield* nod(f, [0, 1, 0], 15);

  // Out at one side, in at the other
  arena.front = foe;
  strings.drawing = 'h5';
  strings.y = 0;
  let up = -1;
  const near = apart(arena, f) + 120;
  for (let i = 1; i <= 74; i++) {
    strings.x = 470 * (1 - easeOut(i / 74));
    if (i % 5 === 0) dust(arena, middle(foe) + d * 20, -d);
    if (up < 0 && strings.x < near) up = 0;
    if (up >= 0 && up < 24) {
      up++;
      const q = up / 24;
      f.y = Math.round(4 * 40 * q * (1 - q));
    }
    yield;
  }
  f.y = 0;
  strings.x = 0;
  strings.rest = 44;
  strings.cut = true;
  yield* breathe(f, [2], 4);
  yield* nod(f, [0, 1, 0], 14);
  if (f.chair) yield* jump(f, f.chair.x, 12, 14);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  show(f, 'k5');
  for (let i = 0; i < 4; i++) yield* breathe(f, [0, 1], 7);
}

export const actor: Actor = {
  id: 'dev-sam',
  drawings,
  face: [21, 16],
  nape: [35, 16],
  bust: [17, 13, 17, 15],
  // Leans back in the chair: at the others' place its back is at the edge
  nearer: 36,
  seated: true,
  heavy: false,
  attack: ride,
  epic: forcePush,
  win,
};
