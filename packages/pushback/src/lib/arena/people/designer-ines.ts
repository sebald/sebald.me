import drawings from '../../../assets/arena/designer-ines.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  bit,
  breathe,
  drawing,
  dust,
  easeIn,
  easeInOut,
  easeOut,
  fall,
  gaze,
  hold,
  home,
  jump,
  light,
  middle,
  nod,
  pointOf,
  quake,
  reel,
  scare,
  show,
  showHere,
  squash,
  TOPPLED,
} from '../steps';
import { grab, plump } from '../strings';

const { floor: FLOOR } = ARENA;

/** Hooked at the foot: has to hop along on the other one, faster and faster */
const dragged = (x: number) =>
  function* (arena: Arena, f: Fighter): Act {
    show(f, reel(f, 'h2'));
    yield* hold(6);
    if (f.actor.seated) {
      for (let i = 0; i < 34; i++) {
        if (i % 6 === 0) dust(arena, ahead(f, 6), -f.dir);
        f.x = Math.round(x * easeInOut((i + 1) / 34));
        yield;
      }
      yield* hold(arena.deciding ? 4 : 18);
    } else {
      for (const [part, height, ticks] of [
        [0.16, 5, 9],
        [0.36, 7, 9],
        [0.6, 6, 8],
        [0.82, 8, 8],
        [1, 5, 7],
      ] as const) {
        yield* jump(f, Math.round(x * part), height, ticks);
        f.sink = 2;
        dust(arena, ahead(f), -f.dir);
        yield* hold(2);
        f.sink = 0;
      }
      if (!arena.deciding) {
        yield* hold(8);
        yield* breathe(f, [1], 4);
        show(f, 'h3');
        yield* breathe(f, [2], 4);
        yield* breathe(f, [0], 16);
      }
    }
    if (arena.deciding) {
      yield* fall(arena, f, TOPPLED);
      return;
    }
    yield* home(arena, f);
  };

/** Ines swings the tape, lassoes an ankle and pulls */
function* lasso(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  show(f, 'a1');
  for (let i = 0; i < 4; i++) {
    f.y = i % 2;
    yield* hold(7);
  }
  f.y = 0;
  for (let i = 0; i < 6; i++) {
    show(f, 'a2', i % 2 === 1);
    yield* hold(5);
  }
  show(f, 'a3');
  dust(arena, ahead(f, 76), f.dir);
  gaze(arena, f, 'k1');
  const thrown = pointOf(f, 145, 32);
  const tape = arena.add({
    kind: 'tape',
    from: () => thrown,
    to: () => {
      const { foot, down } = drawing(foe, foe.drawing);
      const [column = 0, high = 0] = foot;
      return [pointOf(foe, column, 0)[0], FLOOR + down - high];
    },
    ticks: 7,
    life: Infinity,
  }) as Of<'tape'>;
  yield* hold(8);
  arena.hit(f, dragged(74), 7);
  show(f, 'a4');
  f.x = 10;
  tape.from = () => pointOf(f, 76, 40);
  yield* hold(9);
  show(f, 'a5', true);
  f.x = 20;
  tape.from = () => pointOf(f, 0, 47);
  yield* hold(42);
  tape.life = 0;
  const [x, y] = pointOf(f, 0, 47);
  arena.add({ kind: 'snap', x, y, life: 8 });
  yield* hold(10);
  show(f, 'a6');
  f.x = 6;
  yield* hold(36);
  yield* home(arena, f);
}

