import drawings from '../../../assets/arena/designer-kim.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  bit,
  breathe,
  driven,
  dust,
  easeIn,
  easeInOut,
  fall,
  hold,
  home,
  jump,
  land,
  light,
  pointOf,
  reel,
  rise,
  scare,
  show,
  showHere,
  squash,
} from '../steps';

const { floor: FLOOR } = ARENA;

/** Blown back in small helpless hops */
const blown = (ticks: number) =>
  function* (arena: Arena, f: Fighter): Act {
    // Three hops of five, and the wind takes both feet
    const hops = arena.deciding ? 3 : 5;
    const by = arena.deciding ? 6 : 9;
    show(f, reel(f, 'h1'));
    if (f.actor.seated) {
      const time = arena.deciding ? 22 : ticks;
      for (let i = 0; i < time; i++) {
        if (i % 9 === 0) dust(arena, ahead(f, 40), -f.dir);
        f.x = Math.round(driven(arena, f, -40) * easeInOut((i + 1) / time));
        yield;
      }
      if (!arena.deciding) yield* hold(12);
    } else
      for (let i = 0; i < hops; i++) {
        show(f, i % 2 ? 'h2' : 'h1');
        yield* jump(f, driven(arena, f, f.x - by), 3 + (i % 2) * 3, 8);
        dust(arena, ahead(f, 30), -f.dir);
        yield* hold(Math.floor(ticks / 5 - 8));
      }
    if (arena.deciding) {
      // Out of a chair the fall comes early: down until the wind is over
      yield* fall(arena, f, undefined, f.actor.seated ? 32 : undefined);
      return;
    }
    show(f, 'k1');
    yield* breathe(f, [2], 8);
    yield* home(arena, f);
  };

/** Kim flaps the colour fan, and the whole stage gets it */
function* fan(arena: Arena, f: Fighter): Act {
  show(f, 'a1');
  yield* hold(16);
  show(f, 'a2');
  yield* hold(18);
  show(f, 'a3');
  yield* hold(15);
  show(f, 'a4');
  f.x = 6;
  dust(arena, ahead(f, 72), f.dir);
  arena.add({ kind: 'wind', x: ahead(f, 105), d: f.dir, life: 88 });
  yield* hold(5);
  arena.hit(f, blown(74), 0);
  yield* hold(16);
  for (const ticks of [16, 14]) {
    show(f, 'a5');
    yield* hold(12);
    show(f, 'a4');
    yield* hold(ticks);
  }
  show(f, 'a6');
  f.x = 2;
  yield* hold(38);
  yield* home(arena, f);
}

/** Up into the tornado, down in completely wrong colours */
const rebranded = (over: { yet: boolean }) =>
  function* (arena: Arena, f: Fighter): Act {
    const turns = f.actor.seated
      ? (['k4', 'k4'] as const)
      : (['h1', 'h2'] as const);
    for (let i = 0, n = 0; !over.yet || i % 4; i++) {
      if (i % 4 === 0) {
        showHere(f, turns[(n % 2) as 0 | 1], n % 4 > 1);
        n++;
      }
      f.y = Math.max(0, Math.min(52, i * 2) + Math.round(Math.sin(i / 9) * 5));
      f.x = Math.round(Math.sin(i / 6) * 7);
      if (i > 30) f.dyed = i > 48;
      yield;
    }
    f.dyed = true;
    showHere(f, reel(f, 'h4'));
    const from = f.y;
    for (let i = 1; i <= 13; i++) {
      f.y = Math.round(from * (1 - (i / 13) ** 2));
      yield;
    }
    showHere(f, 'h5');
    f.y = 0;
    arena.thud();
    land(arena, f);
    yield* squash(f, 4);
    yield* jump(f, f.x - 5, 8, 12);
    land(arena, f);
    yield* squash(f, 3, 1);
    yield* hold(34);
    // Beaten, they keep the colours
    if (arena.deciding) {
      yield* rise(arena, f, 16);
      return;
    }
    show(f, 'h6');
    yield* hold(16);
    // Looks down at the new clothes, from both sides
    show(f, 'k1');
    yield* squash(f, 4);
    yield* hold(22);
    show(f, 'k1', true);
    yield* squash(f, 4, 1);
    yield* hold(26);
    show(f, 'k1');
    yield* squash(f, 4, 1);
    yield* hold(30);
    for (let i = 0; i < 40; i++) {
      f.dyed = Math.floor(i / 10) % 2 === 1;
      yield;
    }
    f.dyed = false;
    yield* home(arena, f);
  };

