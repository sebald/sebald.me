import { type Arena, type Fighter, drawingOf } from '../lib/arena/arena';
import { ARENA, type ArenaId } from '../lib/arena/cast';
import type { Effect } from '../lib/arena/effects';
import { DIM } from '../lib/arena/light';
import { LIPS, mouthOf } from '../lib/arena/mouths';
import { easeOut, pointOf } from '../lib/arena/steps';
import type { SceneId } from '../lib/characters';
import {
  type Effects,
  GLOW,
  INK,
  type Kit,
  LIGHT,
  type MakeProps,
  NOTES,
  bakeArt,
  canvasOf,
  lazy,
} from './arena-props/kit';
import { drawBreath } from './draw';

interface ArenaArt {
  scene: SceneId;
  room: HTMLImageElement;
  people: ReadonlyMap<ArenaId, { sheet: HTMLImageElement; props: MakeProps }>;
}

const { width: W, height: H, floor: FLOOR } = ARENA;

/** Each room's own dust, and its lit top */
const DUST: Record<SceneId, readonly [string, string]> = {
  floor: ['#e6b88f', '#fbe0bd'],
  meeting: ['#6fa9ac', '#a9d3cc'],
  studio: ['#d9b488', '#f8e2c0'],
  office: ['#4b4350', '#84684c'],
};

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

const dimmed = (room: HTMLImageElement, tone: readonly number[]) => {
  const { canvas, ctx } = canvasOf(W, H, true);
  ctx.drawImage(room, 0, 0);
  const image = ctx.getImageData(0, 0, W, H);
  for (let i = 0; i < image.data.length; i += 4)
    for (let c = 0; c < 3; c++)
      image.data[i + c] = Math.round(image.data[i + c]! * tone[c]!);
  ctx.putImageData(image, 0, 0);
  return canvas;
};

const STAR = ['..y..', '..y..', 'yywyy', '.ywy.', '.y.y.'];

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

export interface ArenaPainter {
  canvas: HTMLCanvasElement;
  paint: (arena: Arena) => void;
}

/**
 * Paints the arena on a canvas of its own size, one canvas pixel an art
 * pixel. Whole drawings and flat blocks at whole pixels only, so nothing
 * is blended
 */
