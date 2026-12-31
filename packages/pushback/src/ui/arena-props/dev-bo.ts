import drawings from '../../assets/arena/dev-bo.json';
import { ARENA } from '../../lib/arena/cast';
import { GLOW, LIGHT, type MakeProps, canvasOf, lazy } from './kit';

const { floor: FLOOR } = ARENA;

/** Bo's cannonball in its four quarter turns: exact pixels, no turning while drawn */
const BALL = { size: 74, middle: 37 } as const;

const ballTurns = (sheet: HTMLImageElement) => {
  const { x, y, width, height } = drawings.e5;
  return [0, 1, 2, 3].map(turn => {
    const { canvas, ctx } = canvasOf(BALL.size, BALL.size, true);
    ctx.translate(BALL.middle, BALL.middle);
    ctx.rotate((turn * Math.PI) / 2);
    ctx.drawImage(
      sheet,
      x,
      y,
      width,
      height,
      1 - BALL.middle,
      BALL.size - height - BALL.middle,
      width,
      height,
    );
    // A turned canvas may leave a hair of see-through at an edge
    const image = ctx.getImageData(0, 0, BALL.size, BALL.size);
    for (let i = 3; i < image.data.length; i += 4)
      image.data[i] = image.data[i]! > 127 ? 255 : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.putImageData(image, 0, 0);
    return canvas;
  });
};

export const props: MakeProps = ({ box }, sheet) => {
  const ball = lazy(() => ballTurns(sheet));
  return {
    under: {
      streak(e) {
        const { t } = e;
        const age = e.fadeFrom === undefined ? 0 : t - e.fadeFrom;
        const w = age < 5 ? 15 : age < 10 ? 9 : age < 15 ? 5 : 2;
        const n = Math.max(1, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)));
        for (const [k, colour] of [
          [1, '#c98418'],
          [0.72, GLOW],
          [0.34, LIGHT],
        ] as const) {
          for (let i = 0; i <= n; i += 2) {
            const q = i / n;
            const h = Math.round(w * k * (0.35 + 0.65 * q));
            if (h)
              box(
                e.x0 + (e.x1 - e.x0) * q,
                e.y0 + (e.y1 - e.y0) * q - h / 2,
                2,
                h,
                colour,
              );
          }
        }
      },
    },
    over: {
      drop(e) {
        const { t } = e;
        const y = e.y - 1.6 * t + 0.11 * t * t;
        if (y < FLOOR) {
          box(e.x, y - 1, 2, 3, '#5a3320');
          box(e.x, y - 2, 1, 1, '#8a5a3a');
        } else if (t % 4 < 3) box(e.x - 2, FLOOR, 6, 1, '#5a3320');
      },
      puff(e) {
        const { t } = e;
        const i = t >> 2;
        const s = i < 2 ? 2 : i < 4 ? 4 : 5 - (i >> 2);
        const x = e.x + e.d * (4 + i * 3);
        const y = e.y - i * 3 - (s >> 1);
        box(x - s, y, s * 2, s, LIGHT);
        box(x - s + 1, y - 2, s * 2 - 2, 2, LIGHT);
      },
    },
    instead: f => (f.turns && f.drawing === 'e5' ? ball()[f.turns]! : null),
  };
};
