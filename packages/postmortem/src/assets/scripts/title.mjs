// Builds the title's case wall, wide and tall, from the two paintings in
// `sources/pixel/title`: photos, notes and lamp are cut out of them on their own
// pixel grid; the cork, the light, the shadows and the thread are drawn here.
// The paintings' own light came in rings, and their photos hung behind the logo.
//   node --import tsx src/assets/scripts/title.mjs
import { fileURLToPath } from 'node:url';

import { TITLE } from '../manifest.ts';
import { load, sharp } from './image.mjs';

const here = path => fileURLToPath(new URL(path, import.meta.url));

/** How much of the picture gives way to the stage's ground colour */
const DARK = 0.6;
const GROUND = [7, 8, 13];
const CORK = [112, 86, 72];
const SPECK = [92, 70, 60];
const THREAD = { light: [200, 62, 62], dark: [150, 44, 50] };
const PIN = 3.4;

const paintings = {
  wide: await load(here('../sources/pixel/title/wall-wide.png')),
  tall: await load(here('../sources/pixel/title/wall-tall.png')),
};

/**
 * Corners in the painting's pixels. `window` is the photo inside its frame,
 * `old` the stretches of painted thread to paint over: from, to, radius and,
 * on the door's wood, how many rows further down to copy from. The wide
 * painting's right side lies in shadow, `gain` brings it level with the rest.
 * `across` is where thread ran over the motif and left it tinted.
 */
const PIECES = {
  chair: {
    from: 'tall',
    red: true,
    pin: [39, 300],
    across: [
      [39, 303],
      [48, 352],
    ],
    frame: [
      [11, 294],
      [67, 297],
      [64, 363],
      [8, 361],
    ],
    note: [
      [52, 356],
      [73, 354],
      [77, 374],
      [56, 377],
    ],
    window: [
      [15, 299],
      [63, 301],
      [61, 352],
      [13, 350],
    ],
    old: [
      [[44, 301], [68, 306], 3],
      [[44, 303], [68, 318], 3.4],
      [[46, 350], [49, 364], 3.5],
    ],
  },
  stapler: {
    from: 'tall',
    pin: [112, 342],
    frame: [
      [80, 340],
      [139, 336],
      [143, 380],
      [84, 385],
    ],
    window: [
      [85, 344],
      [137, 340],
      [140, 370],
      [87, 375],
    ],
    old: [
      [[96, 332], [109, 341], 3.5],
      [[115, 341], [145, 332], 3.8],
    ],
  },
  mug: {
    from: 'tall',
    red: true,
    pin: [168, 324],
    frame: [
      [142, 318],
      [195, 322],
      [192, 361],
      [142, 358],
    ],
    note: [
      [160, 355],
      [182, 356],
      [179, 378],
      [157, 376],
    ],
    window: [
      [145, 325],
      [190, 325],
      [189, 351],
      [144, 348],
    ],
    old: [
      [[140, 318], [165, 323], 3.4],
      [[140, 334], [165, 325], 3.2],
      [[171, 322], [184, 314], 3],
      [[159, 345], [152, 362], 3.4],
    ],
  },
  knob: {
    from: 'tall',
    pin: [239, 281],
    frame: [
      [214, 275],
      [270, 279],
      [265, 341],
      [210, 337],
    ],
    note: [
      [202, 329],
      [223, 331],
      [219, 353],
      [198, 350],
    ],
    window: [
      [218, 279],
      [266, 282],
      [262, 330],
      [213, 327],
    ],
    old: [
      [[208, 298], [235, 283], 3.6, 9],
      [[239, 270], [239, 277], 3],
      [[242, 331], [243, 342], 3.5],
    ],
  },
  phone: {
    from: 'tall',
    pin: [243, 362],
    across: [
      [242, 365],
      [229, 392],
    ],
    frame: [
      [217, 360],
      [268, 358],
      [271, 397],
      [219, 400],
    ],
    window: [
      [222, 364],
      [264, 362],
      [266, 388],
      [223, 390],
    ],
    old: [
      [[231, 390], [225, 402], 4.5],
      [[243, 355], [243, 358], 3],
    ],
  },
  plant: {
    from: 'tall',
    pin: [53, 399],
    frame: [
      [18, 397],
      [85, 392],
      [88, 441],
      [21, 446],
    ],
    note: [
      [63, 435],
      [83, 438],
      [80, 458],
      [59, 455],
    ],
    window: [
      [22, 401],
      [81, 396],
      [83, 430],
      [25, 435],
    ],
    old: [
      [[69, 405], [90, 414], 3.6],
      [[52, 390], [53, 395], 3],
    ],
  },
  duck: {
    from: 'tall',
    pin: [124, 425],
    frame: [
      [100, 419],
      [155, 424],
      [151, 466],
      [96, 460],
    ],
    window: [
      [103, 423],
      [151, 427],
      [148, 457],
      [101, 452],
    ],
    old: [
      [[98, 417], [121, 424], 3.2],
      [[127, 425], [157, 422], 3.6],
      [[126, 421], [131, 406], 3],
    ],
  },
  biscuit: {
    from: 'tall',
    pin: [219, 416],
    frame: [
      [190, 410],
      [253, 414],
      [250, 462],
      [186, 458],
    ],
    note: [
      [165, 435],
      [186, 432],
      [190, 453],
      [168, 456],
    ],
    window: [
      [193, 414],
      [249, 418],
      [247, 452],
      [190, 449],
    ],
    old: [
      [[186, 419], [216, 416], 3.4],
      [[221, 413], [225, 403], 3],
    ],
  },
  clip: {
    from: 'wide',
    gain: 1.23,
    pin: [377, 14],
    frame: [
      [351, 11],
      [401, 8],
      [404, 48],
      [353, 52],
    ],
    window: [
      [355, 16],
      [398, 13],
      [400, 38],
      [357, 41],
    ],
    old: [
      [[349, 14], [374, 14], 2.8],
      [[380, 14], [406, 20], 3],
    ],
  },
  scissors: {
    from: 'wide',
    gain: 1.23,
    pin: [372, 223],
    frame: [
      [344, 221],
      [397, 216],
      [401, 257],
      [347, 262],
    ],
    window: [
      [349, 226],
      [394, 222],
      [396, 248],
      [351, 252],
    ],
    old: [[[374, 221], [380, 213], 3]],
  },
};
const LAMP = [
  [44, 0],
  [48, 0],
  [49, 5],
  [53, 8],
  [54, 14],
  [60, 18],
  [67, 23],
  [71, 31],
  [70, 33],
  [56, 35],
  [27, 35],
  [21, 32],
  [23, 27],
  [30, 19],
  [40, 15],
  [40, 7],
  [44, 4],
];

