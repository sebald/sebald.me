import type { Fighter } from '../../lib/arena/arena';
import { ARENA } from '../../lib/arena/cast';
import type { Of } from '../../lib/arena/effects';
import type { SceneId } from '../../lib/characters';
import { LIGHT, type MakeProps, NOTES, canvasOf } from './kit';

const { width: W, floor: FLOOR } = ARENA;

/** The shaded side of a gust, seen against each room */
const WIND: Record<SceneId, string> = {
  floor: '#fbd9c0',
  meeting: '#9fc9bd',
  studio: '#b9a7d6',
  office: '#7f93b5',
};
/** Each gust's height, when it starts and how long it is */
const GUSTS = [
  [-84, 0, 60],
  [-70, 5, 90],
  [-96, 11, 44],
  [-40, 3, 80],
  [-24, 15, 52],
  [-58, 20, 70],
  [-12, 9, 60],
  [-104, 26, 50],
  [-48, 31, 84],
] as const;

/** Colour cards the gust takes along, white on the back */
const CARDS = ['#ff7b3d', '#ffcf3f', '#e8468f', '#35b8d0'] as const;

type Rgb = readonly [number, number, number];

const rgb = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

/** Wrong colours, dark to light: for greys, warm tones, blues, greens */
const [PINK, MINT, AMBER, VIOLET] = [
  ['#4a1238', '#8a1f5e', '#d83a8c', '#ff7fb8', '#ffd0e4'],
  ['#0f3d3a', '#1c6e62', '#2fb59a', '#7fe6c4', '#d6fff0'],
  ['#4a2a08', '#96560f', '#eb9a1f', '#ffd04a', '#fff2b0'],
  ['#2c1a5c', '#4c2f9c', '#7d57e0', '#b69bff', '#e6dcff'],
].map(ramp => ramp.map(rgb)) as [Rgb[], Rgb[], Rgb[], Rgb[]];

