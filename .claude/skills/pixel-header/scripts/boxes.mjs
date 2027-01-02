// Draw a coordinate grid, and a note's hotspots, over its snapped scene.
//
//   node .claude/skills/pixel-header/scripts/boxes.mjs <native.png> <out.png>
//     [--note index.mdx] [--step N]
//
// The scene is enlarged 4x, with a line every `--step` (20) native pixels and
// the coordinate at every second one. `--note` draws the `hotspots` of that
// note's frontmatter, numbered in their order.

import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { sharp } from './sharp.mjs';

const SCALE = 4;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    note: { type: 'string' },
    step: { type: 'string', default: '20' },
  },
});
const [src, out] = positionals;
const step = Number(values.step);
if (!src || !out || !Number.isInteger(step) || step < 1) {
  console.error(
    'Usage: boxes.mjs <native.png> <out.png> [--note index.mdx] [--step N]',
  );
  process.exit(1);
}

const { width: w, height: h } = await sharp(src).metadata();

const spots = [];
if (values.note) {
  const [, frontmatter = ''] = (await readFile(values.note, 'utf8')).split(
    /^---$/m,
  );
  const entry =
    /^\s*- name: (.+)\n(?:(?!\s*- name:).*\n)*?\s*at: \[([\d\s,]+)\]/gm;
  for (const [, name, at] of frontmatter.matchAll(entry))
    spots.push({ name, at: at.split(',').map(Number) });
  if (!spots.length) {
    console.error(`No hotspots found in ${values.note}`);
    process.exit(1);
  }
}

const text = (x, y, size, colour, value) =>
  `<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" fill="${colour}" stroke="#000" stroke-width="3" paint-order="stroke">${value}</text>`;

const svg = [];
for (let x = step; x < w; x += step) {
  svg.push(
    `<path d="M${x * SCALE} 0V${h * SCALE}" stroke="#f00" stroke-opacity="0.45"/>`,
  );
  if ((x / step) % 2 === 0) svg.push(text(x * SCALE + 3, 13, 12, '#fff', x));
}
for (let y = step; y < h; y += step) {
  svg.push(
    `<path d="M0 ${y * SCALE}H${w * SCALE}" stroke="#f00" stroke-opacity="0.45"/>`,
  );
  if ((y / step) % 2 === 0) svg.push(text(3, y * SCALE - 3, 12, '#fff', y));
}
spots.forEach(({ at: [x, y, bw, bh] }, i) => {
  svg.push(
    `<rect x="${x * SCALE}" y="${y * SCALE}" width="${bw * SCALE}" height="${bh * SCALE}" fill="none" stroke="#0ff" stroke-width="2"/>`,
    text(x * SCALE + 4, y * SCALE + 18, 16, '#0ff', i + 1),
  );
});

await sharp(src)
  .removeAlpha()
  .resize(w * SCALE, h * SCALE, { kernel: 'nearest' })
  .composite([
    {
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w * SCALE}" height="${h * SCALE}">${svg.join('')}</svg>`,
      ),
    },
  ])
  .png()
  .toFile(out);

let area = 0;
spots.forEach(({ name, at: [x, y, bw, bh] }, i) => {
  area += bw * bh;
  const outside = x + bw > w || y + bh > h ? '  OUTSIDE THE SCENE' : '';
  console.log(`${i + 1} ${name} [${x}, ${y}, ${bw}, ${bh}]${outside}`);
});
if (spots.length)
  console.log(`${((area / (w * h)) * 100).toFixed(1)}% of the scene`);
console.log(`${w}x${h} -> ${out}`);
