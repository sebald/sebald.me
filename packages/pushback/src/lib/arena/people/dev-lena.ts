import drawings from '../../../assets/arena/dev-lena.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import { hop } from '../gestures';
import {
  ahead,
  bit,
  breathe,
  driven,
  dust,
  easeOut,
  fall,
  hold,
  home,
  jump,
  land,
  light,
  middle,
  nod,
  pointOf,
  quake,
  reel,
  rise,
  scare,
  show,
  showHere,
} from '../steps';
import { type Strings, grab, plump } from '../strings';

const { floor: FLOOR } = ARENA;

/** Thrown up by the floor, once per beat */
const bounced = (height: number) =>
  function* (arena: Arena, f: Fighter): Act {
    if (f.drawing === 'h6') {
      show(f, 'h3');
      yield* hold(3);
    }
    show(f, reel(f, 'h2'));
    yield* jump(
      f,
      driven(arena, f, f.x - 6),
      height,
      Math.round(8 + height / 3),
    );
    show(f, reel(f, 'h6'));
    f.sink = 2;
    land(arena, f);
    yield* hold(4);
    f.sink = 0;
    yield* hold(60);
  };

/** The last beat: over they go */
function* toppled(arena: Arena, f: Fighter): Act {
  if (arena.deciding) {
    yield* fall(arena, f);
    return;
  }
  show(f, reel(f, 'h4'));
  yield* jump(f, f.x - 6, 18, 17);
  if (!f.actor.seated) show(f, 'h5');
  f.sink = 2;
  land(arena, f);
  yield* hold(4);
  f.sink = 0;
  yield* hold(38);
  yield* rise(arena, f, 0);
}

/** Lena stomps the floor, and it answers: three beats and a last one */
function* stomp(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const beat = (from: number, ticks: number) =>
    arena.add({
      kind: 'beat',
      from: ahead(f, from),
      to: foe.base - foe.dir * 6,
      ticks,
      life: ticks,
    });
  const chord = () => {
    const [x, y] = pointOf(f, 80, 54);
    arena.add({ kind: 'sound', x, y, d: f.dir, life: 24 });
  };

  show(f, 'a1');
  yield* hold(20);
  show(f, 'a2');
  yield* jump(f, 8, 34, 24);
  show(f, 'a3');
  dust(arena, ahead(f), -f.dir);
  dust(arena, ahead(f, 76), f.dir);
  beat(80, 8);
  chord();
  yield* hold(7);
  arena.hit(f, bounced(36), 4, { last: false });
  yield* hold(13);
  for (const height of [24, 15]) {
    show(f, 'a5');
    yield* hold(13);
    show(f, 'a3');
    f.sink = 2;
    beat(80, 7);
    chord();
    yield* hold(6);
    arena.run(foe, bounced(height)(arena, foe), 'hit');
    f.sink = 0;
    yield* hold(10);
  }
  show(f, 'k5');
  yield* jump(f, 8, 16, 18);
  f.sink = 1;
  dust(arena, ahead(f, 20), -f.dir);
  beat(60, 7);
  yield* hold(6);
  arena.run(foe, toppled(arena, foe), 'hit');
  // The pause shows them thrown already, not the moment before
  foe.act?.next();
  arena.freeze(arena.weigh(10), foe);
  yield* hold(5);
  f.sink = 0;
  yield* hold(26);
  show(f, 'a6');
  yield* hold(26);
  yield* home(arena, f);
}

