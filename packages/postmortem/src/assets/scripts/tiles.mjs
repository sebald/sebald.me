// Draws the floors, walls and floor markers into `sources/pixel`, straight
// onto the pixel grid: a painted tile never repeats exactly. Everything is in
// art pixels, and every pattern closes within a cell, so neighbours join with
// no seam.
//   node --import tsx src/assets/scripts/tiles.mjs
import { fileURLToPath } from 'node:url';

import {
  CELL as WIDTH,
  CELL_HEIGHT,
  MARKER_HEIGHTS,
  MIN_DENSITY,
} from '../manifest.ts';
import { blank, save } from './image.mjs';

const CELL = WIDTH * MIN_DENSITY;
const DEPTH = CELL_HEIGHT * MIN_DENSITY;
const BACK = 64;
const INSIDE = 16;

const CREAM = [244, 240, 230];
const CREAM_LIGHT = [255, 253, 246];
const CREAM_SHADE = [203, 196, 190];
const CREAM_JOINT = [222, 216, 208];
const OUTLINE = [92, 84, 112];
const INK = [44, 38, 62];
const SHADOW = [52, 40, 96];
const GLASS = [
  [222, 243, 250],
  [200, 232, 246],
  [150, 205, 232],
];
const GLASS_EDGE = [96, 140, 176];

// Lightness, chroma and hue in OKLCH.
const ROOMS = {
  meetingRoom: {
    floor: ['carpet', 0.7, 0.055, 255],
    wall: ['panels', 0.8, 0.022, 255],
    skirting: [0.5, 0.05, 258],
  },
  openSpace: {
    floor: ['carpetTile', 0.78, 0.01, 270],
    wall: ['boards', 0.86, 0.01, 260],
    skirting: [0.58, 0.02, 265],
  },
  lounge: {
    floor: ['carpet', 0.74, 0.06, 45],
    wall: ['dots', 0.86, 0.035, 60],
    skirting: [0.52, 0.07, 40],
  },
  kitchen: {
    floor: ['tile', 0.86, 0.018, 95],
    wall: ['tiles', 0.82, 0.055, 88],
    skirting: [0.6, 0.075, 62],
  },
  reception: {
    floor: ['stone', 0.83, 0.035, 82],
    wall: ['stone', 0.88, 0.03, 75],
    skirting: [0.6, 0.075, 55],
  },
  bossOffice: {
    floor: ['plank', 0.66, 0.065, 48],
    wall: ['wood', 0.7, 0.055, 60],
    skirting: [0.42, 0.06, 45],
  },
  designStudio: {
    floor: ['plank', 0.84, 0.05, 80],
    wall: ['grain', 0.88, 0.03, 350],
    skirting: [0.6, 0.07, 350],
  },
  phoneBooth: {
    floor: ['plank', 0.72, 0.07, 66],
    wall: ['slats', 0.8, 0.045, 165],
    skirting: [0.52, 0.05, 170],
  },
  hallway: {
    floor: ['concrete', 0.8, 0.008, 100],
    wall: ['grain', 0.87, 0.022, 110],
    skirting: [0.6, 0.02, 110],
  },
  itCorner: {
    floor: ['concrete', 0.67, 0.018, 230],
    wall: ['blocks', 0.74, 0.035, 225],
    skirting: [0.45, 0.04, 230],
  },
  serverRoom: {
    floor: ['grid', 0.7, 0.022, 210],
    wall: ['metal', 0.72, 0.02, 250],
    skirting: [0.42, 0.03, 250],
  },
};

const oklch = (lightness, chroma, hue) => {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963 * a + 0.2158 * b) ** 3;
  const m = (lightness - 0.1056 * a - 0.0639 * b) ** 3;
  const s = (lightness - 0.0895 * a - 1.2915 * b) ** 3;
  return [
    4.0767 * l - 3.3077 * m + 0.231 * s,
    -1.2685 * l + 2.6098 * m - 0.3413 * s,
    -0.0042 * l - 0.7034 * m + 1.7076 * s,
  ].map(v => {
    const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.max(0, Math.min(255, Math.round(255 * encoded)));
  });
};