/** Art pixels per 32 stage pixels: whole device pixels at 3x, a phone's own 270 */
const FINENESS = { wide: 48, tall: 27 };

/** Each art pixel's size in the file, so that a browser's own scaling blurs only its edge */
const ENLARGED = { wide: 2, tall: 3 };

/** How far down the tall wall the photos' layer starts on a phone of 569 rows, which sets their light */
const TALL_PHOTOS_TOP = 156;

/**
 * Where each piece hangs, in art pixels, and how far it is turned, in degrees;
 * a later one lies on an earlier one. A thread runs between two pins, or from
 * one out of the picture. Photos and thread may run behind the logo, but the
 * places of the text stay dark enough for it (`title.test.ts`). `reach` is how
 * far the lamp shines, `logo` where the wall darkens for the logo. A phone's
 * rows vary, so the tall wall comes in two: cork and lamp from the top, and most
 * photos, see-through between them, from the bottom. Their threads leave at the
 * sides, so the two fit at any height.
 */
const WALLS = {
  wide: {
    fineness: FINENESS.wide,
    enlarged: ENLARGED.wide,
    lamp: [20, -14],
    reach: 350,
    logo: { middle: [240, 108], reach: [230, 125] },
    photos: {
      chair: [-6, 86, -5],
      stapler: [10, 34, 5],
      mug: [68, 6, -8],
      plant: [26, 160, 9],
      duck: [78, 216, -8],
      knob: [396, 20, 4],
      clip: [346, 6, -10],
      phone: [424, 96, -7],
      biscuit: [364, 150, 8],
      scissors: [404, 208, -6],
    },
    thread: [
      ['stapler', 'mug', 'clip', 'knob', 'phone', 'biscuit', 'scissors'],
      ['mug', 'chair', 'plant', 'duck'],
      ['stapler', 'chair'],
      ['stapler', 'plant'],
      ['duck', 'biscuit', 'clip'],
      ['mug', 'biscuit'],
      ['duck', 'knob'],
      ['chair', 'scissors'],
    ],
  },
  tall: {
    fineness: FINENESS.tall,
    enlarged: ENLARGED.tall,
    lamp: [30, 14],
    reach: 300,
    logo: { middle: [135, 118], reach: [180, 85] },
    photos: { scissors: [-10, 50, -5], clip: [214, 20, 6] },
    thread: [
      ['scissors', 'clip'],
      ['scissors', [280, 236]],
      ['clip', [-10, 262]],
    ],
  },
  'tall-photos': {
    fineness: FINENESS.tall,
    enlarged: ENLARGED.tall,
    lamp: [30, 14 - TALL_PHOTOS_TOP],
    reach: 300,
    seeThrough: true,
    photos: {
      plant: [8, 188, 7],
      chair: [2, 104, -5],
      knob: [198, 86, 5],
      stapler: [66, 142, 8],
      mug: [126, 116, -8],
      phone: [212, 158, -6],
      biscuit: [158, 204, 5],
      duck: [84, 212, -9],
    },
    thread: [
      ['chair', 'mug', 'knob', 'phone', 'biscuit', 'duck', 'plant', 'chair'],
      ['chair', 'stapler', 'mug', 'duck'],
      ['chair', [280, 20]],
      ['knob', [-10, 48]],
    ],
  },
};

