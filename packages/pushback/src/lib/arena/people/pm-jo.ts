import drawings from '../../../assets/arena/pm-jo.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Wave } from '../effects';
import { hop } from '../gestures';
import {
  ahead,
  bit,
  breathe,
  driven,
  dust,
  easeIn,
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
  scare,
  reel,
  rise,
  show,
  showHere,
} from '../steps';

const { floor: FLOOR, width: WIDTH } = ARENA;

/** A note in the face: snaps back, one hop, shakes it off */
function* slapped(arena: Arena, f: Fighter): Act {
  show(f, 'h1');
  f.x = driven(arena, f, -5);
  f.stuck = true;
  yield;
  f.x = driven(arena, f, -9);
  yield* glide(f, driven(arena, f, -20), 12);
  f.stuck = false;
  const [x, y] = pointOf(f, ...f.actor.face);
  arena.add({ kind: 'leaf', x, y, d: -f.dir, life: 110 });
  show(f, 'h2');
  yield* jump(f, arena.deciding ? f.x : -34, 8, 13);
  if (arena.deciding) {
    yield* fall(arena, f);
    return;
  }
  show(f, 'k1');
  f.sink = 2;
  land(arena, f);
  yield* hold(5);
  yield* breathe(f, [1], 4);
  yield* breathe(f, [2], 8);
  yield* home(arena, f);
}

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
  const { drawings, face } = foe.actor;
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

/** Jo's wave as it runs across the stage */
interface Surge {
  /** How far it has come from its edge */
  run: number;
  /** The small one may bring the other one back */
  returns: boolean;
}

/** Far off the stage */
const AWAY = -400;

/** Carried off by the wave, washed back in by a small one */
const swamped = (surge: Surge) =>
  function* (arena: Arena, f: Fighter): Act {
    showHere(f, reel(f, 'h1'));
    const start = surge.run;
    const height = () => Math.min(44, Math.round((surge.run - start) * 0.7));
    for (let i = 1; surge.run < 700; i++) {
      f.x = -Math.round(surge.run - start);
      if (i === 5) showHere(f, reel(f, 'h4'));
      f.y = height();
      yield;
    }
    f.x = AWAY;
    f.y = 0;
    while (!surge.returns) yield;

    showHere(f, 'h5');
    const edge = f.dir > 0 ? -20 : ARENA.width + 20;
    const shore = f.base + f.dir * 118;
    const small = arena.add({
      kind: 'wave',
      x: edge,
      d: f.dir,
      small: true,
      life: Infinity,
    }) as Wave;
    for (let i = 1; i <= 34; i++) {
      small.x = Math.round(edge + (shore - edge) * easeOut(i / 34));
      f.x = Math.min(0, Math.round((small.x - shore) * f.dir));
      f.y = Math.round(9 * (1 - i / 34));
      if (i % 5 === 0) {
        bit(arena, small.x, ARENA.floor - 30, f.dir * 1.4, -2, {
          colour: i % 4,
          life: 80,
        });
      }
      yield;
    }
    f.x = 0;
    f.y = 0;
    yield* hold(5);
    const out = edge - f.dir * 60;
    for (let i = 1; i <= 34; i++) {
      small.x = Math.round(shore + (out - shore) * easeIn(i / 34));
      yield;
    }
    small.life = 0;
    yield* hold(48);
    yield* rise(arena, f, 18);
  };

/** Where Jo stands on the wave: this far behind its front, this high */
const CREST = { behind: 242, height: 76 } as const;

/** Jo's backlog: everything that was ever put off arrives at once, and Jo surfs it */
function* backlog(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  const edge = d > 0 ? 0 : WIDTH;
  const at = (run: number) => edge + d * run;
  // The other one's place, as far from that edge
  const there = Math.abs(foe.base - edge);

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
  arena.reach = CREST.height + drawings.e4.height;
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
    roll(surge.run < there - 4 ? 6.5 : 10.5);
    f.x = Math.round(surge.run - CREST.behind);
    f.y = CREST.height + [0, 1, 2, 1][(i >> 2) & 3]!;
    if (i === 4) f.sink = 0;
    if (!broken && surge.run >= there - 4) {
      broken = true;
      arena.dark = 0;
      const x = at(there - 38);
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
  arena.reach = 0;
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

function* win(arena: Arena, f: Fighter): Act {
  yield* hop(arena, f, 28, 28, 'k1');
  yield* hop(arena, f, 20, 24, 'k1');
  yield* hop(arena, f, 28, 28, 'k1');
}

export const actor: Actor = {
  id: 'pm-jo',
  drawings: drawings,
  face: [44, 18],
  nape: [36, 14],
  bust: [37, 16, 18, 18],
  back: 16,
  heavy: false,
  attack: pitch,
  epic: backlog,
  win,
};