/** The same numbers every run, so a tile only changes when its recipe does */
const randomFrom = seed => {
  let state = seed;
  return below => {
    state = (state * 16807) % 2147483647;
    return (state / 2147483647) * below;
  };
};
const whole = Math.floor;

const rect = (image, x, y, width, height, colour, alpha = 1) => {
  for (let v = y; v < y + height; v++) {
    for (let u = x; u < x + width; u++) {
      if (u < 0 || v < 0 || u >= image.width || v >= image.height) continue;
      const at = (v * image.width + u) * 4;
      image.data.set([...colour, Math.round(alpha * 255)], at);
    }
  }
};

// The floor is seen from the same height as everything on it, so what runs
// away from the player is shorter: a tile 24 wide is 15 deep, and three of
// them make a cell.
const ROWS = [0, 1, 2].map(row => Math.round((row * DEPTH) / 3));
const depthOf = row => (ROWS[row + 1] ?? DEPTH) - ROWS[row];

/** The cell's own edge in full, the tiles within it quieter: players count cells */
const seams = (tile, colour, quiet) => {
  for (const y of ROWS) rect(tile, 0, y, CELL, 1, y === 0 ? colour : quiet);
  rect(tile, CELL / 2, 0, 1, DEPTH, quiet);
  rect(tile, 0, 0, CELL, 1, colour);
  rect(tile, 0, 0, 1, DEPTH, colour);
};

const specks = (tile, tone, random, count, step) => {
  for (let i = 0; i < count; i++) {
    const x = 1 + whole(random(CELL - 3));
    const y = 1 + whole(random(DEPTH - 2));
    rect(tile, x, y, 2, 1, tone(random(1) < 0.5 ? step : -step));
  }
};

const eachTile = draw => {
  ROWS.forEach((y, row) => {
    for (const x of [0, 24]) draw(x, y, depthOf(row), (x / 24 + row) % 2);
  });
};

// Each takes the floor and `tone(d)`, its colour made lighter by `d`.
const FLOORS = {
  carpet: (tile, tone, random) => {
    specks(tile, tone, random, 28, 0.018);
    seams(tile, tone(-0.03), tone(-0.016));
  },
  carpetTile: (tile, tone, random) => {
    specks(tile, tone, random, 24, 0.018);
    seams(tile, tone(-0.045), tone(-0.024));
  },
  concrete: (tile, tone, random) => {
    specks(tile, tone, random, 12, 0.014);
    for (let i = 0; i < 3; i++) {
      const x = 6 + whole(random(28));
      const y = 6 + whole(random(DEPTH - 14));
      rect(tile, x, y, 5, 1, tone(-0.018));
      rect(tile, x + 3, y + 1, 4, 1, tone(-0.018));
    }
    seams(tile, tone(-0.05), tone(-0.026));
    rect(tile, 1, 1, CELL - 1, 1, tone(0.018));
  },
  tile: (tile, tone) => {
    eachTile((x, y, depth, odd) => {
      const shade = odd ? 0.008 : -0.008;
      rect(tile, x, y, 24, depth, tone(shade));
      rect(tile, x, y, 24, 1, tone(y === 0 ? -0.075 : -0.05));
      rect(tile, x, y, 1, depth, tone(x === 0 ? -0.075 : -0.05));
      rect(tile, x + 1, y + 1, 22, 1, tone(shade + 0.025));
    });
  },
  stone: (tile, tone, random) => {
    for (let i = 0; i < 5; i++) {
      const x = 4 + whole(random(36));
      const y = 4 + whole(random(DEPTH - 8));
      rect(tile, x, y, 3, 1, tone(-0.025));
    }
    seams(tile, tone(-0.065), tone(-0.035));
    rect(tile, 1, 1, CELL - 2, 1, tone(0.025));
    rect(tile, 1, 1, 1, DEPTH - 2, tone(0.025));
  },
  grid: (tile, tone) => {
    eachTile((x, y, depth) => {
      rect(tile, x, y, 24, 1, tone(y === 0 ? -0.08 : -0.055));
      rect(tile, x, y, 1, depth, tone(x === 0 ? -0.08 : -0.055));
      rect(tile, x + 1, y + 1, 22, 1, tone(0.025));
      for (let hole = 0; hole < 12; hole++) {
        const u = x + 5 + (hole % 4) * 4;
        const v = y + 4 + whole(hole / 4) * 3;
        rect(tile, u, v, 2, 1, tone(-0.045));
      }
    });
  },
  plank: (tile, tone) => {
    const half = DEPTH / 2;
    const boards = [
      { shade: 0.008, end: 5 },
      { shade: -0.012, end: 16 },
      { shade: 0.004, end: 10 },
      { shade: -0.006, end: 20 },
    ];
    boards.forEach(({ shade, end }, i) => {
      const x = i * 12;
      rect(tile, x, 0, 12, DEPTH, tone(shade));
      for (const y of [end, end + half]) {
        rect(tile, x, y, 12, 1, tone(-0.06));
        rect(tile, x + 4, (y + 6) % (DEPTH - 6), 1, 5, tone(shade - 0.025));
      }
      rect(tile, x, 0, 1, DEPTH, tone(-0.06));
    });
    rect(tile, 0, 0, CELL, 1, tone(-0.045));
  },
};

