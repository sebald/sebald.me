import { ARENA } from '../../lib/arena/cast';
import type { Of } from '../../lib/arena/effects';
import { INK, type Kit, type MakeProps, NOTES } from './kit';
import { tiny } from './tiny';

const { width: W, floor: FLOOR } = ARENA;

const TAPE = '#f5b92e';
const TAPE_EDGE = '#7a4a10';
const RED = '#e5484d';

/** Round an ankle: `x, y, width, height`, its ink and the tape inside it */
const LOOP_EDGE = [
  [-4, -5, 8, 1],
  [-5, -4, 10, 3],
  [-7, -3, 3, 7],
  [4, -3, 3, 7],
  [-5, 2, 10, 3],
  [-4, 5, 8, 1],
] as const;
const LOOP = [
  [-4, -4, 8, 1],
  [-4, 3, 8, 1],
  [-6, -2, 1, 5],
  [5, -2, 1, 5],
  [-5, -3, 1, 1],
  [4, -3, 1, 1],
  [-5, 3, 1, 1],
  [4, 3, 1, 1],
] as const;

const NAVY = ['#2f4a86', '#22366a', '#182648'] as const;
const PAGE = ['#fff3e8', '#d9d4e6', '#b9b2ca'] as const;
const GOLD = '#ffd84f';
const TOME_HEIGHT = 122;
const SWATCHES = [
  ...NOTES.map(([paper]) => paper),
  ...NOTES.map(([, shade]) => shade),
  PAGE[0],
];

type Book = (x: number, y: number) => void;

const makeBook = ({ box, disc }: Kit) => {
  const h = TOME_HEIGHT;
  const open: Book = (x, y) => {
    box(x - 85, y - 1, 170, h + 2, INK);
    box(x - 84, y, 168, h, NAVY[1]);
    for (const left of [true, false]) {
      box(left ? x - 80 : x + 1, y + 4, 79, h - 8, PAGE[0]);
      box(left ? x - 7 : x + 1, y + 4, 6, h - 8, PAGE[1]);
      box(left ? x - 2 : x, y + 4, 2, h - 8, PAGE[2]);
    }
    disc(x - 58, y + 28, 14, INK);
    disc(x - 58, y + 28, 13, GOLD);
    for (const [i, w] of [40, 34, 38, 22, 40, 30, 16].entries())
      box(x - 74, y + 54 + i * 8, w, 2, PAGE[2]);
    for (const [i, colour] of SWATCHES.entries()) {
      const left = x + 38 + (i % 3) * 13;
      const top = y + 14 + Math.floor(i / 3) * 13;
      box(left - 1, top - 1, 12, 12, INK);
      box(left, top, 10, 10, colour);
    }
    for (const [i, w] of [38, 30, 36, 20, 34].entries())
      box(x + 38, y + 62 + i * 8, w, 2, PAGE[2]);
  };
  /** Both halves on their way together, column by column */
  const closing =
    (from: number, to: number, rise: number): Book =>
    (x, y) => {
      for (const side of [-1, 1])
        for (let i = from; i < to; i++) {
          const up = Math.round(((i - from) / (to - from)) * rise);
          const column = side < 0 ? x - i - 1 : x + i;
          box(column, y - up, 1, h + up, INK);
          if (i === from || i === to - 1) continue;
          const paper = i < (from + to) / 2 ? PAGE[1] : PAGE[0];
          box(
            column,
            y - up + 1,
            1,
            h + up - 1,
            i > to - 7 ? NAVY[0] : i < from + 5 ? PAGE[2] : paper,
          );
        }
    };
  const shut: Book = (x, y) => {
    box(x - 40, y - 1, 80, h + 2, INK);
    box(x - 39, y, 78, h, NAVY[1]);
    box(x - 39, y, 78, 3, NAVY[0]);
    box(x - 39, y, 9, h, NAVY[2]);
    box(x - 29, y, 2, h, NAVY[0]);
    box(x + 32, y + 3, 6, h - 3, PAGE[0]);
    for (let i = 5; i < h; i += 3) box(x + 32, y + i, 6, 1, PAGE[2]);
    disc(x + 2, y + 40, 19, INK);
    disc(x + 2, y + 40, 18, GOLD);
    disc(x + 2, y + 40, 10, NAVY[1]);
    box(x - 20, y + 72, 44, 5, PAGE[0]);
    box(x - 14, y + 82, 32, 3, GOLD);
    box(x - 8, y + 100, 20, 3, NAVY[0]);
  };
  return [open, closing(22, 76, 7), closing(8, 40, 10), shut] as const;
};

export const props: MakeProps = kit => {
  const { ctx, note, box, line } = kit;
  const book = makeBook(kit);
  const tome = (e: Of<'tome'>) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, FLOOR + 2);
    ctx.clip();
    book[e.shut](e.x + e.jolt, FLOOR + 2 - e.up);
    ctx.restore();
  };
  return {
    over: {
      tome,
      tape(e) {
        const [ax, ay] = e.from();
        const [bx, by] = e.to();
        const q = Math.min(1, e.t / e.ticks);
        const x = ax + (bx - ax) * q;
        const y = ay + (by - ay) * q;
        line(ax, ay, x, y, (px, py) => box(px, py - 1, 1, 4, INK));
        line(ax, ay, x, y, (px, py, i) =>
          box(px, py, 1, 2, i % 5 ? TAPE : '#c98418'),
        );
        if (q < 1) {
          box(x - 1, y - 1, 3, 4, '#e8ecf5');
          return;
        }
        for (const [dx, dy, w, h] of LOOP_EDGE)
          box(x + dx, y + dy, w, h, TAPE_EDGE);
        for (const [dx, dy, w, h] of LOOP) box(x + dx, y + dy, w, h, TAPE);
      },
      snap: e => note(2, e.x, e.y, ['#ffcf3f', '#c98a1c']),
      ruler({ x, y, to }) {
        const left = Math.min(x, to);
        const w = Math.abs(to - x);
        const d = Math.sign(to - x) || 1;
        box(left, y - 2, w, 5, INK);
        box(left, y - 1, w, 3, TAPE);
        for (let i = 3; i < w; i += 5)
          box(x + d * i, y - 1, 1, i % 25 < 5 ? 3 : 2, TAPE_EDGE);
        box(to - 1, y - 4, 3, 9, INK);
        box(to, y - 3, 1, 7, '#e8ecf5');
      },
      fault(e) {
        if (e.t < 24 && (e.t >> 2) % 2) return;
        const [w, h] = [38, 40];
        for (const [side, up] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ] as const) {
          const x = e.x + side * w;
          const y = e.y + up * h;
          for (const [edge, colour] of [
            [1, INK],
            [0, RED],
          ] as const) {
            const long = 12 + edge * 2;
            const thick = 3 + edge * 2;
            const left = Math.min(x, x - side * 11) - edge;
            const top = Math.min(y, y - up * 11) - edge;
            box(left, y - 1 - edge, long, thick, colour);
            box(x - 1 - edge, top, thick, long, colour);
          }
        }
        box(e.x - 31, e.y - h - 22, 62, 16, INK);
        box(e.x - 30, e.y - h - 21, 60, 14, RED);
        tiny(box, '2PX OFF', e.x - 27, e.y - h - 19, '#ffffff');
      },
    },
  };
};
