import type { Effect } from '@sebald/blip-ui/sound';

import type { Rect } from '../assets/art';
import type { TARGET_POSES } from '../assets/manifest';
import type { CharacterId, ObjectId } from '../lib/cast';
import { noise, pulse, triangle } from './sounds';

/** Whoever or whatever a case is about */
export type TargetId = ObjectId | keyof typeof TARGET_POSES;

/** The target's own picture, copied in pieces onto a canvas, in art pixels */
export interface Sheet {
  g: CanvasRenderingContext2D;
  size: Pick<Rect, 'width' | 'height'>;
  copy: (from: Rect, to?: Partial<Rect>) => void;
}

interface Pose {
  paint: (sheet: Sheet) => void;
  /** Stage pixels to the right, and up */
  x?: number;
  up?: number;
}

export interface Answer {
  /** `side` is where the culprit is, 1 to the right and -1 to the left */
  at: (step: number, side: number) => Pose;
  /** What flies about it, in stage pixels from the middle of its feet */
  around?: (g: CanvasRenderingContext2D, step: number, side: number) => void;
  sound: Effect;
  /** The step that shows it best, for a still */
  peak: number;
}

/** The value for a step; the last one holds */
const held = <T>(values: readonly T[], step: number): T =>
  values[Math.min(step, values.length - 1)]!;

const whole = ({ size: { width, height }, copy }: Sheet) =>
  copy({ x: 0, y: 0, width, height });

/** Leaning by `by` art pixels at the top, the feet where they are; only the upper `part` of it bends */
const lean =
  (by: number, part = 1) =>
  ({ size: { width, height }, copy }: Sheet) => {
    const bends = height * part;
    for (let y = 0; y < height; y++)
      copy(
        { x: 0, y, width, height: 1 },
        { x: y < bends ? Math.round(by * (1 - y / bends)) : 0 },
      );
  };

/** The laptop, its lid `open` from 0 to 1 */
const lid =
  (open: number) =>
  ({ copy, size: { width, height } }: Sheet) => {
    const top = 4;
    const hinge = 21;
    const shown = Math.max(2, Math.round((hinge - top) * open));
    for (let y = 0; y < shown; y++)
      copy(
        {
          x: 0,
          y: top + Math.floor((y * (hinge - top)) / shown),
          width,
          height: 1,
        },
        { y: hinge - shown + y },
      );
    copy({ x: 0, y: hinge, width, height: height - hinge });
  };

/** The roadmap, `gap` art pixels of it between its two rolls */
const unrolled =
  (gap: number) =>
  ({ copy, size: { width, height } }: Sheet) => {
    const roll = 8;
    const paper = width - 2 * roll;
    const left = Math.floor((paper - gap) / 2);
    copy({ x: 0, y: 0, width: roll, height }, { x: left });
    copy(
      { x: width - roll, y: 0, width: roll, height },
      { x: left + roll + gap },
    );
    for (let x = 0; x < gap; x++)
      copy(
        { x: roll + Math.floor((x * paper) / gap), y: 0, width: 1, height },
        { x: left + roll + x },
      );
  };

/** The inbox, its letter `up` art pixels out of it */
const letter = (up: number) => (sheet: Sheet) => {
  whole(sheet);
  sheet.g.fillStyle = '#8f2a33';
  sheet.g.fillRect(9, 14, 15, 10);
  sheet.copy({ x: 9, y: 14, width: 15, height: 10 }, { y: 14 - up });
  sheet.copy({ x: 5, y: 24, width: 23, height: 8 });
};

/** Pressed down to a `part` of its height, its foot where it is */
const pressed =
  (part: number) =>
  ({ copy, size: { width, height } }: Sheet) => {
    const shown = Math.round(height * part);
    for (let y = 0; y < shown; y++)
      copy(
        { x: 0, y: Math.floor((y * height) / shown), width, height: 1 },
        { y: height - shown + y },
      );
  };

type Colour = readonly [number, number, number];

/** The server's lamps, all on or all off */
const lamps = (on: boolean) => (sheet: Sheet) => {
  whole(sheet);
  const { g, size } = sheet;
  const { e: x, f: y } = g.getTransform();
  const picture = g.getImageData(x, y, size.width, size.height);
  const { data } = picture;
  for (let i = 0; i < data.length; i += 4) {
    const [red, green] = [data[i]!, data[i + 1]!];
    if (data[i + 3]! < 128) continue;
    const isGreen = green > 150 && red < 140;
    const isRed = red > 170 && green < 110;
    if (!isGreen && !isRed) continue;
    const colour: Colour = isGreen
      ? on
        ? [190, 255, 120]
        : [38, 66, 58]
      : on
        ? [255, 90, 80]
        : [92, 40, 52];
    data.set(colour, i);
  }
  g.putImageData(picture, x, y);
};

/** How far the marker has drawn */
const drawn = (step: number) => held([0, 3, 6, 9, 12], step);

/** Uwe's padlock, `x` art pixels aside on its screen, or open and green */
const padlock =
  (x: number, open = false) =>
  (sheet: Sheet) => {
    whole(sheet);
    const { g, copy } = sheet;
    const lock = { x: 15, y: 40, width: 9, height: 8 };
    g.fillStyle = '#eef1f6';
    g.fillRect(lock.x, lock.y, lock.width, 1);
    g.fillStyle = '#c3c9d6';
    g.fillRect(lock.x - 1, lock.y + 1, lock.width + 2, lock.height - 1);
    if (!open) return copy(lock, { x: lock.x + x });
    g.fillStyle = '#2c7a45';
    g.fillRect(lock.x, lock.y + 3, lock.width, 5);
    g.fillRect(lock.x + 1, lock.y + 1, 2, 2);
    g.fillRect(lock.x + 1, lock.y, 7, 1);
    g.fillRect(lock.x + 6, lock.y + 1, 2, 1);
    g.fillStyle = '#7bd88a';
    g.fillRect(lock.x + 1, lock.y + 4, lock.width - 2, 3);
    g.fillStyle = '#fff3e4';
    g.fillRect(lock.x + 4, lock.y + 5, 1, 2);
  };

/** Sam's updates, `done` of the bar's 14 art pixels */
const updated = (done: number) => (sheet: Sheet) => {
  whole(sheet);
  const { g } = sheet;
  const bar = { x: 13, y: 43, width: 14 };
  g.fillStyle = '#f5f1e9';
  g.fillRect(bar.x, bar.y, bar.width, 3);
  g.fillStyle = '#7fdc8c';
  g.fillRect(bar.x, bar.y, done, 1);
  g.fillStyle = '#3eaf60';
  g.fillRect(bar.x, bar.y + 1, done, 2);
};

/** What Piet has packed: its colour, and where and how far it sticks out */
const PACKED = [
  ['#ff7fb0', 12, 5, 4],
  ['#f7d154', 16, 4, 2],
  ['#5fb4f0', 20, 4, 4],
  ['#ff7fb0', 24, 4, 3],
] as const;

/**
 * Piet's suitcase, its lid `open` art pixels with his hands on it; a sleeve
 * hangs out of it once it has been open
 */
