// Takes single rows and columns out of a sprite that is a little too big for
// its box, each time the one most like its neighbour, so nothing is resampled.
//   node src/assets/scripts/fit.mjs <sprite.png> <width> <height> [<from> <to>]
// `from` and `to` (0 to 1, from the top) limit the rows, to spare a face.
import { blank, load, save } from './image.mjs';

const [file, width, height, from = '0', to = '1'] = process.argv.slice(2);

let sprite = await load(file);
const pixel = (x, y) => {
  const at = (y * sprite.width + x) * 4;
  return sprite.data.subarray(at, at + 4);
};
const difference = (a, b) => {
  if (!a[3] && !b[3]) return 0;
  if (!a[3] || !b[3]) return 260;
  return [0, 1, 2].reduce((sum, c) => sum + Math.abs(a[c] - b[c]), 0);
};

const without = (rows, line) => {
  const out = rows
    ? blank(sprite.width, sprite.height - 1)
    : blank(sprite.width - 1, sprite.height);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      const kept = rows
        ? pixel(x, y >= line ? y + 1 : y)
        : pixel(x >= line ? x + 1 : x, y);
      kept.copy(out.data, (y * out.width + x) * 4);
    }
  }
  return out;
};

const shrink = (rows, limit) => {
  let last = -9;
  for (;;) {
    const count = rows ? sprite.height : sprite.width;
    if (count <= limit) return;
    let best = { cost: Infinity, line: 2 };
    for (let line = 2; line < count - 2; line++) {
      if (rows && (line / count < Number(from) || line / count > Number(to)))
        continue;
      let cost = 0;
      for (let i = 0; i < (rows ? sprite.width : sprite.height); i++)
        cost += rows
          ? difference(pixel(i, line), pixel(i, line - 1))
          : difference(pixel(line, i), pixel(line - 1, i));
      // Spread out, or one spot of the sprite gives everything.
      if (Math.abs(line - last) < 3) cost *= 1.6;
      if (cost < best.cost) best = { cost, line };
    }
    last = best.line;
    sprite = without(rows, best.line);
  }
};

shrink(false, Number(width));
shrink(true, Number(height));
await save(sprite, file);
