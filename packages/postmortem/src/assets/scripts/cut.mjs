// Cuts a Gemini render into sprites of one pixel per art pixel.
//   node src/assets/scripts/cut.mjs <render.png> <out folder> <row> [<row>]
// A row is the pieces' file names joined by commas, as they lie on the guide
// canvas; `PITCH=11.3` sets the image pixels per art pixel where the guess is
// off. Gemini never quite keeps to one grid, so each piece gets its own, with
// lines that may drift.
import { blank, crop, load, save } from './image.mjs';

const [render, folder, ...rows] = process.argv.slice(2);

// Oklab distance under which two colours of a piece become one.
const SAME_COLOUR = 0.03;
// Render pixels per cell of the mask that finds the pieces.
const COARSE = 8;
const MARGIN = 16;

const solid = (image, x, y) => image.data[(y * image.width + x) * 4 + 3] >= 128;

/** Lists of connected cells in a `width` by `height` mask, corners touching too */
const connected = (width, height, filled) => {
  const seen = new Uint8Array(width * height);
  const shapes = [];
  for (let start = 0; start < width * height; start++) {
    if (seen[start] || !filled(start)) continue;
    const shape = [start];
    seen[start] = 1;
    for (const cell of shape) {
      const x = cell % width;
      const y = Math.floor(cell / width);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const next = (y + dy) * width + x + dx;
          if (x + dx < 0 || x + dx >= width) continue;
          if (y + dy < 0 || y + dy >= height) continue;
          if (seen[next] || !filled(next)) continue;
          seen[next] = 1;
          shape.push(next);
        }
      }
    }
    shapes.push(shape);
  }
  return shapes;
};

const boundsOf = (shape, width) => {
  const xs = shape.map(cell => cell % width);
  const ys = shape.map(cell => Math.floor(cell / width));
  const low = list => list.reduce((a, b) => Math.min(a, b));
  const high = list => list.reduce((a, b) => Math.max(a, b));
  return { left: low(xs), top: low(ys), right: high(xs), bottom: high(ys) };
};

/** How much colour changes at every column and every row */
const edges = image => {
  const { width, height, data } = image;
  const value = (x, y, c) => {
    const at = (y * width + x) * 4;
    const alpha = data[at + 3] / 255;
    return data[at + c] * alpha + 128 * (1 - alpha);
  };
  const columns = new Float64Array(width);
  const lines = new Float64Array(height);
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      for (let c = 0; c < 3; c++) {
        const here = value(x, y, c);
        columns[x] += Math.abs(here - value(x - 1, y, c));
        lines[y] += Math.abs(here - value(x, y - 1, c));
      }
    }
  }
  return [columns, lines];
};

// The smallest spacing whose lines catch nearly as much change as the best:
// its multiples score alike.
const pitchOf = change => {
  const mean = change.reduce((a, b) => a + b) / change.length;
  const scores = [];
  for (let pitch = 9; pitch <= 40; pitch += 0.05) {
    let best = 0;
    for (let phase = 0; phase < pitch; phase += 0.5) {
      let sum = 0;
      let count = 0;
      for (let at = phase; at < change.length; at += pitch) {
        const line = Math.round(at);
        sum += Math.max(change[line] ?? 0, change[line + 1] ?? 0);
        count++;
      }
      best = Math.max(best, sum / count / mean);
    }
    scores.push([pitch, best]);
  }
  const top = Math.max(...scores.map(([, score]) => score));
  const first = scores.findIndex(([, score]) => score > top * 0.75);
  return scores
    .slice(first, first + 12)
    .reduce((a, b) => (b[1] > a[1] ? b : a))[0];
};

/** Grid lines that follow the change, each about a pitch from the last */
const linesOf = (change, pitch) => {
  const count = change.length;
  const most = Math.max(...change);
  const weight = i =>
    i > 0 && i < count - 1
      ? (change[i - 1] / 2 + change[i] + change[i + 1] / 2) / (2 * most)
      : 0;
  const near = Math.round(pitch * 0.6);
  const far = Math.round(pitch * 1.45);
  const best = new Float64Array(count).fill(-1e9);
  const from = new Int32Array(count).fill(-1);
  for (let i = 0; i < count; i++) {
    if (i < far) best[i] = weight(i);
    for (let step = near; step <= far && step <= i; step++) {
      const drift = (step - pitch) / pitch;
      const score = best[i - step] + weight(i) - 2 * drift ** 2 - 0.2;
      if (score > best[i]) {
        best[i] = score;
        from[i] = i - step;
      }
    }
  }
  let end = count - 1;
  for (let i = count - far; i < count; i++) if (best[i] > best[end]) end = i;
  const lines = [];
  for (let i = end; i >= 0; i = from[i]) lines.unshift(i);
  return lines;
};

/** One pixel per grid cell: the commonest colour of its middle */
const sample = (image, columns, lines) => {
  const out = blank(columns.length - 1, lines.length - 1);
  const inset = (a, b) => Math.min(4, (b - a) * 0.2);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      const dx = inset(columns[x], columns[x + 1]);
      const dy = inset(lines[y], lines[y + 1]);
      const colours = new Map();
      let filled = 0;
      let all = 0;
      for (let v = Math.ceil(lines[y] + dy); v < lines[y + 1] - dy; v++) {
        for (let u = Math.ceil(columns[x] + dx); u < columns[x + 1] - dx; u++) {
          all++;
          if (!solid(image, u, v)) continue;
          filled++;
          const at = (v * image.width + u) * 4;
          const rgb = [...image.data.subarray(at, at + 3)];
          const key = rgb.map(c => c >> 4).join();
          const entry = colours.get(key) ?? { count: 0, sum: [0, 0, 0] };
          entry.count++;
          entry.sum = entry.sum.map((s, c) => s + rgb[c]);
          colours.set(key, entry);
        }
      }
      if (filled * 2 <= all) continue;
      const { count, sum } = [...colours.values()].reduce((a, b) =>
        b.count > a.count ? b : a,
      );
      out.data.set([...sum.map(s => s / count), 255], (y * out.width + x) * 4);
    }
  }
  return out;
};

