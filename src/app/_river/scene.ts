import { makeWeather } from './weather';

export type Light = 0 | 1 | 2 | 3;
export const visits = {
  Cyclist: { start: 78 * 8, frames: 69 },
  Squirrel: { start: 10 * 8, frames: 56 },
  Fox: { start: 30 * 8, frames: 224 },
};

export const dayRides = [
  { start: 22 * 8, cloth: '#875542', sleeve: '#643c3b' },
  { start: 46 * 8, cloth: '#39616a', sleeve: '#2c4655' },
  { start: visits.Cyclist.start, cloth: '#996d40', sleeve: '#765039' },
];

export function makeScene(
  canvas: HTMLCanvasElement,
  base: HTMLImageElement,
  period: Light,
  seed: number,
) {
  const ctx = canvas.getContext('2d')!;
  const weather = makeWeather(period, seed);
  const W = 480,
    nightSky = period >= 2,
    midnight = period === 2,
    blueHour = period === 3,
    daylight = period === 0;
  // The cyclist and the fox outline use half pixels. The rest of the panorama stays on the 480 × 160 grid.
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, 0, 0);
  const raw = ctx.getImageData(0, 0, 960, 320).data;
  function sprite(
    rows: string[],
    x: number,
    y: number,
    palette: string[],
    pen = ctx,
  ) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[Number(row[i])];
        if (color) {
          pen.fillStyle = color;
          pen.fillRect(x + i, y + j, 1, 1);
        }
      }
    });
  }
  const fur = document.createElement('canvas');
  fur.width = 46;
  fur.height = 24;
  const brush = fur.getContext('2d')!;
  function fox(f: number) {
    const { round, sin, PI } = Math;
    const step = Math.min(92, f) + Math.max(0, f - 112);
    const rest = f >= 92 && f <= 112;
    const look = f >= 95 && f <= 109;
    const gait = step % 8;
    const bob = rest ? 0 : [0, 0, -1, -1][gait % 4];
    const x = round(495 - step * 2.625),
      y = 157;
    const colors = midnight
      ? [
          '#090e20',
          '#16172c',
          '#292039',
          '#432b40',
          '#603944',
          '#886055',
          '#48445e',
          '#74728a',
          '#dca66b',
          '#282a44',
        ]
      : blueHour
        ? [
            '#0c1226',
            '#1d1b32',
            '#37233e',
            '#573043',
            '#784048',
            '#a56959',
            '#56546e',
            '#8c8797',
            '#ecb679',
            '#323550',
          ]
        : [
            '#0c1020',
            '#232035',
            '#452b3c',
            '#713b3d',
            '#925042',
            '#c17c59',
            '#756777',
            '#ab978b',
            '#f2bd73',
            '#403c54',
          ];
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#070c18a6';
    ctx.fillRect(-12, -1, 27, 1);
    ctx.fillRect(-9, 0, 20, 1);
    ctx.fillStyle = '#090d203d';
    ctx.fillRect(-8, -2, 18, 1);
    ctx.fillRect(15, -1, 5, 1);
    function paintFur() {
      brush.clearRect(0, 0, 46, 24);
      brush.save();
      brush.translate(18, 21);
      function leg(hip: number, phase: number, far: boolean, back: boolean) {
        const k = (gait + phase) % 8;
        const foot = rest ? (far ? 3 : -1) : [-5, -2, 0, 3, 5, 4, 0, -4][k];
        const lift = rest ? 0 : [0, 0, 0, 0, 0, 2, 3, 2][k];
        const knee = back ? 2 : -1;
        for (let i = 0; i <= 7 - lift; i++) {
          const u = i / (7 - lift);
          const dx = round(u * foot + knee * sin(PI * u));
          brush.fillStyle = colors[i < 3 ? (far ? 1 : 2) : 0];
          brush.fillRect(hip + dx, i - 8, i < 4 ? 3 : 2, 2);
        }
        brush.fillStyle = colors[0];
        brush.fillRect(hip + foot - 1, -lift - 1, 3, 1);
      }
      leg(-6, 4, true, false);
      leg(6, 0, true, true);
      leg(-7, 0, false, false);
      leg(6, 4, false, true);
      brush.translate(0, bob);
      for (let i = 0; i < 17; i++) {
        const u = i / 16;
        const top = round(
          -11 + 5 * u + sin(PI * u) + u * 1.6 * sin(f * 0.34 - u * 3),
        );
        const h = round(2 + 4 * sin(PI * u));
        brush.fillStyle = colors[i > 12 ? 9 : 1];
        brush.fillRect(8 + i, top, 1, h);
        brush.fillStyle = colors[i > 12 ? 6 : i > 10 ? 2 : 3];
        brush.fillRect(8 + i, top, 1, Math.ceil(h * 0.62));
        brush.fillStyle = colors[i > 12 ? 7 : i === 3 || i === 5 ? 5 : 4];
        brush.fillRect(8 + i, top, 1, 1);
      }
      sprite(
        [
          '...4455454444455443.',
          '..434444343434334443',
          '.6444334333333343433',
          '.7643323323222233332',
          '.6643323221221232322',
          '..96332211111..2221.',
          '...9221.........21..',
        ],
        -10,
        -12,
        colors,
        brush,
      );
      if (!look)
        sprite(
          [
            '....0..0.',
            '...30.30.',
            '...34330.',
            '..4444213',
            '..3844333',
            '.43333664',
            '006666643',
            '..997763.',
          ],
          -15,
          -17,
          colors,
          brush,
        );
      else simpleFace(f, colors);
      brush.restore();
    }
    paintFur();
    {
      brush.globalCompositeOperation = 'source-in';
      brush.fillStyle = midnight ? '#080d19' : '#101326';
      brush.fillRect(0, 0, 46, 24);
      brush.globalCompositeOperation = 'source-over';
      const weight = 0.5;
      for (const [a, b] of [
        [-weight, 0],
        [weight, 0],
        [0, -weight],
        [0, weight],
      ])
        ctx.drawImage(fur, a - 18, b - 21);
      brush.clearRect(0, 0, 46, 24);
      paintFur();
    }
    ctx.drawImage(fur, -18, -21);
    {
      ctx.translate(0, bob);
      ctx.fillStyle = midnight ? '#341e30a6' : '#46263299';
      if (look) {
        const turn = f === 95 || f === 109;
        ctx.fillRect(turn ? -12 : -11, -12, 2, 0.5);
        ctx.fillRect(turn ? -8 : -7, -12, 2, 0.5);
      } else {
        ctx.fillRect(-13, -11, 4, 0.5);
        ctx.fillRect(-9, -12, 1, 0.5);
      }
      ctx.fillRect(-8.5, -10, 0.5, 2);
      ctx.fillRect(-7.5, -8, 0.5, 2);
      const tip = 13 / 16;
      const ty = round(
        -11 + 5 * tip + sin(PI * tip) + tip * 1.6 * sin(f * 0.34 - tip * 3),
      );
      ctx.fillRect(21, ty, 0.5, 2);
      ctx.fillRect(21.5, ty + 2, 0.5, 1);
    }
    ctx.restore();
  }
  function squirrel(frame: number) {
    const returning = frame >= 44;
    // Hold the second landing for three extra ticks before continuing.
    const stride = returning
      ? frame - 44
      : Math.min(20, frame - Math.min(3, Math.max(0, frame - 8)));
    const gait = stride % 4;
    const bound = Math.floor(stride / 4);
    const stops = returning ? [60, 39, 13, -20] : [-12, 3, 15, 32, 49, 60];
    const distance =
      gait === 0
        ? stops[bound]
        : stops[bound] +
          Math.round(
            (stops[bound + 1] - stops[bound]) * [0, 0.18, 0.56, 0.9][gait],
          );
    // On phones the artwork extends past the viewport on both sides.
    const art = canvas.getBoundingClientRect();
    const edge = art.width
      ? Math.round(
          (W * (Math.min(art.right, window.innerWidth) - art.left)) / art.width,
        )
      : W;
    const listening = frame >= 25 && frame < 42;
    const perk = frame >= 32 && frame < 35;
    const lift = [0, 1, 2, 0][gait];
    const colors = [
      '#201e29',
      '#342833',
      '#50333b',
      '#75433b',
      '#9e5d40',
      '#c98550',
      '#c09a74',
      '#101324',
      '#755146',
      '#99806a',
    ];

    ctx.save();
    ctx.translate(edge - distance, 156);
    if (returning) ctx.scale(-1, 1);
    ctx.fillStyle = lift ? '#10122255' : '#10122299';
    ctx.fillRect(-5 + lift, 0, 12 - lift * 2, 1);
    if (!lift) ctx.fillRect(-3, -1, 7, 1);
    ctx.translate(0, -lift);
    if (gait === 2 || gait === 3) {
      sprite(
        [
          '.......385450.',
          '.....084344340',
          '....0543432831',
          '...384238110..',
          '..14332120....',
          '.083231.......',
          '032110........',
        ],
        2,
        gait === 2 ? -10 : -11,
        colors,
      );
    } else {
      sprite(
        [
          '...384550.',
          '..08434441',
          '.143438230',
          '.384323281',
          '.043121.1.',
          '184321....',
          '.143821...',
          '..183321..',
          '...143281.',
          '...1843210',
          '..1832310.',
          '.043281...',
          '032110....',
        ],
        perk ? 1 : 2,
        listening ? -15 : -14 + lift,
        colors,
      );
    }
    if (listening) {
      sprite(
        [
          '..14320.',
          '..08321.',
          '.093420.',
          '1863431.',
          '0296420.',
          '..693820',
          '..983321',
          '..892210',
          '..182110',
          '.011110.',
        ],
        -4,
        -10,
        colors,
      );
    } else {
      sprite(
        [
          '....385450.',
          '..184342340',
          '35438323231',
          '14369282110',
          '.029811210.',
        ],
        -6,
        -6,
        colors,
      );
      if (gait === 1) {
        sprite(['.10......20', '01.......110'], -6, -2, colors);
      } else if (gait === 2) {
        sprite(['.0111......2110', '01.............'], -10, -2, colors);
      } else if (gait === 3) {
        sprite(['.10.....210', '01.......10'], -7, -2, colors);
      } else {
        sprite(['.10.320..', '011110...'], -5, -2, colors);
      }
    }
    const rise = listening ? 5 : frame === 24 || frame === 42 ? 2 : 0;
    sprite(
      [
        perk ? '.....10.' : '....10..',
        '...0430.',
        '..385430',
        '.0443831',
        '.0479430',
        '7869631.',
        '.011120.',
      ],
      listening ? -6 : gait === 2 ? -11 : -9,
      -10 - rise - Number(perk),
      colors,
    );
    ctx.restore();
  }
  const rides = daylight
    ? dayRides
    : [
        {
          start: visits.Cyclist.start,
          cloth: midnight ? '#4e3143' : blueHour ? '#603747' : '#794640',
          sleeve: midnight ? '#282038' : blueHour ? '#39263b' : '#502e3c',
        },
      ];

  // The timber is in front of the rider. Only these gaps between the planks show the passing bike.
  function cyclist(f: number, cloth: string, sleeve: string) {
    ctx.save();
    ctx.beginPath();
    for (const [x, w, y] of [
      [0, 21, 96],
      [21, 25, 95],
      [46, 35, 94],
      [81, 10, 93],
      [91, 38, 91],
      [129, 1, 90],
      [130, 7, 94],
      [137, 11, 96],
    ])
      ctx.rect(x, 72, w, y - 72);
    {
      for (const [y, spans] of [
        [
          91,
          [
            [94, 100],
            [103, 109],
            [112, 118],
            [120, 126],
          ],
        ],
        [92, [[120, 126]]],
        [
          93,
          [
            [94, 100],
            [103, 104],
            [106, 109],
            [112, 118],
          ],
        ],
        [
          94,
          [
            [94, 94],
            [117, 117],
            [120, 126],
          ],
        ],
        [
          95,
          [
            [94, 100],
            [103, 104],
            [106, 109],
            [112, 115],
            [117, 117],
            [124, 126],
          ],
        ],
      ] as const)
        for (const [a, b] of spans) ctx.rect(a, y, b - a + 1, 1);
    }
    ctx.clip();
    drawRider(f, cloth, sleeve);
    ctx.restore();
  }

  function simpleFace(f: number, colors: string[]) {
    const turning = f === 95 || f === 109;
    const front = [
      '.0.....0.',
      '.33...33.',
      '.3445443.',
      '.4444443.',
      f === 103 ? '.2144412.' : '.2844482.',
      '.6634366.',
      '..67076..',
      '...969...',
    ];
    const turn = [
      '..0...0..',
      '..33.33..',
      '..44543..',
      '.4444432.',
      '.3844833.',
      '16633663.',
      '.067766..',
      '...996...',
    ];
    sprite(turning ? turn : front, turning ? -13 : -12, -17, colors, brush);
  }
  function drawRider(f: number, cloth: string, sleeve: string) {
    const x = Math.round(
      f < 10 ? 284 - 0.084 * f * f : 276 - (298 * (f - 10)) / 58,
    );
    const height = Math.min(
      24,
      12 +
        Math.max(
          0,
          Math.floor((f - 9) * 0.58 + Math.max(0, 2 - Math.abs(f - 17) / 3)),
        ),
    );
    const top =
      f < 10
        ? 182 + Math.max(0, 6 - f)
        : Math.round(
            182 - 9 * Math.min(1, (f - 9) / 8) + Math.max(0, 173 - x) * 0.025,
          );
    const lamp = Math.min(Math.abs(x - 170), Math.abs(x - 264));
    const helmet = ['#807d79', '#736d7a', '#414764', '#545b76'][period];
    const edge =
      lamp < 20
        ? '#b48761'
        : ['#a89985', '#978478', '#646882', '#797d93'][period];
    const shoulder = lamp < 26 ? '#9d6044' : cloth;
    const skin =
      lamp < 20
        ? '#885440'
        : ['#92604e', '#7c4c48', '#473047', '#603b48'][period];
    const ink = '#0c1226',
      rim = ['#505968', '#434960', '#282e49', '#343d59'][period];
    const light = daylight ? '#99856b' : '#d39b60';
    ctx.save();
    ctx.scale(0.5, 0.5);
    ctx.translate(x, top);
    function point(x: number, y: number, color: string) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    function stroke(a: number, b: number, c: number, d: number, color: string) {
      const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1);
      for (let i = 0; i <= n; i++)
        point(a + ((c - a) * i) / n, b + ((d - b) * i) / n, color);
    }
    if (f < 10) {
      ctx.beginPath();
      ctx.rect(-5, 182 - top, 10, 12);
      ctx.clip();
      sprite(
        [
          '..66..',
          '.1111.',
          '..02..',
          '.3443.',
          '344443',
          '300003',
          '.0550.',
          '.0000.',
          '..00..',
          '..00..',
          '..00..',
          '..00..',
        ],
        -3,
        0,
        [ink, helmet, skin, sleeve, cloth, light, edge],
      );
    } else {
      const s = height / 24;
      const width = Math.min(1, 0.26 + (f - 10) * 0.055);
      const gap = Math.round(8 * width),
        r = Math.max(2, Math.round(4.5 * s)),
        cy = height - 1 - r;
      const crank = cy + 1,
        bar = height - Math.round(11 * s);
      const steel = ['#794942', '#653d43', '#392438', '#492e40'][period];
      const front = -gap + Math.round(2 * width);
      const radiusX = Math.min(r, 5 * width);
      for (const hub of [-gap, gap]) {
        for (let i = 0; i < 48; i++) {
          const a = (i * Math.PI) / 24;
          const dx = Math.cos(a),
            dy = Math.sin(a);
          if (r >= 3) point(hub + dx * (radiusX + 1), cy + dy * (r + 1), ink);
          point(hub + dx * radiusX, cy + dy * r, dy < -0.4 ? rim : '#1b2334');
        }
      }
      stroke(-gap, cy, front, bar - 1, rim);
      stroke(front, bar, 3, bar, steel);
      stroke(front, bar, 0, crank, steel);
      stroke(0, crank, gap, cy, rim);
      stroke(0, crank, 3, bar - 2, steel);
      stroke(3, bar, gap, cy, steel);
      const theta = (f * Math.PI) / 4;
      for (const sign of [-1, 1]) {
        const foot = Math.round(sign * 2 * Math.sin(theta) * s),
          fy = crank + Math.round(sign * 2 * Math.cos(theta) * s);
        const knee = foot - 2,
          ky = Math.round((fy + bar - 3) / 2);
        for (let j = 0; j < 2; j++) {
          stroke(3 + j, bar - 2, knee + j, ky, ink);
          stroke(knee + j, ky, foot + j, fy, ink);
        }
        stroke(foot - 1, fy, foot + 1, fy, sign > 0 ? rim : ink);
      }
      const jersey = [
        ink,
        helmet,
        sleeve,
        skin,
        sleeve,
        cloth,
        edge,
        rim,
        shoulder,
      ];
      const body = [
        '....1166....',
        '...71111....',
        '....0230....',
        '....23300...',
        '.....05588..',
        '.....455554.',
        '....0454555.',
        '...054.44555',
        '..054..44454',
        '.054...00000',
        '00....00000.',
      ];
      for (let j = 0; j < body.length; j++)
        for (let i = 0; i < body[j].length; i++) {
          const code = body[j][i];
          if (code !== '.')
            point((i - 7) * width, Math.round(j * s), jersey[Number(code)]);
        }
      stroke(front, bar, front - 1, Math.round(10 * s), rim);
      stroke(Math.round(3 * width), Math.round(10 * s), 3, bar - 2, ink);
      point(front - 1, bar - 1, light);
      point(gap - 1, bar, '#924339');
    }
    ctx.restore();
    for (const [a, b, w, d] of [
      [85, 84, 1, 12],
      [84, 81, 3, 3],
      [132, 85, 1, 11],
      [131, 84, 3, 3],
    ])
      ctx.drawImage(base, a, b, w, d, a, b, w, d);
  }
  return (tick: number) => {
    ctx.drawImage(base, 0, 0);
    weather(ctx, tick / 8);
    const t = tick / 8,
      { sin, cos, round } = Math;
    function dot(x: number, y: number, color: string, opacity: number, w = 1) {
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.min(1, Math.max(0, opacity));
      ctx.fillRect(round(x), round(y), w, 1);
    }
    for (const [x, y, size] of [
      [222, 67, 1],
      [418, 64, 0.65],
    ]) {
      for (let j = 0; j < 20; j++) {
        const u = (t * 0.135 + j / 20 + x * 0.13) % 1;
        const drift = u * u * 17 + u * 2 * sin(8 * u - t * 0.75 + x);
        const w = round(1 + u * 6);
        dot(
          x + drift - w / 2,
          y - u * 18 * size,
          '#a4b9d1',
          0.13 * (1 - u) * size,
          w,
        );
      }
    }
    if (nightSky) {
      for (const [x, y, delay, duration] of [
        [182, 86, 4, 36],
        [218, 92, 10, 49],
        [468, 90, 17, 57],
      ]) {
        const phase = (t + duration - delay) % duration;
        const dim = Math.min(1, phase * 3, (8 - phase) * 3);
        if (dim > 0)
          for (let v = y - 1; v < y + 4; v++)
            for (let u = x - 1; u < x + 4; u++) {
              const i = 4 * (2 * v * 2 * W + 2 * u);
              if (raw[i] - raw[i + 2] > 43) dot(u, v, '#12182c', dim * 0.95);
            }
      }
      for (const [delay, h] of [
        [2, 0],
        [2.65, 5],
      ]) {
        const u = ((t % 42) - delay) / 6;
        if (u <= 0 || u >= 1) continue;
        const x = round(157 + 131 * u),
          y = round(
            71 - 18 * u - (22 + h) * sin(Math.PI * u) + 2 * sin(u * 19 + h),
          );
        const wing = [-1, 0, 1, 0, 0][(tick + h * 3) % 5];
        const opacity = 0.86 * Math.min(1, u * 12, (1 - u) * 12);
        dot(x, y, '#090f21', opacity);
        dot(x - 2, y + wing, '#090f21', opacity, 2);
        dot(x + 1, y + wing, '#090f21', opacity, 2);
      }
    }
    ctx.globalAlpha = 1;
    for (const [x, y, w, h] of [
      [49, 124, 71, 10],
      [124, 125, 18, 4],
      [184, 116, 129, 15],
      [413, 116, 65, 13],
    ]) {
      for (let j = 0; j < h; j += 2) {
        const dx = round(
          1.2 * sin(t * 1.65 + j * 2 + x) + 0.65 * cos(j - t * 0.9),
        );
        ctx.drawImage(base, x + dx, y + j, w, 1, x, y + j, w, 1);
      }
    }
    for (const [x, y] of [
      [85, 125],
      [133, 123],
      [188, 124],
      [220, 118],
      [420, 121],
    ]) {
      for (let k = 0; k < 4; k++) {
        const a = t * 1.7 + x + k * 4;
        dot(
          x + sin(a) * 2,
          y + k * 2,
          '#ffc177',
          0.18 + 0.17 * sin(a),
          2 + (k % 3),
        );
      }
    }
    for (let j = 0; j < 4; j++) {
      const x = [76, 203, 260, 446][j] + sin(t * 0.19 + j * 3) * 11;
      for (let k = 0; k < 14; k++) {
        const phase = k * 5 + j * 7;
        dot(
          x + sin(phase) * 15 + sin(t * 0.27 + phase) * 4,
          118 + (j % 2) * 3 + sin(phase * 3) * 2,
          '#afc9df',
          0.033 + 0.019 * cos(phase + t * 0.43),
          8 + (k % 6) * 3,
        );
      }
    }
    ctx.globalAlpha = 1;
    if (nightSky) {
      for (const [x, y] of [
        [115, 11],
        [268, 28],
        [350, 17],
        [278, 8],
        [216, 46],
      ]) {
        dot(x, y, '#e1efff', 0.28 + 0.28 * sin(x + t * (0.7 + y / 40)));
      }
      for (const [x, y, delay] of [
        [54, 137, 0],
        [226, 138, 3],
        [286, 135, 6],
        [398, 134, 1.9],
        [452, 136, 4.2],
      ]) {
        const a = t * 0.73 + delay;
        const glow = Math.max(0, sin(a)) ** 3;
        const xx = x + 4 * sin(a * 0.63),
          yy = y + 2.2 * sin(a * 1.36);
        for (let j = -1; j < 2; j++)
          dot(xx - 1, yy + j, '#ffdb79', glow * 0.13, 3);
        dot(xx, yy, '#ffeb9c', glow * 0.94);
      }
    }
    ctx.globalAlpha = 1;
    const phase = tick % (96 * 8);
    const visit = (phase % (48 * 8)) - visits.Squirrel.start;
    if (daylight && visit >= 0 && visit < visits.Squirrel.frames)
      squirrel(visit);
    const crossing = phase - visits.Fox.start;
    if (!daylight && crossing >= 0 && crossing < visits.Fox.frames)
      fox(crossing);
    for (const { start, cloth, sleeve } of rides) {
      const frame = phase - start;
      if (frame >= 0 && frame < visits.Cyclist.frames)
        cyclist(frame, cloth, sleeve);
    }
  };
}