const floorOf = ({ floor: [pattern, lightness, chroma, hue] }, index) => {
  const tile = blank(CELL, DEPTH);
  const tone = d => oklch(lightness + d, chroma, hue);
  rect(tile, 0, 0, CELL, DEPTH, tone(0));
  FLOORS[pattern](tile, tone, randomFrom(97 + index * 31));
  return tile;
};

// What lies on the floor is foreshortened as the floor is: strips running
// side to side are thinner than those running away. Both markers carry a
// light and a dark line, since no single colour reaches 3:1 on every floor
// (markers.test.ts).
const TAPE = {
  light: [255, 226, 140],
  base: [242, 193, 78],
  dark: [196, 138, 46],
  rim: [42, 24, 18],
};
const SHEET = {
  fill: [92, 170, 224],
  line: [214, 242, 255],
  rim: [22, 44, 84],
};

const TORN = {
  light: [230, 179, 166],
  base: [164, 72, 76],
  rim: [44, 20, 32],
};

const cursor = height => {
  const image = blank(CELL, height);
  const [left, right] = [4, CELL - 5];
  const [top, bottom] = [height > 40 ? 3 : 2, height - 3];
  const across = height < 30 ? 10 : 14;
  const down = height > 40 ? 11 : height > 24 ? 8 : 6;
  const on = (x, y) => {
    const u = Math.min(x - left, right - x);
    const v = Math.min(y - top, bottom - y);
    return u >= 0 && v >= 0 && u < across && v < down && (u < 4 || v < 3);
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < CELL; x++) {
      if (on(x, y)) {
        const lit = on(x, y - 1) ? TAPE.base : TAPE.light;
        rect(image, x, y, 1, 1, on(x, y + 1) ? lit : TAPE.dark);
      } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))
        rect(image, x, y, 1, 1, TAPE.rim);
    }
  }
  return image;
};

const hint = height => {
  const image = blank(CELL, height);
  rect(image, 2, 1, CELL - 4, height - 2, SHEET.rim);
  rect(image, 3, 2, CELL - 6, height - 4, SHEET.line);
  rect(image, 5, 3, CELL - 10, height - 6, SHEET.fill, 0.42);
  return image;
};

