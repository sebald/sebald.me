// Recover the native pixel grid of an AI-generated "pixel art" image.
//
//   node .claude/skills/pixel-header/scripts/snap.mjs <image> <out-dir>
//     [--grid N] [--colors N] [--aspect 5/2] [--offset N]
//
// Writes `<out-dir>/native.png` (1 cell = 1 pixel, indexed palette) and
// `<out-dir>/preview.png` (nearest-neighbour 2x of the source size).
// `--aspect` crops the native image to that ratio, centred; `--offset=N` moves
// the crop down (positive) or up (negative) by N native pixels.

import { mkdir } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { sharp } from './sharp.mjs';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    grid: { type: 'string' },
    colors: { type: 'string', default: '64' },
    aspect: { type: 'string' },
    offset: { type: 'string', default: '0' },
  },
});
const [src, outDir] = positionals;
if (!src || !outDir) {
  console.error(
    'Usage: snap.mjs <image> <out-dir> [--grid N] [--colors N] [--aspect 5/2] [--offset N]',
  );
  process.exit(1);
}

// A render with a transparent background (Nano Banana 3, `background:
// transparent`, or "Transparent" in the Gemini app) keeps its alpha: each
// cell becomes fully opaque or fully transparent, by what most of its pixels
// are. The model's alpha is soft along the silhouette (one or two render
// pixels of a 11 px cell), which the vote drops, so the edge stays hard.
const decoded = await sharp(src)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width: w, height: h } = decoded.info;
const rgba = decoded.data;
let alpha = false;
for (let i = 3; i < rgba.length; i += 4)
  if (rgba[i] < 255) {
    alpha = true;
    break;
  }
// Colour channels for the grid search, flattened onto mid grey so that a
// silhouette's edge against the transparent background counts as an edge
// and the colour the model left under alpha 0 does not
const data = Buffer.alloc(w * h * 3);
for (let p = 0; p < w * h; p++) {
  const a = rgba[p * 4 + 3] / 255;
  for (let c = 0; c < 3; c++)
    data[p * 3 + c] = Math.round(rgba[p * 4 + c] * a + 128 * (1 - a));
}
const opaque = (x, y) => rgba[(y * w + x) * 4 + 3] >= 128;
const grey = (x, y) => {
  const i = (y * w + x) * 3;
  return data[i] + data[i + 1] + data[i + 2];
};

// Grid size: autocorrelation of the column gradient profile. Cell edges
// repeat every N pixels, so the profile correlates with itself at lag N.
const profile = new Float64Array(w);
for (let y = 0; y < h; y++)
  for (let x = 1; x < w; x++)
    profile[x] += Math.abs(grey(x, y) - grey(x - 1, y));
const mean = profile.reduce((a, b) => a + b) / w;
const centered = profile.map(v => v - mean);
const scores = [];
for (let k = 2; k <= 12; k++) {
  let s = 0;
  for (let x = 0; x < w - k; x++) s += centered[x] * centered[x + k];
  scores.push([k, s]);
}
const max = Math.max(...scores.map(([, s]) => s));
console.log(
  'grid scores',
  scores.map(([k, s]) => `${k}:${(s / max).toFixed(2)}`).join(' '),
);

const K = values.grid
  ? Number(values.grid)
  : scores.find(([, s]) => s === max)[0];
// A real grid anti-correlates between its multiples, a painterly image
// correlates less and less with distance but never goes negative
const clearGrid = Math.min(...scores.map(([, s]) => s)) < 0;
console.log(`grid ${K}px${values.grid ? ' (given)' : ''}`);
if (!values.grid && !clearGrid)
  console.warn(
    'No clear grid. Check preview.png, try --grid, or regenerate with a stricter prompt.',
  );

// Pitch and phase, to a two-hundredth of a pixel. Gemini's grid is seldom
// a whole number of pixels (a 2752 px render drawn as 240 columns is
// 11.47 px per cell), and a whole-pixel grid drifts a full cell every few
// cells, which smears everything right of the first one. The score is the
// gradient energy on the cell edges; the lag above (or `--grid`, which
// may be fractional) says where to look.
const rows = new Float64Array(h);
for (let y = 1; y < h; y++)
  for (let x = 1; x < w; x++) rows[y] += Math.abs(grey(x, y) - grey(x, y - 1));
