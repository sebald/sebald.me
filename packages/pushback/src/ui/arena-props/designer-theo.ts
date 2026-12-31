import drawings from '../../assets/arena/designer-theo.json';
import type { Fighter } from '../../lib/arena/arena';
import { ARENA } from '../../lib/arena/cast';
import { type MakeProps, bakeArt, canvasOf, sprite } from './kit';

const { floor: FLOOR } = ARENA;

const PLANE = [
  'ww........................',
  'wwwwww....................',
  '.wwwwwwwww................',
  '.wwwwwwwwwwwww............',
  '..wwwwwwwwwwwwwwww........',
  '..wwwwwwwwwwwwwwwwwwww....',
  '...ssssssssssswwwwwwwwwww.',
  '....wwwwwwwsssssssssssswww',
  '.....swwwwsssss...........',
  '.....sssss................',
] as const;
/** Seen from the front, as it turns */
const PLANE_FRONT = [
  '....ww....',
  '...wwww...',
  '..wwwwww..',
  '.wwwsswww.',
  'wwwssssww.',
  '..ssssss..',
] as const;
const PAPER = { w: '#ffffff', s: '#b9bfd6' };
const AIR = '#8fdcf0';

const mirrored = (rows: readonly string[]) =>
  rows.map(row => [...row].reverse().join(''));

const buildTilted = (stepIndex: number) => {
  const step = stepIndex * 0.22;
  const top = -Math.ceil(Math.abs(step) * 13);
  return Array.from({ length: PLANE.length - 2 * top }, (_, j) =>
    Array.from(
      { length: PLANE[0].length },
      (_, i) => PLANE[j + top - Math.round(step * (i - 13))]?.[i] ?? '.',
    ).join(''),
  );
};

/** Five fixed climb/dive steps, precomputed once for both directions */
const TILTED = [-2, -1, 0, 1, 2].map(buildTilted);
const TILTED_LEFT = TILTED.map(mirrored);
const PLANE_FRONT_LEFT = mirrored(PLANE_FRONT);

/** The jet's sheet: eight headings, an eighth of a turn apart, and the wreck */
const CELL = 112;
const JET = 160;
const HEADINGS = 8;
const WRECK = 8;
/** Per heading: the cockpit's middle, which way is up, the head's quarter turns */
const COCKPITS = [
  { at: [45, 42], up: [0, -1], turns: 0 },
  { at: [50, 48], up: [-0.7, -0.7], turns: 0 },
  { at: [44, 66], up: [-1, 0], turns: 3 },
  { at: [46, 63], up: [-0.7, 0.7], turns: 3 },
  { at: [67, 68], up: [0, 1], turns: 2 },
  { at: [63, 64], up: [0.7, 0.7], turns: 2 },
  { at: [69, 45], up: [1, 0], turns: 1 },
  { at: [64, 47], up: [0.7, -0.7], turns: 1 },
  { at: [43, 46], up: [-1, 0], turns: 3 },
] as const;

/** Somebody's head, cut out of `h1` as an oval, in quarter turns */
const headOf = (
  { bust, drawings: theirs }: Fighter['actor'],
  sheet: HTMLImageElement,
  turns: number,
) => {
  const [x, y, rx, ry] = bust;
  const half = Math.max(rx, ry) + 1;
  const head = canvasOf(half * 2, half * 2);
  for (let j = -ry; j <= ry; j++) {
    if (y + j < 0) continue;
    const w = Math.floor(
      rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2)),
    );
    const left = Math.max(0, x - w);
    const width = x + w - left + 1;
    head.ctx.drawImage(
      sheet,
      theirs.h1.x + left,
      theirs.h1.y + y + j,
      width,
      1,
      half + left - x,
      half + j,
      width,
      1,
    );
  }
  const turned = canvasOf(half * 2, half * 2);
  turned.ctx.translate(half, half);
  turned.ctx.rotate((turns * Math.PI) / 2);
  turned.ctx.drawImage(head.canvas, -half, -half);
  return { head: turned.canvas, half, ry };
};

type BakedHead = ReturnType<typeof headOf>;

/** The jet with whoever sits in it, looking out by `out` rows */
const jetWith = (
  rider: Fighter['actor'],
  theirs: HTMLImageElement,
  sheet: HTMLImageElement,
  n: number,
  out: number,
  heads: Map<string, BakedHead>,
) => {
  const { canvas, ctx } = canvasOf(JET, JET);
  const { jet, crash } = drawings;
  if (n === WRECK)
    ctx.drawImage(
      sheet,
      crash.x,
      crash.y,
      crash.width,
      crash.height,
      41,
      24,
      crash.width,
      crash.height,
    );
  else
    ctx.drawImage(
      sheet,
      jet.x + (n % 4) * CELL,
      jet.y + (n >> 2) * CELL,
      CELL,
      CELL,
      24,
      24,
      CELL,
      CELL,
    );
  if (!out) return canvas;

  const { at, up, turns } = COCKPITS[n as 0];
  const [x, y] = [at[0] + 24, at[1] + 24];
  const headKey = `${rider.id}:${turns}`;
  let baked = heads.get(headKey);
  if (!baked) {
    baked = headOf(rider, theirs, turns);
    heads.set(headKey, baked);
  }
  const { head, half, ry } = baked;
  const by = out - 14 + ry - 2;
  const layer = canvasOf(JET, JET, true);
  layer.ctx.drawImage(
    head,
    Math.round(x + up[0] * by) - half,
    Math.round(y + up[1] * by) - half,
  );
  // Only what is out of the cockpit: past its middle, in the jet's own upwards
  const image = layer.ctx.getImageData(0, 0, JET, JET);
  for (let j = 0; j < JET; j++)
    for (let i = 0; i < JET; i++) {
      const alpha = (j * JET + i) * 4 + 3;
      const inside = (i - x) * up[0] + (j - y) * up[1] < -3;
      image.data[alpha] = image.data[alpha]! < 128 || inside ? 0 : 255;
    }
  layer.ctx.putImageData(image, 0, 0);
  ctx.drawImage(layer.canvas, 0, 0);
  return canvas;
};