// Two strips of old tape, each torn through once and at another place, so it
// says "broken" without its colour
const refused = height => {
  const image = blank(CELL, height);
  const [from, to, thick] = [4, 44, 4];
  const strip = (top, tear) => {
    for (let row = 0; row < thick; row++) {
      const colour = [TORN.light, TORN.base, TORN.base, TORN.rim][row];
      for (const [start, end] of [
        [from + (row % 2), tear - (thick - 1 - row)],
        [tear + 5 + row, to - ((row + 1) % 2)],
      ]) {
        rect(image, start - 1, top + row, end - start + 2, 1, TORN.rim);
        rect(image, start, top + row, end - start, 1, colour);
      }
    }
  };
  strip(2, 28);
  strip(height - 6, 16);
  return image;
};

const grain = ({ face, bottom, tone, random }, count, step) => {
  for (let i = 0; i < count; i++) {
    const x = 1 + whole(random(CELL - 4));
    const y = 3 + whole(random(Math.max(1, bottom - 5)));
    const width = 2 + whole(random(2));
    rect(face, x, y, width, 1, tone(random(1) < 0.5 ? step : -step));
  }
};

const uprights = ({ face, bottom, tone }, every, dark, light) => {
  for (let x = 0; x < CELL; x += every) {
    rect(face, x, 0, 1, bottom, tone(dark));
    rect(face, x + 1, 0, 1, bottom, tone(light));
  }
};

/** Courses of `width` by `height`, every other one moved by half a width */
const courses = (
  { face, bottom, tone },
  { width, height, from, joint, base = 0, chroma = 1, step, shades },
) => {
  const across = CELL / width;
  for (let y = from; y < bottom; y++) {
    const up = bottom - 1 - y;
    const row = whole(up / height);
    for (let x = 0; x < CELL; x++) {
      const along = (x + (row % 2) * (width / 2)) % CELL;
      const column = whole(along / width) % across;
      const shade =
        ((column * 7 + row * 5 + ((column * row) % 3)) % shades) -
        (shades - 1) / 2;
      const isJoint = up % height === height - 1 || along % width === 0;
      const colour = isJoint ? tone(joint) : tone(base + shade * step, chroma);
      rect(face, x, y, 1, 1, colour);
    }
  }
};

const WALLS = {
  grain: wall => grain(wall, wall.tall ? 46 : 12, 0.016),
  panels: wall => {
    grain(wall, wall.tall ? 40 : 8, 0.014);
    uprights(wall, 12, -0.045, 0.03);
  },
  boards: wall => {
    grain(wall, wall.tall ? 40 : 8, 0.014);
    uprights(wall, 24, -0.05, 0.03);
  },
  slats: wall => uprights(wall, 4, -0.075, 0.03),
  wood: wall => {
    const { face, bottom, tone, random, tall } = wall;
    uprights(wall, 12, -0.06, 0.03);
    for (let i = 0; i < (tall ? 12 : 4); i++) {
      const x = whole(random(4)) * 12 + 4 + whole(random(5));
      const y = 3 + whole(random(bottom - 10));
      rect(face, x, y, 1, Math.min(6, bottom - y - 1), tone(-0.03));
    }
  },
  dots: ({ face, bottom, tone, tall }) => {
    for (let y = tall ? 5 : 4; y < bottom - 1; y += 6) {
      for (let x = 0; x < CELL; x += 8) {
        const u = (x + (whole(y / 6) % 2) * 4 + 2) % CELL;
        rect(face, u, y, 2, 1, tone(0.04));
        rect(face, u, y + 1, 2, 1, tone(-0.03));
      }
    }
  },
  tiles: wall => {
    const { face, bottom, tone, tall } = wall;
    // On the back wall they reach half way up, plaster above
    const from = tall ? bottom - 26 : 2;
    if (tall) grain(wall, 34, 0.014);
    courses(wall, {
      width: 12,
      height: 6,
      from,
      joint: -0.055,
      base: 0.035,
      chroma: 0.6,
      step: 0.007,
      shades: 5,
    });
    if (tall) {
      rect(face, 0, from - 2, CELL, 2, tone(0.07, 0.5));
      rect(face, 0, from, CELL, 1, tone(-0.09));
    }
  },
  stone: wall =>
    courses(wall, {
      width: 16,
      height: 5,
      from: 2,
      joint: -0.05,
      step: 0.01,
      shades: 4,
    }),
  blocks: wall =>
    courses(wall, {
      width: 24,
      height: 8,
      from: 2,
      joint: -0.05,
      step: 0.01,
      shades: 4,
    }),
  metal: wall => {
    const { face, bottom, tone } = wall;
    uprights(wall, 24, -0.07, 0.04);
    for (let y = 6; y < bottom; y += 12) {
      for (const x of [4, 20, 28, 44]) rect(face, x, y, 1, 1, tone(-0.1));
    }
  },
};