const fit = (edges, n, around) => {
  let best = { score: -1, pitch: around, phase: 0 };
  for (let pitch = around - 0.6; pitch <= around + 0.6; pitch += 0.005)
    for (let phase = 0; phase < pitch; phase += 0.25) {
      let s = 0;
      let k = 0;
      for (let e = phase; e < n; e += pitch, k++)
        s += edges[Math.round(e)] ?? 0;
      s /= k;
      if (s > best.score) best = { score: s, pitch, phase };
    }
  return best;
};
const around = values.grid ? Number(values.grid) : K;
const fx = fit(profile, w, around);
const fy = fit(rows, h, around);
const px = Number(fx.pitch.toFixed(3));
const py = Number(fy.pitch.toFixed(3));
const ox = fx.phase;
const oy = fy.phase;

// One colour per cell: the most common colour (bucketed to 4 bits per
// channel), averaged within its bucket. Averaging the whole cell would smear
// one-pixel outlines. The outermost pixel on each side of a cell is left
// out: it is the render's blur between two cells and votes for neither.
const INSET = 1;
const span = (origin, pitch, c) => {
  const from = origin + c * pitch;
  const to = from + pitch;
  const a = Math.ceil(from + INSET);
  const b = Math.floor(to - INSET) - 1;
  return b >= a ? [a, b] : [Math.round(from), Math.round(to) - 1];
};
const cw = Math.floor((w - ox) / px);
const ch = Math.floor((h - oy) / py);
const channels = alpha ? 4 : 3;
const out = Buffer.alloc(cw * ch * channels);
for (let cy = 0; cy < ch; cy++)
  for (let cx = 0; cx < cw; cx++) {
    const buckets = new Map();
    const [y0, y1] = span(oy, py, cy);
    const [x0, x1] = span(ox, px, cx);
    const o = (cy * cw + cx) * channels;
    if (alpha) {
      // Transparent unless most of the cell is opaque; the colour is then
      // voted among the opaque pixels only
      let solid = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) if (opaque(x, y)) solid++;
      if (solid * 2 <= (y1 - y0 + 1) * (x1 - x0 + 1)) continue;
      out[o + 3] = 255;
    }
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (alpha && !opaque(x, y)) continue;
        const i = (y * w + x) * 3;
        const key =
          ((data[i] >> 4) << 8) |
          ((data[i + 1] >> 4) << 4) |
          (data[i + 2] >> 4);
        const b = buckets.get(key) ?? [0, 0, 0, 0];
        b[0]++;
        b[1] += data[i];
        b[2] += data[i + 1];
        b[3] += data[i + 2];
        buckets.set(key, b);
      }
    let best = [0];
    for (const b of buckets.values()) if (b[0] > best[0]) best = b;
    out[o] = best[1] / best[0];
    out[o + 1] = best[2] / best[0];
    out[o + 2] = best[3] / best[0];
  }

// Optional crop to the header's aspect ratio, on whole native pixels
let crop = { left: 0, top: 0, width: cw, height: ch };
if (values.aspect) {
  const [aw, ah] = values.aspect.split('/').map(Number);
  const height = Math.min(ch, Math.round((cw * ah) / aw));
  const width = Math.min(cw, Math.round((height * aw) / ah));
  const top = Math.max(
    0,
    Math.min(
      ch - height,
      Math.round((ch - height) / 2) + Number(values.offset),
    ),
  );
  crop = { left: Math.round((cw - width) / 2), top, width, height };
}

const colours = Number(values.colors);
const native = await sharp(out, { raw: { width: cw, height: ch, channels } })
  .extract(crop)
  .png({ palette: true, colours, dither: 0 })
  .toBuffer();

await mkdir(outDir, { recursive: true });
await sharp(native).toFile(`${outDir}/native.png`);
await sharp(native)
  .resize(Math.round(crop.width * px * 2), Math.round(crop.height * py * 2), {
    kernel: 'nearest',
  })
  .png({ palette: true, colours, dither: 0 })
  .toFile(`${outDir}/preview.png`);

console.log(
  `native ${crop.width}x${crop.height}${alpha ? ' RGBA' : ''}, pitch ${px}x${py}, phase ${ox},${oy}, ${colours} colours -> ${outDir}`,
);