/** Nobody knows what it does, nobody dares to switch it off */
function* monolith(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  const chord = (at: number, high: number) => {
    const [x, y] = pointOf(f, at, high);
    arena.add({ kind: 'sound', x, y, d, life: 24 });
  };

  // The call
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.spot = f;
  arena.call('The Monolith');
  yield* light(arena, 3, 5);
  yield* nod(f, [0, 1, 0], 14);
  yield* hold(8);
  showHere(f, 'e2');
  f.sink = 2;
  chord(92, 58);
  arena.add({ kind: 'ring', x: ahead(f, 36), life: 26 });
  yield;
  arena.freeze(9, null);
  yield* hold(4);
  f.sink = 0;
  yield* hold(16);
  showHere(f, 'e3');
  for (let i = 0; i < 66; i++) {
    if (i % 11 === 0) chord(86, 26);
    if (i % 4 === 0)
      bit(
        arena,
        ahead(f, -40 + ((i * 37) % 170)),
        FLOOR - 1,
        0,
        -1.4 - (i % 5) * 0.3,
        { gravity: -0.03, colour: i % 4, life: 60, rises: true },
      );
    if (i === 30) {
      arena.add({ kind: 'chips', x: middle(foe), life: 40 });
      scare(arena, foe);
    }
    f.sink = (i >> 2) % 2;
    yield;
  }
  f.sink = 0;
  arena.spot = null;

  // Three jolts, and the other one stands on top of it
  showHere(f, 'e4');
  dust(arena, ahead(f, 60), d, 2);
  const x = middle(foe);
  const rack = arena.add({
    kind: 'rack',
    x,
    up: 0,
    life: Infinity,
  }) as Of<'rack'>;
  arena.add({ kind: 'crack', x, life: 130 });
  let caught: Strings | null = null;
  for (const up of [22, 52, 84]) {
    arena.reach = up + foe.actor.drawings.h2.height;
    const from = rack.up;
    chord(78, 10);
    quake(arena, x, 18);
    arena.add({ kind: 'chips', x, life: 40 });
    if (caught) {
      arena.freeze(5, null);
      yield;
    } else {
      arena.dark = 1;
      caught = grab(arena, f, 8);
      caught.drawing = reel(foe, 'h2');
      yield;
      arena.dark = 3;
    }
    for (let i = 1; i <= 8; i++) {
      rack.up = Math.round(from + (up - from) * easeOut(i / 8));
      caught.y = rack.up;
      yield;
    }
    for (let i = 0; i < 16; i++) {
      caught.sink = (i >> 2) % 2;
      f.sink = (i >> 3) % 2;
      yield;
    }
  }
  if (!caught) return;
  f.sink = 0;
  for (let i = 0; i < 40; i++) {
    caught.flip = i % 20 > 9;
    caught.sink = (i >> 2) % 2;
    yield;
  }
  caught.flip = false;
  caught.sink = 0;

  // One leap, and it comes apart
  yield* breathe(f, [2], 5);
  showHere(f, 'e5');
  for (let i = 1; i <= 30; i++) {
    const q = i / 30;
    f.y = Math.round(4 * 66 * q * (1 - q));
    f.x = Math.round(16 * q);
    yield;
  }
  f.y = 0;
  showHere(f, 'e2');
  f.sink = 2;
  quake(arena, ahead(f, 50), 34);
  chord(92, 58);
  arena.add({ kind: 'burst', x: ahead(f, 60), life: 20 });
  arena.dark = 0;
  yield;
  arena.freeze(14, null);
  yield;
  arena.dark = 1;
  yield* hold(8);
  rack.brokenAt = rack.t;
  arena.reach = 0;
  for (let i = 0; i < 6; i++)
    arena.add({
      kind: 'pop',
      x: x - 30 + i * 12,
      y: FLOOR - 14 - i * 12,
      small: true,
      life: 9,
    });
  f.sink = 0;
  caught.drawing = 'h2';
  yield* hold(9);
  yield* plump(arena, foe, caught, 15);
  yield* hold(20);
  arena.dark = 0;
  showHere(f, 'e6');
  rack.life = rack.t + 50;
  caught.rest = 26;
  caught.cut = true;
  yield* nod(f, [0, 1, 0, 1, 0], 16);
  yield* home(arena, f);
}

function* win(arena: Arena, f: Fighter): Act {
  yield* hop(arena, f, 26, 26, 'a3');
  yield* hold(10);
  yield* hop(arena, f, 18, 22, 'a3');
  yield* hold(26);
}

export const actor: Actor = {
  id: 'dev-lena',
  drawings,
  face: [43, 16],
  nape: [22, 18],
  bust: [30, 16, 29, 17],
  back: 12,
  heavy: false,
  attack: stomp,
  epic: monolith,
  win,
};