const wallOf = ({ wall, skirting }, height, skirtingHeight, index) => {
  const [pattern, lightness, chroma, hue] = wall;
  const face = blank(CELL, height);
  const tone = (d, k = 1) => oklch(lightness + d, chroma * k, hue);
  const bottom = height - skirtingHeight;
  rect(face, 0, 0, CELL, height, tone(0));
  WALLS[pattern]({
    face,
    bottom,
    tone,
    random: randomFrom(311 + index * 7),
    tall: height === BACK,
  });
  const [light, ...tint] = skirting;
  rect(face, 0, 0, CELL, 2, tone(-0.045));
  rect(face, 0, bottom, CELL, skirtingHeight, oklch(light, ...tint));
  rect(face, 0, bottom, CELL, 1, oklch(light + 0.12, ...tint));
  rect(face, 0, height - 1, CELL, 1, oklch(light - 0.14, ...tint));
  return face;
};

const glass = (image, x, y, width, height) => {
  for (let v = 0; v < height; v++) {
    for (let u = 0; u < width; u++) {
      const band = (u + v) % 14;
      const [shine, streak, pane] = GLASS;
      const colour = band < 3 ? shine : band === 5 ? streak : pane;
      rect(image, x + u, y + v, 1, 1, colour);
    }
  }
};

// Seen from above: the sill shows its top, the lintel stays out of sight
const backWindow = () => {
  const image = blank(CELL, BACK);
  const x = 10;
  const y = 9;
  const width = 28;
  const height = 36;
  rect(image, x - 1, y - 1, width + 2, height + 2, OUTLINE);
  rect(image, x, y, width, height, CREAM);
  rect(image, x, y, width, 1, CREAM_SHADE);
  rect(image, x + width - 1, y, 1, height, CREAM_SHADE);
  for (const left of [x + 3, x + 15]) {
    for (const [top, tall] of [
      [y + 3, 11],
      [y + 16, height - 19],
    ]) {
      glass(image, left, top, 10, tall);
      rect(image, left, top, 10, 1, GLASS_EDGE);
      rect(image, left, top, 1, tall, GLASS_EDGE);
      rect(image, left, top + tall, 10, 1, CREAM_SHADE);
    }
  }
  const sill = y + height - 1;
  rect(image, x - 3, sill, width + 6, 5, OUTLINE);
  rect(image, x - 2, sill, width + 4, 4, CREAM_LIGHT);
  rect(image, x - 2, sill + 3, width + 4, 1, CREAM_SHADE);
  rect(image, x - 1, sill + 5, width + 5, 2, SHADOW, 0.2);
  return image;
};

const topEdge = image => {
  rect(image, 0, 0, CELL, 6, CREAM);
  rect(image, 0, 0, CELL, 1, OUTLINE);
  rect(image, 0, 1, CELL, 1, CREAM_LIGHT);
  for (const x of [12, 36]) rect(image, x, 2, 1, 3, CREAM_JOINT);
  rect(image, 0, 5, CELL, 1, CREAM_SHADE);
  return image;
};

