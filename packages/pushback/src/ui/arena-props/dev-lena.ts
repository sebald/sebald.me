import { ARENA } from '../../lib/arena/cast';
import { GLOW, INK, LIGHT, type MakeProps } from './kit';

const { width: W, floor: FLOOR } = ARENA;

/** The rack: units of this size, one on top of the other */
const UNITS = 7;
const UNIT = { width: 76, height: 12 } as const;
const LAMPS = ['#8fd65a', '#ffd84f', '#e8468f', '#8fd65a'] as const;

export const props: MakeProps = ({ ctx, box }) => {
  /** The `n`th unit from the top, its lamps blinking with `t` */
  const unit = (x: number, y: number, n: number, t: number) => {
    const { width: w } = UNIT;
    box(x - 1, y - 1, w + 2, 14, INK);
    box(x, y, w, 12, '#35304f');
    box(x, y, w, 2, '#665f85');
    box(x, y + 10, w, 2, '#2a2344');
    for (let i = 0; i < 6; i++) box(x + w - 30 + i * 4, y + 4, 2, 5, INK);
    for (let i = 0; i < 4; i++) {
      const on = ((t >> 3) + n * 3 + i * 5) % 7 < 3;
      box(
        x + 5 + i * 6,
        y + 5,
        3,
        3,
        on ? LAMPS[((n + i) % 4) as 0] : '#1b1530',
      );
    }
  };
  return {
    under: {
      beat(e) {
        const d = Math.sign(e.to - e.from);
        const x = e.from + (e.to - e.from) * Math.min(1, e.t / e.ticks);
        for (const [behind, h] of [
          [0, 9],
          [6, 6],
          [12, 3],
        ] as const) {
          box(x - d * behind - 2, FLOOR + 1 - h, 5, h, LIGHT);
          box(x - d * behind - 1, FLOOR - h, 3, 1, GLOW);
        }
      },
      rack(e) {
        const { t, x, brokenAt } = e;
        const left = x - UNIT.width / 2;
        if (brokenAt === undefined) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, W, FLOOR + 1);
          ctx.clip();
          for (let n = 0; n < UNITS; n++)
            unit(left, FLOOR - e.up + 1 + n * UNIT.height, n, t);
          ctx.restore();
          return;
        }
        // Every unit falls its own way: a hop, then down onto the floor
        const since = t - brokenAt;
        if (since > 46 && (since >> 2) % 2) return;
        for (let n = UNITS - 1; n >= 0; n--) {
          const from = FLOOR - 83 + n * UNIT.height;
          const to = FLOOR - 12 - (n % 3 === 1 ? 5 : 0);
          const drift = (n % 2 ? 1 : -1) * (1.1 + (n % 3) * 0.8);
          const y = from - 1.6 * since + 0.16 * since * since;
          const landing = (1.6 + Math.sqrt(2.56 + 0.64 * (to - from))) / 0.32;
          unit(
            Math.round(left + drift * Math.min(since, landing)),
            Math.round(Math.min(to, y)),
            n,
            since < 40 ? t : 0,
          );
        }
      },
    },
  };
};