const inside = ([px, py], corners) =>
  corners.reduce((is, [x, y], i) => {
    const [u, v] = corners.at(i - 1);
    return y > py !== v > py && px < ((u - x) * (py - y)) / (v - y) + x
      ? !is
      : is;
  }, false);

const distance = ([px, py], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
  const on = Math.max(0, Math.min(1, t));
  return Math.hypot(px - ax - on * dx, py - ay - on * dy);
};

const isThread = ([r, g, b]) =>
  r > 95 && g < 92 && b < 96 && r - g > 55 && g - b < 9 && b - g < 22;
const isDark = ([r, g, b]) => r + g + b < 235 && r < 100;

const median = colours =>
  [0, 1, 2].map(
    k => colours.map(c => c[k]).sort((a, b) => a - b)[colours.length >> 1],
  );

/** The corners' box of the painting: `mask` says which pixels are the piece */
const lift = (painting, outlines, rim) => {
  const xs = outlines.flat().map(([x]) => x);
  const ys = outlines.flat().map(([, y]) => y);
  const left = Math.max(0, Math.min(...xs) - 2);
  const top = Math.max(0, Math.min(...ys) - 2);
  const width = Math.min(painting.width, Math.max(...xs) + 3) - left;
  const height = Math.min(painting.height, Math.max(...ys) + 3) - top;
  const middle = i => [(i % width) + left + 0.5, ((i / width) | 0) + top + 0.5];
  const cells = Array.from({ length: width * height }, (_, i) => i);
  return {
    left,
    top,
    width,
    height,
    middle,
    mask: cells.map(i =>
      outlines.some(
        corners =>
          inside(middle(i), corners) ||
          corners.some(
            (a, k) =>
              distance(middle(i), a, corners[(k + 1) % corners.length]) < rim,
          ),
      ),
    ),
    pixels: cells.map(i => {
      const [x, y] = middle(i).map(Math.floor);
      const at = (y * painting.width + x) * 4;
      return [...painting.data.subarray(at, at + 3)];
    }),
  };
};

/** Fills painted thread with the nearest clean pixel of its row */
const dropThread = (piece, { pin, across }) => {
  const { width, pixels, middle } = piece;
  const bad = pixels.map((colour, i) => {
    const [x, y] = middle(i).map(Math.floor);
    const [red, green] = colour;
    const tinted =
      across && red - green > 10 && distance(middle(i), ...across) < 3.5;
    return (
      (tinted || isThread(colour)) && Math.hypot(x - pin[0], y - pin[1]) >= PIN
    );
  });
  piece.pixels = pixels.map((colour, i) => {
    if (!bad[i]) return colour;
    const x = i % width;
    const row = i - x;
    for (let k = 1; k < width; k++) {
      const before =
        x - k >= 0 && !bad[i - k] && !bad[Math.max(row, i - k - 1)];
      const after = x + k < width && !bad[i + k];
      if (after && (k > 1 || !before))
        return pixels[i + k + (x + k + 1 < width && !bad[i + k + 1] ? 1 : 0)];
      if (before) return pixels[i - k];
    }
    return colour;
  });
};