const side = () => {
  const image = blank(6, DEPTH);
  rect(image, 0, 0, 6, DEPTH, CREAM);
  rect(image, 0, 0, 1, DEPTH, OUTLINE);
  rect(image, 5, 0, 1, DEPTH, OUTLINE);
  rect(image, 1, 0, 1, DEPTH, CREAM_LIGHT);
  rect(image, 4, 0, 1, DEPTH, CREAM_SHADE);
  return image;
};

const sideWindow = () => {
  const image = side();
  const long = DEPTH - 14;
  rect(image, 0, 7, 6, long, OUTLINE);
  rect(image, 1, 8, 4, long - 2, CREAM);
  glass(image, 2, 9, 2, long - 4);
  rect(image, 1, DEPTH / 2 - 1, 4, 1, CREAM);
  return image;
};

const BRICK = [86, 92, 124];
const BRICK_LIGHT = [98, 104, 138];
const BRICK_SHADE = [72, 77, 108];
const PLINTH = [58, 60, 90];

const TOP = 6;
const FRONT = 22;

const front = () => {
  const image = topEdge(blank(CELL, FRONT));
  rect(image, 0, TOP, CELL, FRONT - TOP, BRICK);
  for (let y = 0; y < 13; y++) {
    const course = whole(y / 5);
    for (let x = 0; x < CELL; x++) {
      const along = (x + (course % 2) * 6) % CELL;
      const lit = y % 5 === 0 && whole(along / 12) === (course * 2 + 1) % 4;
      if (y % 5 === 4 || along % 12 === 0)
        rect(image, x, TOP + y, 1, 1, BRICK_SHADE);
      else if (lit) rect(image, x, TOP + y, 1, 1, BRICK_LIGHT);
    }
  }
  rect(image, 0, TOP, CELL, 1, OUTLINE);
  rect(image, 0, TOP + 1, CELL, 2, BRICK_SHADE);
  rect(image, 0, FRONT - 3, CELL, 3, PLINTH);
  rect(image, 0, FRONT - 1, CELL, 1, INK);
  return image;
};

// The glass runs from the cut down into the brick, so it reads as a window
// from above; some wall stays under the sill, or it would read as a door
const frontWindow = () => {
  const image = front();
  const x = 7;
  const width = 34;
  const sill = 13;
  rect(image, x - 1, 0, width + 2, sill, OUTLINE);
  rect(image, x, 1, width, sill - 1, CREAM);
  rect(image, x + 2, 2, width - 4, 3, [176, 220, 240]);
  rect(image, x + 2, 2, width - 4, 1, GLASS_EDGE);
  rect(image, x + 16, 2, 2, 3, CREAM);
  rect(image, x, TOP, width, 1, CREAM_SHADE);
  for (const [left, shift] of [
    [x + 2, 2],
    [x + 18, 9],
  ]) {
    for (let v = 0; v < 6; v++) {
      for (let u = 0; u < 14; u++) {
        const band = (u + v + shift) % 17;
        const pane = band === 5 ? [158, 200, 222] : [116, 164, 198];
        const colour = band < 3 ? [190, 222, 236] : pane;
        rect(image, left + u, TOP + 1 + v, 1, 1, colour);
      }
    }
  }
  rect(image, x - 2, sill, width + 4, 2, CREAM_LIGHT);
  rect(image, x - 2, sill + 2, width + 4, 1, CREAM_SHADE);
  rect(image, x - 1, sill + 3, width + 3, 1, BRICK_SHADE);
  return image;
};

const WOOD = [176, 106, 56];
const WOOD_LIGHT = [208, 138, 76];
const WOOD_SHADE = [138, 77, 42];
const WOOD_EDGE = [74, 44, 42];
const BRASS = [243, 210, 122];

// A white frame standing on the floor, its top edge joining the wall's
const frame = (image, x, width) => {
  rect(image, x, 0, width, FRONT, OUTLINE);
  rect(image, x + 1, 1, width - 2, FRONT - 1, CREAM);
  rect(image, x + 1, 3, width - 2, 1, CREAM_SHADE);
};