/** How long each half turn takes, until Kim is only a blur */
const SPINS = [
  9, 8, 7, 6, 5, 5, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
] as const;
/** The tornado, as high as the stage */
const FULL = 188;

/** Nobody asked, everybody gets it */
function* rebrand(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.call('The Rebrand');
  arena.spot = f;
  yield* light(arena, 3, 6);
  for (let i = 0; i < 30; i++) {
    if (i % 5 === 0)
      bit(
        arena,
        ahead(f, -30 + ((i * 41) % 90)),
        FLOOR - 1,
        ((i % 3) - 1) * 0.4,
        -1.4,
        {
          gravity: -0.02,
          colour: Math.floor((i / 5) % 4),
          life: 60,
          rises: true,
        },
      );
    yield;
  }
  showHere(f, 'e2');
  for (const [x, y] of [pointOf(f, 12, 20), pointOf(f, 108, 20)])
    arena.add({ kind: 'pop', x, y, big: true, life: 10 });
  arena.add({ kind: 'ring', x: ahead(f, 6), life: 24 });
  yield;
  arena.freeze(6, null);
  yield* hold(26);
  yield* breathe(f, [1], 5);

  // Faster and faster, until there is a tornado
  const tornado = arena.add({
    kind: 'tornado',
    x: ahead(f, 6),
    height: 0,
    life: Infinity,
  }) as Of<'tornado'>;
  const grow = (by: number) => {
    tornado.height = Math.min(FULL, tornado.height + by);
  };
  for (const [i, ticks] of SPINS.entries()) {
    showHere(f, i % 2 ? 'e4' : 'e3');
    for (let j = 0; j < ticks; j++) {
      grow(2.4);
      yield;
    }
    if (i % 3 === 0) dust(arena, ahead(f, 6), i % 2 ? 1 : -1);
    if (i === 11) {
      arena.spot = null;
      scare(arena, foe);
    }
  }
  while (tornado.height < FULL) {
    grow(4);
    yield;
  }

  // Off it goes
  showHere(f, 'e5');
  f.x = 4;
  dust(arena, ahead(f, 80), d, 2);
  const from = tornado.x;
  const to = foe.base + foe.dir * 26;
  for (let i = 1; i <= 30; i++) {
    tornado.x = Math.round(from + (to - from) * easeIn(i / 30));
    if (i % 5 === 0) dust(arena, tornado.x, -d);
    yield;
  }
  arena.add({ kind: 'pop', x: to, y: FLOOR - 56, big: true, life: 14 });
  arena.dark = 0;
  const over = { yet: false };
  arena.hit(f, rebranded(over), 14);
  yield;
  arena.dark = 2;
  for (let i = 0; i < 96; i++) {
    f.sink = (i >> 3) % 2;
    if (i % 9 === 0)
      dust(arena, tornado.x + (i % 2 ? 20 : -20), i % 2 ? 1 : -1);
    yield;
  }
  f.sink = 0;
  showHere(f, 'e6');
  f.x = 2;
  over.yet = true;
  tornado.life = 0;
  arena.dark = 0;
  for (let i = 0; i < 20; i++)
    bit(
      arena,
      tornado.x,
      FLOOR - 20 - i * 8,
      Math.cos(i * 2.4) * (1.5 + (i % 4)),
      -1 - (i % 4),
      { colour: i % 4, life: 120 },
    );
  arena.add({
    kind: 'pop',
    x: tornado.x,
    y: FLOOR - 90,
    big: true,
    life: 12,
  });
  for (let i = 0; i < 7; i++) yield* breathe(f, [i % 2], i % 2 ? 18 : 24);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  show(f, 'k5');
  yield* hold(30);
  show(f, 'a3');
  yield* hold(14);
  show(f, 'k5');
  yield* hold(44);
}

export const actor: Actor = {
  id: 'designer-kim',
  drawings,
  face: [36, 10],
  nape: [20, 23],
  bust: [32, 11, 13, 12],
  back: 6,
  heavy: false,
  attack: fan,
  epic: rebrand,
  win,
};
