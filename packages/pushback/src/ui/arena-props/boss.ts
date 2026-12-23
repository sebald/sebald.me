import drawings from '../../assets/arena/boss.json';
import { ARENA, type ArenaId } from '../../lib/arena/cast';
import { GLOW, INK, LIGHT, type MakeProps } from './kit';

const { floor: FLOOR } = ARENA;

const BALL = ['.www.', 'wwwww', 'wwwww', 'wwwss', '.sss.'];
const WHITE = { w: '#ffffff', s: '#b9bfd6' };

/** The lost ball falls this long, then bounces twice */
const FALL = 22;
const BOUNCES = [
  [0, 18, 26],
  [18, 30, 9],
] as const;

/**
 * Everybody's face, in the order they lie on his sheet and hang in the
 * chart: a duel only loads the sheets of its two.
 */
const STAFF = [
  'pm-jo',
  'pm-nadia',
  'dev-lena',
  'dev-bo',
  'designer-kim',
  'designer-theo',
  'designer-ines',
  'pm-piet',
  'dev-sam',
] as const satisfies readonly ArenaId[];
const { faces: FACES } = drawings;

const teamColour = (id: ArenaId) =>
  id === 'boss'
    ? '#ffd84f'
    : id.startsWith('pm')
      ? '#35b8d0'
      : id.startsWith('dev')
        ? '#ecaa34'
        : '#e8468f';

/** How far each flap reaches from the middle, and how high it stands */
const FLAPS = [
  [0, 0],
  [14, 10],
  [28, 8],
  [40, 5],
  [46, 3],
] as const;

export const props: MakeProps = ({ ctx, art, box, line }, sheet) => {
  /** A framed face; the big one is the Stakeholder's, with a crown */
  const frame = (id: ArenaId, x: number, y: number, big = false) => {
    const w = big ? 48 : 40;
    const left = Math.round(x - w / 2);
    box(left - 1, y - 1, w + 2, 38, INK);
    box(left, y, w, 36, '#fff3e8');
    box(left + 2, y + 2, w - 4, FACES.height, teamColour(id));
    box(left + 2, y + 32, w - 16, 2, '#9aa3bd');
    const n = id === 'boss' ? STAFF.length : STAFF.indexOf(id);
    // His face is cut for the big frame: the small one takes its middle
    const inset = id === 'boss' && !big ? 4 : 0;
    ctx.drawImage(
      sheet,
      FACES.x + n * FACES.step + inset,
      FACES.y,
      w - 4,
      FACES.height,
      left + 2,
      y + 2,
      w - 4,
      FACES.height,
    );
    if (big)
      for (const i of [-8, 0, 8]) {
        box(x + i - 2, y - 5, 4, 5, INK);
        box(x + i - 1, y - 4, 2, 4, '#ffcf3f');
      }
  };
  const wire = (x: number, y: number, w: number, h: number) => {
    box(x - 1, y - 1, w + 2, h + 2, INK);
    box(x, y, w, h, '#fff3e8');
  };

  return {
    under: {
      chart({ y, foe, side, box: loose, tied, line: grown }) {
        const others = STAFF.filter(id => id !== foe);
        wire(239, y + 61, 2, 3);
        wire(tied || side > 0 ? 194 : 239, y + 63, tied ? 92 : 46, 2);
        wire(240 - side * 46 - 1, y + 64, 2, 5);
        if (tied) wire(240 + side * 46 - 1, y + 64, 2, 5);
        for (const k of [-1, 1]) {
          if (tied || k !== side) wire(240 + k * 46 - 1, y + 103, 2, 3);
          wire(240 + k * 48 - 24, y + 105, 48, 2);
          for (const j of [-24, 24]) wire(240 + k * 48 + j - 1, y + 106, 2, 4);
        }
        if (grown) {
          wire(214, y + 105, 52, 2);
          wire(239, y + 107, 2, grown);
        }
        // Low enough to stay clear of the bars, a phone's included
        frame('boss', 240, y + 25, true);
        frame(others[0]!, 240 - side * 46, y + 67);
        for (const [i, x] of [168, 216, 264, 312].entries())
          frame(others[i + 1]!, x, y + 109);
        frame(foe, loose.x, y + loose.y);
      },
      hatch({ x, open }) {
        if (!open) {
          box(x - 46, FLOOR - 3, 92, 1, INK);
          box(x - 46, FLOOR + 5, 92, 1, INK);
          box(x, FLOOR - 3, 1, 8, INK);
          return;
        }
        const [w, up] = FLAPS[open as 1 | 2 | 3 | 4];
        box(x - w - 1, FLOOR - 4, w * 2 + 2, 11, INK);
        box(x - w, FLOOR - 3, w * 2, 9, '#0d0a18');
        box(x - w, FLOOR - 3, w * 2, 2, '#4a4668');
        for (const edge of [x - 48, x + 45]) {
          box(edge, FLOOR - 3 - up, 3, up + 9, '#8a5a3a');
          box(edge, FLOOR - 4 - up, 3, 1, INK);
        }
      },
    },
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
        const bounce = BOUNCES.find(
          ([from, to]) => since >= from && since < to,
        );
        const [from, to, height] = bounce ?? [0, 1, 0];
        const q = (since - from) / (to - from);
        const y = bounce ? ground - 4 * height * q * (1 - q) : ground;
        art(BALL, e.x + e.d * since * 0.7, y, WHITE);
      },
    },
  };
};