const suitcase = (open: number, sleeve: boolean) => (sheet: Sheet) => {
  whole(sheet);
  const { g, copy } = sheet;
  const lid = { x: 11, y: 43, width: 18, height: 6 };
  const front = lid.y + lid.height;
  if (open > 0) {
    copy(lid, { y: lid.y - open });
    // His forearms follow half the way
    for (const x of [lid.x - 5, lid.x + lid.width])
      copy({ ...lid, x, width: 5 }, { y: lid.y - Math.ceil(open / 2) });
    g.fillStyle = '#1e352f';
    g.fillRect(lid.x, front - open, lid.width, open);
    for (const [colour, x, width, most] of PACKED) {
      const height = Math.min(open - 1, most);
      g.fillStyle = colour;
      g.fillRect(x, front - height, width, height);
    }
  }
  if (!sleeve) return;
  g.fillStyle = '#ff7fb0';
  g.fillRect(13, front, 3, 2);
  g.fillStyle = '#fff3e4';
  g.fillRect(13, front + 2, 3, 1);
};

/** Nadia, with or without the mute sign beside her hair */
const onMute = (muted: boolean) => (sheet: Sheet) => {
  if (muted) return whole(sheet);
  const { copy, size } = sheet;
  const left = 26;
  const bottom = 22;
  copy({ x: 0, y: 0, width: left, height: bottom });
  copy({ x: 0, y: bottom, width: size.width, height: size.height - bottom });
};

const NOTES = ['#ff7fb0', '#b9e34b', '#5fb4f0', '#ff7fb0'];

/** Rosa's swatches in the order she deals them: the colour, and where each comes to lie, how far from her and how far up the floor */
const SWATCHES = [
  ['#ff6c4a', 22, 1.5],
  ['#94d8d0', 17.5, 0],
  ['#ff5e87', 12, 1],
] as const;

/** Where a swatch shows between her sheets, and the row of plain paper that takes its place */
const SHEETS = [
  { x: 24, y: 41, width: 7, height: 2, plain: 43 },
  { x: 11, y: 44, width: 18, height: 1, plain: 43 },
  { x: 20, y: 48, width: 5, height: 2, plain: 47 },
] as const;

/** The first at step 1, the next every two steps */
const dealtAt = (swatch: number) => 1 + 2 * swatch;

/** Rosa, her nose `up` art pixels and then both eyes shut, the swatches she has dealt gone from the stack */
const unimpressed = (up: number, step: number) => (sheet: Sheet) => {
  whole(sheet);
  const { g, copy } = sheet;
  for (const [i, { plain, ...swatch }] of SHEETS.entries())
    if (step >= dealtAt(i))
      for (let row = 0; row < swatch.height; row++)
        copy({ ...swatch, y: plain, height: 1 }, { y: swatch.y + row });
  if (up === 0) return;
  const head = { x: 8, y: 9, width: 24, height: 25 };
  copy(head, { y: head.y - up });
  g.fillStyle = '#7a2a2e';
  g.fillRect(24, 24 - up, 1, 1);
};

/** Both blades as one, drawn: rows moved over each other leave a ragged edge */
const CLOSED_BLADE = [
  ['#3b4360', 14, 0, 3, 1],
  ['#3b4360', 13, 1, 5, 4],
  ['#3b4360', 12, 5, 7, 11],
  ['#f1f4f9', 14, 1, 1, 4],
  ['#f1f4f9', 13, 5, 1, 11],
  ['#c6ccda', 15, 1, 1, 4],
  ['#c6ccda', 14, 5, 2, 11],
  ['#8f97b0', 16, 1, 1, 4],
  ['#8f97b0', 16, 5, 2, 11],
] as const;

/** The scissors, their blades `shut` from 0 to 1 about the pivot, the rings with them */
const snipped =
  (shut: number) =>
  ({ g, copy, size: { width, height } }: Sheet) => {
    const middle = 15;
    const pivot = 16;
    const rings = 19;
    const sides = [
      { x: 0, width: middle, way: 1 },
      { x: middle, width: width - middle, way: -1 },
    ];
    for (const { way, ...side } of sides) {
      for (let y = 0; y < pivot && shut < 1; y++)
        copy(
          { ...side, y, height: 1 },
          { x: side.x + way * Math.round((shut * 9 * (pivot - y)) / pivot) },
        );
      copy(
        { ...side, y: rings, height: height - rings },
        { x: side.x + way * Math.round(shut) },
      );
    }
    if (shut === 1)
      for (const [colour, x, y, across, down] of CLOSED_BLADE) {
        g.fillStyle = colour;
        g.fillRect(x, y, across, down);
      }
    copy({ x: 0, y: pivot, width, height: rings - pivot });
  };

/** Lena's question marks, on her left and on her right */
const QUESTIONS = [
  { x: 0, y: 0, width: 8, height: 9 },
  { x: 32, y: 0, width: 8, height: 10 },
] as const;

/** Lena, her head `by` art pixels aside, each question mark `up` or not there yet */
const puzzled =
  (by: number, ups: readonly (number | null)[]) => (sheet: Sheet) => {
    const { copy } = sheet;
    lean(
      by,
      0.6,
    )({
      ...sheet,
      copy: (row, to) =>
        copy(
          row.y < 10 ? { ...row, x: 8, width: 24 } : row,
          row.y < 10 ? { ...to, x: 8 + (to?.x ?? 0) } : to,
        ),
    });
    for (const [i, mark] of QUESTIONS.entries()) {
      const up = ups[i];
      if (up != null) copy(mark, { y: mark.y - up });
    }
  };

/** The pear, `x` art pixels along the bowl's rim and leaning that way */
const rolling = (x: number) => (sheet: Sheet) => {
  const { copy, size } = sheet;
  const rim = 17;
  const pear = { x: 7, width: 17 };
  for (let y = 0; y < rim; y++)
    copy(
      { ...pear, y, height: 1 },
      { x: pear.x + Math.round(x * (1 + (rim - y) / rim)) },
    );
  copy({ x: 0, y: rim, width: size.width, height: size.height - rim });
};

/** The toast, `down` art pixels into its slot, and the lever with it */
const toasting = (down: number) => (sheet: Sheet) => {
  if (down === 0) return whole(sheet);
  const { g, copy, size } = sheet;
  const slot = { x: 7, y: 15, width: 17 };
  copy({ x: 0, y: 12, width: slot.x, height: 3 });
  copy({ x: 24, y: 12, width: 8, height: 3 });
  g.fillStyle = '#c2ecff';
  g.fillRect(slot.x, 12, slot.width, 2);
  g.fillStyle = '#120e14';
  g.fillRect(slot.x, 14, slot.width, 1);
  copy({ x: 6, y: 0, width: 19, height: slot.y - down }, { y: down });
  copy({ x: 0, y: slot.y, width: size.width, height: size.height - slot.y });
  const lever = { x: 21, y: 19, width: 4, height: 6 };
  g.fillStyle = '#6cc2ea';
  g.fillRect(lever.x, lever.y, lever.width, lever.height);
  copy({ ...lever, height: 3 }, { y: lever.y + 3 });
};

/** The T-shirt, its sleeves `left` and `right` art pixels up at their ends */
const sleeves = (left: number, right: number) => (sheet: Sheet) => {
  const { copy, size } = sheet;
  const sleeve = 8;
  copy({
    x: sleeve,
    y: 0,
    width: size.width - 2 * sleeve,
    height: size.height,
  });
  for (let x = 0; x < sleeve; x++)
    for (const [at, up] of [
      [x, left],
      [size.width - 1 - x, right],
    ] as const) {
      const by = Math.round((up * (sleeve - x)) / sleeve);
      copy({ x: at, y: by, width: 1, height: size.height - by }, { y: 0 });
    }
};

