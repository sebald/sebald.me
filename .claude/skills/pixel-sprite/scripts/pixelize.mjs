// Turns a painted scene (a smooth render, no pixel grid) into pixel art on
// the stage's own grid: exactly 480 by 270, so one scene pixel is one stage
// pixel, the same size as the cast's. Gemini draws rooms in "pixel art" on a
// grid of its own choosing (about 320 columns) that no prompt moves, so a
// scene is asked for as a painting instead and the grid is set here.
//
//   node .claude/skills/pixel-sprite/scripts/pixelize.mjs <plate> <out.png> \
//     [--colours 32] [--median 5] [--outline 35] [--shade 0.55] [--line 0.2] \
//     [--mode 1] [--despeckle 1] [--saturation 1] [--contrast 1]
//
// The same input and options give the same pixels every time:
//  1. palette: k-means on a fixed sample of the render (k-means++ seeds)
//  2. each cell takes the palette colour most of it is painted in, read from
//     the render smoothed by a median (`--median`) so flats come out clean;
//     a colour at least 35 darker that covers `--line` of the cell wins
//     instead, read from the unsmoothed render, so thin outlines survive
//  3. `--mode` passes of a 3 by 3 majority clean stray pixels out of flats
//  4. outline: a pixel on the dark side of a jump in brightness over
//     `--outline` becomes a darker shade of itself (`--shade`), so shapes get
//     the bold edge hand-drawn pixel art has; saturated colours (bulbs, the
//     duck) are left alone, which would otherwise turn them into rings
//  5. `--despeckle` passes give a pixel unlike all four neighbours its
//     neighbours' majority (jagged single pixels along frames)

import { parseArgs } from 'node:util';

import { sharp } from '../../pixel-header/scripts/sharp.mjs';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    cols: { type: 'string', default: '480' },
    rows: { type: 'string', default: '270' },
    colours: { type: 'string', default: '32' },
    median: { type: 'string', default: '5' },
    outline: { type: 'string', default: '35' },
    shade: { type: 'string', default: '0.55' },
    line: { type: 'string', default: '0.2' },
    mode: { type: 'string', default: '1' },
    despeckle: { type: 'string', default: '1' },
    saturation: { type: 'string', default: '1' },
    contrast: { type: 'string', default: '1' },
  },
});
const [input, output] = positionals;
if (!input || !output) {
  console.error('usage: pixelize.mjs <plate> <out.png> [options]');
  process.exit(1);
}
const o = Object.fromEntries(
  Object.entries(values).map(([k, v]) => [k, Number(v)]),
);
const { cols, rows } = o;

/** The render with saturation and contrast applied, smoothed by `median` */
const read = async median => {
  let img = sharp(input).removeAlpha();
  if (median) img = img.median(median);
  if (o.saturation !== 1) img = img.modulate({ saturation: o.saturation });
  if (o.contrast !== 1) img = img.linear(o.contrast, 128 * (1 - o.contrast));
  return img.raw().toBuffer({ resolveWithObject: true });
};
const { data, info } = await read(o.median);
const raw = o.median ? (await read(0)).data : data;
const W = info.width;
const H = info.height;

/** Colour distance, weighted roughly by how the eye sees each channel */
const d2 = (a, b) =>
  2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
const lum = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];

// 1. palette
const sample = [];
for (let i = 0; i < W * H; i += 37)
  sample.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]);
let cent = [sample[0]];
while (cent.length < o.colours) {
  let best = -1;
  let bi = 0;
  for (let j = 0; j < sample.length; j += 3) {
    const m = Math.min(...cent.map(c => d2(c, sample[j])));
    if (m > best) [best, bi] = [m, j];
  }
  cent.push(sample[bi]);
}
for (let it = 0; it < 15; it++) {
  const acc = cent.map(() => [0, 0, 0, 0]);
  for (const s of sample) {
    let bi = 0;
    let bd = Infinity;
    cent.forEach((c, i) => {
      const d = d2(c, s);
      if (d < bd) [bd, bi] = [d, i];
    });
    acc[bi][0] += s[0];
    acc[bi][1] += s[1];
    acc[bi][2] += s[2];
    acc[bi][3]++;
  }
  cent = acc.map((a, i) =>
    a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3]] : cent[i],
  );
}
cent = cent.map(c => c.map(Math.round));
const near = p => {
  let bi = 0;
  let bd = Infinity;
  cent.forEach((c, i) => {
    const d = d2(c, p);
    if (d < bd) [bd, bi] = [d, i];
  });
  return bi;
};
const cache = new Map();
const colourAt = (buf, i) => {
  const key = (buf[i] << 16) | (buf[i + 1] << 8) | buf[i + 2];
  let n = cache.get(key);
  if (n === undefined) {
    n = near([buf[i], buf[i + 1], buf[i + 2]]);
    cache.set(key, n);
  }
  return n;
};

