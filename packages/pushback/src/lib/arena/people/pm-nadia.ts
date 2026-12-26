import drawings from '../../../assets/arena/pm-nadia.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  type Ease,
  breathe,
  dust,
  easeIn,
  easeOut,
  fall,
  gaze,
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
  scare,
  show,
  showHere,
} from '../steps';
import { grab } from '../strings';

const { floor: FLOOR, width: WIDTH } = ARENA;

/** Buried under appointments: bends, kneels, disappears, bursts out */
function* buried(arena: Arena, f: Fighter): Act {
  show(f, 'h1');
  yield* hold(9);
  show(f, 'h3');
  for (let i = 0; i < 2; i++) {
    yield* breathe(f, [2], 4);
    yield* breathe(f, [0], 20);
  }
  show(f, 'h6');
  for (let i = arena.deciding ? 1 : 0; i < 2; i++) {
    yield* breathe(f, [2], 4);
    yield* breathe(f, [0], 18);
  }
  // All of them down: the pile, and nothing
  arena.quiet();
  yield* hold(18);
  yield* breathe(f, [2], 8);
  for (const e of arena.effects) {
    if (e.kind !== 'card') continue;
    e.burstAt = e.t;
    e.life = e.t + 53;
  }
  // Out of the pile, and with it off their feet
  if (arena.deciding) {
    yield* fall(arena, f);
    return;
  }
  show(f, reel(f, 'h2'));
  yield* jump(f, -4, 22, 20);
  f.sink = 2;
  land(arena, f);
  yield* hold(4);
  yield* breathe(f, [0], 8);
  yield* home(arena, f);
}

/** How the appointments pile up, row by row from the floor */
const PILE = [
  [0, -16, 16, -32, 32, -46, 47],
  [-8, 8, -24, 24, -39, 39],
  [0, -16, 16, -31, 31],
  [-8, 8, -23, 23],
  [0, -15, 15],
  [-7, 8],
  [0],
] as const;

/** Nadia taps once, and the calendar comes down */
function* invite(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  show(f, 'a1');
  yield* hold(12);
  show(f, 'a2');
  yield* hold(18);
  show(f, 'a3');
  const [x, y] = pointOf(f, 44, 38);
  arena.add({ kind: 'beep', x, y, life: 18 });
  yield* hold(14);
  show(f, 'a5');
  gaze(arena, f, 'k1');
  yield* hold(5);

  const { nape, drawings: theirs, seated } = foe.actor;
  const crown = foe.base + foe.dir * (nape[0] - theirs.k1.anchor + 14);
  const centre = foe.base + foe.dir * (seated ? -8 : 34);
  let n = 0;
  PILE.forEach((row, high) => {
    for (const by of row) {
      const delay = n ? Math.floor(10 + n * 3.4) : 0;
      arena.add({
        kind: 'card',
        x: n ? centre + by : crown,
        floor: FLOOR + 1 - high * 6,
        // The first ones bounce off the head, the next off the shoulders
        bounce: n < 7 ? FLOOR - theirs.k1.height + 1 : n < 14 ? FLOOR - 78 : 0,
        delay,
        colour: (n * 2 + high) % 3,
        seed: n,
        life: 400 + delay,
      });
      n++;
    }
  });
  yield* hold(18);
  // The cards rain for two seconds: not in silence
  arena.hit(f, buried, 5, { quiet: false });
  yield* hold(30);
  show(f, 'k3');
  yield* hold(44);
  show(f, 'a6');
  for (let i = 0; i < 3; i++) {
    yield* breathe(f, [0], 12);
    yield* breathe(f, [1], 6);
  }
  yield* home(arena, f);
}

