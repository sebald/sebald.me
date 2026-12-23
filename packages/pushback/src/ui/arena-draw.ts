import { type Arena, type Fighter, drawingOf } from '../lib/arena/arena';
import { ACTORS, ARENA, type ArenaId } from '../lib/arena/cast';
import type { Effect, NoteBit } from '../lib/arena/effects';
import { easeOut, pointOf } from '../lib/arena/steps';

/**
 * Paints the arena on a canvas of its own size, one canvas pixel an art
 * pixel: the room, the shadows, then who and what is in it. Whole
 * drawings and flat blocks at whole pixels only, so nothing is blended.
 */
export interface ArenaArt {
  room: HTMLImageElement;
  people: Record<ArenaId, HTMLImageElement>;
}

const { width: W, height: H, floor: FLOOR } = ARENA;
const INK = '#211a36';
const LIGHT = '#fff3c4';
const GLOW = '#ffb63d';

/** The open floor's own dust */
const DUST = ['#e6b88f', '#fbe0bd'] as const;

/** A sticky note's paper and its shaded corner: gold, orange, pink, blue */
const NOTES = [
  ['#ffd84f', '#ecaa34'],
  ['#ff7b3d', '#c9512a'],
  ['#e8468f', '#a82c6c'],
  ['#35b8d0', '#22809c'],
] as const;

type Colours = Record<string, string>;

const NOTE = [
  [
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyy',
    'yyyyyyyyyyyo',
    'yyyyyyyyyyoo',
    'yyyyyyyyyooo',
  ],
  [
    '...yyyyyyyy.',
    '..yyyyyyyyyy',
    '.yyyyyyyyyyo',
    'yyyyyyyyyyo.',
    'yyyyyyyyoo..',
    '.oooooo.....',
  ],
  ['..yyyyyyyyy.', '.yyyyyyyyyyy', 'yyyyyyyyyyo.', 'oooooooooo..'],
  [
    '.yyyyyyyy...',
    'yyyyyyyyyy..',
    'oyyyyyyyyyy.',
    '.oyyyyyyyyyy',
    '..ooyyyyyyyy',
    '.....oooooo.',
  ],
] as const;

/** The one in the face, with a line of handwriting */
const NOTE_READ = [
  'oooooooooooo',
  'yyyyyyyyyyyy',
  'yyyyyyyyyyyy',
  'ykkkykkkkkyy',
  'yyyyyyyyyyyy',
  'ykkkkkykkyyy',
  'yyyyyyyyyyyy',
  'yyyyyyyyyyyo',
  'yyyyyyyyyyoo',
  'yyyyyyyyyooo',
];

/** The shadow's rows, from its far edge to its near one, and how wide each is */
const OVAL = [
  [3, 0.55],
  [2, 0.75],
  [1, 0.9],
  [0, 1],
  [-1, 0.97],
  [-2, 0.85],
  [-3, 0.62],
] as const;

/** The room's three darker tones, each colour of it swapped for another */
const DIM = [
  [1, 1, 1],
  [0.8, 0.78, 0.86],
  [0.6, 0.57, 0.7],
  [0.42, 0.39, 0.54],
] as const;

/** Drawn under the fighters */
const UNDER = new Set<Effect['kind']>([
  'wave',
  'streak',
  'crack',
  'ring',
  'shade',
  'dust',
  'swing',
]);

const context = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingEnabled = false;
  return ctx;
};

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: context(canvas) };
};

const dimmed = (room: HTMLImageElement, tone: readonly number[]) => {
  const { canvas, ctx } = canvasOf(W, H);
  ctx.drawImage(room, 0, 0);
  const image = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < image.data.length; i += 4)
    for (let c = 0; c < 3; c++)
      image.data[i + c] = Math.round(image.data[i + c]! * tone[c]!);
  ctx.putImageData(image, 0, 0);
  return canvas;
};

/** Bo's cannonball in its four quarter turns: exact pixels, no turning while drawn */
const BALL = { size: 74, middle: 37 } as const;