export const createArenaPainter = ({
  scene,
  room,
  people,
}: ArenaArt): ArenaPainter => {
  const { canvas, ctx } = canvasOf(W, H);
  const rooms = DIM.map((tone, i) =>
    i === 0 ? () => room : lazy(() => dimmed(room, tone)),
  );
  const roomAt = (dark: number): HTMLCanvasElement | HTMLImageElement =>
    rooms[Math.max(0, dark)]!();
  const dusty = DUST[scene];

  const box: Kit['box'] = (x, y, w, h, colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  const stamp: Kit['stamp'] = (sprite, x, y) => {
    ctx.drawImage(
      sprite,
      Math.round(x) - ((sprite.width - 2) >> 1) - 1,
      Math.round(y) - ((sprite.height - 2) >> 1) - 1,
    );
  };

  const art: Kit['art'] = (rows, x, y, c) => {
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

  const noteCache = new Map<string, HTMLCanvasElement>();
  const note: Kit['note'] = (fold, x, y, colour = 0) => {
    const [paper, shade] = typeof colour === 'number' ? NOTES[colour]! : colour;
    const key = `${fold}:${paper}:${shade}`;
    let sprite = noteCache.get(key);
    if (!sprite) {
      sprite = bakeArt(NOTE[fold]!, { y: paper, o: shade });
      noteCache.set(key, sprite);
    }
    stamp(sprite, x, y);
  };
  const noteReadSprite = lazy(() =>
    bakeArt(NOTE_READ, { y: NOTES[0][0], o: NOTES[0][1], k: '#a8701c' }),
  );
  const starSprite = lazy(() => bakeArt(STAR, { y: '#ffd23f', w: '#fff6cf' }));

  const line: Kit['line'] = (x0, y0, x1, y1, dot) => {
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
        i,
      );
  };

  const SHADOW_COLOURS = new Map<number, string>([
    [0.34, 'rgba(30,24,56,0.34)'],
    [0.4, 'rgba(30,24,56,0.4)'],
    [0.48, 'rgba(30,24,56,0.48)'],
    [0.5, 'rgba(30,24,56,0.5)'],
  ]);

  const oval = (x: number, w: number, strength: number) => {
    ctx.fillStyle =
      SHADOW_COLOURS.get(strength) ?? `rgba(30,24,56,${strength})`;
    for (const [y, q] of OVAL)
      ctx.fillRect(Math.round(x - w * q), FLOOR - y, Math.round(w * q * 2), 1);
  };

  // Its post is not in the middle of its picture: turned round it stands
  // elsewhere, and has to be where the one they sit in is
  const chairAt = ({ base, dir, chair }: Fighter) =>
    base + dir * ((chair?.x ?? 0) + (chair?.turned ? -2 : 4));

  const shadow = (f: Fighter) => {
    if (f.hidden || f.below || f.y > 110 || f.x < -200) return;
    const l = pointOf(f, 4, 0)[0];
    const r = pointOf(f, drawingOf(f).width - 4, 0)[0];
    const w = Math.min(Math.abs(r - l) / 2, 48);
    oval(
      (l + r) / 2,
      Math.max(18, Math.round(w - f.y / 3)),
      f.y > 6 ? 0.34 : 0.48,
    );
    if (f.chair) oval(chairAt(f), 20, 0.4);
  };

  const disc: Kit['disc'] = (x, y, r, colour) => {
    ctx.fillStyle = colour;
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j));
      if (w) ctx.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
    }
  };

  const sheetOf = (id: ArenaId) => people.get(id)!.sheet;
  const kit: Kit = {
    ctx,
    scene,
    box,
    art,
    stamp,
    note,
    line,
    disc,
    sheetOf,
  };
  const props = [...people.values()].map(p => p.props(kit, p.sheet));

  const person = (arena: Arena, f: Fighter) => {
    if (f.hidden) return;
    const dye = f.dyed && props.find(own => own.dye)?.dye;
    const sheet = dye ? dye(f) : sheetOf(f.actor.id);
    const at = (by: number) => f.base + f.dir * (f.x + by);
    const shake =
      arena.shaken === f && arena.frozen > 0
        ? (arena.frozen >> 1) % 2
          ? 1
          : -1
        : 0;
    const d = drawingOf(f);
    if (f.chair && !f.below)
      for (const { chair } of props) chair?.(chairAt(f), f, sheet);
    for (const { instead } of props) {
      const picture = instead?.(f);
      if (!picture) continue;
      const half = picture.width / 2;
      ctx.save();
      ctx.translate(at(half - 1 - d.anchor), 0);
      ctx.scale(f.dir, 1);
      ctx.drawImage(picture, -half, FLOOR - f.y - picture.height);
      ctx.restore();
      return;
    }
    const anchor = f.flip ? d.turn : d.anchor;
    ctx.save();
    if (f.below) {
      ctx.beginPath();
      ctx.rect(0, 0, W, FLOOR + 3);
      ctx.clip();
    }
    ctx.translate(
      at(f.flip ? d.turn - d.anchor : 0) + shake,
      FLOOR - f.y + d.down,
    );
    ctx.scale(f.dir * (f.flip ? -1 : 1), 1);
    drawBreath(d, f.sink, (top, rows, lower) =>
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
      ),
    );
    if (f.mouth && !dye) {
      const { colours } = LIPS[f.actor.id];
      for (const [y, x, pixels] of mouthOf(f.actor.id, f.drawing, f.mouth)) {
        const py = y - d.height + f.sink;
        for (let i = 0; i < pixels.length; i++) {
          ctx.fillStyle = colours[pixels[i]!]!;
          ctx.fillRect(x + i - anchor, py, 1, 1);
        }
      }
    }
    ctx.restore();
    if (f.stuck) {
      const [x, y] = pointOf(f, ...f.actor.face);
      stamp(noteReadSprite(), x + shake, y);
    }
  };

  const common: { under: Effects; over: Effects } = {
    under: {
      dust(e) {
        const { t } = e;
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
          box(x - s, y, s * 2, s, dusty[0]);
          box(x - s + 1, y - 1, Math.max(1, s * 2 - 2), 1, dusty[1]);
        }
      },
      swing(e) {
        const { t } = e;
        const fast = t < 3;
        const from = fast ? 3.8 : 4.9;
        const rings: readonly (readonly [number, string])[] = fast
          ? [
              [13, GLOW],
              [7, LIGHT],
            ]
          : [[t < 5 ? 6 : 3, '#ffd98a']];
        for (const [w, colour] of rings) {
          ctx.fillStyle = colour;
          for (let i = 0; i <= 120; i++) {
            const q = i / 120;
            const a = from + (6.1 - from) * q;
            const k = Math.round(
              w *
                Math.sin(Math.min(1, q * 1.12) * 1.57) *
                (q > 0.93 ? (1 - q) / 0.07 : 1),
            );
            if (k > 0)
              ctx.fillRect(
                Math.round(e.x + e.d * Math.cos(a) * 58 - k / 2),
                Math.round(e.y + Math.sin(a) * 48 - k / 2),
                k,
                k,
              );
          }
        }
      },
      ring(e) {
        const { t } = e;
        const q = easeOut(Math.min(1, t / 20));
        const thick = t < 8 ? 3 : t < 16 ? 2 : 1;
        const h = thick > 1 ? 2 : 1;
        const rx = 14 + q * 120;
        const ry = 2 + q * 6;
        ctx.fillStyle = t < 8 ? LIGHT : GLOW;
        let lastX = Number.NaN;
        let lastY = Number.NaN;
        for (let i = 0; i < 720; i++) {
          const a = (i * Math.PI) / 360;
          const x = Math.round(e.x + Math.cos(a) * rx);
          const y = Math.round(FLOOR + 1 + Math.sin(a) * ry);
          if (x === lastX && y === lastY) continue;
          lastX = x;
          lastY = y;
          ctx.fillRect(x, y, thick, h);
        }
      },
      crack(e) {
        const { t } = e;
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
                box(x, y + thick, 1, 1, dusty[0]);
              },
            );
          }
        }
      },
      shade(e) {
        const w = Math.min(62, 6 + e.t * 1.3);
        oval(e.x, w, 0.5);
        oval(e.x, w * 0.6, 0.4);
      },
    },
    over: {
      bit(e) {
        const ground = FLOOR + 1 + (e.seed % 4) * 2;
        const y = e.y + e.vy * e.t + (e.gravity * e.t * e.t) / 2;
        const down = e.landedAt !== undefined || (y >= ground && !e.rises);
        if (e.t > e.life - 18 && (e.t >> 2) % 2) return;
        const t = e.landedAt ?? e.t;
        const sway = e.sways && !down ? Math.sin(t / 10 + e.seed) * 9 : 0;
        note(
          down ? 2 : Math.floor((e.t + e.seed * 3) / 5) % 4,
          e.x + e.vx * t + sway,
          down ? ground : y,
          e.colour,
        );
      },
      pop(e) {
        const { t } = e;
        const s = e.big ? 1.5 : e.small ? 0.6 : 1;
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
      },
      tick(e) {
        const { t } = e;
        const r = 3 + (t >> 1);
        for (const [dx, dy] of [
          [0, -1],
          [0.8, -0.7],
          [-0.8, -0.7],
          [1, 0],
          [-1, 0],
        ] as const)
          box(e.x + dx * r, e.y + dy * r, 2, 2, LIGHT);
      },
      sound(e) {
        const { t } = e;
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
      },
      stars(e) {
        const { over: f, t } = e;
        const { width } = drawingOf(f);
        const [x, y] =
          f.drawing === 'h3'
            ? pointOf(f, width * 0.62, 8)
            : pointOf(f, width * 0.55, 6);
        const sprite = starSprite();
        for (let i = 0; i < 3; i++) {
          const a = t / 9 + i * 2.09;
          stamp(sprite, x + Math.cos(a) * 19, y - 8 + Math.sin(a) * 5);
        }
      },
      quake(e) {
        const { t } = e;
        if (t <= 1) return;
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
      },
      burst(e) {
        const { t } = e;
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
      },
      chips(e) {
        const { t } = e;
        if (t <= 2 || (t > e.life - 16 && (t >> 2) % 2)) return;
        for (let i = 0; i < 12; i++) {
          const vx = (i - 5.5) * 0.62 + ((i % 3) - 1) * 0.3;
          const vy = 3.1 + ((i * 5) % 7) * 0.34;
          const y = Math.min(FLOOR + 1, FLOOR - 4 - vy * t + 0.13 * t * t);
          const x = e.x + vx * Math.min(t, (vy + 0.3) / 0.13);
          const r = i % 3 ? 2 : 3;
          box(x - 1, y - 1, r + 2, r + 2, INK);
          box(x, y, r, r, dusty[1]);
        }
      },
    },
  };

  type Painter = ((e: Effect) => void) | undefined;
  const under: Effects = Object.assign(
    common.under,
    ...props.map(own => own.under),
  );
  const over: Effects = Object.assign(
    common.over,
    ...props.map(own => own.over),
  );
  const behind = (e: Effect) =>
    ((e.behind ? over : under)[e.kind] as Painter)?.(e);
  const before = (e: Effect) => {
    if (!e.behind) (over[e.kind] as Painter)?.(e);
  };

  /** The room in its light. A spot is the brighter room again, in a hard-edged cone */
  const backdrop = ({ dark, spot }: Arena) => {
    ctx.drawImage(roomAt(dark), 0, 0);
    if (!spot || !dark) return;
    const x = spot.base + spot.dir * (spot.x + 34);
    ctx.save();
    ctx.beginPath();
    for (let y = 0; y < H; y += 3) {
      const w = Math.round(20 + Math.min(y, FLOOR - 4) * 0.24);
      const l = Math.max(0, x - w);
      const r = Math.min(W, x + w);
      if (r > l) ctx.rect(l, y, r - l, Math.min(3, H - y));
    }
    ctx.clip();
    ctx.drawImage(roomAt(dark - 2), 0, 0);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    for (const [y, q] of OVAL) {
      const w = Math.round(64 * q);
      const l = Math.max(0, x - w);
      const r = Math.min(W, x + w);
      if (r > l) ctx.rect(l, FLOOR - y, r - l, 1);
    }
    ctx.clip();
    ctx.drawImage(roomAt(dark - 3), 0, 0);
    ctx.restore();
  };

  const paint = (arena: Arena) => {
    backdrop(arena);
    const [left, right] = arena.fighters;
    shadow(left);
    shadow(right);
    arena.effects.forEach(behind);
    const leftOver =
      arena.front === left || (!arena.front && left.doing === 'attack');
    if (leftOver) {
      person(arena, right);
      person(arena, left);
    } else {
      person(arena, left);
      person(arena, right);
    }
    arena.effects.forEach(before);
  };

  return { canvas, paint };
};
