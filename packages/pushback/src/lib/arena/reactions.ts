import type { Act, Arena, Fighter } from './arena';
import { ACTORS, ARENA } from './cast';
import type { Wave } from './effects';
import {
  ahead,
  breathe,
  dust,
  easeIn,
  easeOut,
  glide,
  hold,
  home,
  jump,
  land,
  pointOf,
  show,
  showHere,
} from './steps';

/** What an attack does to the other one: silly, and nobody is hurt */

/** Down with both legs, for this many ticks, and up again */
function* squash(f: Fighter, ticks: number, depth = 2): Act {
  yield* breathe(f, [depth], ticks);
  f.sink = 0;
}

/** A note in the face: snaps back, one hop, shakes it off */
export function* slapped(arena: Arena, f: Fighter): Act {
  show(f, 'h1');
  f.x = -5;
  f.stuck = true;
  yield;
  f.x = -9;
  yield* glide(f, -20, 12);
  f.stuck = false;
  const [x, y] = pointOf(f, ...ACTORS[f.who].face);
  arena.add({ kind: 'leaf', x, y, d: -f.dir, life: 110 });
  show(f, 'h2');
  yield* jump(f, -34, 8, 13);
  show(f, 'k1');
  f.sink = 2;
  land(arena, f);
  yield* hold(5);
  yield* breathe(f, [1], 4);
  yield* breathe(f, [2], 8);
  yield* home(arena, f);
}

/** Shoved by a belly: both feet slide */
export function* shoved(arena: Arena, f: Fighter): Act {
  show(f, 'h1');
  const start = f.x;
  for (let i = 0; i < 26; i++) {
    if (i % 6 === 0) dust(arena, ahead(f, 60), f.dir);
    f.x = Math.round(start - 46 * easeOut((i + 1) / 26));
    yield;
  }
  yield* hold(9);
  show(f, 'k1');
  yield* breathe(f, [2], 14);
  yield* home(arena, f);
}

/** The floor itself throws them up */
export function* slammed(arena: Arena, f: Fighter): Act {
  showHere(f, 'h4');
  yield* jump(f, -20, 88, 44);
  showHere(f, 'h5');
  land(arena, f);
  yield* squash(f, 4);
  yield* jump(f, -30, 16, 17);
  land(arena, f);
  yield* squash(f, 3);
  yield* jump(f, -34, 5, 9);
  yield* squash(f, 3, 1);
  yield* hold(62);
  show(f, 'h6');
  yield* hold(18);
  yield* home(arena, f);
}

/** Far off the stage */
const AWAY = -400;

/** Carried off by the wave, washed back in by a small one */
export const swamped = (surge: Surge) =>
  function* (arena: Arena, f: Fighter): Act {
    showHere(f, 'h1');
    const start = surge.run;
    const height = () => Math.min(44, Math.round((surge.run - start) * 0.7));
    for (let i = 1; surge.run < 700; i++) {
      f.x = -Math.round(surge.run - start);
      if (i === 5) showHere(f, 'h4');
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
        arena.add({
          kind: 'bit',
          x: small.x,
          y: ARENA.floor - 30,
          vx: f.dir * 1.4,
          vy: -2,
          gravity: 0.12,
          colour: i % 4,
          seed: arena.effects.length,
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
    show(f, 'h6');
    yield* hold(18);
    yield* home(arena, f);
  };

/** Jo's wave as it runs across the stage */
export interface Surge {
  /** How far it has come from its edge */
  run: number;
  /** The small one may bring the other one back */
  returns: boolean;
}
