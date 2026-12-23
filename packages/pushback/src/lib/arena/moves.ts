import type { Act, Arena, Fighter } from './arena';
import { ACTORS, ARENA, type ArenaId } from './cast';
import type { Effect, NoteBit, Wave } from './effects';
import { type Surge, shoved, slammed, slapped, swamped } from './reactions';
import {
  ahead,
  breathe,
  dust,
  easeOut,
  glide,
  hold,
  home,
  jump,
  land,
  light,
  linear,
  pointOf,
  quake,
  scare,
  show,
  showHere,
  still,
  watch,
} from './steps';

type Move = (arena: Arena, f: Fighter) => Act;

const { floor: FLOOR, width: WIDTH } = ARENA;

/** Jo pitches a sticky note: a long coil, a very fast release */
function* pitch(arena: Arena, f: Fighter): Act {
  show(f, 'a1');
  yield* hold(9);
  show(f, 'a2');
  yield* hold(19);
  show(f, 'a3');
  yield* glide(f, 14, 5, linear);
  show(f, 'a4');
  dust(arena, ahead(f, 74), f.dir);
  const foe = arena.foe(f);
  const { drawings, face } = ACTORS[foe.who];
  const [x0, y0] = pointOf(f, 116, 38);
  const x1 = ahead(foe, face[0] - drawings.h1.anchor + 6);
  const y1 = FLOOR - drawings.h1.height + face[1];
  arena.add({ kind: 'swing', x: ahead(f, 52), y: y0 + 14, d: f.dir, life: 6 });
  arena.add({ kind: 'note', x0, y0, x1, y1, ticks: 7, d: f.dir, life: 7 });
  yield* hold(7);
  arena.add({ kind: 'pop', x: x1, y: y1, life: 9 });
  arena.hit(f, slapped, 9);
  yield* hold(12);
  show(f, 'a5');
  yield* hold(16);
  show(f, 'a6');
  yield* hold(12);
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
  const { h1 } = ACTORS[foe.who].drawings;
  const touch = foe.base + foe.dir * (h1.turn - h1.anchor + 26);
  const x = Math.round(
    (touch - f.base) * f.dir - 84 + ACTORS[f.who].drawings.a4.anchor,
  );
  show(f, 'a3');
  yield* glide(f, x - 14, 9, linear);
  show(f, 'a4');
  arena.front = foe;
  f.x = x;
  arena.add({ kind: 'pop', x: touch, y: FLOOR - 60, big: true, life: 9 });
  arena.hit(f, shoved, 11);
  yield* hold(26);
  const [cupX, cupY] = pointOf(f, 108, 18);
  arena.add({ kind: 'drop', x: cupX, y: cupY, life: 40 });
  show(f, 'a5');
  yield* jump(f, x - 24, 7, 13);
  show(f, 'a6');
  land(arena, f);
  yield* breathe(f, [2], 4);
  yield* breathe(f, [0], 26);
  yield* home(arena, f);
}

