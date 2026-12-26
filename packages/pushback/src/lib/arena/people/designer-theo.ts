import drawings from '../../../assets/arena/designer-theo.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  bit,
  breathe,
  dust,
  easeIn,
  easeInOut,
  easeOut,
  fall,
  gaze,
  glide,
  hold,
  home,
  light,
  middle,
  nod,
  pointOf,
  quake,
  scare,
  show,
  showHere,
  squash,
  TOPPLED,
} from '../steps';
import { grab, plump } from '../strings';

const { floor: FLOOR } = ARENA;

/** A tap on the back of the head: tips forward, turns round to see who it was */
function* tapped(arena: Arena, f: Fighter): Act {
  // The last one is held as it lands: felt already, not still on guard
  if (!arena.deciding) {
    show(f, 'k1');
    yield;
  }
  show(f, 'h3');
  yield* glide(f, 16, 7);
  yield* squash(f, 7, 1);
  yield* hold(16);
  show(f, 'k1', true);
  yield* squash(f, 4);
  yield* hold(arena.deciding ? 12 : 30);
  if (arena.deciding) {
    yield* fall(arena, f, TOPPLED);
    return;
  }
  show(f, 'k1');
  yield* breathe(f, [2], 4);
  yield* home(arena, f);
}

/** The curve through all these points, at `u` of the way (Catmull-Rom) */
const along = (points: readonly (readonly [number, number])[], u: number) => {
  const last = points.length - 1;
  const at = u * last;
  const k = Math.min(last - 1, Math.floor(at));
  const q = at - k;
  const point = (i: number) => points[Math.max(0, Math.min(last, i))]!;
  return ([0, 1] as const).map(axis => {
    const [a, b, c, d] = [k - 1, k, k + 1, k + 2].map(i => point(i)[axis]) as [
      number,
      number,
      number,
      number,
    ];
    return (
      0.5 *
      (2 * b +
        (c - a) * q +
        (2 * a - 5 * b + 4 * c - d) * q * q +
        (3 * b - a - 3 * c + d) * q * q * q)
    );
  }) as [number, number];
};

/** Theo's paper plane takes the long way round, to the back of the head */
function* paperPlane(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  show(f, 'a1');
  yield* breathe(f, [1], 12);
  show(f, 'a2');
  yield* hold(20);
  show(f, 'a3');
  f.x = 8;
  const start = pointOf(f, 118, 27);
  const { nape, drawings: theirs } = foe.actor;
  const x = foe.base + foe.dir * (nape[0] - theirs.k1.anchor);
  const y = FLOOR - theirs.k1.height + nape[1];
  const top = Math.max(16, FLOOR - theirs.k1.height - 18);
  const end = x + d * 13;
  const way = [
    start,
    [x - d * 110, y - 12],
    [x - d * 40, top],
    [x + d * 38, top + 1],
    [x + d * 66, (top + y) / 2],
    [x + d * 52, y + 1],
    [end, y],
  ] as const;
  const plane = arena.add({
    kind: 'plane',
    x: start[0],
    y: start[1],
    vx: d,
    vy: 0,
    life: Infinity,
  }) as Of<'plane'>;
  for (let i = 0; i < 64; i++) {
    const [nextX, nextY] = along(way, i / 63);
    plane.vx = nextX - plane.x;
    plane.vy = nextY - plane.y;
    plane.x = nextX;
    plane.y = nextY;
    if (i === 14) {
      show(f, 'a6');
      f.x = 0;
    }
    if (i === 24) gaze(arena, f, 'k1');
    yield;
  }
  plane.life = 0;
  arena.add({ kind: 'pop', x: x + d * 2, y, small: true, life: 8 });
  arena.add({ kind: 'fall', x: end, y, d, life: 96 });
  arena.hit(f, tapped, 7);
  yield* hold(8);
  show(f, 'a5');
  yield* hold(48);
  yield* home(arena, f);
}

