import type { Light } from './scene';

const sun = [
  '......222......',
  '....2344442....',
  '..23455555432..',
  '..34555555543..',
  '.2455555555442.',
  '.3555555555543.',
  '245555555455442',
  '245555455554442',
  '245555555444432',
  '.3455545444442.',
  '.2345444443431.',
  '..23444434332..',
  '..12333333221..',
  '....1222221....',
  '......111......',
];
const moon = [
  '...............',
  '....34.........',
  '..2543.........',
  '..5543.........',
  '.45543.........',
  '.55343.........',
  '455543.........',
  '4555343........',
  '35445543.......',
  '.455555432...23',
  '.35445555444432',
  '..344345555543.',
  '..23444443432..',
  '....2333432....',
  '......121......',
];
const ramps = {
  day: ['#b97d58', '#e69b5d', '#ffbf70', '#ffdc90', '#fff2bc', '#fff9da'],
  dawn: ['#ac6761', '#d18661', '#ec9b6b', '#ffbe82', '#ffdfa0', '#fff0bc'],
  blue: ['#435678', '#667e9d', '#8aa3bd', '#afc6d6', '#d3e2e5', '#f2f5eb'],
  night: ['#604961', '#99666a', '#ce8463', '#edaa70', '#ffd18a', '#ffecb3'],
};

const palettes = [ramps.day, ramps.dawn, ramps.night, ramps.blue];

function sunOrMoon(period: Light) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 41;
  const c = tile.getContext('2d')!;
  const lit = period < 2,
    palette = palettes[period],
    rows = lit ? sun : moon;
  function dot(x: number, y: number, color: string, alpha = 1) {
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fillRect(20 + x, 20 + y, 1, 1);
  }
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  for (let j = -20; j <= 20; j++)
    for (let i = -20; i <= 20; i++) {
      const r = Math.hypot(i, j),
        b = bayer[(j + 20) % 4][(i + 20) % 4] / 16;
      const glow = Math.max(0, 1 - (r - 6) / 13);
      if (glow > 0)
        dot(
          i,
          j,
          palette[3],
          (lit ? 0.24 : 0.12) *
            Math.min(1, Math.floor(glow * glow * 4 + b) / 4),
        );
    }
  for (let y = 0; y < 15; y++)
    for (let x = 0; x < 15; x++) {
      const val = rows[y][x];
      if (val !== '.') dot(x - 7, y - 7, palette[+val]);
    }

  return tile;
}

const wisps = [
  [-25, 3, 7, 0.17],
  [-21, 4, 17, 0.36],
  [-16, 3, 8, 0.27],
  [-13, 2, 3, 0.18],
  [-13, 5, 14, 0.18],
  [2, 6, 24, 0.23],
  [10, 5, 11, 0.2],
  [14, 4, 4, 0.17],
  [22, 5, 6, 0.12],
  [-4, 9, 13, 0.13],
];
const streak = [
  [-19, 1, 12, 0.14],
  [-13, 0, 20, 0.25],
  [-9, -1, 7, 0.18],
  [-5, 1, 19, 0.24],
  [8, 2, 11, 0.15],
];
const tuft = [
  [-13, 0, 23, 0.22],
  [-7, -1, 14, 0.27],
  [-2, -2, 6, 0.2],
  [4, 1, 13, 0.16],
];

export function makeWeather(period: Light, seed: number) {
  const tile = sunOrMoon(period);
  const color = period < 2 ? '#ffdab0' : period === 3 ? '#9ab6dc' : '#c6a9bc';
  const shade = period < 2 ? '#7b7790' : '#32466b';
  return (ctx: CanvasRenderingContext2D, t: number) => {
    ctx.drawImage(tile, 348, 6);
    function cloud(rows: number[][], x: number, y: number, opacity = 1) {
      for (const [dx, dy, w, a] of rows) {
        const left = Math.round(x) + dx;
        ctx.fillStyle = shade;
        ctx.globalAlpha = a * 0.85 * opacity;
        ctx.fillRect(left, y + dy + 1, w, 1);
        ctx.fillStyle = color;
        ctx.globalAlpha = a * opacity;
        ctx.fillRect(left, y + dy, w, 1);
      }
    }
    // Start on the prerendered frame. Vary the wind and let the last cloud
    // dissipate on some visits without jumping when the canvas takes over.
    const wind = t * (0.7 + seed * 0.6);
    cloud(wisps, 368 + 9 * Math.sin(wind / 19 + 3), 26);
    cloud(streak, 232 + 24 * Math.sin(wind / 36 + 4.5), 25);
    cloud(
      tuft,
      434 + 19 * Math.sin(wind / 28 + 6),
      28,
      seed > 0.35 ? 1 : Math.max(0, 1 - t / 35),
    );
    ctx.globalAlpha = 1;
  };
}