/** The thread's shadow and its ends on the frame: painted plain again */
const mend = (piece, { pin, frame, note, window, old }) => {
  const { width, pixels, middle, mask } = piece;
  const pick = test => median(pixels.filter((c, i) => test(c, middle(i))));
  const paper = pick(
    ([r, , b], at) =>
      inside(at, frame) && !inside(at, window) && r > 150 && b > 140,
  );
  const backdrop = pick(
    ([r, , b], at) => inside(at, window) && b > r + 12 && r > 50 && r < 110,
  );
  piece.pixels = pixels.map((colour, i) => {
    const at = middle(i);
    if (Math.hypot(at[0] - 0.5 - pin[0], at[1] - 0.5 - pin[1]) < PIN)
      return colour;
    if (note && inside(at, note)) return colour;
    const stretch = old.findLast(([a, b, r]) => distance(at, a, b) <= r);
    if (!stretch) return colour;
    if (!inside(at, frame)) {
      mask[i] = false;
      return colour;
    }
    if (!inside(at, window)) return paper;
    const rows = stretch[3];
    return rows ? pixels[i + rows * width] : backdrop;
  });
};

/** Takes the cork's dark rim off, at most five pixels in from the edge */
const trim = ({ width, height, pixels, mask }) => {
  const depth = new Uint8Array(width * height);
  const seen = new Uint8Array(width * height);
  const next = mask.flatMap((is, i) => {
    const x = i % width;
    const edge =
      x === 0 || x === width - 1 || i < width || i >= width * (height - 1);
    return !is || edge ? [i] : [];
  });
  for (let i = next.shift(); i !== undefined; i = next.shift()) {
    if (seen[i]) continue;
    seen[i] = 1;
    if (mask[i] && !isDark(pixels[i])) continue;
    const steps = mask[i] ? depth[i] + 1 : 0;
    mask[i] = false;
    if (steps > 4) continue;
    const x = i % width;
    for (const j of [
      x ? i - 1 : -1,
      x < width - 1 ? i + 1 : -1,
      i - width,
      i + width,
    ]) {
      if (!mask[j] || seen[j] || !isDark(pixels[j])) continue;
      depth[j] = steps;
      next.push(j);
    }
  }
};

const cutPhoto = spec => {
  const { from, gain = 1, pin, frame, note } = spec;
  const outlines = note ? [frame, note] : [frame];
  const piece = lift(paintings[from], outlines, 1.1);
  dropThread(piece, spec);
  mend(piece, spec);
  trim(piece);
  return {
    ...piece,
    pixels: piece.pixels.map(c => c.map(v => Math.min(255, v * gain))),
    pin: [pin[0] - piece.left, pin[1] - piece.top],
  };
};

const isPaper = ([r, , b]) => r > 150 && b > 140;
const spread = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);

const centre = corners =>
  [0, 1].map(k => corners.reduce((sum, c) => sum + c[k], 0) / corners.length);

/**
 * Turned about its middle. The motif's pixels come from where they were; the
 * edges of frame, window and note are cut anew at the angle they now have,
 * since turning their old steps would fray them.
 */
const turn = (piece, { frame, window, note }, degrees) => {
  const angle = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const grow = 8;
  const [width, height] = [piece.width + 2 * grow, piece.height + 2 * grow];
  const [mx, my] = [piece.width / 2, piece.height / 2];
  const colourAt = ([x, y]) => {
    const [sx, sy] = [Math.floor(x - piece.left), Math.floor(y - piece.top)];
    const on = sx >= 0 && sy >= 0 && sx < piece.width && sy < piece.height;
    return on ? piece.pixels[sy * piece.width + sx] : undefined;
  };
  const inward = ([x, y], corners, by) => {
    const [cx, cy] = centre(corners);
    const far = Math.hypot(cx - x, cy - y);
    return [x + ((cx - x) * by) / far, y + ((cy - y) * by) / far];
  };
  const within = (test, corners) =>
    median(
      piece.pixels.filter(
        (c, i) => inside(piece.middle(i), corners) && test(c),
      ),
    );
  const paper = within(c => isPaper(c) && spread(c) < 60, frame);
  const nearRim = (at, corners) =>
    corners.some((a, k) => distance(at, a, corners.at(k - 1)) < 2.5);
  const pick = at => {
    const own = colourAt(at);
    if (note && inside(at, note))
      return nearRim(at, note) ? colourAt(inward(at, note, 3)) : own;
    if (!inside(at, frame)) return undefined;
    if (!inside(at, window)) return own && isPaper(own) ? own : paper;
    if (!own || !isPaper(own) || !nearRim(at, window)) return own;
    // The old frame reaches in here: the first pixel past it, towards the middle
    const past = [1, 2, 3, 4]
      .map(by => colourAt(inward(at, window, by)))
      .find(c => c && !isPaper(c));
    return past ?? own;
  };
  const pixels = Array.from({ length: width * height }, (_, i) => {
    const x = (i % width) + 0.5 - grow - mx;
    const y = ((i / width) | 0) + 0.5 - grow - my;
    return pick([
      x * cos + y * sin + mx + piece.left,
      y * cos - x * sin + my + piece.top,
    ]);
  });
  const [px, py] = [piece.pin[0] + 0.5 - mx, piece.pin[1] + 0.5 - my];
  return {
    width,
    height,
    grow,
    mask: pixels.map(Boolean),
    pixels,
    pin: [
      Math.floor(px * cos - py * sin + mx) + grow,
      Math.floor(py * cos + px * sin + my) + grow,
    ],
  };
};