// 2. cells
const idx = new Int32Array(cols * rows);
const votesIn = (buf, x, y) => {
  const votes = new Map();
  let total = 0;
  const x0 = Math.floor((x * W) / cols);
  const x1 = Math.ceil(((x + 1) * W) / cols);
  const y0 = Math.floor((y * H) / rows);
  const y1 = Math.ceil(((y + 1) * H) / rows);
  for (let yy = y0; yy < y1; yy++)
    for (let xx = x0; xx < x1; xx++) {
      const n = colourAt(buf, (yy * W + xx) * 3);
      votes.set(n, (votes.get(n) || 0) + 1);
      total++;
    }
  return { votes, total };
};
for (let y = 0; y < rows; y++)
  for (let x = 0; x < cols; x++) {
    const { votes } = votesIn(data, x, y);
    let bi = 0;
    let bv = -1;
    for (const [n, v] of votes) if (v > bv) [bv, bi] = [v, n];
    if (o.line) {
      const lines = votesIn(raw, x, y);
      for (const [n, v] of lines.votes)
        if (v / lines.total >= o.line && lum(cent[n]) < lum(cent[bi]) - 35)
          bi = n;
    }
    idx[y * cols + x] = bi;
  }

const at = (x, y) =>
  idx[
    Math.min(rows - 1, Math.max(0, y)) * cols +
      Math.min(cols - 1, Math.max(0, x))
  ];
const neighbours8 = (x, y) => {
  const v = new Map();
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if (dx || dy)
        v.set(at(x + dx, y + dy), (v.get(at(x + dx, y + dy)) || 0) + 1);
  return v;
};
const majority = v => {
  let bk = -1;
  let bv = 0;
  for (const [k, m] of v) if (m > bv) [bv, bk] = [m, k];
  return [bk, bv];
};

// 3. majority passes: a pixel that only 2 of its 8 neighbours share takes
// their majority when that holds at least 5
for (let p = 0; p < o.mode; p++) {
  const next = new Int32Array(idx);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const v = neighbours8(x, y);
      if ((v.get(at(x, y)) || 0) >= 2) continue;
      const [bk, bv] = majority(v);
      if (bv >= 5) next[y * cols + x] = bk;
    }
  idx.set(next);
}

// 4. outline
if (o.outline) {
  const next = new Int32Array(idx);
  const shadeOf = cent.map(c => near(c.map(v => v * o.shade)));
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const c = cent[at(x, y)];
      const hi = Math.max(...c);
      if (hi && (hi - Math.min(...c)) / hi > 0.45) continue;
      const l = lum(c);
      const sides = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      if (sides.some(n => lum(cent[n]) - l > o.outline))
        next[y * cols + x] = shadeOf[at(x, y)];
    }
  idx.set(next);
}

// 5. despeckle
for (let p = 0; p < o.despeckle; p++) {
  const next = new Int32Array(idx);
  for (let y = 1; y < rows - 1; y++)
    for (let x = 1; x < cols - 1; x++) {
      const c = at(x, y);
      if ([at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].includes(c))
        continue;
      next[y * cols + x] = majority(neighbours8(x, y))[0];
    }
  idx.set(next);
}

const buf = Buffer.alloc(cols * rows * 3);
idx.forEach((n, i) => buf.set(cent[n], i * 3));
await sharp(buf, { raw: { width: cols, height: rows, channels: 3 } })
  .png()
  .toFile(output);
console.log(`${W}x${H} -> ${output} (${cols}x${rows}, ${o.colours} colours)`);