const ballTurns = (sheet: HTMLImageElement) => {
  const { x, y, width, height } = ACTORS['dev-bo'].drawings.e5;
  return [0, 1, 2, 3].map(turn => {
    const { canvas, ctx } = canvasOf(BALL.size, BALL.size);
    ctx.translate(BALL.middle, BALL.middle);
    ctx.rotate((turn * Math.PI) / 2);
    ctx.drawImage(
      sheet,
      x,
      y,
      width,
      height,
      1 - BALL.middle,
      BALL.size - height - BALL.middle,
      width,
      height,
    );
    // A turned canvas may leave a hair of see-through at an edge
    const image = ctx.getImageData(0, 0, BALL.size, BALL.size);
    for (let i = 3; i < image.data.length; i += 4)
      image.data[i] = image.data[i]! > 127 ? 255 : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.putImageData(image, 0, 0);
    return canvas;
  });
};

/** The wave's notes, from lit to deep in its shade */
const WAVE_NOTES = [
  ['#ffe787', '#ffd84f', '#ecaa34', '#c07a26', '#8a4f22'],
  ['#ffa66b', '#ff7b3d', '#c9512a', '#96361f', '#66231c'],
  ['#ff86b8', '#e8468f', '#a82c6c', '#7a1f55', '#541742'],
  ['#7fdfe8', '#35b8d0', '#22809c', '#1b5c78', '#163f58'],
] as const;

/**
 * Jo's wave, drawn once: a hill of sticky notes with a curled crest. Its
 * outline is a curve, its body notes thrown at random (always the same
 * ones), each shaded by how deep under the crest it lies.
 */
