// Draws the phone that turns upright, for the message a phone held sideways
// shows, straight onto the pixel grid: four steps and the still picture in one
// row, `turn-phone.webp`. One art pixel per stage pixel, like the endings.
//   node --import tsx src/assets/scripts/turn-phone.mjs
import { fileURLToPath } from 'node:url';

import { MIN_DENSITY, TURN_PHONE, TURN_PHONE_POSES } from '../manifest.ts';
import { sharp } from './image.mjs';

const COLOUR = {
  line: '#23263a',
  light: '#e8ebf2',
  base: '#b4bccd',
  dark: '#7e88a3',
  screen: '#2a3354',
};
const ARROW = { light: '#fff0a0', base: '#ffd23f', dark: '#c98a1b' };
const PHONE = { width: 24, height: 40, corner: 4 };
const RADIANS = Math.PI / 180;

const canvas = (width, height) => ({
  width,
  height,
  data: Buffer.alloc(width * height * 4),
});

const set = (to, x, y, colour) => {
  if (x < 0 || y < 0 || x >= to.width || y >= to.height) return;
  const at = (y * to.width + x) * 4;
  to.data.writeUInt32BE(
    ((parseInt(colour.slice(1), 16) << 8) | 0xff) >>> 0,
    at,
  );
};

const fill = (to, left, top, width, height, colourAt) => {
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) set(to, left + x, top + y, colourAt(x, y));
};

/** The game on the phone: four rooms, someone in each, and the cast row */
const SCREEN = (() => {
  const width = 18;
  const rows = Array.from({ length: 32 }, () => Array(width).fill(null));
  const to = (x, y, colour) => {
    if (x < width) rows[y][x] = colour;
  };
  const rooms = [
    [1, 2, 8, 10, '#d9cfb8', '#c4b89d', '#e2c67c'],
    [10, 2, 7, 10, '#6f93c4', '#5f82b3', '#a9bccd'],
    [1, 13, 11, 11, '#9a9eae', '#878b9d', '#c9cedb'],
    [13, 13, 4, 11, '#a8674b', '#955840', '#7a4433'],
  ];
  for (const [left, top, w, h, floor, darker, wall] of rooms)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const checked = ((x >> 2) + ((y - 2) >> 2)) % 2 ? floor : darker;
        to(left + x, top + y, y < 2 ? wall : checked);
      }
  const people = [
    [4, 6, '#e8433f'],
    [13, 7, '#7fc241'],
    [5, 18, '#ff8a3c'],
    [15, 18, '#b07ad8'],
  ];
  for (const [left, top, clothes] of people)
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 2; x++)
        to(left + x, top + y, y === 0 ? '#f3c79f' : clothes);
  for (let face = 0; face < 4; face++)
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) {
        const [light, dark] =
          face === 0 ? [ARROW.base, ARROW.dark] : ['#8d97b8', '#6b7599'];
        to(2 + face * 4 + x, 27 + y, y < 2 ? light : dark);
      }
  return rows;
})();

/** How far a point lies outside a rounded box round 0, 0; negative inside */
const outside = (x, y, width, height, corner) => {
  const dx = Math.abs(x) - width / 2 + corner;
  const dy = Math.abs(y) - height / 2 + corner;
  return (
    Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) +
    Math.min(Math.max(dx, dy), 0) -
    corner
  );
};

const edge = (u, v) => outside(u, v, PHONE.width, PHONE.height, PHONE.corner);

/** The colour at a point of the upright phone, lit from the top left however it is turned */
const phoneAt = (u, v, cos, sin) => {
  const beyond = edge(u, v);
  if (beyond > 0) return null;
  if (beyond > -1) return COLOUR.line;
  const frame = outside(u, v, PHONE.width - 6, PHONE.height - 8, 1);
  if (frame > 0) {
    const speaker =
      Math.abs(u) < 2.5 && Math.abs(v + PHONE.height / 2 - 2.5) < 0.55;
    if (speaker) return COLOUR.dark;
    const du = edge(u + 0.5, v) - edge(u - 0.5, v);
    const dv = edge(u, v + 0.5) - edge(u, v - 0.5);
    const away = du * cos - dv * sin + (du * sin + dv * cos);
    if (away < -0.3) return COLOUR.light;
    return away > 0.3 ? COLOUR.dark : COLOUR.base;
  }
  if (frame > -1) return COLOUR.line;
  const row = SCREEN[Math.floor(v + SCREEN.length / 2)];
  return row?.[Math.floor(u + row.length / 2)] ?? COLOUR.screen;
};

