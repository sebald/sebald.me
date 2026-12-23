import { ARENA } from '../../lib/arena/cast';
import { GLOW, LIGHT, type MakeProps } from './kit';

const { floor: FLOOR } = ARENA;

const BALL = ['.www.', 'wwwww', 'wwwww', 'wwwss', '.sss.'];
const WHITE = { w: '#ffffff', s: '#b9bfd6' };

/** The lost ball falls this long, then bounces twice */
const FALL = 22;
const BOUNCES = [
  [0, 18, 26],
  [18, 30, 9],
] as const;

export const props: MakeProps = ({ art, box, line }) => ({
  over: {
    ball(e) {
      art(BALL, e.x, e.y - 1, WHITE);
      // One dimple, on the side the ball has rolled to
      const side = (Math.round(e.x) >> 2) & 3;
      const [x, y] = (
        [
          [-1, 0],
          [0, -1],
          [1, 0],
          [0, 1],
        ] as const
      )[side as 0];
      box(e.x + x, e.y - 1 + y, 1, 1, '#7c84a2');
    },
    comet(e) {
      line(e.x0, e.y0, e.x, e.y, (x, y) => box(x, y - 4, 2, 9, GLOW));
      const n = Math.max(1, Math.floor(Math.abs(e.x - e.x0)));
      for (let i = 0; i <= n; i++) {
        const q = i / n;
        const h = Math.round(q * 7);
        if (h)
          box(
            e.x0 + (e.x - e.x0) * q,
            e.y0 + (e.y - e.y0) * q - (h >> 1),
            2,
            h,
            LIGHT,
          );
      }
      art(BALL, e.x, e.y, WHITE);
    },
    'lost-ball'(e) {
      const { t } = e;
      if (t > e.life - 16 && (t >> 2) % 2) return;
      const ground = FLOOR - 3;
      if (t < FALL) {
        art(BALL, e.x, ground - 200 * (1 - (t / FALL) ** 2), WHITE);
        return;
      }
      const since = t - FALL;
      const bounce = BOUNCES.find(([from, to]) => since >= from && since < to);
      const [from, to, height] = bounce ?? [0, 1, 0];
      const q = (since - from) / (to - from);
      const y = bounce ? ground - 4 * height * q * (1 - q) : ground;
      art(BALL, e.x + e.d * since * 0.7, y, WHITE);
    },
  },
});