/** The budget's cells from the last one up, `red` of them; the picture has the first */
const inTheRed = (red: number) => (sheet: Sheet) => {
  whole(sheet);
  const { g } = sheet;
  g.fillStyle = '#e8493f';
  for (let cell = 0; cell < red; cell++) {
    const row = Math.floor(cell / 3);
    g.fillRect([23, 18, 13][cell % 3]!, [20, 17, 14, 11, 7][row]!, 4, 2);
  }
};

/** Where each row of Theo's party hat starts, and its first art pixel past the end */
const HAT = [
  [31, 35],
  [30, 36],
  [30, 36],
  [29, 35],
  [27, 34],
  [26, 32],
  [24, 33],
  [23, 33],
  [21, 33],
  [20, 32],
  [19, 32],
  [20, 32],
  [22, 32],
  [24, 31],
  [28, 31],
] as const;

/** Theo, his hat `down` art pixels over his face, which does not move */
const hatSlips = (down: number) => (sheet: Sheet) => {
  const { g, copy, size } = sheet;
  if (down === 0) return whole(sheet);
  for (const [y, [start]] of HAT.entries())
    copy({ x: 0, y, width: start, height: 1 });
  copy({
    x: 0,
    y: HAT.length,
    width: size.width,
    height: size.height - HAT.length,
  });
  // The hair it no longer covers
  for (let y = 7; y < HAT.length; y++) {
    const [start] = HAT[y]!;
    const end = y === 7 ? 25 : y === 8 ? 26 : 27;
    g.fillStyle = '#161115';
    g.fillRect(start, y, end + 1 - start, 1);
    if (y === 7 || end <= start) continue;
    g.fillStyle = '#231c1a';
    g.fillRect(start, y, end - start, 1);
  }
  for (const [y, [start, end]] of HAT.entries())
    copy(
      { x: start, y, width: end - start, height: 1 },
      { x: start - Math.round(down / 2), y: y + down },
    );
};

/** The note on its bottle, its lower edge `by` art pixels aside; the tape holds it at the top */
const swinging = (by: number) => (sheet: Sheet) => {
  const { g, copy, size } = sheet;
  const tape = 14;
  const foot = 31;
  copy({ x: 0, y: 0, width: size.width, height: tape });
  // The bottle behind it, which the picture does not show
  for (const [x, width, colour] of [
    [5, 20, '#0f4a50'],
    [6, 1, '#86e6da'],
    [7, 15, '#23a7a6'],
    [22, 2, '#157a80'],
  ] as const) {
    g.fillStyle = colour;
    g.fillRect(x, tape, width, foot - tape);
  }
  for (let y = tape; y < foot; y++)
    copy(
      // In the last row the bottle shows beside the slanted sheet
      { x: 0, y, width: y === foot - 1 ? 19 : size.width, height: 1 },
      { x: Math.round((by * (y - tape)) / (foot - tape)) },
    );
  copy({ x: 0, y: foot, width: size.width, height: size.height - foot });
};

/** The heart of the farewell card, `by` art pixels larger on every side */
const beating = (by: number) => (sheet: Sheet) => {
  whole(sheet);
  if (by === 0) return;
  const heart = { x: 9, y: 10, width: 17, height: 17 };
  sheet.copy(heart, {
    x: heart.x - by,
    y: heart.y - by,
    width: heart.width + 2 * by,
    height: heart.height + 2 * by,
  });
};

/** The assistant, its eyes `x` art pixels aside or shut, and the lamp on its head */
const looking = (x: number, shut: boolean, lit: boolean) => (sheet: Sheet) => {
  whole(sheet);
  const { g, copy } = sheet;
  const eyes = [10, 18].map(at => ({ x: at, y: 12, width: 3, height: 5 }));
  g.fillStyle = '#1d2440';
  for (const eye of eyes) g.fillRect(eye.x, eye.y, eye.width, eye.height);
  for (const eye of eyes)
    if (shut) {
      g.fillStyle = '#7ff0ff';
      g.fillRect(eye.x, eye.y + 3, eye.width, 1);
    } else copy(eye, { x: eye.x + x });
  if (!lit) return;
  g.fillStyle = '#ffe27a';
  g.fillRect(15, 1, 3, 2);
};

/** The umbrella, its canopy from shut at 0 to `open` at 1, longer the narrower it is */
const canopy = (open: number) => (sheet: Sheet) => {
  if (open === 1) return whole(sheet);
  const { copy, size } = sheet;
  const edge = 17;
  const stick = { x: 13, width: 10 };
  copy({ ...stick, y: edge, height: size.height - edge });
  const width = Math.round((6 + (size.width - 6) * open) / 2) * 2;
  const height = Math.round(edge + (1 - open) * 8);
  const left = 16 - width / 2;
  for (let x = 0; x < width; x++)
    copy(
      {
        x: Math.floor((x * size.width) / width),
        y: 1,
        width: 1,
        height: edge - 1,
      },
      { x: left + x, y: 1, height: height - 1 },
    );
};

/** The suggestion box, its paper `down` art pixels in the slot, chewing */
const swallowed = (down: number, chews: boolean) => (sheet: Sheet) => {
  const { copy, g, size } = sheet;
  const slot = 11;
  const paper = { x: 8, width: 16 };
  const box = { x: 0, y: slot, width: size.width, height: size.height - slot };
  const drop = chews ? 2 : 0;
  // Its lid, on both sides of the paper
  for (const x of [0, paper.x + paper.width])
    copy({ x, y: 8, width: 8, height: 3 }, { y: 8 + drop });
  g.fillStyle = '#b45ca4';
  g.fillRect(paper.x, 9 + drop, paper.width, 2);
  if (down < slot) copy({ ...paper, y: 0, height: slot - down }, { y: down });
  copy(box, { y: slot + drop, height: box.height - drop });
};

/** The globe's rows inside its outline, from the third: where each starts, and how wide it is */
const GLOBE = [
  [8, 13],
  [7, 15],
  [6, 17],
  [5, 19],
  [5, 19],
  [4, 21],
  [4, 21],
  [4, 21],
  [4, 21],
  [4, 21],
  [4, 21],
  [4, 21],
  [4, 21],
  [5, 19],
  [5, 19],
  [6, 17],
  [7, 15],
  [8, 13],
] as const;

/** The globe, `turned` from 0 to 1 once round in its frame */
const turned = (turned: number) => (sheet: Sheet) => {
  whole(sheet);
  for (const [i, [x, width]] of GLOBE.entries()) {
    const y = 3 + i;
    const by = Math.round(turned * width) % width;
    if (by === 0) continue;
    sheet.copy({ x, y, width: width - by, height: 1 }, { x: x + by });
    sheet.copy({ x: x + width - by, y, width: by, height: 1 }, { x });
  }
};

/** Jo, the fist with the fork `up` art pixels */
const forkUp = (up: number) => (sheet: Sheet) => {
  const { copy, size } = sheet;
  const fist = { x: 0, y: 14, width: 9, height: 27 };
  const under = fist.y + fist.height;
  copy({
    x: fist.width,
    y: 0,
    width: size.width - fist.width,
    height: size.height,
  });
  copy({ x: 0, y: under, width: fist.width, height: size.height - under });
  // The wrist as far as the fist has left it
  for (let y = under - up; y < under; y++)
    copy({ ...fist, y: under - 1, height: 1 }, { y });
  copy(fist, { y: fist.y - up });
};

