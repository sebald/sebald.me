import drawings from '../../assets/arena/pm-nadia.json';
import { ARENA } from '../../lib/arena/cast';
import { INK, LIGHT, type MakeProps, bakeArt, canvasOf } from './kit';

const { floor: FLOOR } = ARENA;

/** An appointment, flat towards us and on its edge */
const CARD = [
  '..k..........k..',
  'rrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  'wwwwwwwwwwwwwwww',
  'wggwggwggwggwgww',
  'wwwwwwwwwwwwwwww',
  'wggwggwrrwggwgww',
  'wwwwwwwrrwwwwwww',
  'wggwggwggwggwwss',
  'wwwwwwwwwwwwwsss',
];
const EDGE = [
  '...rrrrrrrrrr...',
  '..rrrrrrrrrrrr..',
  '.wwwwwwwwwwwwww.',
  'wwggwggwggwggwww',
  '.wwwwwwwwwwwwss.',
];
const CARDS = ['#ef5b52', '#3f8fe0', '#f0a030'] as const;

/** Everybody's hand but the first, which is drawn: other sleeves, other skins */
const SLEEVES = [
  [0x163f58, 0x22809c, 0x35b8d0],
  [0x541742, 0xa82c6c, 0xe8468f],
  [0x66231c, 0xc9512a, 0xff7b3d],
] as const;
const SKINS = [
  [0x5a3320, 0x7a4a33, 0xa5673f, 0xc98a5c],
  [0x8a4f3a, 0xd98f6c, 0xf0b08c, 0xffd3b5],
  [0x3a2018, 0x5a3325, 0x7d4a33, 0x9c6446],
] as const;

/** Whole colours swapped by how light they are; the outline stays */
const recolour = (pixels: Uint8ClampedArray, who: number) => {
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const r = pixels[i]!;
    const g = pixels[i + 1]!;
    const b = pixels[i + 2]!;
    const lit = (r * 3 + g * 6 + b) / 10;
    if (lit < 45) continue;
    const to =
      g > r + 8
        ? SLEEVES[who]![lit < 72 ? 0 : lit < 100 ? 1 : 2]
        : r > b + 40 && lit < 200
          ? SKINS[who]![lit < 95 ? 0 : lit < 128 ? 1 : lit < 165 ? 2 : 3]
          : null;
    if (to === null) continue;
    pixels[i] = to >> 16;
    pixels[i + 1] = (to >> 8) & 255;
    pixels[i + 2] = to & 255;
  }
};

const handOf = (sheet: HTMLImageElement, colour: number, down: boolean) => {
  const { x, y, width, height } = drawings.hand;
  const { canvas, ctx } = canvasOf(width, height, true);
  ctx.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  const flat = ctx.getImageData(0, 0, width, height);
  if (colour) recolour(flat.data, colour - 1);
  if (!down) {
    ctx.putImageData(flat, 0, 0);
    return canvas;
  }
  // A quarter turn, pixel by pixel: the fingers point to the floor
  const turned = canvasOf(height, width);
  const image = turned.ctx.createImageData(height, width);
  const from = new Uint32Array(flat.data.buffer);
  const to = new Uint32Array(image.data.buffer);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++)
      to[i * height + height - 1 - j] = from[j * width + i]!;
  turned.ctx.putImageData(image, 0, 0);
  return turned.canvas;
};

export const props: MakeProps = ({ ctx, box, stamp }, sheet) => {
  const hands = new Map<string, HTMLCanvasElement>();
  const hand = (colour: number, down: boolean) => {
    const key = `${colour}${down}`;
    const picture = hands.get(key) ?? handOf(sheet, colour, down);
    hands.set(key, picture);
    return picture;
  };
  const cardSprites = new Map<string, HTMLCanvasElement>();
  const cardSprite = (colour: number, flat: boolean) => {
    const key = `${colour}:${flat ? 1 : 0}`;
    let baked = cardSprites.get(key);
    if (!baked) {
      baked = bakeArt(flat ? CARD : EDGE, {
        r: CARDS[colour as 0],
        w: '#ffffff',
        g: '#9aa3bd',
        s: '#c9cfe0',
        k: '#4a4668',
      });
      cardSprites.set(key, baked);
    }
    return baked;
  };
  return {
    over: {
      beep(e) {
        const r = 6 + (e.t >> 2) * 4;
        for (const turn of [-0.6, 0, 0.6]) {
          const a = turn * 1.4 - 0.9;
          for (let k = -2; k <= 2; k++)
            box(
              e.x + Math.cos(a) * r + k * 0.2,
              e.y + Math.sin(a) * r + k * 0.8,
              2,
              2,
              LIGHT,
            );
        }
      },
      card(e) {
        const t = e.t - e.delay;
        if (t < 0) return;
        const flying = e.burstAt ? e.t - e.burstAt : 0;
        if (flying > 30 && (flying >> 2) % 2) return;
        const side = e.seed % 2 ? 1 : -1;
        let { x } = e;
        let y = -14 + t * 2 + 0.22 * t * t;
        if (e.bounce) {
          const met = (-2 + Math.sqrt(4 + 0.88 * (e.bounce + 14))) / 0.44;
          if (t > met) {
            const since = t - met;
            x += side * Math.min(since, 22) * 1.1;
            y = e.bounce - 1.8 * since + 0.16 * since * since;
          }
        }
        const down = y >= e.floor;
        y = Math.min(y, e.floor);
        if (flying) {
          const z = Math.min(flying, 30);
          x += side * z * (1 + (e.seed % 5) * 0.5);
          y = Math.min(
            FLOOR + 3 - (e.seed % 5) * 2,
            y - z * (2.4 + (e.seed % 4) * 0.5) + 0.17 * z * z,
          );
        }
        const flat =
          flying && flying < 30
            ? (flying >> 2) % 2 === 1
            : !down && (t >> 2) % 3 !== 1;
        stamp(cardSprite(e.colour, flat), x, y);
      },
      ping(e) {
        const { t, x } = e;
        if (t > e.life - 10 && (t >> 1) % 2) return;
        const y = e.y - (t < 3 ? 1 : t < 6 ? 3 : 2);
        box(x - 10, y - 7, 20, 13, INK);
        box(x - 5, y + 6, 5, 3, INK);
        box(x - 9, y - 6, 18, 11, '#ffffff');
        box(x - 4, y + 5, 3, 2, '#ffffff');
        box(x - 6, y - 3, 11, 2, '#9aa3bd');
        box(x - 6, y + 1, 7, 2, '#9aa3bd');
        box(x + 5, y - 10, 8, 8, INK);
        box(x + 6, y - 9, 6, 6, '#ef5b52');
      },
      hand(e) {
        const picture = hand(e.colour, e.down === true);
        const { width: w, height: h } = picture;
        // The arm goes on past the drawing: its last row or column, repeated
        if (e.down) {
          const x = Math.round(e.x - w / 2);
          const y = Math.round(e.y) - h;
          if (y > 0) ctx.drawImage(picture, 0, 0, w, 1, x, 0, w, y);
          ctx.drawImage(picture, x, y);
          return;
        }
        const y = Math.round(e.y - h / 2);
        ctx.save();
        ctx.translate(Math.round(e.x), 0);
        ctx.scale(e.d, 1);
        ctx.drawImage(picture, 0, 0, 1, h, -w - 400, y, 400, h);
        ctx.drawImage(picture, -w, y);
        ctx.restore();
      },
    },
  };
};