/** One invitation, everybody comes: hands from all sides, then all at once */
function* allHands(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  const beep = () => {
    const [x, y] = pointOf(f, 58, 46);
    arena.add({ kind: 'beep', x, y, life: 18 });
    return [x, y] as const;
  };

  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.call('The All-Hands');
  yield* light(arena, 1, 6);
  yield* nod(f, [0, 1, 0], 13);
  showHere(f, 'e2');
  yield* hold(18);
  const [x, y] = beep();
  arena.add({ kind: 'pop', x, y, small: true, life: 9 });
  arena.dark = 3;
  yield;
  arena.freeze(7, null);
  for (let i = 0; i < 26; i++) {
    if (i % 8 === 7) beep();
    yield;
  }
  showHere(f, 'e3');
  scare(arena, foe);
  for (let i = 0; i < 40; i++) {
    if (i % 3 === 0)
      arena.add({
        kind: 'ping',
        x: 30 + ((i * 83) % 420),
        y: 44 + ((i * 31) % 84),
        life: 46,
      });
    f.sink = (i >> 3) % 2;
    yield;
  }
  f.sink = 0;
  showHere(f, 'e4');

  const move = function* (
    hand: Of<'hand'>,
    from: number,
    to: number,
    ticks: number,
    ease: Ease,
  ): Act {
    for (let i = 1; i <= ticks; i++) {
      hand.x = Math.round(from + (to - from) * ease(i / ticks));
      yield;
    }
  };
  // From behind, from the front, faster each time
  let strings: ReturnType<typeof grab> | null = null;
  for (const [i, [high, ticks]] of (
    [
      [0, 11],
      [-8, 9],
      [6, 7],
      [-4, 6],
    ] as const
  ).entries()) {
    const side = i % 2 ? d : -d;
    const away = side > 0 ? -10 : WIDTH + 10;
    const hand = arena.add({
      kind: 'hand',
      x: away,
      y: FLOOR - 62 + high,
      d: side,
      colour: i,
      behind: side === d,
      life: Infinity,
    }) as Of<'hand'>;
    const touch = middle(foe) - side * 17;
    yield* move(hand, away, touch, ticks, easeIn);
    arena.add({ kind: 'pop', x: touch, y: hand.y, big: true, life: 10 });
    if (strings) {
      arena.freeze(4, foe);
      yield;
    } else {
      arena.dark = 0;
      strings = grab(arena, f, 9);
      yield;
      arena.dark = 2;
    }
    strings.drawing = side === -d ? 'h2' : 'h1';
    const from = strings.x;
    const to = side === -d ? 46 : -30;
    for (let j = 1; j <= 11; j++) {
      const q = j / 11;
      strings.x = from + (to - from) * easeOut(q);
      strings.y = 4 * 9 * q * (1 - q);
      hand.x = Math.round(middle(foe) - side * 17);
      if (j % 5 === 0) dust(arena, middle(foe), -side);
      yield;
    }
    strings.y = 0;
    yield* move(hand, hand.x, away, 9, easeIn);
    hand.life = 0;
  }
  if (!strings) return;

  // Nothing. Then everybody at once, from above
  strings.drawing = reel(foe, 'h2');
  const { x: from } = strings;
  for (let i = 1; i <= 10; i++) {
    strings.x = from * (1 - i / 10);
    yield;
  }
  strings.x = 0;
  arena.add({ kind: 'shade', x: middle(foe), life: 40 });
  for (let i = 0; i < 34; i++) {
    strings.sink = (i >> 1) % 2;
    yield;
  }
  strings.sink = 0;
  const below = middle(foe);
  const hand = arena.add({
    kind: 'hand',
    x: below,
    y: -20,
    d: 1,
    colour: 0,
    down: true,
    life: Infinity,
  }) as Of<'hand'>;
  arena.front = f;
  for (let i = 1; i <= 7; i++) {
    hand.y = Math.round(-20 + (FLOOR + 20) * easeIn(i / 7));
    if (i === 5) strings.drawing = 'h5';
    yield;
  }
  quake(arena, below, 30);
  arena.slam();
  arena.add({ kind: 'burst', x: below, life: 20 });
  arena.add({ kind: 'chips', x: below, life: 60 });
  arena.add({ kind: 'crack', x: below, life: 150 });
  arena.dark = 0;
  yield;
  arena.freeze(18, null);
  yield;
  arena.dark = 1;
  yield* hold(16);
  for (const height of [22, 16]) {
    for (let i = 1; i <= 9; i++) {
      const q = i / 9;
      hand.y = Math.round(FLOOR - 4 * height * q * (1 - q));
      yield;
    }
    dust(arena, below - 30, -1);
    dust(arena, below + 30, 1);
    yield* hold(5);
  }
  showHere(f, 'e5');
  for (let i = 1; i <= 18; i++) {
    hand.y = Math.round(FLOOR - (FLOOR + 30) * easeIn(i / 18));
    yield;
  }
  hand.life = 0;
  arena.dark = 0;
  arena.add({ kind: 'stars', over: foe, life: 70 });
  strings.rest = 40;
  strings.cut = true;
  yield* nod(f, [0, 1, 0, 1, 0], 17);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  show(f, 'k5');
  for (let i = 0; i < 4; i++) yield* breathe(f, [0, 1], 16);
}

export const actor: Actor = {
  id: 'pm-nadia',
  // Hers is told in five
  drawings: { ...drawings, e6: drawings.e5 },
  face: [35, 17],
  nape: [11, 16],
  bust: [25, 18, 23, 17],
  back: 8,
  heavy: false,
  attack: invite,
  epic: allHands,
  win,
};