/** Ines, the plant and the lamp in her box so many art pixels up, the lamp on or off */
const packedUp =
  (plant: number, lamp: number, lit: boolean) => (sheet: Sheet) => {
    const { copy, g, size } = sheet;
    const rim = 41;
    const left = 9;
    const right = 28;
    copy({ x: left, y: 0, width: right - left, height: rim });
    // The end of her sleeve, which is beside the lamp
    copy({ x: right, y: 34, width: 2, height: rim - 34 });
    copy({ x: 0, y: rim, width: size.width, height: size.height - rim });
    for (const [x, width, up] of [
      [0, left, plant],
      [30, 10, lamp],
    ] as const) {
      copy({ x, y: 14, width, height: rim - 14 }, { y: 14 - up });
      for (let y = rim - up; y < rim; y++)
        copy({ x, y: rim - 1, width, height: 1 }, { y });
    }
    // Her bun and hair over the plant, the shade's left edge
    copy({ x: 0, y: 0, width: left, height: 14 });
    copy({ x: right, y: 14, width: 2, height: 20 }, { y: 14 - lamp });
    if (!lit) return;
    g.fillStyle = '#ffe27a';
    for (let y = 0; y < 7; y++) {
      const wide = 10 + 2 * Math.floor(y / 3);
      for (const [x, width] of [
        [33 - wide / 2, wide / 2 - 2],
        [35, wide / 2 - 2],
      ] as const)
        g.fillRect(x, 33 - lamp + y, width, 1);
    }
  };