const bit = (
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

/** Where Jo stands on the wave: this far behind its front, this high */
const CREST = { behind: 242, height: 76 } as const;

/** Jo's backlog: everything that was ever put off arrives at once, and Jo surfs it */
function* backlog(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  const edge = d > 0 ? 0 : WIDTH;
  const at = (run: number) => edge + d * run;

  // The call: notes creep up out of the floor
  yield* breathe(f, [2], 4);
  show(f, 'e1');
  arena.spot = f;
  arena.call('The Backlog');
  yield* light(arena, 3, 5);
  for (let i = 0; i < 46; i++) {
    f.sink = (i >> 2) % 2;
    if (i % 3 === 0) {
      bit(
        arena,
        ahead(f, -50 + ((i * 37) % 170)),
        FLOOR - 1,
        0,
        -1.2 - (i % 5) * 0.3,
        {
          gravity: -0.03,
          colour: i % 4,
          life: 70,
          rises: true,
        },
      );
    }
    yield;
  }
  yield* breathe(f, [2], 7);
  show(f, 'e2');
  arena.add({ kind: 'ring', x: ahead(f, 34), life: 26 });
  const [mouthX, mouthY] = pointOf(f, 50, 26);
  arena.add({ kind: 'sound', x: mouthX + d * 6, y: mouthY, d, life: 24 });
  yield;
  arena.freeze(7, null);
  yield* hold(10);

  // The wave comes in behind Jo
  const surge: Surge = { run: 0, returns: false };
  const wave = arena.add({
    kind: 'wave',
    x: edge,
    d,
    small: false,
    life: Infinity,
  }) as Wave;
  const spray = () => {
    const q = (wave.t * 7919) % 97;
    const z = (wave.t * 5) % 7;
    bit(
      arena,
      at(surge.run - 60 - (q % 60)),
      FLOOR - 100 + (q % 13),
      d * (0.8 + z * 0.55),
      -1.2 - (q % 9) * 0.28,
      { colour: (q + z) % 4, life: 50 + (q % 40) },
    );
  };
  const roll = (by: number) => {
    surge.run += by;
    wave.x = Math.round(at(surge.run));
    if (wave.t % 3 === 0 && surge.run < 560) spray();
    if (surge.run < 470 && wave.t % 6 === 0) dust(arena, at(surge.run - 8), d);
  };
  for (let i = 0; i < 34; i++) {
    roll(2.2);
    if (i === 12) scare(arena, foe);
    f.sink = (i >> 2) % 2;
    yield;
  }

  // Up onto it, and off
  showHere(f, 'e3');
  arena.front = f;
  const from = surge.run;
  for (let i = 1; i <= 27; i++) {
    const q = i / 27;
    roll((CREST.behind - from) / 27);
    f.y = Math.round(CREST.height * q + 4 * 34 * q * (1 - q));
    yield;
  }
  showHere(f, 'e4');
  f.y = CREST.height;
  f.sink = 2;
  let broken = false;
  for (let i = 0; surge.run < 940; i++) {
    roll(surge.run < 386 ? 6.5 : 10.5);
    f.x = Math.round(surge.run - CREST.behind);
    f.y = CREST.height + [0, 1, 2, 1][(i >> 2) & 3]!;
    if (i === 4) f.sink = 0;
    if (!broken && surge.run >= 386) {
      broken = true;
      arena.dark = 0;
      const x = at(352);
      const y = FLOOR - 58;
      arena.add({ kind: 'pop', x, y, big: true, life: 14 });
      arena.add({ kind: 'pop', x, y, life: 9 });
      for (let j = 0; j < 14; j++) {
        bit(arena, x, y, Math.cos(j * 2.4) * (2 + (j % 4)), -2 - (j % 5), {
          colour: j % 4,
        });
      }
      arena.hit(f, swamped(surge), 16);
      showHere(f, 'e5');
      yield;
      arena.dark = 2;
    }
    yield;
  }

  // An empty stage, a few notes, and the other one is washed back in
  f.x = -420;
  f.y = 0;
  wave.life = 0;
  for (let i = 0; i < 40; i++) {
    if (i % 3 === 0) {
      bit(arena, 20 + ((i * 83) % 440), -8, i % 2 ? 0.3 : -0.3, 1.1, {
        gravity: 0,
        colour: i % 4,
        life: 210,
        sways: true,
      });
    }
    if (i === 20) arena.dark = 1;
    yield;
  }
  arena.dark = 0;
  surge.returns = true;
  yield* hold(26);
  showHere(f, 'e4');
  f.x = -190;
  for (let i = 1; i <= 30; i++) {
    f.x = Math.round(-190 * (1 - easeOut(i / 30)));
    if (i % 6 === 0) dust(arena, ahead(f, -4), -d);
    yield;
  }
  yield* breathe(f, [1, 0], 8);
  show(f, 'e6');
  yield* breathe(f, [1], 4);
  yield* breathe(f, [0, 1, 0], 16);
  yield* hold(24);
  yield* home(arena, f);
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
  const [eyeX, eyeY] = pointOf(f, 45, 28);
  arena.add({ kind: 'tick', x: eyeX, y: eyeY, life: 10 });
  for (let i = 0; i < 58; i++) {
    f.x = i < 20 ? (i >> 2) % 2 : (i >> 1) % 2 ? 1 : -1;
    if (i % (i < 30 ? 9 : 4) === 0) {
      for (const ear of [0, 1]) {
        const [x, y] = pointOf(f, ear ? 46 : 12, 30);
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
  watch(arena, f, still(foe, 'h2', true));
  yield* hold(7);
  yield* fly(far, near, 30, 70, 14, true);
  watch(arena, f, still(foe, 'h2'));
  whoosh(f.base - d * 88, 100);
  yield* hold(6);
  yield* fly(near, far, 52, 24, 13, false);
  whoosh(past, 60);
  watch(arena, f, still(foe, 'h2', true));
  yield* hold(5);
  yield* fly(far, 120, 40, 190, 13, true);

  // Nothing. And a shadow
  const x = foe.base + foe.dir * 40;
  const target =
    Math.round((x - f.base) * d) + ACTORS[f.who].drawings.e5.anchor - BALL;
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

export const ATTACKS: Record<ArenaId, Move> = {
  'pm-jo': pitch,
  'dev-bo': shove,
};

/** The mic drops: allowed to steal the show */
export const EPICS: Record<ArenaId, Move> = {
  'pm-jo': backlog,
  'dev-bo': coffee,
};