export const props: MakeProps = ({ ctx, stamp, box, sheetOf }, sheet) => {
  const planes = new Map<string, HTMLCanvasElement>();
  const planeSprite = (key: string, rows: readonly string[]) => {
    let baked = planes.get(key);
    if (!baked) {
      baked = bakeArt(rows, PAPER);
      planes.set(key, baked);
    }
    return baked;
  };
  const plane = (x: number, y: number, vx: number, vy: number) => {
    const left = vx < 0;
    if (vx && Math.abs(vx) < 0.7) {
      stamp(
        planeSprite(
          left ? 'front-l' : 'front-r',
          left ? PLANE_FRONT_LEFT : PLANE_FRONT,
        ),
        x,
        y,
      );
      return;
    }
    const idx =
      Math.max(
        -2,
        Math.min(2, Math.round((vy / Math.max(0.1, Math.abs(vx))) * 3)),
      ) + 2;
    stamp(
      planeSprite(
        `${left ? 'l' : 'r'}:${idx}`,
        (left ? TILTED_LEFT : TILTED)[idx]!,
      ),
      x,
      y,
    );
  };

  const heads = new Map<string, BakedHead>();
  const jets = new Map<string, HTMLCanvasElement>();
  const jetOf = ({ actor }: Fighter, n: number, out: number) => {
    const key = `${actor.id} ${n} ${out}`;
    const jet =
      jets.get(key) ?? jetWith(actor, sheetOf(actor.id), sheet, n, out, heads);
    jets.set(key, jet);
    return jet;
  };
  const place = (jet: HTMLCanvasElement, x: number, y: number, d: number) => {
    ctx.save();
    ctx.translate(Math.round(x), 0);
    ctx.scale(d, 1);
    ctx.drawImage(jet, -JET / 2, y);
    ctx.restore();
  };

  return {
    over: {
      plane: e => plane(e.x, e.y, e.vx, e.vy),
      fall(e) {
        const { t, d } = e;
        const landing = Math.floor((FLOOR - e.y) / 1.9);
        if (t > e.life - 26 && (t >> 2) % 2) return;
        const q = Math.min(t, landing);
        const x = e.x + d * q * 0.3;
        const y = Math.min(FLOOR - 2, e.y + q * 1.9);
        if (q < landing && q > 8) plane(x, y, ((q - 8) >> 3) % 2 ? -d : 0.1, 1);
        else plane(x, y, -d, 0);
      },
      fold: e =>
        sprite(ctx, sheet, drawings[e.shape], e.x, FLOOR + 3 - e.up, e.d),
      slash(e) {
        const { t } = e;
        const length = 150;
        const drawn = length * Math.min(1, (t + 1) / 4);
        const thick = t < 5 ? 3 : t < 8 ? 2 : 1;
        for (const [w, colour] of [
          [thick + 2, AIR],
          [thick, '#ffffff'],
        ] as const)
          for (let i = 0; i < drawn; i += 2) {
            const h = Math.round(w * (1 - Math.abs(i / length - 0.5) * 1.7));
            if (h > 0)
              box(
                e.x + e.d * (i - length / 2),
                e.y - 22 + i * 0.3 - (h >> 1),
                2,
                h,
                colour,
              );
          }
      },
      jet(e) {
        if (e.crashed) {
          place(
            jetOf(e.rider, WRECK, e.out),
            e.x,
            FLOOR - 20 - drawings.crash.height,
            e.d,
          );
          return;
        }
        const x = Math.round(e.x);
        const y = Math.round(e.y);
        if (e.trail) {
          const { trail } = e;
          for (const [i, [px, py]] of trail.entries()) {
            if (i % 3 || i >= trail.length - 9) continue;
            const near = i > 12;
            box(px, py, near ? 3 : 2, near ? 2 : 1, near ? '#ffffff' : AIR);
          }
        }
        const turn = Math.round(e.heading / (Math.PI / 4)) % HEADINGS;
        place(
          jetOf(e.rider, (turn + HEADINGS) % HEADINGS, e.out),
          x,
          y - JET / 2,
          e.d,
        );
      },
    },
  };
};