export const ANSWERS: Record<TargetId, Answer> = {
  laptop: {
    at: step => ({
      paint: lid(held([0.2, 1, 0.2, 1], step)),
      up: held([0, 3, 0, 2, 0], step),
    }),
    sound: { notes: [noise(0, 0.05, 0.12, 0.9), noise(0.25, 0.05, 0.12, 0.9)] },
    peak: 2,
  },
  yoghurt: {
    at: (step, side) => ({
      paint: lean(held([0, 2, -2, 0], step) * side),
      up: held([4, 6, 0, 3, 0], step),
    }),
    sound: {
      notes: [
        pulse(0, 79, 0.1, 0.13, 0.25, { slideTo: 86 }),
        pulse(0.375, 84, 0.062, 0.13, 0.25, { slideTo: 88 }),
      ],
    },
    peak: 1,
  },
  production: {
    at: step => ({
      paint: lamps([1, 2].includes(step) || step >= 5),
      up: held([4, 8, 8, 8, 0], step),
    }),
    sound: {
      notes: [
        pulse(0.125, 91, 0.05, 0.13),
        pulse(0.25, 91, 0.05, 0.13),
        triangle(0.5, 28, 0.25, 0.35),
      ],
    },
    peak: 2,
  },
  inbox: {
    at: step => ({ paint: letter(held([4, 10, 12, 8, 6], step)) }),
    sound: {
      notes: [pulse(0, 84, 0.075, 0.13), pulse(0.125, 91, 0.188, 0.13)],
    },
    peak: 2,
  },
  'coffee-pot': {
    at: (step, side) => ({
      paint: lean(held([-2, 3, 6, 7, 3, 0], step) * side),
    }),
    sound: {
      notes: [
        pulse(0.125, 72, 0.05, 0.13),
        pulse(0.25, 69, 0.05, 0.13),
        pulse(0.375, 65, 0.075, 0.13),
      ],
    },
    peak: 3,
  },
  roadmap: {
    at: step => ({ paint: unrolled(held([8, 0, 0, 10, 16], step)) }),
    sound: {
      notes: [
        noise(0, 0.125, 0.12, 0.3),
        pulse(0.375, 72, 0.05, 0.13),
        pulse(0.5, 84, 0.188, 0.13),
      ],
    },
    peak: 2,
  },
  'main-branch': {
    at: (step, side) => ({
      paint: lean(held([-3, 4, 7, 7, 5, 6], step) * side, 0.6),
      up: held([0, 3, 0], step),
    }),
    sound: {
      notes: [
        triangle(0, 45, 0.075, 0.35),
        pulse(0.125, 67, 0.062, 0.13),
        pulse(0.25, 74, 0.188, 0.13),
      ],
    },
    peak: 2,
  },
  'rubber-duck': {
    at: step => ({
      paint: pressed(held([0.5, 1, 0.65, 1], step)),
      up: held([0, 6, 0, 3, 0], step),
    }),
    // In as it is pressed, out as it pops up
    sound: {
      notes: [
        pulse(0, 91, 0.062, 0.13, 0.25, { slideTo: 84 }),
        pulse(0.125, 86, 0.1, 0.13, 0.25, { slideTo: 96 }),
        pulse(0.375, 91, 0.062, 0.13, 0.25, { slideTo: 98 }),
      ],
    },
    peak: 1,
  },
  'birthday-cake': {
    at: (step, side) => ({
      paint:
        step === 0 ? pressed(0.8) : lean(held([0, 2, -2, 1, 0], step) * side),
      up: held([0, 4, 0], step),
    }),
    // Crumbs, towards whoever ate it
    around: (g, step, side) => {
      for (let i = 0; i < 4; i++) {
        const flies = step - 1 - (i % 2);
        if (flies < 0) continue;
        const x = side * (3 + i * 2 + Math.min(flies, 3) * 2);
        const y = Math.min(-1, -14 - i * 2 + flies * flies * 2);
        g.fillStyle = '#4a2c2a';
        g.fillRect(x - 1, y - 1, 2.5, 2.5);
        g.fillStyle = i % 2 ? '#ff9ecb' : '#f6d99a';
        g.fillRect(x - 0.5, y - 0.5, 1.5, 1.5);
      }
    },
    // How the birthday song starts
    sound: {
      notes: [
        pulse(0, 79, 0.1, 0.13),
        pulse(0.188, 79, 0.05, 0.13),
        pulse(0.25, 81, 0.2, 0.13),
        pulse(0.5, 79, 0.25, 0.13),
      ],
    },
    peak: 2,
  },
  remote: {
    at: (step, side) => ({
      paint: lean(held([0, 2, 0, 2, 0, 2, 0], step) * side),
      up: held([0, 2, 0, 2, 0, 2, 0], step),
    }),
    // It signals to the culprit, a beam with each press
    around: (g, step, side) => {
      if (step >= 6) return;
      for (let i = 0; i <= step % 2; i++) {
        const x = side * (8 + i * 4);
        const tall = 4 + i * 3;
        g.fillStyle = '#1d2036';
        g.fillRect(x - 1, -10 - tall / 2 - 0.5, 2, tall + 1);
        g.fillStyle = '#ff5a50';
        g.fillRect(x - 0.5, -10 - tall / 2, 1, tall);
      }
    },
    // One channel after the other, static between them
    sound: {
      notes: [
        pulse(0.125, 84, 0.04, 0.13),
        noise(0.17, 0.06, 0.08, 0.9),
        pulse(0.375, 86, 0.04, 0.13),
        noise(0.42, 0.06, 0.08, 0.9),
        pulse(0.625, 88, 0.04, 0.13),
      ],
    },
    peak: 1,
  },
  parcel: {
    at: step => ({
      paint: step === 3 ? pressed(0.8) : whole,
      x: held([-1, 1, -1, 0], step),
      up: held([0, 0, 0, 0, 5, 0], step),
    }),
    // Something in it knocks, then it jumps
    sound: {
      notes: [
        triangle(0, 50, 0.05, 0.35),
        triangle(0.125, 50, 0.05, 0.35),
        noise(0.375, 0.062, 0.12, 0.3),
        pulse(0.5, 72, 0.1, 0.13, 0.25, { slideTo: 84 }),
      ],
    },
    peak: 4,
  },
  'label-maker': {
    at: step => ({
      paint: whole,
      x: step >= 1 && step < 6 ? (step % 2 ? 1 : -1) * 0.5 : 0,
      up: held([4, 0, 0, 0, 0, 0, 2, 0], step),
    }),
    // It prints a label towards the culprit
    around: (g, step, side) => {
      const long = Math.min(step, 5) * 3;
      if (long === 0) return;
      const left = side > 0 ? 7 : -7 - long;
      g.fillStyle = '#1d2036';
      g.fillRect(left - 0.5, -9.5, long + 1, 5);
      g.fillStyle = '#fdfdf6';
      g.fillRect(left, -9, long, 4);
      g.fillStyle = '#1d2036';
      for (let x = 1.5; x + 1 < long; x += 2)
        g.fillRect(side > 0 ? left + long - x - 1 : left + x, -7.5, 1, 1);
    },
    sound: {
      notes: [
        noise(0.125, 0.04, 0.1, 0.7, true),
        noise(0.25, 0.04, 0.1, 0.7, true),
        noise(0.375, 0.04, 0.1, 0.7, true),
        noise(0.5, 0.04, 0.1, 0.7, true),
        pulse(0.75, 88, 0.1, 0.13),
      ],
    },
    peak: 5,
  },
  clock: {
    at: (step, side) => ({
      paint: lean(held([-3, 3, -3, 3, -3, 3, 0], step) * side),
      up: held([0, 0, 0, 0, 0, 0, 3, 0], step),
    }),
    // Tick, tock, and the bell for the end of a meeting
    sound: {
      notes: [
        noise(0, 0.02, 0.12, 1, true),
        noise(0.25, 0.02, 0.12, 0.6, true),
        noise(0.5, 0.02, 0.12, 1, true),
        pulse(0.75, 91, 0.05, 0.13),
        pulse(0.813, 91, 0.188, 0.13),
      ],
    },
    peak: 1,
  },
  marker: {
    at: step => ({
      paint: lean(held([0, 2, 0, 2, 0, 0], step)),
      x: drawn(step),
    }),
    // The line it draws stays: it is a permanent one. Its tip is at its left
    around: (g, step) => {
      const tip = -6;
      g.fillStyle = '#1d2036';
      g.fillRect(tip - 0.5, -3, drawn(step) + 2, 2.5);
      g.fillStyle = '#7a4fd0';
      g.fillRect(tip, -2.5, drawn(step) + 1, 1.5);
    },
    sound: {
      notes: [
        pulse(0, 93, 0.08, 0.08, 0.125, { slideTo: 98 }),
        pulse(0.125, 95, 0.08, 0.08, 0.125, { slideTo: 91 }),
        pulse(0.25, 93, 0.08, 0.08, 0.125, { slideTo: 98 }),
        pulse(0.375, 95, 0.125, 0.08, 0.125, { slideTo: 100 }),
      ],
    },
    peak: 3,
  },
  // Snip, snip
  scissors: {
    at: step => ({
      paint: snipped(held([0.4, 1, 0.3, 0, 0.5, 1, 0.3, 0], step)),
      up: held([0, 0, 3, 2, 0, 0, 3, 0], step),
    }),
    sound: {
      notes: [
        noise(0.063, 0.06, 0.1, 0.8),
        pulse(0.125, 98, 0.04, 0.1, 0.125),
        noise(0.125, 0.02, 0.12, 1, true),
        noise(0.563, 0.06, 0.1, 0.8),
        pulse(0.625, 101, 0.06, 0.1, 0.125),
        noise(0.625, 0.02, 0.12, 1, true),
      ],
    },
    peak: 1,
  },
  // It rolls along the rim, back, and comes to rest
  'fruit-bowl': {
    at: (step, side) => ({
      paint: rolling(held([-1, -3, -1, 2, 3, 1, -1, 0], step) * side),
    }),
    sound: {
      notes: [
        triangle(0.125, 55, 0.07, 0.35),
        triangle(0.5, 59, 0.07, 0.35),
        triangle(0.75, 57, 0.05, 0.25),
        triangle(0.875, 57, 0.05, 0.2),
      ],
    },
    peak: 4,
  },
  // Once more, it is not black enough
  toaster: {
    at: step => ({
      paint: toasting(held([6, 12, 12, 12, 0], step)),
      x: held([0, 0, 0.5, -0.5, 0], step),
      up: held([0, 0, 0, 0, 5, 3, 0], step),
    }),
    around: (g, step) => {
      for (let i = 0; i < 3; i++) {
        const age = step - 4 - i;
        if (age < 0 || age > 3) continue;
        const wide = 2 + Math.min(age, 2);
        const x = [-3, 3, 0][i]! + (age % 2) - wide / 2;
        const y = -25 - i - age * 3;
        g.fillStyle = '#1d2036';
        g.fillRect(x - 0.5, y - 0.5, wide + 1, wide + 1);
        g.fillStyle = '#8b90a4';
        g.fillRect(x, y, wide, wide);
      }
    },
    sound: {
      notes: [
        noise(0.063, 0.04, 0.12, 0.4, true),
        noise(0.25, 0.2, 0.04, 0.2),
        noise(0.5, 0.03, 0.12, 0.8, true),
        pulse(0.5, 96, 0.3, 0.13, 0.5),
      ],
    },
    peak: 5,
  },
  // One sleeve, the other, then both: hooray
  't-shirt': {
    at: step => ({
      paint: sleeves(
        held([5, 0, 5, 0, 6, 6, 3, 0], step),
        held([0, 5, 0, 5, 6, 6, 3, 0], step),
      ),
      up: held([0, 0, 0, 0, 4, 5, 2, 0], step),
    }),
    sound: {
      notes: [
        noise(0, 0.05, 0.1, 0.5),
        noise(0.125, 0.05, 0.1, 0.6),
        noise(0.25, 0.05, 0.1, 0.5),
        noise(0.375, 0.05, 0.1, 0.6),
        pulse(0.5, 72, 0.06, 0.12),
        pulse(0.563, 76, 0.06, 0.12),
        pulse(0.625, 79, 0.2, 0.12),
      ],
    },
    peak: 5,
  },
  // One cell over, then all of them
  budget: {
    at: step => ({
      paint: inTheRed(held([1, 2, 3, 5, 7, 10, 13, 15], step)),
      x: step === 7 ? 0.5 : 0,
    }),
    sound: {
      notes: [
        pulse(0.125, 79, 0.05, 0.11, 0.25),
        pulse(0.25, 77, 0.05, 0.11, 0.25),
        pulse(0.375, 74, 0.05, 0.11, 0.25),
        pulse(0.5, 71, 0.05, 0.11, 0.25),
        pulse(0.625, 67, 0.05, 0.11, 0.25),
        pulse(0.75, 62, 0.05, 0.11, 0.25),
        triangle(0.875, 36, 0.25, 0.35),
      ],
    },
    peak: 5,
  },
  // A draught lifts it, and the bottle has something to say as well
  note: {
    at: (step, side) => ({
      paint: swinging(held([2, 5, 2, -3, -5, -2, 2, 0], step) * side),
    }),
    around: (g, step) => {
      for (let i = 0; i < 3; i++) {
        const age = step - 1 - 2 * i;
        if (age < 0 || age > 4) continue;
        const wide = [3, 2, 4][i]!;
        const x = -2 + [-1, 1, 0][i]! * (1 + age) - wide / 2;
        const y = -19 - age * 3 - wide;
        g.fillStyle = '#157a80';
        g.fillRect(x + 0.5, y - 0.5, wide - 1, wide + 1);
        g.fillRect(x - 0.5, y + 0.5, wide + 1, wide - 1);
        g.fillStyle = '#c9f7f2';
        g.fillRect(x + 0.5, y + 0.5, wide - 1, wide - 1);
        g.fillStyle = '#ffffff';
        g.fillRect(x + 0.5, y + 0.5, 0.5, 0.5);
      }
    },
    sound: {
      notes: [
        pulse(0.125, 72, 0.06, 0.12, 0.5, { slideTo: 84 }),
        noise(0.25, 0.12, 0.05, 0.7),
        pulse(0.375, 76, 0.05, 0.12, 0.5, { slideTo: 88 }),
        noise(0.5, 0.12, 0.05, 0.7),
        pulse(0.625, 69, 0.07, 0.12, 0.5, { slideTo: 81 }),
      ],
    },
    peak: 4,
  },
  // Its star shines twice, the second time more
  mug: {
    at: (step, side) => ({
      paint: lean(held([0, 0, 0, 1, 2, 2, 1, 0], step) * side),
      up: held([0, 1, 0, 0, 2, 2, 0], step),
    }),
    around: (g, step) => {
      const long = held([0, 2, 0, 0, 2, 4, 3, 0], step);
      if (long === 0) return;
      const up = held([0, 1, 0, 0, 2, 2, 0], step);
      const x = -2.5;
      const y = -8.5 - up;
      g.fillStyle = '#fff3b0';
      for (const [dx, dy] of [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ] as const)
        for (let i = 0; i < long; i++) {
          const far = 4 + i;
          const thick = i < long / 2 ? 1 : 0.5;
          g.fillRect(
            x + dx * far - thick / 2,
            y + dy * far - thick / 2,
            dx ? 1 : thick,
            dy ? 1 : thick,
          );
        }
    },
    sound: {
      notes: [
        pulse(0.125, 88, 0.08, 0.1, 0.125),
        pulse(0.5, 79, 0.05, 0.12),
        pulse(0.563, 84, 0.05, 0.12),
        pulse(0.625, 88, 0.05, 0.12),
        pulse(0.688, 91, 0.25, 0.12),
      ],
    },
    peak: 5,
  },
  // Two heartbeats, and what they let go of
  'farewell-card': {
    at: step => ({ paint: beating(held([1, 0, 1, 0, 1, 2, 0], step)) }),
    around: (g, step) => {
      for (let i = 0; i < 3; i++) {
        const age = step - 2 * i;
        if (age < 0) continue;
        const x = [0, 5, -4][i]! + (age % 2) * 0.5;
        const y = -19 - age * 2.5;
        g.fillStyle = '#5a1020';
        g.fillRect(x - 0.5, y - 0.5, 4.5, 2.5);
        g.fillRect(x + 0.5, y + 1, 2.5, 2.5);
        g.fillStyle = i % 2 ? '#ff8a90' : '#e8364a';
        g.fillRect(x, y, 1.5, 1.5);
        g.fillRect(x + 2, y, 1.5, 1.5);
        g.fillRect(x + 0.5, y + 1, 2.5, 1);
        g.fillRect(x + 1, y + 2, 1.5, 0.5);
        g.fillRect(x + 1.5, y + 2.5, 0.5, 0.5);
      }
    },
    sound: {
      notes: [
        triangle(0, 45, 0.08, 0.4),
        triangle(0.125, 41, 0.1, 0.3),
        triangle(0.5, 45, 0.08, 0.4),
        triangle(0.625, 41, 0.1, 0.3),
        pulse(0.75, 79, 0.25, 0.08, 0.125),
      ],
    },
    peak: 5,
  },
  // It looks away, at the culprit, blinks, and has understood nothing
  assistant: {
    at: (step, side) => ({
      paint: looking(
        held([-2, -2, 2, 2, 0, 2, 0, 0], step) * side,
        [4, 6].includes(step),
        step % 2 === 1 && step < 8,
      ),
      up: held([0, 0, 0, 0, 0, 2, 0], step),
    }),
    sound: {
      notes: [
        pulse(0.125, 84, 0.05, 0.1, 0.5),
        pulse(0.188, 79, 0.05, 0.1, 0.5),
        pulse(0.375, 86, 0.05, 0.1, 0.5),
        pulse(0.438, 91, 0.05, 0.1, 0.5),
        pulse(0.625, 81, 0.05, 0.1, 0.5),
        pulse(0.688, 81, 0.05, 0.1, 0.5),
        pulse(0.75, 74, 0.15, 0.1, 0.5),
      ],
    },
    peak: 3,
  },
  // Out of its right side, where it is open, whoever it was
  'press-release': {
    at: step => ({
      paint: whole,
      x: held([1, -1.5, -0.5, -1.5, -0.5, -1.5, 0], step),
      up: held([0, 1, 0, 1, 0, 1, 0], step),
    }),
    around: (g, step) => {
      for (let i = 0; i < 3; i++) {
        const age = step - 1 - 2 * i;
        if (age < 0 || age > 2) continue;
        const x = 9 + age * 3.5;
        const tall = 6 + age * 4;
        for (const [grow, colour] of [
          [0.5, '#1d2036'],
          [0, '#ffe27a'],
        ] as const) {
          g.fillStyle = colour;
          g.fillRect(
            x - grow,
            -10 - tall / 2 + 1 - grow,
            1 + 2 * grow,
            tall - 2 + 2 * grow,
          );
          for (const y of [-10 - tall / 2 - 0.5, -10 + tall / 2 - 0.5])
            g.fillRect(x - 1 - grow, y - grow, 1.5 + 2 * grow, 1.5 + 2 * grow);
        }
      }
    },
    // It whistles, then says the same thing three times
    sound: {
      notes: [
        pulse(0, 98, 0.1, 0.06, 0.125, { slideTo: 103 }),
        pulse(0.125, 65, 0.1, 0.13, 0.5),
        pulse(0.375, 65, 0.1, 0.13, 0.5),
        pulse(0.625, 65, 0.06, 0.13, 0.5),
        pulse(0.688, 72, 0.2, 0.13, 0.5),
      ],
    },
    peak: 3,
  },
  // It shuts, opens with a jump, and is wet
  umbrella: {
    at: step => ({
      paint: canopy(held([0.6, 0.15, 0, 0, 1], step)),
      up: held([0, 0, 0, 0, 6, 4, 0], step),
    }),
    around: (g, step) => {
      const age = step - 4;
      if (age < 0) return;
      for (let i = 0; i < 6; i++) {
        const way = i % 2 ? 1 : -1;
        const x = way * (6 + (i >> 1) * 3 + age * 2.5);
        const y = -17 + (i >> 1) * 3 - age * 3 + age * age * 1.5;
        if (y > -1) continue;
        g.fillStyle = '#1d2036';
        g.fillRect(x - 0.5, y - 0.5, 2, 3);
        g.fillStyle = '#8fd4ff';
        g.fillRect(x, y, 1, 2);
      }
    },
    sound: {
      notes: [
        noise(0, 0.15, 0.08, 0.3),
        noise(0.25, 0.02, 0.12, 1, true),
        noise(0.5, 0.12, 0.14, 0.2),
        pulse(0.5, 60, 0.1, 0.12, 0.5, { slideTo: 72 }),
        noise(0.688, 0.03, 0.06, 0.9),
        noise(0.813, 0.03, 0.06, 0.9),
      ],
    },
    peak: 5,
  },
  // It takes the suggestion, chews, and returns it
  'suggestion-box': {
    at: step => ({
      paint: swallowed(held([4, 11], step), [2, 4].includes(step)),
      up: held([0, 0, 0, 0, 0, 3, 1, 0], step),
    }),
    around: (g, step, side) => {
      const flies = step - 5;
      if (flies < 0) return;
      const x = side * held([2, 9, 15, 19], flies);
      const y = held([-18, -22, -14, -2], flies);
      g.fillStyle = '#6b7694';
      g.fillRect(x - 2, y - 1.5, 4, 3);
      g.fillRect(x - 1.5, y - 2, 3, 4);
      g.fillStyle = '#ffffff';
      g.fillRect(x - 1.5, y - 1.5, 3, 3);
      g.fillStyle = '#cdd6e6';
      g.fillRect(x - 0.5, y - 0.5, 1, 0.5);
      g.fillRect(x + 0.5, y + 0.5, 1, 1);
    },
    sound: {
      notes: [
        noise(0, 0.12, 0.08, 0.7),
        noise(0.25, 0.05, 0.12, 0.3),
        noise(0.5, 0.05, 0.12, 0.25),
        triangle(0.625, 60, 0.05, 0.35),
        pulse(0.625, 64, 0.08, 0.13, 0.25, { slideTo: 52 }),
        noise(1, 0.04, 0.08, 0.8),
      ],
    },
    peak: 6,
  },
  // Once round, slower and slower
  'web-address': {
    at: step => ({
      paint: turned(held([0.15, 0.35, 0.55, 0.7, 0.82, 0.9, 0.95, 1], step)),
      x: held([0.5, -0.5, 0.5, -0.5, 0], step),
    }),
    sound: {
      notes: [
        noise(0, 0.02, 0.1, 0.9, true),
        noise(0.07, 0.02, 0.1, 0.85, true),
        noise(0.15, 0.02, 0.1, 0.8, true),
        noise(0.25, 0.02, 0.1, 0.75, true),
        noise(0.38, 0.02, 0.1, 0.7, true),
        noise(0.55, 0.02, 0.1, 0.65, true),
        noise(0.77, 0.02, 0.1, 0.6, true),
        pulse(0.875, 84, 0.2, 0.1),
      ],
    },
    peak: 2,
  },
  boss: {
    at: (step, side) => ({
      paint: lean(held([1, 3, 5, 6, 6, 5], step) * side, 0.6),
    }),
    // One more Z every two steps, each larger, away from the culprit
    around: (g, step, side) => {
      for (let i = 0; i <= Math.min(2, Math.floor(step / 2)); i++) {
        const dot = 0.5 + i * 0.5;
        const x = -side * (9 + i * 4) - (side > 0 ? 3 * dot : 0);
        const y = -27 - i * 6;
        g.fillStyle = '#1d2036';
        g.fillRect(x - 0.5, y - 0.5, 4 * dot + 0.5, 4 * dot + 1);
        g.fillStyle = '#f4f5ff';
        g.fillRect(x, y, 3 * dot, dot);
        g.fillRect(x + 2 * dot, y + dot, dot, dot);
        g.fillRect(x + dot, y + 2 * dot, dot, dot);
        g.fillRect(x, y + 3 * dot, 3 * dot, dot);
      }
    },
    sound: {
      notes: [
        pulse(0, 48, 0.25, 0.13, 0.25, { slideTo: 43 }),
        pulse(0.375, 43, 0.25, 0.13, 0.25, { slideTo: 50 }),
      ],
    },
    peak: 3,
  },
  // The password is wrong twice more, then right
  it: {
    at: step => ({
      paint: padlock(held([-1, 1, -1, 1, 0], step), step >= 5),
      up: held([0, 0, 0, 0, 0, 3, 0], step),
    }),
    sound: {
      notes: [
        pulse(0, 45, 0.1, 0.13, 0.5),
        pulse(0.25, 45, 0.1, 0.13, 0.5),
        pulse(0.625, 79, 0.062, 0.13),
        pulse(0.688, 86, 0.188, 0.13),
      ],
    },
    peak: 5,
  },
  intern: {
    at: (step, side) => ({
      paint: lean(held([3, -3, 4, -2, 1, 0], step) * side, 0.7),
      up: held([0, 2, 0], step),
    }),
    // Pages of the handbook come loose
    around: (g, step) => {
      for (let i = 0; i < 4; i++) {
        const flies = step - i;
        if (flies < 0) continue;
        const way = i % 2 ? 1 : -1;
        const x = way * (5 + i + flies * 2) + (flies % 2);
        const y = Math.min(-2, -16 - i - flies * 3 + flies * flies);
        g.fillStyle = '#6b6f86';
        g.fillRect(x - 2.5, y - 2, 5, 4);
        g.fillStyle = '#fdfdf6';
        g.fillRect(x - 2, y - 1.5, 4, 3);
      }
    },
    sound: {
      notes: [
        noise(0, 0.05, 0.1, 0.8),
        noise(0.125, 0.05, 0.1, 0.9),
        noise(0.25, 0.05, 0.1, 0.8),
        noise(0.375, 0.05, 0.1, 0.9),
        triangle(0.625, 40, 0.12, 0.35),
      ],
    },
    peak: 3,
  },
  // On hold: he sways to the tune out of the receiver at his ear
  'dev-bo': {
    at: step => ({
      paint: lean(held([0, -2, -3, -2, 0, 2, 3, 2, 0], step), 0.7),
    }),
    around: (g, step) => {
      for (let i = 0; i < 3; i++) {
        const age = step - 2 * i;
        if (age < 0 || age > 5) continue;
        const x = 10 + i * 2 + (age % 2);
        const y = -21 - age * 3;
        g.fillStyle = '#1d2036';
        g.fillRect(x - 0.5, y - 0.5, 3, 3);
        g.fillRect(x + 1, y - 4.5, 3.5, 5);
        g.fillStyle = '#ffe27a';
        g.fillRect(x, y, 2, 2);
        g.fillRect(x + 1.5, y - 4, 1, 4.5);
        g.fillRect(x + 1.5, y - 4, 2.5, 1);
      }
    },
    sound: {
      notes: [
        pulse(0, 76, 0.1, 0.09, 0.125),
        pulse(0.188, 79, 0.05, 0.09, 0.125),
        pulse(0.25, 81, 0.1, 0.09, 0.125),
        pulse(0.438, 79, 0.05, 0.09, 0.125),
        pulse(0.5, 76, 0.1, 0.09, 0.125),
        pulse(0.688, 72, 0.05, 0.09, 0.125),
        pulse(0.75, 74, 0.25, 0.09, 0.125),
      ],
    },
    peak: 6,
  },
  // His hat slips, and he lets it
  'designer-theo': {
    at: step => ({
      paint: hatSlips(held([0, 2, 2, 5, 5, 9, 8, 9], step)),
    }),
    sound: {
      notes: [
        pulse(0.125, 74, 0.1, 0.11, 0.5, { slideTo: 71 }),
        pulse(0.375, 70, 0.1, 0.11, 0.5, { slideTo: 67 }),
        pulse(0.625, 65, 0.35, 0.11, 0.5, { slideTo: 55 }),
      ],
    },
    peak: 5,
  },
  // It is past twelve: three knocks with the fork
  'pm-jo': {
    at: step => ({
      paint: forkUp(held([4, 0, 4, 0, 6, 0], step)),
    }),
    sound: {
      notes: [
        triangle(0.125, 43, 0.06, 0.4),
        noise(0.125, 0.04, 0.08, 1, true),
        triangle(0.375, 43, 0.06, 0.4),
        noise(0.375, 0.04, 0.08, 1, true),
        triangle(0.625, 40, 0.1, 0.45),
        noise(0.625, 0.08, 0.1, 1, true),
      ],
    },
    peak: 4,
  },
  // Everything in the box jumps, and the lamp has no plug
  'designer-ines': {
    at: step => ({
      paint: packedUp(
        held([0, 3, 0, 0, 0, 3, 0], step),
        held([0, 0, 0, 3, 0, 3, 0], step),
        [3, 5, 6].includes(step) || step >= 8,
      ),
    }),
    sound: {
      notes: [
        noise(0.125, 0.04, 0.08, 0.4),
        noise(0.375, 0.02, 0.12, 1, true),
        pulse(0.375, 88, 0.1, 0.08, 0.125),
        noise(0.5, 0.02, 0.12, 0.7, true),
        noise(0.625, 0.02, 0.12, 1, true),
        pulse(0.625, 91, 0.2, 0.08, 0.125),
        noise(0.875, 0.02, 0.12, 0.7, true),
      ],
    },
    peak: 5,
  },
  // Nearly done, and then the next update
  'dev-sam': {
    at: step => ({
      paint: updated(held([5, 8, 11, 13, 14, 14, 1, 2], step)),
      up: held([0, 0, 0, 0, 2, 0], step),
    }),
    sound: {
      notes: [
        pulse(0, 72, 0.05, 0.13),
        pulse(0.125, 74, 0.05, 0.13),
        pulse(0.25, 76, 0.05, 0.13),
        pulse(0.375, 77, 0.05, 0.13),
        pulse(0.5, 84, 0.12, 0.13),
        pulse(0.75, 67, 0.2, 0.13, 0.25, { slideTo: 55 }),
      ],
    },
    peak: 4,
  },
  // Sorry? She leans in on one side, then on the other, and has not heard a word
  'dev-lena': {
    at: (step, side) => {
      const first = held([null, -4, 0, 0, 0, 0, -1, 0], step);
      const second = held([null, null, null, null, -4, 0, -1, 0], step);
      return {
        paint: puzzled(
          held([0, 3, 4, 3, -3, -4, 0], step) * side,
          side > 0 ? [second, first] : [first, second],
        ),
      };
    },
    // Two questions, the second one louder
    sound: {
      notes: [
        triangle(0.125, 57, 0.08, 0.3),
        pulse(0.205, 60, 0.17, 0.12, 0.5, { slideTo: 67 }),
        triangle(0.5, 60, 0.08, 0.35),
        pulse(0.58, 64, 0.22, 0.14, 0.5, { slideTo: 74 }),
      ],
    },
    peak: 5,
  },
  'pm-nadia': {
    at: step => ({
      paint: onMute([0, 2].includes(step)),
      up: held([0, 0, 0, 0, 3, 0, 2, 0], step),
    }),
    // Muffled while the sign is there, then heard
    sound: {
      notes: [
        triangle(0, 48, 0.1, 0.3),
        triangle(0.125, 50, 0.1, 0.3),
        noise(0.375, 0.03, 0.12, 1, true),
        pulse(0.5, 74, 0.08, 0.13),
        pulse(0.625, 79, 0.08, 0.13),
        pulse(0.75, 76, 0.15, 0.13),
      ],
    },
    peak: 4,
  },
  // Three times no, and she doesn't even look
  'designer-rosa': {
    at: step => ({
      paint: unimpressed(held([1, 2, 1, 2, 1, 2, 2], step), step),
    }),
    around: (g, step, side) => {
      for (const [i, [colour, far, back]] of SWATCHES.entries()) {
        const flies = step - dealtAt(i);
        if (flies < 0) continue;
        const x =
          side * held([7.5, Math.round(far + 6) / 2, far - 2, far], flies);
        const y = held([-13, -15, -9, -3 - back], flies);
        g.fillStyle = '#1d2036';
        g.fillRect(x - 2.5, y - 1, 5, 4);
        g.fillStyle = '#fdfdf6';
        g.fillRect(x - 2, y - 0.5, 4, 3);
        g.fillStyle = colour;
        g.fillRect(x - 2, y - 0.5, 4, 2);
      }
    },
    // A flick and a note for each, every one lower
    sound: {
      notes: [
        noise(0.125, 0.03, 0.12, 0.9),
        pulse(0.155, 75, 0.09, 0.13, 0.25, { slideTo: 72 }),
        noise(0.375, 0.03, 0.12, 0.9),
        pulse(0.405, 72, 0.09, 0.13, 0.25, { slideTo: 68 }),
        noise(0.625, 0.03, 0.12, 0.9),
        pulse(0.655, 68, 0.2, 0.13, 0.25, { slideTo: 60 }),
      ],
    },
    peak: 6,
  },
  'agile-coach': {
    at: (step, side) => ({
      paint: lean(held([0, 2, 4, 4, 2, 0], step) * side, 0.6),
    }),
    // The sticky notes let go of them, one a step
    around: (g, step) => {
      for (const [i, colour] of NOTES.entries()) {
        const falls = step - i;
        if (falls < 0) continue;
        g.fillStyle = colour;
        g.fillRect(
          [-9, 7, -5, 10][i]! + (falls % 2),
          Math.min(-2, -[18, 20, 14, 16][i]! + falls * 4),
          3,
          3,
        );
      }
    },
    sound: {
      notes: [
        pulse(0, 76, 0.05, 0.13),
        pulse(0.125, 74, 0.05, 0.13),
        pulse(0.25, 71, 0.05, 0.13),
        pulse(0.375, 67, 0.1, 0.13),
      ],
    },
    peak: 3,
  },
  // It springs open, he presses it shut, it springs open again
  'pm-piet': {
    at: step => ({
      paint: suitcase(held([2, 5, 5, 2, 5, 3, 0], step), step >= 1),
      up: held([0, 2, 0, 0, 1, 0], step),
    }),
    sound: {
      notes: [
        noise(0, 0.03, 0.12, 1, true),
        pulse(0.063, 67, 0.15, 0.13, 0.25, { slideTo: 81 }),
        triangle(0.375, 48, 0.075, 0.35),
        pulse(0.5, 71, 0.125, 0.13, 0.25, { slideTo: 84 }),
        triangle(0.75, 41, 0.1, 0.35),
        noise(0.75, 0.04, 0.12, 0.6, true),
      ],
    },
    peak: 2,
  },
};

/** Its answer, or none for someone who is a target in no case yet */
export const answerOf = (character: CharacterId): Answer | null =>
  (ANSWERS as Partial<Record<CharacterId, Answer>>)[character] ?? null;