/** All 140 pages of it */
function* brandBook(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;

  // She measures
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.call('The Brand Book');
  yield* light(arena, 1, 6);
  yield* hold(16);
  gaze(arena, f, 'k1');
  const [hand, high] = pointOf(f, 104, 36);
  const end = foe.base + foe.dir * (foe.actor.seated ? 40 : 66);
  const ruler = arena.add({
    kind: 'ruler',
    x: hand,
    y: high,
    to: hand,
    life: Infinity,
  }) as Of<'ruler'>;
  for (let i = 1; i <= 22; i++) {
    ruler.to = Math.round(hand + (end - hand) * easeInOut(i / 22));
    yield;
  }
  arena.add({ kind: 'tick', x: end, y: high, life: 9 });
  yield* hold(26);
  arena.add({ kind: 'fault', x: middle(foe), y: FLOOR - 74, life: 74 });
  yield* hold(14);
  ruler.life = 0;
  showHere(f, 'e2');
  f.x = -6;
  arena.dark = 2;
  yield;
  arena.freeze(8, null);
  yield* hold(38);
  showHere(f, 'e3');
  f.x = 0;
  yield* light(arena, 3, 3);
  scare(arena, foe);
  const x = middle(foe);
  const tome = arena.add({
    kind: 'tome',
    x,
    up: 0,
    shut: 0,
    jolt: 0,
    behind: true,
    life: Infinity,
  }) as Of<'tome'>;
  for (let i = 1; i <= 34; i++) {
    tome.up = Math.round(122 * easeOut(i / 34));
    if (i % 6 === 0) {
      dust(arena, x - 70, -1);
      dust(arena, x + 70, 1);
    }
    yield;
  }
  quake(arena, x, 20);
  yield* hold(20);

  // The clap
  showHere(f, 'e4');
  f.x = -16;
  const [palmX, palmY] = pointOf(f, 106, 30);
  arena.add({ kind: 'pop', x: palmX, y: palmY, life: 10 });
  tome.behind = false;
  tome.shut = 1;
  yield* hold(4);
  tome.shut = 2;
  yield* hold(4);
  arena.dark = 0;
  tome.shut = 3;
  arena.add({ kind: 'pop', x, y: FLOOR - 60, big: true, life: 14 });
  const strings = grab(arena, f, 18);
  strings.hidden = true;
  foe.hidden = true;
  quake(arena, x, 28);
  yield;
  arena.dark = 1;
  for (let i = 0; i < 14; i++)
    bit(
      arena,
      x,
      FLOOR - 118,
      Math.cos(i * 2.4) * (1 + (i % 3)),
      -1.6 - (i % 4) * 0.7,
      { colour: i % 4, life: 80 },
    );
  yield* hold(20);

  // Someone wants out
  const to = Math.round((x - f.base) * d - 40) - 92 + drawings.e5.anchor;
  showHere(f, 'e3');
  f.x = 30;
  yield* jump(f, Math.round((f.x + to) / 2), 16, 15);
  f.sink = 1;
  dust(arena, ahead(f), -d);
  yield* hold(3);
  f.sink = 0;
  yield* jump(f, to, 12, 13);
  showHere(f, 'e5');
  f.x = to;
  for (const ticks of [16, 12, 8, 6]) {
    for (let i = 0; i < 6; i++) {
      tome.jolt = (i >> 1) % 2 ? 0 : d > 0 ? -2 : 2;
      f.x = to + (i < 4 ? -3 : 0);
      yield;
    }
    tome.jolt = 0;
    arena.add({ kind: 'chips', x: x - d * 30, life: 24 });
    bit(arena, x, FLOOR - 118, d * 0.8, -2, { colour: ticks % 4, life: 70 });
    yield* hold(ticks);
  }
  for (let i = 0; i < 20; i++) {
    tome.jolt = (i >> 1) % 2 ? 1 : -1;
    yield;
  }
  tome.jolt = 0;
  yield* hold(26);
  showHere(f, 'e3');
  f.x = to + 26;
  yield* jump(f, 10, 18, 22);
  f.sink = 1;
  dust(arena, ahead(f), d);
  yield* hold(4);
  f.sink = 0;
  showHere(f, 'e6');
  f.x = 4;
  yield* hold(18);
  tome.shut = 2;
  yield* hold(3);
  tome.shut = 1;
  yield* hold(3);
  tome.shut = 0;
  tome.behind = true;
  strings.hidden = false;
  strings.drawing = 'h4';
  strings.y = 10;
  arena.add({ kind: 'pop', x, y: FLOOR - 60, big: true, life: 12 });
  for (let i = 1; i <= 14; i++) {
    strings.y = 10 + 50 * easeOut(i / 14);
    yield;
  }
  arena.dark = 0;
  yield* plump(arena, foe, strings, 14);
  strings.rest = 44;
  strings.cut = true;
  for (let i = 1; i <= 26; i++) {
    tome.up = Math.round(122 * (1 - easeIn(i / 26)));
    f.sink = (i >> 3) % 2;
    yield;
  }
  tome.life = 0;
  yield* nod(f, [0, 1, 0], 14);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  for (let i = 0; i < 4; i++) {
    show(f, 'a2', i % 2 === 1);
    yield* hold(6 + i * 2);
  }
  show(f, 'k5');
  yield* squash(f, 4, 1);
  yield* hold(62);
}

export const actor: Actor = {
  id: 'designer-ines',
  drawings,
  face: [28, 17],
  nape: [24, 9],
  bust: [20, 18, 21, 17],
  back: 5,
  heavy: false,
  attack: lasso,
  epic: brandBook,
  win,
};
