// Export the still that travels inside a note's HTML, shown until the scene has
// loaded.
//
//   node .claude/skills/pixel-header/scripts/still.mjs <note-dir> [...]
//
// Writes `<note-dir>/still.webp`: frame 0 of `scene.webp` at its full size, so
// the browser scales both alike and the scene takes over without a visible
// change. Over `MAX_BYTES` the closest colours are merged until it fits.

import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { sharp } from './sharp.mjs';

// What a note may weigh more for it. Base64 adds a third, compression takes
// that off again
const MAX_BYTES = 35_000;
const STEP = 8;

const dirs = process.argv.slice(2);
if (!dirs.length) {
  console.error('Usage: still.mjs <note-dir> [...]');
  process.exit(1);
}

const countColours = pixels => {
  const counts = new Map();
  for (let i = 0; i < pixels.length; i += 3) {
    const colour = pixels.readUIntBE(i, 3);
    counts.set(colour, (counts.get(colour) ?? 0) + 1);
  }
  return [...counts].map(([colour, n]) => ({
    n,
    mean: [colour >> 16, (colour >> 8) & 255, colour & 255],
    members: [colour],
  }));
};

// Ward's method: join the two groups whose join changes the picture least
const mergeClosest = groups => {
  let best = { cost: Infinity };
  groups.forEach((a, i) => {
    for (let j = i + 1; j < groups.length; j++) {
      const b = groups[j];
      const distance = a.mean.reduce(
        (sum, v, c) => sum + (v - b.mean[c]) ** 2,
        0,
      );
      const cost = ((a.n * b.n) / (a.n + b.n)) * distance;
      if (cost < best.cost) best = { cost, i, j };
    }
  });
  const [a, b] = [groups[best.i], groups[best.j]];
  const n = a.n + b.n;
  groups[best.i] = {
    n,
    mean: a.mean.map((v, c) => (v * a.n + b.mean[c] * b.n) / n),
    members: [...a.members, ...b.members],
  };
  groups.splice(best.j, 1);
};

const recolour = (pixels, groups) => {
  const colours = new Map(
    groups.flatMap(({ mean, members }) => {
      const [r, g, b] = mean.map(Math.round);
      return members.map(member => [member, (r << 16) | (g << 8) | b]);
    }),
  );
  const out = Buffer.alloc(pixels.length);
  for (let i = 0; i < pixels.length; i += 3)
    out.writeUIntBE(colours.get(pixels.readUIntBE(i, 3)), i, 3);
  return out;
};

const exportStill = async dir => {
  const { data, info } = await sharp(join(dir, 'scene.webp'), { page: 0 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const encode = pixels =>
    sharp(pixels, { raw: { width, height, channels } })
      .webp({ lossless: true, quality: 100, effort: 6 })
      .toBuffer();

  const groups = countColours(data);
  const all = groups.length;
  let still = await encode(data);
  while (still.length > MAX_BYTES && groups.length > STEP) {
    for (let i = 0; i < STEP; i++) mergeClosest(groups);
    still = await encode(recolour(data, groups));
  }
  const out = join(dir, 'still.webp');
  await writeFile(out, still);
  console.log(`${out}: ${still.length} bytes, ${groups.length}/${all} colours`);
};

await Promise.all(dirs.map(exportStill));