const waveOf = (small: boolean) => {
  const back = small ? 96 : 330;
  const peak = small ? 44 : 120;
  const k = small ? 0.34 : 1;
  const w = back + (small ? 30 : 90);
  const h = peak + 4;
  const { canvas, ctx } = canvasOf(w, h);
  let seed = 11;
  const random = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;

  const top = (x: number) =>
    x <= back
      ? (24 * k + (peak - 24 * k) * (x / back) ** 2.2) *
        Math.min(1, x / (40 * k))
      : x < back + 52 * k
        ? peak - ((x - back) / (52 * k)) ** 2 * 50 * k
        : 0;
  // The hollow under the crest
  const hollow = (x: number, y: number) =>
    (x - back - 47 * k) ** 2 + (y - 50 * k) ** 2;
  const inside = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < w &&
    !(hollow(x, y) < (44 * k) ** 2) &&
    (y < top(x) ||
      (x >= back + 40 * k &&
        y < 12 * k * (1 - (x - back - 46 * k) / (44 * k))));
  const tone = (x: number, y: number) => {
    const depth = top(x) - y;
    const t = depth < 16 * k ? 0 : depth < 44 * k ? 1 : depth < 74 * k ? 2 : 3;
    return x > back - 30 * k &&
      Math.sqrt(hollow(x, y)) - 44 * k < 13 * k &&
      y < peak * 0.86
      ? Math.max(t, 3)
      : t;
  };

  const NONE = 255;
  const cells = new Uint8Array(w * h).fill(NONE);
  for (let i = 0; i < (small ? 260 : 1500); i++) {
    const x = Math.floor(random() * w);
    const y = Math.floor(random() * h);
    const q = random();
    const colour = q < 0.55 ? 0 : q < 0.72 ? 1 : q < 0.86 ? 2 : 3;
    const slant = Math.floor(random() * 3) - 1;
    if (!inside(x, y)) continue;
    const t = tone(x, y);
    for (let a = -1; a <= 11; a++) {
      for (let b = -1; b <= 8; b++) {
        const px = x + a - 5 + Math.round((slant * (b - 4)) / 3);
        const py = y + b - 4 + Math.round((slant * (a - 5)) / 5);
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const edge = a < 0 || b < 0 || a === 11 || b === 8;
        const shade = edge
          ? Math.min(4, t + 2)
          : b === 7
            ? t
            : b < 2
              ? Math.min(4, t + 1)
              : t;
        cells[py * w + px] = colour * 8 + shade;
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const cell = cells[y * w + x]!;
      const edge =
        (!inside(x - 1, y) && x > 0) || !inside(x + 1, y) || !inside(x, y + 1);
      const crest =
        !edge &&
        x < back + 52 * k &&
        x > 30 * k &&
        top(x) - y < (small ? 3 : 5) + ((x * 7) % 11 > 6 ? 2 : 0);
      ctx.fillStyle = edge
        ? INK
        : crest
          ? LIGHT
          : cell === NONE
            ? WAVE_NOTES[0][tone(x, y) as 0]
            : WAVE_NOTES[(cell >> 3) as 0][(cell & 7) as 0];
      ctx.fillRect(x, h - 1 - y, 1, 1);
    }
  }
  return canvas;
};

const lazy = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

export interface ArenaPainter {
  canvas: HTMLCanvasElement;
  paint: (arena: Arena) => void;
}

export const createArenaPainter = ({
  room,
  people,
}: ArenaArt): ArenaPainter => {
  const { canvas, ctx } = canvasOf(W, H);
  const rooms = DIM.map(tone => lazy(() => dimmed(room, tone)));
  const roomAt = (dark: number) => rooms[Math.max(0, dark)]!();
  const waves = {
    small: lazy(() => waveOf(true)),
    big: lazy(() => waveOf(false)),
  };
  const ball = lazy(() => ballTurns(people['dev-bo']));

  const box = (x: number, y: number, w: number, h: number, colour: string) => {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  /** A small picture written as text, with an ink line round it */
  const art = (rows: readonly string[], x: number, y: number, c: Colours) => {
    const w = rows[0]!.length;
    const h = rows.length;
    const left = Math.round(x) - (w >> 1);
    const top = Math.round(y) - (h >> 1);
    const on = (i: number, j: number) => {
      const cell = rows[j]?.[i];
      return cell !== undefined && cell !== '.';
    };
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        if (on(i, j)) box(left + i, top + j, 1, 1, c[rows[j]![i]!]!);
        else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))
          box(left + i, top + j, 1, 1, INK);
      }
    }
  };

  const note = (fold: number, x: number, y: number, colour = 0) => {
    const [paper, shade] = NOTES[colour]!;
    art(NOTE[fold]!, x, y, { y: paper, o: shade });
  };

  const line = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    dot: (x: number, y: number) => void,
  ) => {
    const [ax, ay, bx, by] = [x0, y0, x1, y1].map(Math.round) as [
      number,
      number,
      number,
      number,
    ];
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++)
      dot(
        Math.round(ax + ((bx - ax) * i) / n),
        Math.round(ay + ((by - ay) * i) / n),
      );
  };

  const oval = (x: number, w: number, strength: number) => {
    ctx.fillStyle = `rgba(30,24,56,${strength})`;
    for (const [y, q] of OVAL)
      ctx.fillRect(Math.round(x - w * q), FLOOR - y, Math.round(w * q * 2), 1);
  };

  const shadow = (f: Fighter) => {
    if (f.y > 110 || f.x < -200) return;
    const l = pointOf(f, 4, 0)[0];
    const r = pointOf(f, drawingOf(f).width - 4, 0)[0];
    const w = Math.min(Math.abs(r - l) / 2, 48);
    oval(
      (l + r) / 2,
      Math.max(18, Math.round(w - f.y / 3)),
      f.y > 6 ? 0.34 : 0.48,
    );
  };

  const person = (arena: Arena, f: Fighter) => {
    const sheet = people[f.who];
    const at = (by: number) => f.base + f.dir * (f.x + by);
    const shake =
      arena.shaken === f && arena.frozen > 0
        ? (arena.frozen >> 1) % 2
          ? 1
          : -1
        : 0;
    const d = drawingOf(f);
    if (f.turns && f.drawing === 'e5') {
      ctx.save();
      ctx.translate(at(BALL.middle - 1 - d.anchor), 0);
      ctx.scale(f.dir, 1);
      ctx.drawImage(ball()[f.turns]!, -BALL.middle, FLOOR - f.y - BALL.size);
      ctx.restore();
      return;
    }
    const anchor = f.flip ? d.turn : d.anchor;
    ctx.save();
    ctx.translate(
      at(f.flip ? d.turn - d.anchor : 0) + shake,
      FLOOR - f.y + d.down,
    );
    ctx.scale(f.dir * (f.flip ? -1 : 1), 1);
    // `rows` of the drawing from `top` on, moved down by `lower`
    const part = (top: number, rows: number, lower: number) =>
      ctx.drawImage(
        sheet,
        d.x,
        d.y + top,
        d.width,
        rows,
        -anchor,
        top - d.height + lower,
        d.width,
        rows,
      );
    // A breath takes a row out at the hip, a deep one a second at the
    // chest: the body comes down by whole rows and the feet stay
    if (f.sink === 0) part(0, d.height, 0);
    else {
      part(d.hip, d.height - d.hip, 0);
      if (f.sink === 1) part(0, d.hip - 1, 1);
      else {
        part(d.chest, d.hip - 1 - d.chest, 1);
        part(0, d.chest - 1, 2);
      }
    }
    ctx.restore();
    if (f.stuck) {
      const [x, y] = pointOf(f, ...ACTORS[f.who].face);
      art(NOTE_READ, x + shake, y, {
        y: NOTES[0][0],
        o: NOTES[0][1],
        k: '#a8701c',
      });
    }
  };

  const bit = (e: NoteBit & { t: number; life: number }) => {
    const ground = FLOOR + 1 + (e.seed % 4) * 2;
    const y = e.y + e.vy * e.t + (e.gravity * e.t * e.t) / 2;
    const down = y >= ground && !e.rises;
    if (down && !e.landedAt) e.landedAt = e.t;
    if (e.t > e.life - 18 && (e.t >> 2) % 2) return;
    const t = e.landedAt || e.t;
    const sway = e.sways && !down ? Math.sin(t / 10 + e.seed) * 9 : 0;
    note(
      down ? 2 : Math.floor((e.t + e.seed * 3) / 5) % 4,
      e.x + e.vx * t + sway,
      down ? ground : y,
      e.colour,
    );
  };

  const CRACKS = [
    [
      1,
      [
        [0, 0],
        [22, -3],
        [40, -1],
        [62, -7],
        [80, -6],
      ],
    ],
    [
      -1,
      [
        [0, 0],
        [18, -1],
        [36, -6],
        [58, -5],
        [84, -11],
      ],
    ],
    [
      1,
      [
        [8, -2],
        [26, -10],
        [42, -13],
      ],
    ],
    [
      -1,
      [
        [10, -1],
        [20, 4],
        [44, 6],
      ],
    ],
    [
      1,
      [
        [14, 1],
        [34, 5],
        [58, 5],
      ],
    ],
  ] as const;

  const effect = (e: Effect) => {
    const { t } = e;
    switch (e.kind) {
      case 'wave': {
        const picture = (e.small ? waves.small : waves.big)();
        ctx.save();
        ctx.translate(Math.round(e.x), 0);
        ctx.scale(e.d, 1);
        ctx.drawImage(picture, -picture.width, H - picture.height);
        ctx.restore();
        return;
      }
      case 'bit':
        return bit(e);
      case 'puff': {
        const i = t >> 2;
        const s = i < 2 ? 2 : i < 4 ? 4 : 5 - (i >> 2);
        const x = e.x + e.d * (4 + i * 3);
        const y = e.y - i * 3 - (s >> 1);
        box(x - s, y, s * 2, s, LIGHT);
        box(x - s + 1, y - 2, s * 2 - 2, 2, LIGHT);
        return;
      }
      case 'streak': {
        const age = e.fadeFrom === undefined ? 0 : t - e.fadeFrom;
        const w = age < 5 ? 15 : age < 10 ? 9 : age < 15 ? 5 : 2;
        const n = Math.max(1, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)));
        for (const [k, colour] of [
          [1, '#c98418'],
          [0.72, GLOW],
          [0.34, LIGHT],
        ] as const) {
          for (let i = 0; i <= n; i += 2) {
            const q = i / n;
            const h = Math.round(w * k * (0.35 + 0.65 * q));
            if (h)
              box(
                e.x0 + (e.x1 - e.x0) * q,
                e.y0 + (e.y1 - e.y0) * q - h / 2,
                2,
                h,
                colour,
              );
          }
        }
        return;
      }
      case 'dust': {
        const i = t >> 2;
        for (const [dx, dy, r] of [
          [0, 0, 3],
          [6, -1, 2],
          [-5, 0, 2],
        ] as const) {
          const s = r + (i < 2 ? i : 3 - i);
          if (s <= 0) continue;
          const x = e.x + e.d * (dx + i * 2);
          const y = FLOOR - 1 + dy - i - (s >> 1);
          box(x - s, y, s * 2, s, DUST[0]);
          box(x - s + 1, y - 1, Math.max(1, s * 2 - 2), 1, DUST[1]);
        }
        return;
      }
      case 'swing': {
        const fast = t < 3;
        const from = fast ? 3.8 : 4.9;
        const rings: readonly (readonly [number, string])[] = fast
          ? [
              [13, GLOW],
              [7, LIGHT],
            ]
          : [[t < 5 ? 6 : 3, '#ffd98a']];
        for (const [w, colour] of rings) {
          for (let i = 0; i <= 120; i++) {
            const q = i / 120;
            const a = from + (6.1 - from) * q;
            const k = Math.round(
              w *
                Math.sin(Math.min(1, q * 1.12) * 1.57) *
                (q > 0.93 ? (1 - q) / 0.07 : 1),
            );
            if (k > 0)
              box(
                e.x + e.d * Math.cos(a) * 58 - k / 2,
                e.y + Math.sin(a) * 48 - k / 2,
                k,
                k,
                colour,
              );
          }
        }
        return;
      }
      case 'note': {
        const q = Math.min(1, t / e.ticks);
        const x = e.x0 + (e.x1 - e.x0) * q;
        const y = e.y0 + (e.y1 - e.y0) * q;
        const l = Math.min(34, Math.abs(x - e.x0));
        for (const [k, h, colour] of [
          [1, 4, GLOW],
          [0.7, 2, LIGHT],
        ] as const)
          box(
            e.d > 0 ? x - l * k : x,
            y - h / 2 + 1,
            Math.round(l * k),
            h,
            colour,
          );
        note(1, x, y);
        return;
      }
      case 'pop': {
        const s = e.big ? 1.5 : 1;
        const r = (t < 3 ? 7 : t < 6 ? 13 : 17) * s;
        const l = (t < 3 ? 6 : t < 6 ? 7 : 3) * s;
        const n = e.big ? 10 : 8;
        for (let i = 0; i < n; i++) {
          const a = (i * Math.PI * 2) / n + 0.39;
          for (let k = 0; k < l; k++) {
            const w = k < l / 2 ? 3 : 2;
            box(
              e.x + Math.cos(a) * (r + k) - 1,
              e.y + Math.sin(a) * (r + k) - 1,
              w,
              w,
              t < 6 ? LIGHT : '#ffd98a',
            );
          }
        }
        return;
      }
      case 'tick': {
        const r = 3 + (t >> 1);
        for (const [dx, dy] of [
          [0, -1],
          [0.8, -0.7],
          [-0.8, -0.7],
          [1, 0],
          [-1, 0],
        ] as const)
          box(e.x + dx * r, e.y + dy * r, 2, 2, LIGHT);
        return;
      }
      case 'leaf': {
        const landing = Math.floor((FLOOR - e.y) / 1.45);
        const q = Math.min(t, landing);
        if (t > e.life - 28 && (t >> 2) % 2) return;
        note(
          t >= landing ? 2 : Math.floor(q / 7) % 4,
          e.x + e.d * q * 0.22 + Math.sin(q / 9) * 9,
          Math.min(FLOOR + 1, e.y + q * 1.48),
        );
        return;
      }
      case 'drop': {
        const y = e.y - 1.6 * t + 0.11 * t * t;
        if (y < FLOOR) {
          box(e.x, y - 1, 2, 3, '#5a3320');
          box(e.x, y - 2, 1, 1, '#8a5a3a');
        } else if (t % 4 < 3) box(e.x - 2, FLOOR, 6, 1, '#5a3320');
        return;
      }
      case 'sound': {
        const k = t >> 2;
        for (let j = 0; j < 2; j++) {
          const x = e.x + e.d * (6 + k * 5 + j * 10);
          const h = 6 + k * 2 + j * 3;
          for (let i = -h; i <= h; i++)
            box(
              x - e.d * Math.round((i * i) / (h * 1.6)),
              e.y + i,
              2,
              1,
              j ? '#ff8f5a' : LIGHT,
            );
        }
        return;
      }
      case 'ring': {
        const q = easeOut(Math.min(1, t / 20));
        const thick = t < 8 ? 3 : t < 16 ? 2 : 1;
        for (let i = 0; i < 720; i++) {
          const a = (i * Math.PI) / 360;
          box(
            e.x + Math.cos(a) * (14 + q * 120),
            FLOOR + 1 + Math.sin(a) * (2 + q * 6),
            thick,
            thick > 1 ? 2 : 1,
            t < 8 ? LIGHT : GLOW,
          );
        }
        return;
      }
      case 'quake': {
        if (t >= e.ticks || t <= 1) return;
        const front = (t / 22) * 300;
        for (const side of [-1, 1]) {
          for (let i = 0; i < 34; i++) {
            const away = front - i;
            if (away < 2) break;
            const height =
              i < 4 ? [9, 16, 20, 22][i]! : 22 * (1 - (i - 4) / 30) ** 1.7;
            const h =
              Math.round(height * (t < 5 ? 0.7 : 1)) + ((i * 7 + t) % 3);
            if (h < 1) continue;
            const x = e.x + side * away;
            box(x, FLOOR + 3 - h, 1, h, GLOW);
            box(x, FLOOR + 3 - h, 1, Math.min(h, i < 8 ? 7 : 3), LIGHT);
            if (h > 8) box(x, FLOOR + 1, 1, 2, '#c98418');
          }
        }
        return;
      }
      case 'burst': {
        const q = easeOut(Math.min(1, t / 16));
        const thick = Math.round(9 * (t < 4 ? 1 : 1 - (t - 4) / 16));
        if (thick < 1) return;
        for (let i = 0; i < 9; i++) {
          const a = (Math.PI * (i + 0.5)) / 9;
          const l = (i % 2 ? 46 : 68) * q;
          for (let k = Math.round(l * (t < 4 ? 0.1 : 0.55)); k < l; k++) {
            const w = Math.max(1, Math.round(thick * (1 - k / l)));
            box(
              e.x + Math.cos(a) * k - w / 2,
              FLOOR - 4 - Math.sin(a) * k * 0.9 - w / 2,
              w,
              w,
              i % 2 ? GLOW : LIGHT,
            );
          }
        }
        return;
      }
      case 'chips': {
        if (t <= 2 || (t > e.life - 16 && (t >> 2) % 2)) return;
        for (let i = 0; i < 12; i++) {
          const vx = (i - 5.5) * 0.62 + ((i % 3) - 1) * 0.3;
          const vy = 3.1 + ((i * 5) % 7) * 0.34;
          const y = Math.min(FLOOR + 1, FLOOR - 4 - vy * t + 0.13 * t * t);
          const x = e.x + vx * Math.min(t, (vy + 0.3) / 0.13);
          const r = i % 3 ? 2 : 3;
          box(x - 1, y - 1, r + 2, r + 2, INK);
          box(x, y, r, r, DUST[1]);
        }
        return;
      }
      case 'crack': {
        if (t > e.life - 24 && (t >> 2) % 2) return;
        const grown = Math.min(1, t / 6);
        for (const [side, points] of CRACKS) {
          for (let i = 1; i < points.length; i++) {
            if (i / points.length > grown) break;
            const [ax, ay] = points[i - 1]!;
            const [bx, by] = points[i]!;
            const thick = i < 3 ? 2 : 1;
            line(
              e.x + side * ax,
              FLOOR + ay,
              e.x + side * bx,
              FLOOR + by,
              (x, y) => {
                box(x, y, 2, thick, INK);
                box(x, y + thick, 1, 1, DUST[0]);
              },
            );
          }
        }
        return;
      }
      case 'shade': {
        const w = Math.min(62, 6 + t * 1.3);
        oval(e.x, w, 0.5);
        oval(e.x, w * 0.6, 0.4);
      }
    }
  };

  /** The room in its light. A spot is the brighter room again, in a hard-edged cone */
  const backdrop = ({ dark, spot }: Arena) => {
    ctx.drawImage(roomAt(dark), 0, 0);
    if (!spot || !dark) return;
    const x = spot.base + spot.dir * (spot.x + 34);
    const strip = (
      from: HTMLCanvasElement,
      y: number,
      w: number,
      h: number,
    ) => {
      const l = Math.max(0, x - w);
      const r = Math.min(W, x + w);
      ctx.drawImage(from, l, y, r - l, h, l, y, r - l, h);
    };
    for (let y = 0; y < H; y += 3)
      strip(
        roomAt(dark - 2),
        y,
        Math.round(20 + Math.min(y, FLOOR - 4) * 0.24),
        Math.min(3, H - y),
      );
    for (const [y, q] of OVAL)
      strip(roomAt(dark - 3), FLOOR - y, Math.round(64 * q), 1);
  };

  const paint = (arena: Arena) => {
    backdrop(arena);
    const [left, right] = arena.fighters;
    shadow(left);
    shadow(right);
    for (const e of arena.effects) if (UNDER.has(e.kind)) effect(e);
    const leftOver =
      arena.front === left || (!arena.front && left.doing === 'attack');
    for (const f of leftOver ? [right, left] : [left, right]) person(arena, f);
    for (const e of arena.effects) if (!UNDER.has(e.kind)) effect(e);
  };

  return { canvas, paint };
};