/** Swaps every colour of a sheet for a wrong one, except ink and the skin */
const dyed = (
  { drawings, face, seated }: Fighter['actor'],
  sheet: HTMLImageElement,
) => {
  const { canvas, ctx } = canvasOf(sheet.width, sheet.height, true);
  ctx.drawImage(sheet, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;

  // The skin is whatever is warm around the face (packed 24-bit RGB keys)
  const skin = new Set<number>();
  const from = seated ? drawings.k4 : drawings.h1;
  for (let y = face[1] - 9; y < face[1] + 9; y++)
    for (let x = face[0] - 9; x < face[0] + 9; x++) {
      const i = ((from.y + y) * canvas.width + from.x + x) * 4;
      if (!data[i + 3]) continue;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      const most = r > g ? (r > b ? r : b) : g > b ? g : b;
      const least = r < g ? (r < b ? r : b) : g < b ? g : b;
      const range = most - least;
      const colourful = range / (most > 1 ? most : 1);
      if (colourful <= 0.3) continue;
      const sector = range
        ? most === r
          ? (g - b) / range + 6
          : most === g
            ? (b - r) / range + 2
            : (r - g) / range + 4
        : 0;
      const hue = range ? (sector % 6) * 60 : 0;
      if (hue < 42 || hue > 345) skin.add((r << 16) | (g << 8) | b);
    }

  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i]!;
    const g = data[i + 1]!;
    const b = data[i + 2]!;
    if (skin.has((r << 16) | (g << 8) | b)) continue;
    const light = (r * 3 + g * 6 + b) / 10;
    if (light < 38) continue;
    const most = r > g ? (r > b ? r : b) : g > b ? g : b;
    const least = r < g ? (r < b ? r : b) : g < b ? g : b;
    const range = most - least;
    const colourful = range / (most > 1 ? most : 1);
    const sector = range
      ? most === r
        ? (g - b) / range + 6
        : most === g
          ? (b - r) / range + 2
          : (r - g) / range + 4
      : 0;
    const hue = range ? (sector % 6) * 60 : 0;
    const ramp =
      colourful < 0.22
        ? PINK
        : hue < 42 || hue > 320
          ? MINT
          : hue < 170
            ? VIOLET
            : AMBER;
    const step =
      light < 62 ? 0 : light < 96 ? 1 : light < 140 ? 2 : light < 196 ? 3 : 4;
    const colour = ramp[step]!;
    data[i] = colour[0];
    data[i + 1] = colour[1];
    data[i + 2] = colour[2];
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

const TORNADO_ROWS = Array.from({ length: 24 }, (_, row) => {
  const y = row * 8;
  const r = Math.round(9 + (y / 188) ** 1.35 * 62);
  const u = new Float64Array(2 * r);
  const bend = new Int16Array(2 * r);
  for (let idx = 0; idx < 2 * r; idx++) {
    const i = idx - r;
    const ratio = i / r;
    u[idx] = Math.asin(ratio) / Math.PI;
    bend[idx] = Math.round(Math.sqrt(1 - ratio * ratio) * r * 0.17);
  }
  return { y, row, r, u, bend };
});

export const props: MakeProps = ({ ctx, box, note, scene, sheetOf }) => {
  /** Ribbons of the four colours, wound round a funnel: its far or near side */
  const tornado = (near: boolean) => (e: Of<'tornado'>) => {
    const ribbonHeight = near ? 4 : 3;
    const cutoff = near ? 0.44 : 0.68;
    for (let k = 0; k < TORNADO_ROWS.length; k++) {
      const { y, row, r, u, bend } = TORNADO_ROWS[k]!;
      if (y >= e.height) break;
      const x = Math.round(
        e.x + Math.round(Math.sin(e.t / 8 + y / 34) * (2 + y / 20)),
      );
      const [bright, shade] = NOTES[(row % 4) as 0];
      const baseTop = FLOOR - 2 - y;
      const basePhase = -e.t * 0.075 + row * 0.37;
      let currentColour: string = near ? bright : shade;
      ctx.fillStyle = currentColour;
      for (let idx = 0; idx < 2 * r; idx++) {
        const phase = (near ? u[idx]! : 1 - u[idx]!) * 1.5 + basePhase;
        const along = phase - Math.floor(phase);
        if (along > cutoff) continue;
        const colour = near ? (along > 0.38 ? LIGHT : bright) : shade;
        if (colour !== currentColour) {
          currentColour = colour;
          ctx.fillStyle = colour;
        }
        ctx.fillRect(
          x + idx - r,
          baseTop + (near ? bend[idx]! : -bend[idx]!),
          1,
          ribbonHeight,
        );
      }
    }
    // Sixteen loose cards go round with it
    for (let i = 0; i < 16; i++) {
      const y = (i * 47) % 180;
      const angle = e.t * 0.19 + i * 1.7;
      if (y > e.height || Math.sin(angle) > 0 !== near) continue;
      const r = 14 + (y / 188) ** 1.35 * 66;
      const sway = Math.sin(e.t / 8 + y / 34) * (2 + y / 20);
      note(
        ((e.t + i * 5) >> 2) % 4,
        e.x + sway + Math.cos(angle) * r,
        FLOOR - 4 - y + Math.sin(angle) * r * 0.17,
        i % 4,
      );
    }
  };

  const sheets = new Map<string, HTMLCanvasElement>();
  return {
    under: { tornado: tornado(false) },
    over: {
      tornado: tornado(true),
      wind(e) {
        const { t, d } = e;
        for (const [y, delay, length] of GUSTS) {
          const x = e.x + d * (((t + 34 - delay) % 34) * 11 - 30);
          if (t >= 80 || t < delay || x < -90 || x > W + 90) continue;
          const left = d > 0 ? x : x - length;
          box(left, FLOOR + y, length, 1, '#ffffff');
          box(left + 8, FLOOR + y + 1, length - 16, 1, WIND[scene]);
        }
        for (let i = 0; i < 9; i++) {
          const age = t - i * 8;
          const x = e.x + d * age * 6.4;
          if (age < 0 || x <= -12 || x >= W + 12) continue;
          const y = FLOOR - 92 + ((i * 29) % 70) + Math.sin(age / 5 + i) * 8;
          note((age >> 2) % 4, x, y, [CARDS[(i % 4) as 0], '#f4f4f4']);
        }
      },
    },
    dye({ actor }) {
      const sheet = sheets.get(actor.id) ?? dyed(actor, sheetOf(actor.id));
      sheets.set(actor.id, sheet);
      return sheet;
    },
  };
};