const frontEntrance = () => {
  const image = front();
  frame(image, 8, 32);
  rect(image, 11, 4, 26, 17, WOOD_EDGE);
  for (const x of [12, 25]) {
    rect(image, x, 5, 11, 16, WOOD);
    rect(image, x, 5, 11, 1, WOOD_LIGHT);
    rect(image, x + 2, 7, 7, 6, WOOD_EDGE);
    rect(image, x + 3, 8, 5, 3, GLASS[2]);
    rect(image, x + 3, 11, 5, 1, GLASS_EDGE);
    rect(image, x + 2, 15, 7, 4, WOOD_SHADE);
    rect(image, x + 3, 16, 6, 3, WOOD);
  }
  for (const x of [21, 26]) rect(image, x, 13, 1, 3, BRASS);
  rect(image, 8, FRONT - 1, 32, 1, INK);
  return image;
};

const door = () => {
  const image = blank(CELL, 6 + INSIDE);
  frame(image, 14, 20);
  rect(image, 17, 4, 14, 18, WOOD_EDGE);
  rect(image, 18, 5, 12, 17, WOOD);
  rect(image, 18, 5, 12, 1, WOOD_LIGHT);
  rect(image, 18, 5, 1, 17, WOOD_LIGHT);
  for (const [y, height] of [
    [7, 5],
    [14, 6],
  ]) {
    rect(image, 20, y, 8, height, WOOD_SHADE);
    rect(image, 21, y + 1, 7, height - 1, WOOD);
  }
  rect(image, 27, 12, 2, 2, WOOD_EDGE);
  rect(image, 27, 12, 2, 1, BRASS);
  rect(image, 18, 21, 12, 1, WOOD_SHADE);
  return image;
};

// Seen from above: the leaf's top edge between two posts, a handle on each
// side. In the lower half of its cell, clear of the face of a wall above it
const sideDoor = () => {
  const image = blank(12, DEPTH);
  for (const y of [12, 34]) {
    rect(image, 1, y, 10, 6, OUTLINE);
    rect(image, 2, y + 1, 8, 4, CREAM);
    rect(image, 2, y + 4, 8, 1, CREAM_SHADE);
  }
  rect(image, 3, 18, 6, 16, WOOD_EDGE);
  rect(image, 4, 18, 4, 16, WOOD);
  rect(image, 4, 18, 1, 16, WOOD_LIGHT);
  rect(image, 7, 18, 1, 16, WOOD_SHADE);
  for (const [x, brass] of [
    [0, 1],
    [9, 9],
  ]) {
    rect(image, x, 26, 3, 5, WOOD_EDGE);
    rect(image, brass, 27, 2, 3, BRASS);
  }
  return image;
};

const pictures = {
  'walls/top': topEdge(blank(CELL, 6)),
  'walls/side': side(),
  'walls/side-window': sideWindow(),
  'walls/back-window': backWindow(),
  'walls/front': front(),
  'walls/front-window': frontWindow(),
  'walls/front-entrance': frontEntrance(),
  'walls/door': door(),
  'walls/side-door': sideDoor(),
};
for (const height of MARKER_HEIGHTS) {
  pictures[`markers/cursor-${height}`] = cursor(height * MIN_DENSITY);
  pictures[`markers/hint-${height}`] = hint(height * MIN_DENSITY);
  pictures[`markers/refused-${height}`] = refused(height * MIN_DENSITY);
}
Object.entries(ROOMS).forEach(([name, room], index) => {
  pictures[`floors/${name}`] = floorOf(room, index);
  pictures[`walls/back-${name}`] = wallOf(room, BACK, 8, index);
  pictures[`walls/inside-${name}`] = wallOf(room, INSIDE, 6, index);
});

await Promise.all(
  Object.entries(pictures).map(([name, image]) =>
    save(
      image,
      fileURLToPath(new URL(`../sources/pixel/${name}.png`, import.meta.url)),
    ),
  ),
);