const photos = Object.fromEntries(
  Object.entries(PIECES).map(([name, spec]) => [name, cutPhoto(spec)]),
);
const lampShade = lift(paintings.tall, [LAMP], 0);

const canvas = (width, height) => {
  const data = new Float32Array(width * height * 3);
  const cover = new Float32Array(width * height);
  const on = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  const set = (x, y, colour) => {
    if (!on(x, y)) return;
    data.set(colour, (y * width + x) * 3);
    cover[y * width + x] = 1;
  };
  const light = (x, y, factors) => {
    for (let k = 0; k < 3; k++) data[(y * width + x) * 3 + k] *= factors[k];
  };
  /** Where nothing is painted yet, the shadow is a see-through black */
  const shade = (x, y, factor) => {
    if (!on(x, y)) return;
    const i = y * width + x;
    if (cover[i] === 1) light(x, y, [factor, factor, factor]);
    else cover[i] = 1 - (1 - cover[i]) * factor;
  };
  return { data, cover, width, height, set, light, shade };
};

const eachPixel = ({ width, height, mask }, visit) => {
  for (let i = 0; i < width * height; i++)
    if (mask[i]) visit(i % width, (i / width) | 0, i);
};

/** Cork with a few specks, the same ones on every run */
const cork = ({ width, height, set }) => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < width * height; i++)
    set(i % width, (i / width) | 0, CORK);
  for (let k = 0; k < (width * height) / 420; k++) {
    const i = (random() * width * height) | 0;
    const pair = random() < 0.4;
    for (const j of pair ? [i, i + 1] : [i])
      set(j % width, (j / width) | 0, SPECK);
  }
};

const paste = (wall, piece, [left, top]) =>
  eachPixel(piece, (x, y, i) => wall.set(left + x, top + y, piece.pixels[i]));

const hang = (wall, piece, [left, top]) => {
  const { width, height, mask } = piece;
  eachPixel(piece, (px, py) => {
    const [x, y] = [px + 2, py + 2];
    if (x < width && y < height && mask[y * width + x]) return;
    wall.shade(left + x, top + y, 0.62);
  });
  paste(wall, piece, [left, top]);
};

const line = ([ax, ay], [bx, by], visit) => {
  const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
  const steep = Math.abs(by - ay) > Math.abs(bx - ax);
  for (let i = 0; i <= steps; i++)
    visit(
      Math.round(ax + ((bx - ax) * i) / steps),
      Math.round(ay + ((by - ay) * i) / steps),
      steep ? [1, 0] : [0, 1],
    );
};

const tie = (wall, a, b) => {
  const below = ([x, y]) => [x + 2, y + 2];
  line(below(a), below(b), (x, y) => wall.shade(x, y, 0.75));
  line(a, b, (x, y, [dx, dy]) => {
    wall.set(x, y, THREAD.light);
    wall.set(x + dx, y + dy, THREAD.dark);
  });
};

const PINS = {
  red: { light: [240, 130, 112], base: [206, 62, 52], dark: [122, 30, 40] },
  blue: { light: [150, 170, 206], base: [84, 104, 148], dark: [42, 50, 84] },
};
const PIN_SHAPE = [' bbb ', 'blbbd', 'bbbbd', 'bbbdd', ' ddd '];

/** On top of the thread tied to it */
const pinDown = (wall, [x, y], { light, base, dark }) => {
  const paints = { l: light, b: base, d: dark };
  PIN_SHAPE.forEach((row, dy) =>
    [...row].forEach((letter, dx) => {
      if (letter !== ' ') wall.set(x + dx - 2, y + dy - 2, paints[letter]);
    }),
  );
};

