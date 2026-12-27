import drawings from '../../assets/arena/pm-piet.json';
import { ARENA } from '../../lib/arena/cast';
import { INK, type MakeProps, sprite } from './kit';

const { floor: FLOOR } = ARENA;

/** The bars drawn on the plan */
const BARS = ['#1fb9b4', '#ff8a2b', '#f0538f', '#ffd84f'] as const;

/** The big roll, in eight drawn turns of this size */
const TURN = 116;

export const props: MakeProps = ({ ctx, box, line }, sheet) => {
  /** One column of the plan */
  const column = (x: number, y: number, i: number, h: number) => {
    const shade = h > 3 ? 2 : 1;
    box(x, y - 1, 1, h + 2, '#4a4a72');
    box(x, y, 1, h, '#fbf6e6');
    box(x, y + h - shade, 1, shade, '#cfd0dd');
    if (h > 3 && i % 17 > 3 && i % 17 < 11) box(x, y + 1, 1, 1, '#8fa6d6');
  };
  return {
    under: {
      plan(e) {
        const y = FLOOR + 1;
        const { hand } = e;
        if (e.pulled && hand !== undefined)
          line(e.from, hand - 4, e.to, y - 6, (cx, cy, i) =>
            column(cx, cy, i, 7),
          );
        else {
          let { from } = e;
          if (hand !== undefined) {
            from += e.d * 15;
            line(e.from, hand, from, y - 1, (cx, cy, i) =>
              column(cx, cy, i, Math.max(3, 7 - (i >> 2))),
            );
          }
          line(from, y - 1, e.to, y - 1, (cx, cy, i) => column(cx, cy, i, 3));
        }
        sprite(ctx, sheet, drawings.roll, e.to, y + 2, e.d);
      },
      paper(e) {
        const left = Math.round(Math.min(e.from, e.to));
        const w = Math.round(Math.max(e.from, e.to)) - left;
        if (w < 3) return;
        const y = FLOOR - 7;
        box(left, y, w, 14, INK);
        box(left, y + 1, w, 11, '#eef0f2');
        box(left, y + 11, w, 1, '#b7bfca');
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, y, w, 14);
        ctx.clip();
        for (let i = 0; i < 16; i++) {
          box(i * 32, y + 1, 1, 10, '#cfd5dd');
          box(
            i * 32 + 5 + ((i * 11) % 9),
            y + 2 + (i % 3) * 3,
            15 + ((i * 13) % 22),
            2,
            BARS[((i * 7) % 4) as 0],
          );
        }
        ctx.restore();
        box(left, y, 1, 14, INK);
        box(left + w - 1, y, 1, 14, INK);
      },
    },
    over: {
      roller(e) {
        const { x, y } = drawings.plan;
        const n = ((Math.round(e.run / 31.4) % 8) + 8) % 8;
        ctx.save();
        ctx.translate(Math.round(e.x), 0);
        ctx.scale(e.d, 1);
        ctx.drawImage(
          sheet,
          x + (n % 4) * TURN,
          y + (n >> 2) * TURN,
          TURN,
          TURN - 14,
          -TURN / 2,
          FLOOR + 5 - 42 - TURN / 2,
          TURN,
          TURN - 14,
        );
        ctx.restore();
      },
      milestone(e) {
        const { reachedAt } = e;
        const reached = Boolean(reachedAt);
        if (reachedAt && e.t - reachedAt > 26 && (e.t >> 2) % 2) return;
        const [lit, shaded] = reached
          ? ['#ffd84f', '#ecaa34']
          : ['#ffffff', '#cfd5dd'];
        for (const [size, outline] of [
          [9, true],
          [7, false],
        ] as const)
          for (let i = -size; i <= size; i++) {
            const w = size - Math.abs(i);
            box(
              Math.round(e.x) - w,
              Math.round(e.y) + i,
              w * 2 + 1,
              1,
              outline ? INK : i < 0 ? lit : shaded,
            );
          }
      },
      check(e) {
        const { t } = e;
        if (t > e.life - 18 && (t >> 2) % 2) return;
        const n = Math.min(34, t * 3);
        for (const [w, colour] of [
          [8, INK],
          [6, '#4f9a3a'],
          [3, '#a6e36a'],
        ] as const)
          for (let i = 0; i < n; i++)
            box(
              e.x - 17 + i - (w >> 1),
              e.y + (i < 11 ? i : 22 - i) - (w >> 1),
              w,
              w,
              colour,
            );
      },
    },
  };
};