/** A sheet, three chops, and the colleague is an aircraft */
function* paperJet(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  yield* breathe(f, [1], 4);
  showHere(f, 'e1');
  f.x = 0;
  arena.call('The Paper Jet');
  yield* light(arena, 1, 6);
  yield* nod(f, [0, 1, 0], 11);

  // The sheet comes down over them; whoever is under it looks both ways
  const x = middle(foe);
  const sheet = arena.add({
    kind: 'fold',
    x,
    up: 130,
    shape: 'sheet',
    d,
    life: Infinity,
  }) as Of<'fold'>;
  scare(arena, foe);
  f.sink = 2;
  for (let i = 1; i <= 26; i++) {
    sheet.up = -Math.round(-130 + 126 * easeIn(i / 26));
    sheet.x = x + Math.round(Math.sin(i / 5) * 4);
    if (i === 12) f.sink = 1;
    yield;
  }
  arena.dark = 0;
  const strings = grab(arena, f, 6);
  strings.hidden = true;
  foe.hidden = true;
  sheet.shape = 'ghost';
  sheet.x = x;
  sheet.up = 0;
  dust(arena, x - 40, -1);
  dust(arena, x + 40, 1);
  yield;
  arena.dark = 2;
  f.sink = 0;
  for (const [side, ticks] of [
    [1, 13],
    [-1, 13],
    [1, 9],
  ] as const) {
    sheet.d = d * side;
    for (let i = 0; i < ticks; i++) {
      sheet.x = x + (i < 4 ? side : 0);
      if (i === 6) f.sink = f.sink ? 0 : 1;
      yield;
    }
  }
  sheet.d = d;
  sheet.x = x;

  // Three chops from afar
  for (const [i, [high, next]] of (
    [
      [62, 'house'],
      [44, 'dart'],
      [30, null],
    ] as const
  ).entries()) {
    showHere(f, 'e2');
    f.x = -4;
    yield* hold(i ? 9 : 14);
    yield* breathe(f, [1], 3);
    showHere(f, 'e3');
    f.x = -16;
    dust(arena, ahead(f, 74), d, 2);
    const y = FLOOR - high;
    arena.add({ kind: 'slash', x, y, d: i % 2 ? -d : d, life: 11 });
    yield* hold(3);
    arena.add({ kind: 'pop', x, y, big: true, life: 10 });
    quake(arena, x, 14);
    if (next) sheet.shape = next;
    else sheet.life = 0;
    arena.freeze(5, null);
    yield;
    if (!next) break;
    yield* squash(f, 4, 1);
    yield* hold(8);
  }
  const jet = arena.add({
    kind: 'jet',
    rider: foe,
    x,
    y: FLOOR - 26,
    heading: 0,
    d,
    out: 0,
    life: Infinity,
  }) as Of<'jet'>;
  yield* squash(f, 5, 1);
  yield* hold(13);
  for (let i = 1; i <= 7; i++) {
    jet.out = i * 2;
    yield;
  }
  arena.add({
    kind: 'pop',
    x: x - d * 10,
    y: FLOOR - 62,
    small: true,
    life: 8,
  });
  yield* squash(f, 8, 1);
  yield* hold(10);

  // Back into the hand, tail first; held behind the head like a javelin
  showHere(f, 'e4');
  f.x = 0;
  const [handX, handY] = pointOf(f, 8, 39);
  const heldX = handX + d * 10;
  const heldY = handY - 4;
  for (let i = 1; i <= 26; i++) {
    const q = easeInOut(i / 26);
    if (i === 16) jet.behind = true;
    jet.x = x + (heldX - x) * q;
    jet.y = FLOOR - 26 + (heldY - FLOOR + 26) * q - Math.sin(q * Math.PI) * 26;
    if (i % 7 === 0) dust(arena, jet.x + d * 40, d);
    yield;
  }
  for (const [sink, by, ticks] of [
    [1, -3, 9],
    [2, -6, 9],
    [1, -3, 3],
  ] as const) {
    f.sink = sink;
    f.x = by;
    jet.x = heldX + d * by;
    jet.y = heldY + sink;
    yield* hold(ticks);
  }
  arena.dark = 0;
  showHere(f, 'e5');
  f.x = 12;
  jet.behind = false;
  jet.x = ahead(f, 60);
  jet.y = FLOOR - 88;
  dust(arena, ahead(f, 20), d, 2);

  // Level, two loops, then straight up and out. The heading makes the way,
  // so nose and way always agree
  let heading = 0;
  const go = (speed: number, turn: number) => {
    heading += turn;
    jet.heading = heading;
    jet.x += d * Math.cos(heading) * speed;
    jet.y -= Math.sin(heading) * speed;
    jet.trail ??= [];
  };
  const fly = function* (ticks: number, speed: number, turn: number): Act {
    for (let i = 0; i < ticks; i++) {
      go(speed, turn);
      if (f.drawing === 'e6') f.sink = jet.y < 70 ? 1 : 0;
      yield;
    }
  };
  heading = -0.38;
  yield* fly(12, 6.5, 0.01);
  yield* fly(6, 6, 0.043);
  showHere(f, 'e6');
  f.x = 0;
  for (const level of [5, 4]) {
    yield* fly(level, 5, 0);
    yield* fly(36, 5.5, (Math.PI * 2) / 36);
  }
  heading = 0;
  yield* fly(12, 6, Math.PI / 24);
  heading = Math.PI / 2;
  for (let i = 0; jet.y > -70; i++) {
    go(6, 0);
    f.sink = (i >> 3) % 2;
    yield;
  }
  f.sink = 0;

  // A pause, a shadow, and nose first; the plane now shows its other side
  jet.trail = undefined;
  arena.dark = 1;
  jet.x = x;
  jet.d = -d;
  jet.heading = Math.PI * 1.5;
  arena.add({ kind: 'shade', x, life: 32 });
  yield* hold(12);
  yield* breathe(f, [1], 14);
  for (let i = 1; i <= 9; i++) {
    jet.y = Math.round(-70 + (FLOOR - 54 + 70) * easeIn(i / 9));
    yield;
  }
  jet.life = 0;
  const wreck = arena.add({
    kind: 'jet',
    rider: foe,
    x,
    y: 0,
    heading: 0,
    d,
    out: 14,
    crashed: true,
    life: Infinity,
  }) as Of<'jet'>;
  arena.dark = 0;
  quake(arena, x, 30);
  arena.add({ kind: 'burst', x, life: 20 });
  arena.add({ kind: 'chips', x, life: 44 });
  dust(arena, x - 16, -1, 2);
  dust(arena, x + 16, 1, 2);
  yield;
  arena.freeze(9, null);
  f.sink = 0;
  for (const by of [2, -2, 2, -1, 1, 0]) {
    wreck.x = x + by;
    yield* hold(3);
  }
  yield* squash(f, 12, 1);
  yield* hold(12);

  // The paper gives up
  wreck.life = 0;
  for (let i = 0; i < 12; i++)
    bit(
      arena,
      x,
      FLOOR - 50 - i * 3,
      Math.cos(i * 2.4) * (1 + (i % 3) * 0.6),
      -1.4 - (i % 4) * 0.5,
      { colour: i % 4, life: 90 },
    );
  arena.add({ kind: 'pop', x, y: FLOOR - 46, big: true, life: 13 });
  strings.hidden = false;
  foe.hidden = false;
  strings.drawing = 'h4';
  strings.y = 6;
  for (let i = 1; i <= 12; i++) {
    strings.y = 6 + Math.round(38 * easeOut(i / 12));
    yield;
  }
  yield* plump(arena, foe, strings, 14);
  strings.rest = 26;
  strings.cut = true;
  yield* nod(f, [0, 1, 0], 14);
  yield* home(arena, f);
}

function* win(arena: Arena, f: Fighter): Act {
  show(f, 'k5');
  dust(arena, ahead(f, 10), -f.dir, 2);
  yield* glide(f, 34, 22);
  for (let i = 0; i < 4; i++) yield* breathe(f, [0, 1], 16);
}

export const actor: Actor = {
  id: 'designer-theo',
  drawings,
  face: [28, 21],
  nape: [36, 20],
  bust: [28, 18, 18, 19],
  back: 8,
  heavy: false,
  attack: paperPlane,
  epic: paperJet,
  win,
};