/** How much brighter the lamp burns while it flares */
const FLARE = 1.9;

/** One continuous falloff: steps would show as rings around the lamp */
const shine = ({ width, height, light }, [lampX, lampY], reach, power) => {
  const [bulbX, bulbY] = [lampX + 27, lampY + 36];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const drop = (y - bulbY) * (y < bulbY ? 1.5 : 0.95);
      const far = Math.hypot(x - bulbX, drop) / reach;
      const warm =
        power * Math.max(0, (1 / (1 + (far * 2.6) ** 2) - 0.12) / 0.88);
      light(x, y, [0.44 + 0.98 * warm, 0.44 + 0.71 * warm, 0.55 + 0.23 * warm]);
    }
};

/** Darker behind the logo, and so softly out from there that no edge shows */
const HUSH = 0.6;
const hush = ({ width, height, light }, { middle, reach }) => {
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const far = Math.hypot(
        (x - middle[0]) / reach[0],
        (y - middle[1]) / reach[1],
      );
      const factor = 1 - HUSH * Math.exp(-(far ** 2));
      light(x, y, [factor, factor, factor]);
    }
};

/** Below one step of colour: it breaks up the bands 8 bits leave in so dark a fade */
const grain = (x, y) => (((x * 7 + y * 13) % 16) / 16 - 0.5) * 0.9;

const develop = ({ data, cover, width }) => {
  const out = Buffer.alloc(cover.length * 4);
  cover.forEach((alpha, i) => {
    for (let k = 0; k < 3; k++) {
      const dark = data[i * 3 + k] * (1 - DARK) + GROUND[k] * DARK;
      const shown = Math.round(dark + grain(i % width, (i / width) | 0));
      out[i * 4 + k] = Math.max(0, Math.min(255, shown));
    }
    out[i * 4 + 3] = Math.round(alpha * 255);
  });
  return out;
};

const paint = (
  width,
  height,
  { lamp, reach, logo, photos: places, thread, seeThrough },
  power = 1,
) => {
  const wall = canvas(width, height);
  if (!seeThrough) cork(wall);
  const hung = Object.fromEntries(
    Object.entries(places).map(([name, [x, y, degrees]]) => {
      const piece = turn(photos[name], PIECES[name], degrees);
      return [name, { piece, at: [x - piece.grow, y - piece.grow] }];
    }),
  );
  for (const { piece, at } of Object.values(hung)) hang(wall, piece, at);
  const end = to =>
    typeof to === 'string'
      ? hung[to].piece.pin.map((v, k) => v + hung[to].at[k])
      : to;
  for (const stops of thread)
    stops.slice(1).forEach((to, i) => tie(wall, end(stops[i]), end(to)));
  for (const name of Object.keys(hung))
    pinDown(wall, end(name), PINS[PIECES[name].red ? 'red' : 'blue']);
  shine(wall, lamp, reach, power);
  // The cord goes on up to the picture's edge
  for (let y = 0; y < lamp[1]; y++)
    for (let x = 0; x < lampShade.width; x++)
      if (lampShade.mask[x]) wall.set(lamp[0] + x, y, lampShade.pixels[x]);
  paste(wall, lampShade, lamp);
  if (logo) hush(wall, logo);
  return develop(wall);
};

/** Only where the flare can be told from the wall it lies on: elsewhere see-through, which keeps the file small */
const onlyLit = (lit, wall) => {
  for (let i = 0; i < lit.length; i += 4) {
    const seen = [0, 1, 2].some(k => lit[i + k] - wall[i + k] > 2);
    if (!seen) lit.fill(0, i, i + 4);
  }
  return lit;
};

const write = (pixels, name, file) => {
  const { fineness, enlarged } = WALLS[name];
  const [width, height] = [TITLE[name].width, TITLE[name].height].map(
    side => (side * fineness) / 32,
  );
  return sharp(pixels(width, height), { raw: { width, height, channels: 4 } })
    .resize({ width: width * enlarged, kernel: 'nearest' })
    .webp({ lossless: true })
    .toFile(here(`../title/${file}.webp`));
};

await Promise.all([
  ...Object.entries(WALLS).map(([name, wall]) =>
    write((width, height) => paint(width, height, wall), name, name),
  ),
  ...Object.keys(WALLS).map(name =>
    write(
      (width, height) =>
        onlyLit(
          paint(width, height, WALLS[name], FLARE),
          paint(width, height, WALLS[name]),
        ),
      name,
      `${name}-lit`,
    ),
  ),
]);
