import drawings from '../../assets/arena/dev-sam.json';
import { ARENA } from '../../lib/arena/cast';
import { INK, type MakeProps, sprite } from './kit';
import { tiny } from './tiny';

const { floor: FLOOR } = ARENA;

const DEEP = '#163f58';
const TEAL = '#22809c';
const SKY = '#35b8d0';
const PALE = '#7fdfe8';
const WHITE = '#ffffff';
const GOLD = '#ffd84f';

const PULLED = [PALE, WHITE, SKY, GOLD] as const;
/** The beam's lines of code, and how long its words are */
const CODE = [PALE, WHITE, SKY, GOLD, '#e8468f', SKY] as const;
const WORDS = [18, 8, 26, 12, 6, 22, 10, 30, 14, 8, 20] as const;

export const props: MakeProps = ({ ctx, box, disc }) => ({
  chair: (x, f, dyed) =>
    sprite(
      ctx,
      dyed,
      drawings.chair,
      x,
      FLOOR,
      f.chair?.turned ? -f.dir : f.dir,
    ),
  over: {
    orb(e) {
      const [x, y] = e.at();
      const r = e.size + (e.still ? 0 : (e.t >> 2) % 2);
      for (const [by, colour] of [
        [2, DEEP],
        [0, TEAL],
        [-2, SKY],
        [-4, PALE],
        [-7, WHITE],
      ] as const)
        if (r + by > 0) disc(x, y, r + by, colour);
    },
    pull(e) {
      const r = e.from * (1 - e.t / e.life);
      const x = e.x + Math.cos(e.angle) * r;
      const y = e.y + Math.sin(e.angle) * r;
      if (y >= FLOOR) return;
      box(x - 1, y - 1, 5, 4, INK);
      box(x, y, 3, 2, PULLED[e.colour as 0]);
    },
    progress({ percent }) {
      box(158, 43, 168, 17, INK);
      box(160, 45, 128, 13, '#fff3e8');
      box(162, 47, 124, 9, DEEP);
      const w = Math.round((124 * percent) / 100);
      box(162, 47, w, 9, SKY);
      box(162, 47, w, 3, PALE);
      tiny(box, `${percent}%`, 292, 47, percent >= 99 ? GOLD : WHITE);
    },
    beam(e) {
      const { t, d, height: h } = e;
      const [x, y] = e.at();
      const length = Math.min(e.length, 520);
      const strip = (
        from: number,
        w: number,
        top: number,
        tall: number,
        colour: string,
      ) => box(d > 0 ? x + from : x - from - w, top, w, tall, colour);
      for (let a = 0; a < length; a += 4) {
        const half = Math.round((Math.min(1, (a + 10) / 46) * h) / 2);
        const flicker = Math.trunc((a / 4 + t) % 3);
        strip(a, 4, y - half - 3 - flicker, half * 2 + 6 + flicker * 2, TEAL);
        strip(a, 4, y - half, half * 2, DEEP);
      }
      const top = Math.round(y - h / 2);
      for (let row = 0; row < h / 7 - 1; row++) {
        const run = t * 13 + row * 37;
        const start = Math.round(30 + Math.abs(row - h / 14 + 0.5) * 6);
        let a = -60 + (run % 60);
        for (let i = 0; a < length; i++) {
          const word = (row * 7 + i * 5 + Math.floor(run / 60) * 60) % 11;
          const w = WORDS[word as 0];
          const from = Math.max(start, a);
          const to = Math.min(length, a + w);
          if (to > from)
            strip(
              from,
              to - from,
              top + 3 + row * 7,
              4,
              CODE[((word + row) % 6) as 0],
            );
          a += w + 5;
        }
      }
      disc(
        x + d * 6,
        y,
        Math.min(20, Math.floor(h / 3)) + ((t >> 1) % 2),
        PALE,
      );
      disc(x + d * 6, y, Math.min(14, Math.floor(h / 4)), WHITE);
    },
  },
});
