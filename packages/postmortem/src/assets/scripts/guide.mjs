// Draws the guide canvas for a Gemini render: a plain box of its real size
// for every sprite, light where its top face goes and dark for its front, so
// Gemini paints each piece at the size the board needs.
//   node --import tsx src/assets/scripts/guide.mjs <out.png> <pitch> <row> [<row>]
// A row is sprite names joined by commas, `pitch` the image pixels per art
// pixel: about 10 to 14 for up to eight pieces.
//   … guide.mjs guide.png 13 furniture/chair,furniture/sofa furniture/desk
import { MIN_DENSITY, sizeOf } from '../manifest.ts';
import { sharp } from './image.mjs';

const [out, pitch, ...rows] = process.argv.slice(2);

const WIDTH = 2720;
const HEIGHT = 1530;
const TOP = '#d9dce4';
const FRONT = '#7d8290';
const PLAIN = '#a7acb8';
const LINE = '#33363f';

// Stage pixels above the feet, as in the spec's scale.
const CHIN = 14.5;
const SEAT = 9;
const FIGURE = { width: 18, height: 28 };

const unit = Number(pitch) * MIN_DENSITY;
const boxes = rows.flatMap((row, j) => {
  const names = row.split(',');
  const bottom = (HEIGHT * (j + 1)) / rows.length - 40;
  return names.flatMap((name, i) => {
    const kind = name.split('/')[0];
    const figure = kind === 'token' || kind === 'target';
    const { width, height } = figure ? FIGURE : sizeOf(name);
    const left = (WIDTH * (i + 0.5)) / names.length - (width * unit) / 2;
    const band = (from, tall, fill) =>
      `<rect x="${left}" y="${bottom - from * unit}" width="${width * unit}" height="${tall * unit}" fill="${fill}"/>`;
    if (figure)
      return [
        band(height, height, PLAIN),
        band(CHIN, 0.5, LINE),
        band(SEAT, 0.5, LINE),
      ];
    if (kind === 'portrait' || kind === 'mark')
      return [band(height, height, PLAIN)];
    return [band(height, height / 2, TOP), band(height / 2, height / 2, FRONT)];
  });
});

await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">${boxes.join('')}</svg>`,
  ),
)
  .png()
  .toFile(out);
