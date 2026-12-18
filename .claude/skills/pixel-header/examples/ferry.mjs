// Header loop of "Freedom of Choice Is a Loan" (a ferry toll house at dusk).
// The river's streaks slide back and forth, the toll house window and the lit
// house across the water breathe (its reflection wavers with the river), and
// fireflies drift and blink over the reeds. Coordinates are native pixels of
// that scene (grid 8.5, 5:2 crop, 319x128).
//
//   node .claude/skills/pixel-header/examples/ferry.mjs \
//     content/notes/2026-12-20-freedom-of-choice-is-a-loan/native.png \
//     content/notes/2026-12-20-freedom-of-choice-is-a-loan
import {
  hash,
  loadScene,
  lum,
  mix,
  scale,
  writeLoop,
} from '../scripts/loop.mjs';

const [src, outDir] = process.argv.slice(2);
const FRAMES = 96;
const DELAY = 125;
const TAU = Math.PI * 2;

const scene = await loadScene(src);
const { base, W, H, rgb, setPx } = scene;

// Clean plate
// ---------------
const plate = Buffer.from(base);

// The fireflies baked into the image, with their one-pixel halo
const BAKED = [
  [276, 88],
  [313, 91],
  [252, 105],
  [309, 98],
];
for (const [x, y] of BAKED)
  for (let yy = y - 2; yy <= y + 2; yy++)
    for (let xx = x - 2; xx <= x + 2; xx++) {
      if (xx >= W || yy >= H) continue;
      const out = rgb(base, x - 3, yy);
      if (lum(rgb(base, xx, yy)) > lum(out) + 4) setPx(plate, xx, yy, out);
    }

// River
// ---------------
// Every water pixel takes its colour from a pixel a little to the left or
// right on the same row; the offset swings with a slow wave that runs down
// the rows, so the streaks slide without travelling anywhere.
const RIVER = { x0: 72, x1: 318, y0: 58, y1: 120 };
const isWater = c =>
  c[2] >= c[0] + 8 && c[2] >= c[1] - 6 && lum(c) > 70 && lum(c) < 150;
const water = new Uint8Array(W * H);
for (let y = RIVER.y0; y <= RIVER.y1; y++)
  for (let x = RIVER.x0; x <= RIVER.x1; x++)
    if (isWater(rgb(plate, x, y))) water[y * W + x] = 1;

// The house's reflection: warm pixels on the water below it
const REFLECT = scene.collect(
  { x0: 136, y0: 64, x1: 156, y1: 76 },
  c => c[0] > 140 && c[0] > c[2] + 30,
);
const isRefl = new Set(REFLECT.map(([x, y]) => y * W + x));

const drawRiver = (b, t) => {
  for (let y = RIVER.y0; y <= RIVER.y1; y++) {
    const off = Math.round(1.4 * Math.sin((t / FRAMES) * TAU * 2 + y * 0.55));
    if (!off) continue;
    for (let x = RIVER.x0; x <= RIVER.x1; x++) {
      if (!water[y * W + x]) continue;
      const sx = x + off;
      if (sx < 0 || sx >= W || !water[y * W + sx]) continue;
      setPx(b, x, y, rgb(plate, sx, y));
    }
  }
  // The reflection wavers row by row, a beat behind the river
  const glow = houseGlow(t);
  for (const [x, y, c] of REFLECT) {
    const off = Math.round(Math.sin((t / FRAMES) * TAU * 4 + y * 1.3));
    const nx = x + off;
    if (!off) {
      setPx(b, x, y, scale(c, glow));
      continue;
    }
    if (!isRefl.has(y * W + nx - off * 2))
      setPx(b, x, y, rgb(plate, x - off * 3, y));
    setPx(b, nx, y, scale(c, glow));
  }
};

// Lights
// ---------------
const WINDOW = scene.collect(
  { x0: 12, y0: 28, x1: 62, y1: 92 },
  c => c[0] > 150 && c[0] > c[2] + 50,
);
const HOUSE = scene.collect(
  { x0: 138, y0: 44, x1: 152, y1: 54 },
  c => c[0] > 180 && c[0] > c[2] + 50,
);
const lampAt = (t, seed, period) => {
  const step = Math.floor(t / period);
  return (
    0.93 + 0.07 * hash(step, seed) + 0.025 * Math.sin((t / FRAMES) * TAU * 3)
  );
};
const houseGlow = t => lampAt(t, 72, 4);
const drawLights = (b, t) => {
  const f = lampAt(t, 71, 3);
  for (const [x, y, c] of WINDOW) setPx(b, x, y, scale(c, f));
  const g = houseGlow(t);
  for (const [x, y, c] of HOUSE) setPx(b, x, y, scale(c, g));
};

// Fireflies
// ---------------
// Each drifts on a small closed loop (whole cycles per loop, no seam) and
// glows for part of it: core, then core with halo, then a dim pixel.
const CORE = [252, 242, 126];
const HALO = [120, 127, 133];
const FLIES = [
  { x: 276, y: 88 },
  { x: 252, y: 104 },
  { x: 309, y: 97 },
  { x: 290, y: 80 },
  { x: 236, y: 94 },
  { x: 300, y: 108 },
  { x: 264, y: 76 },
  { x: 222, y: 108 },
];
const drawFlies = (b, t) => {
  FLIES.forEach((f, n) => {
    const p = (t / FRAMES) * TAU;
    const x =
      f.x + Math.round(3 * Math.sin(p * (1 + (n % 2)) + hash(n, 81) * 6));
    const y =
      f.y + Math.round(2 * Math.sin(p * (2 - (n % 2)) + hash(n, 82) * 6));
    if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1) return;
    const v = Math.sin(p * (1 + (n % 3 === 0)) + hash(n, 83) * 6);
    if (v < -0.1) return;
    if (v < 0.35) return setPx(b, x, y, mix(rgb(b, x, y), CORE, 0.45));
    setPx(b, x, y, CORE);
    if (v > 0.6)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        setPx(b, x + dx, y + dy, mix(rgb(b, x + dx, y + dy), HALO, 0.6));
  });
};

console.log(
  `water ${water.reduce((a, v) => a + v, 0)}, reflection ${REFLECT.length}, window ${WINDOW.length}, house ${HOUSE.length}`,
);

const frames = Array.from({ length: FRAMES }, (_, t) => {
  const f = Buffer.from(plate);
  drawRiver(f, t);
  drawLights(f, t);
  drawFlies(f, t);
  return f;
});
await writeLoop({ scene, frames, delay: DELAY, outDir });
