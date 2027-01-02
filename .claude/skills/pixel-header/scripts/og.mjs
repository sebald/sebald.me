// Export a note's link preview from its snapped scene.
//
//   node .claude/skills/pixel-header/scripts/og.mjs <note-dir> [--x N] [--out FILE]
//
// Writes `<note-dir>/og.webp` (1200x630): the full height of `native.png`,
// cropped to the preview's ratio, centred unless `--x` gives the left edge in
// native pixels.

import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { sharp } from './sharp.mjs';

const WIDTH = 1200;
const HEIGHT = 630;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { x: { type: 'string' }, out: { type: 'string' } },
});
const [dir] = positionals;
if (!dir) {
  console.error('Usage: og.mjs <note-dir> [--x N] [--out FILE]');
  process.exit(1);
}

const src = join(dir, 'native.png');
const out = values.out ?? join(dir, 'og.webp');
const { width: w, height: h } = await sharp(src).metadata();
const width = Math.min(w, Math.round((h * WIDTH) / HEIGHT));
const left = values.x === undefined ? (w - width) >> 1 : Number(values.x);
if (!Number.isInteger(left) || left < 0 || left + width > w) {
  console.error(`--x must be a whole number from 0 to ${w - width}`);
  process.exit(1);
}

// Past the target with hard edges first, so the last step only scales down
const scale = Math.ceil(WIDTH / width) + 1;
const large = await sharp(src)
  .removeAlpha()
  .extract({ left, top: 0, width, height: h })
  .resize(width * scale, h * scale, { kernel: 'nearest' })
  .png()
  .toBuffer();
await sharp(large)
  .resize(WIDTH, HEIGHT, { fit: 'fill' })
  .webp({ quality: 90, effort: 6 })
  .toFile(out);

console.log(`${width}x${h} from x ${left} of ${w}x${h} -> ${out}`);
