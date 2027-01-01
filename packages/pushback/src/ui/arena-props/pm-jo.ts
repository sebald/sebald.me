import { ARENA } from '../../lib/arena/cast';
import { GLOW, INK, LIGHT, type MakeProps, canvasOf, lazy } from './kit';

const { height: H, floor: FLOOR } = ARENA;

/** The wave's notes, from lit to deep in its shade */
const WAVE_NOTES = [
  ['#ffe787', '#ffd84f', '#ecaa34', '#c07a26', '#8a4f22'],
  ['#ffa66b', '#ff7b3d', '#c9512a', '#96361f', '#66231c'],
  ['#ff86b8', '#e8468f', '#a82c6c', '#7a1f55', '#541742'],
  ['#7fdfe8', '#35b8d0', '#22809c', '#1b5c78', '#163f58'],
] as const;

const parseRgb = (hex: string): readonly [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const INK_RGB = parseRgb(INK);
const LIGHT_RGB = parseRgb(LIGHT);
const WAVE_RGB = WAVE_NOTES.map(ramp => ramp.map(parseRgb));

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
  const image = ctx.createImageData(w, h);
  const { data } = image;
  for (let y = 0; y < h; y++) {
    const dstRow = (h - 1 - y) * w;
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
      const rgb = edge
        ? INK_RGB
        : crest
          ? LIGHT_RGB
          : cell === NONE
            ? WAVE_RGB[0]![tone(x, y)]!
            : WAVE_RGB[cell >> 3]![cell & 7]!;
      const idx = (dstRow + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

export const props: MakeProps = ({ ctx, box, note }) => {
  const waves = {
    small: lazy(() => waveOf(true)),
    big: lazy(() => waveOf(false)),
  };
  return {
    under: {
      wave(e) {
        const picture = (e.small ? waves.small : waves.big)();
        ctx.save();
        ctx.translate(Math.round(e.x), 0);
        ctx.scale(e.d, 1);
        ctx.drawImage(picture, -picture.width, H - picture.height);
        ctx.restore();
      },
    },
    over: {
      note(e) {
        const { t } = e;
        const q = Math.min(1, t / e.life);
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
      },
      leaf(e) {
        const { t } = e;
        const landing = Math.floor((FLOOR - e.y) / 1.45);
        const q = Math.min(t, landing);
        if (t > e.life - 28 && (t >> 2) % 2) return;
        note(
          t >= landing ? 2 : Math.floor(q / 7) % 4,
          e.x + e.d * q * 0.22 + Math.sin(q / 9) * 9,
          Math.min(FLOOR + 1, e.y + q * 1.48),
        );
      },
    },
  };
};
