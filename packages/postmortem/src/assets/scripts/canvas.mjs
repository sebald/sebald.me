// The guide canvas a tile sheet is painted on: square outlines on a
// transparent 16:9 image the size Nano Banana 3 renders (2720 by 1530), one
// square per piece. Gemini paints one piece into each square, and `tiles.mjs`
// cuts the same squares out of the render, so every piece of a sheet shares
// one scale and one light.
//
//   node packages/postmortem/src/assets/scripts/canvas.mjs <sheet> <out.png>

import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { SHEETS, squares } from './layout.mjs';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const [name, out] = process.argv.slice(2);
const sheet = SHEETS[name];
if (!sheet || !out) {
  console.error(
    `usage: canvas.mjs <${Object.keys(SHEETS).join('|')}> <out.png>`,
  );
  process.exit(1);
}

const LINE = 4;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheet.width}" height="${sheet.height}">
${squares(sheet)
  .map(
    ({ x, y, width, height }) =>
      `<rect x="${x + LINE / 2}" y="${y + LINE / 2}" width="${width - LINE}" height="${height - LINE}" fill="none" stroke="#b8bcc4" stroke-width="${LINE}"/>`,
  )
  .join('\n')}
</svg>`;

writeFileSync(out, await sharp(Buffer.from(svg)).png().toBuffer());
console.log(`${out}: ${squares(sheet).length} squares`);