/** Drops loose dust and the empty border */
const trim = image => {
  const { width, height, data } = image;
  const shapes = connected(width, height, at => data[at * 4 + 3] > 0);
  const largest = Math.max(...shapes.map(shape => shape.length));
  const kept = shapes.filter(
    shape =>
      shape.length >= Math.min(3, largest) && shape.length >= largest * 0.01,
  );
  const clean = blank(width, height);
  for (const cell of kept.flat())
    data.copy(clean.data, cell * 4, cell * 4, cell * 4 + 4);
  const { left, top, right, bottom } = boundsOf(kept.flat(), width);
  return crop(clean, left, top, right - left + 1, bottom - top + 1);
};

const oklab = rgb => {
  const [r, g, b] = rgb.map(v =>
    v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
  );
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [
    0.2105 * l + 0.7936 * m - 0.0041 * s,
    1.978 * l - 2.4286 * m + 0.4506 * s,
    0.0259 * l + 0.7828 * m - 0.8087 * s,
  ];
};

/** Merges the closest two colours, the rarer into the commoner, until none are near */
const mergeColours = image => {
  const colours = new Map();
  for (let at = 0; at < image.data.length; at += 4) {
    if (!image.data[at + 3]) continue;
    const rgb = [...image.data.subarray(at, at + 3)];
    const key = rgb.join();
    const entry = colours.get(key) ?? {
      count: 0,
      rgb,
      lab: oklab(rgb),
      keys: [key],
    };
    entry.count++;
    colours.set(key, entry);
  }
  const palette = [...colours.values()];
  while (palette.length > 1) {
    let closest = { distance: Infinity };
    palette.forEach((a, i) =>
      palette.slice(i + 1).forEach(b => {
        const distance = Math.hypot(...a.lab.map((v, c) => v - b.lab[c]));
        if (distance < closest.distance) closest = { distance, a, b };
      }),
    );
    if (closest.distance > SAME_COLOUR) break;
    const [keep, lose] =
      closest.a.count >= closest.b.count
        ? [closest.a, closest.b]
        : [closest.b, closest.a];
    keep.count += lose.count;
    keep.keys.push(...lose.keys);
    palette.splice(palette.indexOf(lose), 1);
  }
  const target = new Map(
    palette.flatMap(({ keys, rgb }) => keys.map(key => [key, rgb])),
  );
  for (let at = 0; at < image.data.length; at += 4) {
    if (!image.data[at + 3]) continue;
    const key = [...image.data.subarray(at, at + 3)].join();
    image.data.set(target.get(key), at);
  }
  return image;
};

const image = await load(render);
const width = Math.ceil(image.width / COARSE);
const height = Math.ceil(image.height / COARSE);
const mask = new Uint8Array(width * height);
for (let y = 0; y < image.height; y += 2) {
  for (let x = 0; x < image.width; x += 2) {
    if (solid(image, x, y))
      mask[Math.floor(y / COARSE) * width + Math.floor(x / COARSE)] = 1;
  }
}

const pieces = new Map(rows.flatMap(row => row.split(',').map(n => [n, []])));
for (const shape of connected(width, height, cell => mask[cell])) {
  if (shape.length < 4) continue;
  const { left, top, right, bottom } = boundsOf(shape, width);
  const row =
    rows[Math.floor(((top + bottom + 1) / 2 / height) * rows.length)].split(
      ',',
    );
  const name = row[Math.floor(((left + right + 1) / 2 / width) * row.length)];
  pieces.get(name).push(...shape);
}

await Promise.all(
  [...pieces].map(async ([name, cells]) => {
    if (!cells.length) throw new Error(`Nothing painted for ${name}`);
    const own = new Set(cells);
    const { left, top, right, bottom } = boundsOf(cells, width);
    const x = Math.max(0, left * COARSE - MARGIN);
    const y = Math.max(0, top * COARSE - MARGIN);
    const piece = crop(
      image,
      x,
      y,
      Math.min(image.width, (right + 1) * COARSE + MARGIN) - x,
      Math.min(image.height, (bottom + 1) * COARSE + MARGIN) - y,
    );
    for (let v = 0; v < piece.height; v++) {
      for (let u = 0; u < piece.width; u++) {
        const cell =
          Math.floor((v + y) / COARSE) * width + Math.floor((u + x) / COARSE);
        const at = (v * piece.width + u) * 4;
        if (!own.has(cell)) piece.data.fill(0, at, at + 4);
      }
    }
    const [columns, lines] = edges(piece);
    const pitch =
      Number(process.env.PITCH) || Math.min(pitchOf(columns), pitchOf(lines));
    const sprite = mergeColours(
      trim(sample(piece, linesOf(columns, pitch), linesOf(lines, pitch))),
    );
    await save(sprite, `${folder}/${name}.png`);
    console.log(
      `${name}: ${sprite.width} by ${sprite.height}, pitch ${pitch.toFixed(2)}`,
    );
  }),
);