/** A phone round (cx, cy), turned clockwise. A tilted pixel takes the colour that covers most of it */
const phone = (to, cx, cy, degrees) => {
  const cos = Math.cos(degrees * RADIANS);
  const sin = Math.sin(degrees * RADIANS);
  const samples = degrees % 90 ? 5 : 1;
  for (let y = 0; y < to.height; y++)
    for (let x = 0; x < to.width; x++) {
      const votes = new Map();
      for (let j = 0; j < samples; j++)
        for (let i = 0; i < samples; i++) {
          const dx = x + (i + 0.5) / samples - cx;
          const dy = y + (j + 0.5) / samples - cy;
          const colour = phoneAt(
            dx * cos + dy * sin,
            dy * cos - dx * sin,
            cos,
            sin,
          );
          votes.set(colour, (votes.get(colour) ?? 0) + 1);
        }
      const [[most]] = [...votes].sort((a, b) => b[1] - a[1]);
      if (most) set(to, x, y, most);
    }
};

/** An arrow along a circle, against the clock; 0 degrees is right, -90 up */
const roundArrow = (to, cx, cy, radius, from, until) => {
  const tip = until * RADIANS;
  const [tipX, tipY] = [
    cx + radius * Math.cos(tip),
    cy + radius * Math.sin(tip),
  ];
  const [aheadX, aheadY] = [Math.sin(tip), -Math.cos(tip)];
  const covers = (x, y) => {
    const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
    const turned = (from - Math.atan2(dy, dx) / RADIANS + 720) % 360;
    if (Math.abs(Math.hypot(dx, dy) - radius) <= 2 && turned <= from - until)
      return true;
    const [hx, hy] = [x + 0.5 - tipX, y + 0.5 - tipY];
    const ahead = hx * aheadX + hy * aheadY;
    const aside = Math.abs(hy * aheadX - hx * aheadY);
    return ahead >= -0.5 && ahead <= 6 && aside <= 6.6 - ahead * 1.05;
  };
  const inside = (x, y) =>
    x >= 0 && y >= 0 && x < to.width && y < to.height && covers(x, y);
  for (let y = 0; y < to.height; y++)
    for (let x = 0; x < to.width; x++) {
      if (!covers(x, y)) continue;
      const lit = !inside(x, y - 1) && !inside(x - 1, y);
      const below = inside(x, y + 1) ? ARROW.base : ARROW.dark;
      set(to, x, y, lit ? ARROW.light : below);
    }
};

const arrowRight = (to, left, middle) => {
  const shade = (y, reach) => {
    if (y === -reach) return ARROW.light;
    return y === reach ? ARROW.dark : ARROW.base;
  };
  fill(to, left, middle - 1, 7, 3, (_, y) => shade(y - 1, 1));
  for (let x = 0; x < 6; x++) {
    const reach = 5 - x;
    fill(to, left + 7 + x, middle - reach, 1, reach * 2 + 1, (_, y) =>
      shade(y - reach, reach),
    );
  }
};

const step = degrees => to => {
  const middle = to.width / 2;
  phone(to, middle, middle, degrees);
  if (degrees === 0) return;
  roundArrow(to, middle, middle, 28, -22, -58);
  roundArrow(to, middle, middle, 28, 158, 122);
};

const DRAW = {
  sideways: step(90),
  tilted: step(60),
  rising: step(30),
  upright: step(0),
  // Arrows round an upright phone would ask to turn it further
  still: to => {
    phone(to, 20, 28, 90);
    arrowRight(to, 44, 21);
    phone(to, 71, 21, 0);
  },
};

const pictures = TURN_PHONE_POSES.map(pose => {
  const { x, width, height } = TURN_PHONE[pose];
  const picture = canvas(width, height);
  DRAW[pose](picture);
  return { x, ...picture };
});

const row = await sharp({
  create: {
    width: Math.max(...pictures.map(({ x, width }) => x + width)),
    height: Math.max(...pictures.map(({ height }) => height)),
    channels: 4,
    background: '#00000000',
  },
})
  .composite(
    pictures.map(({ x, width, height, data }) => ({
      input: data,
      raw: { width, height, channels: 4 },
      left: x,
      top: 0,
    })),
  )
  .png()
  .toBuffer({ resolveWithObject: true });

await sharp(row.data)
  .resize(row.info.width * MIN_DENSITY, null, { kernel: 'nearest' })
  .webp({ lossless: true })
  .toFile(fileURLToPath(new URL('../turn-phone.webp', import.meta.url)));
