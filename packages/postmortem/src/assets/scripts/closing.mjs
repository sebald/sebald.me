// Builds the closing screen's open fridge, wide and tall, from the two
// paintings in `sources/pixel/closing`. They stand on the picture's bottom edge
// as they are; above them the plain wall goes on in the colour it mostly has.
//   node --import tsx src/assets/scripts/closing.mjs
import { fileURLToPath } from 'node:url';

import { CLOSING } from '../manifest.ts';
import { load, sharp } from './image.mjs';

const here = path => fileURLToPath(new URL(path, import.meta.url));

/** Each art pixel's size in the file, so that a browser's own scaling blurs only its edge */
const ENLARGED = { wide: 2, tall: 3 };

/** The commonest colour of the top row: repeating the row itself drew faint streaks */
const wallColour = ({ data, width }) => {
  const counts = new Map();
  for (let x = 0; x < width; x++) {
    const colour = data.readUIntBE(x * 4, 3);
    counts.set(colour, (counts.get(colour) ?? 0) + 1);
  }
  const [[colour]] = [...counts].sort(([, a], [, b]) => b - a);
  return { r: colour >> 16, g: (colour >> 8) & 255, b: colour & 255 };
};

await Promise.all(
  Object.entries(CLOSING).map(async ([name, size]) => {
    const painting = here(`../sources/pixel/closing/fridge-${name}.png`);
    const image = await load(painting);
    const { width, height } = image;
    const whole = await sharp(painting)
      .removeAlpha()
      .extend({
        top: (size.height * width) / size.width - height,
        background: wallColour(image),
      })
      .png()
      .toBuffer();
    await sharp(whole)
      .resize({ width: width * ENLARGED[name], kernel: 'nearest' })
      .webp({ lossless: true })
      .toFile(here(`../closing/${name}.webp`));
  }),
);
